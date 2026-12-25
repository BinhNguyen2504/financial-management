import type { WidgetId, SavedLayout } from "./layout";
import type { ExpenseView, Jar, MonthInput } from "../expenses/types";
import {
  dailyShare,
  daysLeft,
  fixedJarsChosen,
  isFixedJar,
} from "../expenses/daily";
import {
  isBalancePending,
  moneyLeft,
  needsAttention,
} from "../expenses/balance";
import { monthFigures } from "../expenses/month-figures";
import type { GoalView } from "../goals/engine";
import { summarize } from "../expenses/reports";
import { isIncomeDue } from "../income/engine";
import type { IncomeView, IncomeRow } from "../income/types";
import type { SavingsView } from "../savings/types";
import type { InvestmentView } from "../investments/types";
import type { FundView } from "../funds/types";

export function sum(values: (string | null)[]) {
  return values.reduce<bigint>((a, v) => a + BigInt(v ?? "0"), 0n).toString();
}
function incomeTotal(rows: IncomeRow[]) {
  return rows.some((r) => r.amount !== null)
    ? sum(rows.map((r) => r.amount))
    : null;
}
export function expenseSummary(
  view: ExpenseView,
  widgets: readonly WidgetId[] = ["expenses", "allocation", "jars"],
  inputs: readonly MonthInput[] = view.book?.inputs ?? [],
  jars: readonly Jar[] = view.book?.jars ?? [],
) {
  const rows = view.rows.filter((r) => r.month === view.today.slice(0, 7));
  const pending = new Set(
    rows.filter((r) => isBalancePending(r, inputs)).map((r) => r.jarId),
  );
  const total = summarize(rows, () => "month")[0];
  const { spending, reserve } = monthFigures(rows, (r) => pending.has(r.jarId));
  const monthly = rows.filter((r) => r.kind === "monthly" && r.active);
  const fixed = new Set(jars.filter(isFixedJar).map((j) => j.id));
  const free = sum(
    monthly
      .filter((r) => !fixed.has(r.jarId))
      .map((r) => moneyLeft(r, pending.has(r.jarId))),
  );
  const days = daysLeft(view.today);
  return {
    empty: !rows.length,
    /** Money still in this month's spending jars, never an account balance. */
    left: spending?.left ?? null,
    /**
     * The same spending jars, so the card adds up: held − spent = left.
     * Savings jars are counted apart; their money covers more than a month.
     */
    month: spending && {
      opening: spending.opening,
      added: spending.added,
      held: spending.held,
      spent: spending.spent,
      target: spending.target,
      savingsSpent: reserve?.spent ?? "0",
    },
    /** The figures beside the main one, from the same jars Budgets uses. */
    main: spending ?? reserve,
    /** Set aside in savings jars; null when there are none. */
    reserve: reserve?.left ?? null,
    /** What each remaining day can take, bills aside; nothing left shows none. */
    daily:
      BigInt(free) > 0n
        ? {
            amount: dailyShare(free, days),
            days,
            fixed: monthly.filter((r) => r.active && fixed.has(r.jarId)).length,
            chosen: fixedJarsChosen(jars),
          }
        : null,
    /** Jars over their limit first, then those running low. */
    watch: rows
      .filter(
        (r) =>
          !pending.has(r.jarId) &&
          (BigInt(r.over) > 0n || needsAttention(r, false)),
      )
      .sort((a, b) =>
        BigInt(a.over) === BigInt(b.over)
          ? a.name.localeCompare(b.name)
          : BigInt(a.over) > BigInt(b.over)
            ? -1
            : 1,
      )
      .map(({ jarId, name, over, closing }) => ({
        jarId,
        name,
        over,
        left: closing,
      })),
    total: total
      ? {
          spent: total.spent,
          target: total.target,
          provisional: total.provisional,
        }
      : null,
    ...(widgets.includes("jars")
      ? {
          jars: rows.map(
            ({
              jarId,
              name,
              active,
              kind,
              available,
              closing,
              over,
              status,
            }) => ({
              jarId,
              name,
              active,
              kind,
              available,
              closing,
              over,
              status,
              /** Remaining balance not typed yet: show `available`, not `closing`. */
              pending: pending.has(jarId),
            }),
          ),
        }
      : {}),
    ...(widgets.includes("allocation")
      ? {
          // Nothing recorded yet counts as untouched, as on the spending card.
          groups: summarize(
            rows.map((r) => (pending.has(r.jarId) ? { ...r, spent: "0" } : r)),
            (r) => r.group || "Chưa phân nhóm",
          )
            .map((r) => ({
              name: r.key,
              value: r.spent,
              unlabeled:
                r.key === "Chưa phân nhóm" &&
                !rows.some((row) => row.group === r.key),
            }))
            .sort((a, b) =>
              BigInt(a.value) > BigInt(b.value)
                ? -1
                : BigInt(a.value) < BigInt(b.value)
                  ? 1
                  : a.name.localeCompare(b.name),
            ),
        }
      : {}),
    /** Jars whose remaining balance is still assumed to be 0. */
    pending: pending.size,
    // An assumed balance must not raise an over-budget warning.
    over: rows.filter((r) => BigInt(r.over) > 0n && !pending.has(r.jarId))
      .length,
  };
}
export function incomeSummary(view: IncomeView) {
  const rows = view.rows.filter((r) => r.month === view.today.slice(0, 7));
  return {
    empty: !rows.length,
    total: incomeTotal(rows),
    missing: rows.filter(
      (r) =>
        r.kind === "fixed" &&
        r.active &&
        r.amount === null &&
        isIncomeDue(r, view.today),
    ).length,
  };
}
export function savingsSummary(
  view: SavingsView,
  widgets: readonly WidgetId[] = ["savings", "maturities"],
) {
  const s = view.state;
  return {
    empty: !s.positions.length,
    total: s.total,
    knownValue: s.knownValue,
    missing: s.missing.length,
    stale: s.positions.filter((p) => p.stale).length,
    dueCount: view.due.length,
    ...(widgets.includes("maturities")
      ? {
          due: view.due
            .map(({ id, name, principal, maturity }) => ({
              id,
              name,
              principal,
              maturity,
            }))
            .sort(
              (a, b) =>
                a.maturity.localeCompare(b.maturity) ||
                a.id.localeCompare(b.id),
            )
            .slice(0, 5),
        }
      : {}),
  };
}
export function investmentSummary(view: InvestmentView) {
  const s = view.state,
    p = s.positions.filter((p) => p.kind === "investment");
  return {
    empty: !s.positions.length,
    total: s.total,
    knownValue: s.knownValue,
    missing: s.missing.length,
    stale: p.filter((p) => p.stale).length,
    unrealized: p.some((p) => p.unrealized === null)
      ? null
      : sum(p.map((p) => p.unrealized)),
  };
}
export function fundSummary(view: FundView) {
  return {
    empty: !view.book?.configurations.length,
    total: view.state.total,
    emergencyMonths: view.state.emergencyMonths,
    sourceChanged: view.sourceChanged,
    sourceUnavailable: view.sourceUnavailable,
  };
}
/** Goals still being pursued, in the user's own order of priority. */
export function goalSummary(view: GoalView) {
  const goals = (view.book?.goals ?? [])
    .filter((g) => g.status === "active")
    .sort((a, b) => a.rank - b.rank);
  return {
    empty: !goals.length,
    count: goals.length,
    items: goals.slice(0, 3).map((g) => {
      const state = view.states.find((s) => s.id === g.id)!;
      return {
        id: g.id,
        name: g.name,
        target: g.target,
        current: state.current,
        percent: state.percent,
      };
    }),
    overdue: goals
      .filter((g) => view.states.find((s) => s.id === g.id)!.overdue)
      .map((g) => ({ id: g.id, name: g.name })),
  };
}
export interface OverviewData {
  expenses: ReturnType<typeof expenseSummary>;
  income: ReturnType<typeof incomeSummary>;
  savings: ReturnType<typeof savingsSummary>;
  investments: ReturnType<typeof investmentSummary>;
  funds: ReturnType<typeof fundSummary>;
  goals: ReturnType<typeof goalSummary>;
}
export type SourceId = keyof OverviewData;
export type SourceResult<T> =
  { status: "ready"; data: T } | { status: "error" };
export type OverviewSummary = {
  today: string;
  fetchedAt: string;
  sources: { [K in SourceId]?: SourceResult<OverviewData[K]> };
};

export type OverviewResponse = OverviewSummary & { layout: SavedLayout };

export const widgetSources: Record<WidgetId, readonly SourceId[]> = {
  attention: [],
  income: ["income"],
  expenses: ["expenses"],
  savings: ["savings"],
  investments: ["investments"],
  funds: ["funds"],
  allocation: ["expenses"],
  jars: ["expenses"],
  maturities: ["savings"],
  goals: ["goals"],
  peace: [],
};

/** Attention follows visible modules; internal dependencies never expand its scope. */
export function overviewSources(widgets: readonly WidgetId[]): SourceId[] {
  return [...new Set(widgets.flatMap((id) => widgetSources[id]))];
}
export function sourcesForWidget(
  id: WidgetId,
  widgets: readonly WidgetId[],
): readonly SourceId[] {
  return id === "attention" ? overviewSources(widgets) : widgetSources[id];
}

/** Optional detail lists are separate capabilities from their module's totals. */
export function overviewRequirements(widgets: readonly WidgetId[]): string[] {
  return [
    ...overviewSources(widgets),
    ...widgets.filter(
      (id) => id === "jars" || id === "allocation" || id === "maturities",
    ),
  ];
}
