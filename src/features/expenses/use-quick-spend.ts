"use client";
import { usePathname, useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState, type FormEvent } from "react";
import { focusInvalidNumber } from "@/components/localized-input";
import { useDiscardChanges } from "@/components/discard-changes";
import { useMoney, useMoneyHidden } from "@/components/privacy";
import { useToast } from "@/components/toast";
import {
  useKeepUnconfirmed,
  useSaveOutcome,
} from "@/components/unconfirmed-save";
import { isBalancePending, jarAfterSpending } from "@/domain/expenses/balance";
import { likelyJars, listPurchases } from "@/domain/expenses/purchases";
import { quickSpend } from "@/domain/expenses/quick-spend";
import type { ExpenseAction, ExpenseCommand } from "@/domain/expenses/schema";
import type {
  ExpenseRow,
  ExpenseView,
  MonthInput,
} from "@/domain/expenses/types";
import { useI18n } from "@/i18n/provider";
import { safeReturnPath } from "@/lib/auth-return";
import { normalizeInteger } from "@/lib/form-values";
import { notSent, wasRefused } from "@/lib/save-outcome";
import { RequestError } from "./api";
import { newCommand, sendCommand, unknownWrite } from "./send-command";

export type QuickEntry = "spend" | "balance";
/** More jars than this and the rest move into a list. */
const CHOICES = 6;

/** Jars that can take money out today, everyday jars first. */
export const spendableJars = (view: ExpenseView): ExpenseRow[] => {
  const month = view.today.slice(0, 7);
  const rows = view.rows.filter((r) => r.month === month && r.active);
  return [
    ...rows.filter((r) => r.kind === "monthly"),
    ...rows.filter((r) => r.kind === "accumulation"),
  ];
};

const monthAction = (
  row: ExpenseRow,
  input: MonthInput | undefined,
  closing: string | null = input?.closing ?? null,
): ExpenseAction => ({
  type: "editMonth",
  jarId: row.jarId,
  month: row.month,
  target: input?.target ?? null,
  funding: input?.funding ?? null,
  extra: input?.extra ?? "0",
  closing,
});

/** An accumulation jar is paid in by its first use unless it was marked empty. */
function accumulationBalance(row: ExpenseRow, input?: MonthInput) {
  return row.funded === false && input?.funded == null
    ? (BigInt(row.closing) + BigInt(input?.funding ?? row.required)).toString()
    : row.closing;
}

/**
 * "I just spent this" and "I only know what is left". Both lower one jar's
 * balance for the current month, so they save at once and can be undone.
 */
export function useQuickSpend({
  view: initialView,
  jarId: initialJar,
  entry: initialEntry = "spend",
  settling,
  onClose,
  onSaved,
  onView,
  onReload,
}: {
  view: ExpenseView;
  jarId?: string;
  entry?: QuickEntry;
  /** "Đã bỏ tiền" marks are still being saved, so the version is about to change. */
  settling: boolean;
  onClose: () => void;
  onSaved: (view?: ExpenseView) => Promise<void>;
  onView: (view: ExpenseView) => void;
  onReload: () => Promise<ExpenseView>;
}) {
  const { t: tr } = useI18n("expenses");
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const money = useMoney();
  const hidden = useMoneyHidden();
  const formId = useId();
  const [view, setView] = useState(initialView);
  const jars = spendableJars(view);
  const likely = useMemo(
    () =>
      likelyJars(
        spendableJars(view).map((r) => r.jarId),
        view.book ? listPurchases(view.book, view.today, view.rows) : [],
        view.today,
        CHOICES,
      ),
    [view],
  );
  const [jarId, setJarId] = useState(
    initialJar ?? (jars.length === 1 ? jars[0].jarId : (likely.latest ?? "")),
  );
  const [entry, setEntry] = useState<QuickEntry>(initialEntry);
  const [value, setValue] = useState("");
  /** The field holds text that is not a number, so nothing is worked out. */
  const [unread, setUnread] = useState(false);
  const [note, setNote] = useState("");
  /** Purchases saved while the form stayed open. */
  const [entered, setEntered] = useState(0);
  const [busy, setBusy] = useState(false);
  const { setOffline, uncertain, setUncertain, notice } = useSaveOutcome();
  const keepUnconfirmed = useKeepUnconfirmed();
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  /** Without `undo`, the entry itself is taken back. */
  const command = useRef<{
    next: ExpenseCommand;
    name: string;
    amount: string;
    undo?: ExpenseAction;
    /** Stay open for the next purchase. */
    again: boolean;
  }>(null);
  // Opened while this screen's own marks are being saved: take their result,
  // with the fields locked so no typed number can change meaning. From then on
  // the view is fixed, and a change made elsewhere is a version conflict.
  const [waiting, setWaiting] = useState(settling);
  if (waiting) {
    if (view !== initialView) setView(initialView);
    if (!settling) setWaiting(false);
  }

  const row = jars.find((r) => r.jarId === jarId);
  const input = view.book?.inputs.find(
    (i) => i.jarId === jarId && i.month === row?.month,
  );
  const amount =
    !unread && /^\d{1,24}$/.test(value) ? normalizeInteger(value) : "";
  const result =
    row?.kind === "monthly" ? quickSpend(row, input, amount || "0") : null;
  const before = !row
    ? null
    : (result?.before ?? accumulationBalance(row, input));
  // The balance form is for a jar that already holds this month's money.
  const canTypeBalance = row?.kind === "monthly" && !result?.funds;
  const mode: QuickEntry = canTypeBalance ? entry : "spend";
  // Another jar, a save or an undo can end the balance question. The number
  // typed for one question must never answer the other.
  const [asked, setAsked] = useState(mode);
  if (asked !== mode) {
    setAsked(mode);
    if (!waiting && !settling) {
      setEntry(mode);
      setValue("");
      setUnread(false);
    }
  }
  const short = before !== null && BigInt(amount || "0") > BigInt(before);
  const after = result
    ? result.after
    : before === null || short
      ? null
      : (BigInt(before) - BigInt(amount || "0")).toString();

  const jar =
    row && before !== null
      ? jarAfterSpending(
          row,
          before,
          mode === "balance" ? amount || before : (after ?? "0"),
          isBalancePending(row, view.book?.inputs ?? []),
        )
      : null;

  function build(): { action: ExpenseAction; undo?: ExpenseAction } {
    const current = row!;
    if (current.kind === "accumulation") {
      const id = crypto.randomUUID();
      return {
        action: {
          type: "upsertSpend",
          id,
          jarId: current.jarId,
          date: view.today,
          amount,
          note: note.trim(),
        },
        undo: { type: "deleteSpend", id },
      };
    }
    if (mode === "balance")
      return {
        action: monthAction(current, input, amount),
        undo: monthAction(current, input),
      };
    return {
      action: {
        type: "quickSpend",
        jarId: current.jarId,
        month: current.month,
        amount,
        ...(note.trim() ? { note: note.trim() } : {}),
      },
    };
  }
  /** The field keeps the last number it could read; never act on that one. */
  const unreadable = () => focusInvalidNumber(document.getElementById(formId));
  function validate(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!row) errors.jar = tr("Chọn hũ đã chi.");
    if (!amount) errors.amount = tr("Nhập số tiền bằng số, ví dụ 45000.");
    else if (mode === "spend" && BigInt(amount) === 0n)
      errors.amount = tr("Số tiền phải lớn hơn 0.");
    else if (
      row &&
      mode === "balance" &&
      BigInt(amount) > BigInt(row.available)
    )
      errors.amount = tr("Hũ chỉ có {0} trong tháng này.", {
        0: money(row.available),
      });
    else if (row?.kind === "accumulation" && short)
      errors.amount = tr("Hũ tích lũy chỉ còn {0}.", { 0: money(before!) });
    return errors;
  }
  /** Set while a save is on its way; an undo from a toast waits for it. */
  const saving = useRef(false);
  async function submit(event?: FormEvent, again = false) {
    event?.preventDefault();
    if (hidden || busy || waiting || settling) return;
    if (!uncertain) {
      // "Save and add another" is not a submit, so Modal does not check it.
      if (unreadable()) return;
      const errors = validate();
      setFieldErrors(errors);
      if (Object.keys(errors).length) {
        document
          .getElementById(errors.jar ? "quick-jar" : "expense-field-amount")
          ?.focus();
        return;
      }
      const { action, undo } = build();
      command.current = {
        next: newCommand(view, action),
        name: row!.name,
        amount,
        undo,
        again,
      };
    }
    setBusy(true);
    setError("");
    setConflict(false);
    setOffline(false);
    const { next, name, amount: spent, undo, again: stay } = command.current!;
    saving.current = true;
    try {
      const { version, view: saved } = await sendCommand(view, next);
      toast(
        "success",
        mode === "balance"
          ? tr("Đã cập nhật số còn lại của {0}.", { 0: name })
          : tr("Đã ghi {0} vào {1}.", { 0: money(spent), 1: name }),
        saved && {
          label: tr("Hoàn tác"),
          run: () =>
            void revert(
              saved,
              undo ?? { type: "undoQuickSpend", entry: version },
              name,
            ),
        },
      );
      if (!stay) {
        await onSaved(saved);
        return;
      }
      const latest = saved ?? (await onReload());
      if (saved) onView(saved);
      setView(latest);
      setUncertain(false);
      setValue("");
      setNote("");
      setEntered((n) => n + 1);
    } catch (e) {
      if (e instanceof RequestError && e.status === 401) {
        router.replace(
          `/login?next=${encodeURIComponent(safeReturnPath(pathname))}`,
        );
        return;
      }
      // Not sent this time; an earlier attempt may still be unanswered.
      if (notSent(e)) setOffline(true);
      else if (unknownWrite(e)) setUncertain(true);
      else {
        if (wasRefused(e)) setUncertain(false);
        setConflict(e instanceof RequestError && e.code === "VERSION_CONFLICT");
        setError(
          e instanceof Error
            ? e.message
            : tr("Không thể lưu. Vui lòng thử lại."),
        );
      }
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }
  /** Restores what was stored before, and only while nothing else has changed. */
  async function revert(from: ExpenseView, undo: ExpenseAction, name: string) {
    // The form may still be open for the next purchase; each waits for the other.
    while (saving.current) await new Promise((done) => setTimeout(done, 100));
    setBusy(true);
    try {
      const { view: next } = await sendCommand(from, newCommand(from, undo));
      const current = next ?? (await onReload());
      onView(current);
      setView(current);
      toast("success", tr("Đã hoàn tác thay đổi của {0}.", { 0: name }));
    } catch (e) {
      toast(
        "error",
        e instanceof RequestError && e.code === "VERSION_CONFLICT"
          ? tr(
              undo.type === "undoQuickSpend"
                ? "Không hoàn tác được vì dữ liệu đã thay đổi sau đó. Hãy xóa khoản này ở thẻ Khoản chi."
                : "Không hoàn tác được vì dữ liệu đã thay đổi sau đó. Hãy cập nhật lại số còn lại của hũ.",
            )
          : e instanceof Error
            ? e.message
            : tr("Không thể lưu. Vui lòng thử lại."),
      );
      await onReload()
        .then(setView)
        .catch(() => {});
    } finally {
      setBusy(false);
    }
  }
  async function refresh() {
    setBusy(true);
    try {
      setView(await onReload());
      setConflict(false);
      setUncertain(false);
      setError("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : tr("Không thể lưu. Vui lòng thử lại."),
      );
    } finally {
      setBusy(false);
    }
  }
  const { close, leave, discardConfirmation } = useDiscardChanges(
    value !== "" || note !== "",
    busy,
    onClose,
    formId,
    uncertain
      ? () => {
          const { next, name, amount: sent } = command.current!;
          keepUnconfirmed(() => sendCommand(view, next), {
            what: name,
            amount: sent,
          });
        }
      : undefined,
  );
  return {
    tr,
    money,
    hidden,
    formId,
    jars,
    row,
    fixed: !!initialJar,
    choices: likely.choices.flatMap(
      (id) => jars.find((r) => r.jarId === id) ?? [],
    ),
    others: jars.filter((r) => !likely.choices.includes(r.jarId)),
    note,
    setNote,
    entered,
    setJarId: (id: string) => {
      setJarId(id);
      setFieldErrors({});
    },
    jarId,
    mode,
    canTypeBalance,
    setMode: (next: QuickEntry) => {
      setEntry(next);
      setValue("");
      setUnread(false);
      setFieldErrors({});
    },
    value,
    onUnreadable: () => setUnread(true),
    setValue: (next: string) => {
      setValue(next);
      setUnread(false);
      setFieldErrors({});
    },
    add: (step: string) => {
      if (!unreadable())
        setValue((BigInt(amount || "0") + BigInt(step)).toString());
    },
    /** Phones have no "k" key: 45 becomes 45.000. */
    thousands: () => {
      if (!unreadable()) setValue(`${amount}000`);
    },
    canAddThousands: !!amount && amount !== "0" && amount.length <= 9,
    amount,
    before,
    after,
    jar,
    shortfall: result && BigInt(result.shortfall) > 0n ? result.shortfall : "",
    funds: result?.funds ? (input?.funding ?? row!.required) : "",
    busy,
    waiting: waiting || settling,
    uncertain,
    notice,
    conflict,
    error,
    fieldErrors,
    submit,
    refresh,
    close,
    leave,
    discardConfirmation,
  };
}
