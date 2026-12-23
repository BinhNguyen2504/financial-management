import { vietnamClock } from "../shared/clock";
import type {
  Audit,
  ExpenseBook,
  ExpenseRow,
  Money,
  Month,
  MonthInput,
} from "./types";

/**
 * A monthly jar stores what is left, not a list of purchases. The list is read
 * from the history, where every "just spent" entry keeps its own amount, note
 * and the state of the jar before it.
 */
interface QuickSpendDetail {
  jarId: string;
  month: Month;
  amount: Money;
  note?: string;
  /** The jar was marked as funded by this entry. */
  funds?: boolean;
  /** Absent in entries recorded before purchases could be removed. */
  before?: { closing: Money | null; extra: Money; left: Money };
}
interface QuickSpendEntry {
  version: number;
  at: string;
  detail: QuickSpendDetail;
}

/** One purchase from any jar, newest first in every list. */
export interface Purchase {
  key: string;
  jarId: string;
  date: string;
  amount: Money;
  note: string;
  /** History entry of a monthly jar's purchase. */
  entry?: number;
  /** Dated use of an accumulation jar. */
  spendId?: string;
  /** A monthly jar's purchase that can still be taken back. */
  removable: boolean;
}

/** Earlier versions undid a purchase by restoring the month, from a toast. */
const LEGACY_UNDO_MS = 60_000;

const detailOf = (entry: Audit) =>
  (entry.detail ?? {}) as Partial<QuickSpendDetail> & { entry?: number };
const sameMonth = (entry: Audit, jarId: string, month: Month) =>
  detailOf(entry).jarId === jarId && detailOf(entry).month === month;
const isEntry = (entry: Audit): entry is Audit & QuickSpendEntry => {
  const { jarId, month, amount } = detailOf(entry);
  return (
    entry.action === "quickSpend" &&
    typeof jarId === "string" &&
    typeof month === "string" &&
    typeof amount === "string" &&
    /^\d+$/.test(amount)
  );
};
/** Versions of the purchases that were taken back. */
function undoneEntries(book: Pick<ExpenseBook, "audit">): Set<number> {
  const undone = new Set<number>();
  const byVersion = new Map(book.audit.map((a) => [a.version, a]));
  for (const a of book.audit) {
    if (a.action === "undoQuickSpend") {
      const { entry } = detailOf(a);
      if (typeof entry === "number") undone.add(entry);
      continue;
    }
    if (!isEntry(a)) continue;
    const next = byVersion.get(a.version + 1);
    if (
      next?.action !== "editMonth" ||
      !sameMonth(next, a.detail.jarId, a.detail.month) ||
      Date.parse(next.at) - Date.parse(a.at) > LEGACY_UNDO_MS
    )
      continue;
    // A page left open since an earlier version still undoes this way; then
    // the figures it restores can be compared with those kept here.
    const { before } = a.detail;
    const restored = next.detail as Partial<MonthInput>;
    if (
      !before ||
      (restored.closing === before.closing && restored.extra === before.extra)
    )
      undone.add(a.version);
  }
  return undone;
}
/**
 * The purchases of one jar and month that can be taken back: those recorded
 * since its figures were last typed. A typed balance is a count of the real
 * money, so earlier purchases are already inside it. `base` is the entry that
 * knows the jar before all of them; it stays when that entry itself is undone,
 * and starts over once none is left.
 */
function openPurchases(
  book: Pick<ExpenseBook, "audit">,
  jarId: string,
  month: Month,
): { base: QuickSpendEntry | null; live: QuickSpendEntry[] } {
  let base: QuickSpendEntry | null = null;
  let live: QuickSpendEntry[] = [];
  for (const a of book.audit) {
    if (!sameMonth(a, jarId, month)) continue;
    if (a.action === "editMonth") live = [];
    else if (a.action === "undoQuickSpend")
      live = live.filter((e) => e.version !== detailOf(a).entry);
    else if (isEntry(a) && a.detail.before) {
      base ??= a;
      live.push(a);
    }
    if (!live.length) base = null;
  }
  return { base, live };
}
/** What the jar holds after these purchases, from the state before the first. */
function replay(base: QuickSpendEntry, live: QuickSpendEntry[]) {
  const before = base.detail.before!;
  let left = BigInt(before.left);
  let extra = BigInt(before.extra);
  for (const { detail } of live) {
    left -= BigInt(detail.amount);
    if (left < 0n) {
      extra -= left;
      left = 0n;
    }
  }
  return {
    closing: live.length ? left.toString() : before.closing,
    extra: extra.toString(),
  };
}

/**
 * The month's figures as if this purchase had never been recorded, or null when
 * it can no longer be taken back safely. Money that was added only to cover an
 * overspend leaves the jar again once it is not needed.
 */
export function withoutPurchase(
  book: ExpenseBook,
  version: number,
): { jarId: string; month: Month; amount: Money; input: MonthInput } | null {
  const target = book.audit.find((a) => a.version === version);
  if (!target || !isEntry(target)) return null;
  const { jarId, month, amount } = target.detail;
  const { base, live } = openPurchases(book, jarId, month);
  const input = book.inputs.find((i) => i.jarId === jarId && i.month === month);
  if (!base || !input || !live.some((e) => e.version === version)) return null;
  // The stored month must be exactly what these purchases explain.
  const now = replay(base, live);
  if (now.closing !== input.closing || now.extra !== input.extra) return null;
  const rest = live.filter((e) => e.version !== version);
  const next: MonthInput = { ...input, ...replay(base, rest) };
  // The first purchase also put the month's money in; without any purchase
  // left the mark is what the user last chose, or none.
  if (!rest.length && [base, ...live].some((e) => e.detail.funds)) {
    const chosen = book.audit
      .filter(
        (a) =>
          a.version > base.version &&
          a.action === "setJarFunded" &&
          sameMonth(a, jarId, month),
      )
      .at(-1);
    next.funded =
      (chosen?.detail as { funded?: boolean } | undefined)?.funded === true;
  }
  return { jarId, month, amount, input: next };
}

/** The plan may have shrunk since: what comes back must still fit the jar. */
function fits(input: MonthInput, stored: MonthInput, row?: ExpenseRow) {
  if (!row || input.closing === null || row.funded === false) return true;
  const available =
    BigInt(row.available) - BigInt(stored.extra) + BigInt(input.extra);
  return BigInt(input.closing) <= available;
}

/**
 * Every purchase that still counts, newest first. Deleted jars are left out.
 * `rows` are the figures of the same book, to tell what can be taken back.
 */
export function listPurchases(
  book: ExpenseBook,
  today: string,
  rows: readonly ExpenseRow[],
): Purchase[] {
  const month = today.slice(0, 7);
  const jars = new Set(book.jars.filter((j) => !j.deleted).map((j) => j.id));
  const undone = undoneEntries(book);
  const removable = new Set<number>();
  for (const jarId of jars) {
    const { live } = openPurchases(book, jarId, month);
    if (!live.length) continue;
    const row = rows.find((r) => r.jarId === jarId && r.month === month);
    const stored = book.inputs.find(
      (i) => i.jarId === jarId && i.month === month,
    );
    for (const { version } of live) {
      const next = withoutPurchase(book, version);
      if (next && stored && fits(next.input, stored, row))
        removable.add(version);
    }
  }
  const recorded = new Map<string, number>();
  for (const a of book.audit) {
    const { id } = (a.detail ?? {}) as { id?: string };
    if (a.action === "upsertSpend" && id && !recorded.has(id))
      recorded.set(id, a.version);
  }
  const entries = book.audit.filter(isEntry).flatMap((a) =>
    undone.has(a.version) || !jars.has(a.detail.jarId)
      ? []
      : [
          {
            order: a.version,
            purchase: {
              key: `entry-${a.version}`,
              jarId: a.detail.jarId,
              date: vietnamClock(new Date(a.at)).today,
              amount: a.detail.amount,
              note: a.detail.note ?? "",
              entry: a.version,
              removable: removable.has(a.version),
            } satisfies Purchase,
          },
        ],
  );
  const spends = book.spends.flatMap((s) =>
    s.deleted || !jars.has(s.jarId)
      ? []
      : [
          {
            order: recorded.get(s.id) ?? 0,
            purchase: {
              key: `spend-${s.id}`,
              jarId: s.jarId,
              date: s.date,
              amount: s.amount,
              note: s.note,
              spendId: s.id,
              removable: false,
            } satisfies Purchase,
          },
        ],
  );
  return [...entries, ...spends]
    .sort(
      (a, b) =>
        b.purchase.date.localeCompare(a.purchase.date) || b.order - a.order,
    )
    .map((item): Purchase => item.purchase);
}

/**
 * Jars to offer as one-tap choices: those used most in the last 60 days, then
 * the given order. The latest one used is the likeliest next.
 */
export function likelyJars(
  jarIds: readonly string[],
  purchases: readonly Purchase[],
  today: string,
  limit: number,
): { choices: string[]; latest: string | null } {
  const since = new Date(Date.parse(`${today}T00:00:00Z`) - 60 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const recent = purchases.filter(
    (p) => p.date >= since && jarIds.includes(p.jarId),
  );
  const count = (id: string) => recent.filter((p) => p.jarId === id).length;
  const used = jarIds
    .filter((id) => count(id) > 0)
    .sort((a, b) => count(b) - count(a));
  const latest = recent[0]?.jarId ?? null;
  const ordered = [...used, ...jarIds.filter((id) => !used.includes(id))];
  const choices = ordered.slice(0, limit);
  // A jar used once today may rank below older habits; it still must show.
  if (latest && !choices.includes(latest)) choices[limit - 1] = latest;
  return { choices, latest };
}
