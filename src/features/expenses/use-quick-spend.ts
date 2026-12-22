"use client";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent } from "react";
import { useDiscardChanges } from "@/components/discard-changes";
import { useMoney, useMoneyHidden } from "@/components/privacy";
import { useToast } from "@/components/toast";
import { quickSpend } from "@/domain/expenses/quick-spend";
import type { ExpenseAction, ExpenseCommand } from "@/domain/expenses/schema";
import type {
  ExpenseRow,
  ExpenseView,
  MonthInput,
} from "@/domain/expenses/types";
import { useI18n } from "@/i18n/provider";
import { generationHeaders, generationOf } from "@/lib/data-generation";
import { normalizeInteger } from "@/lib/form-values";
import { apiJSON, RequestError } from "./api";

export type QuickEntry = "spend" | "balance";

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
  const toast = useToast();
  const money = useMoney();
  const hidden = useMoneyHidden();
  const formId = useId();
  const [view, setView] = useState(initialView);
  const jars = spendableJars(view);
  const [jarId, setJarId] = useState(
    initialJar ?? (jars.length === 1 ? jars[0].jarId : ""),
  );
  const [entry, setEntry] = useState<QuickEntry>(initialEntry);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const command = useRef<{ next: ExpenseCommand; undo: ExpenseAction[] }>(null);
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
  const amount = /^\d{1,24}$/.test(value) ? normalizeInteger(value) : "";
  const result =
    row?.kind === "monthly" ? quickSpend(row, input, amount || "0") : null;
  const before = !row
    ? null
    : (result?.before ?? accumulationBalance(row, input));
  // The balance form is for a jar that already holds this month's money.
  const canTypeBalance = row?.kind === "monthly" && !result?.funds;
  const mode: QuickEntry = canTypeBalance ? entry : "spend";
  const short = before !== null && BigInt(amount || "0") > BigInt(before);
  const after = result
    ? result.after
    : before === null || short
      ? null
      : (BigInt(before) - BigInt(amount || "0")).toString();

  function build(): { action: ExpenseAction; undo: ExpenseAction[] } {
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
          note: "",
        },
        undo: [{ type: "deleteSpend", id }],
      };
    }
    const restore = monthAction(current, input);
    if (mode === "balance")
      return { action: monthAction(current, input, amount), undo: [restore] };
    return {
      action: {
        type: "quickSpend",
        jarId: current.jarId,
        month: current.month,
        amount,
      },
      undo: result?.funds
        ? [
            restore,
            {
              type: "setJarFunded",
              jarId: current.jarId,
              month: current.month,
              funded: false,
            },
          ]
        : [restore],
    };
  }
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
  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (hidden || busy || waiting || settling) return;
    if (!uncertain) {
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
        next: {
          id: crypto.randomUUID(),
          expectedVersion: view.book?.version ?? 0,
          action,
        },
        undo,
      };
    }
    setBusy(true);
    setError("");
    setConflict(false);
    const { next, undo } = command.current!;
    const name = row!.name;
    try {
      const saved = await send(view, next);
      toast(
        "success",
        mode === "balance"
          ? tr("Đã cập nhật số còn lại của {0}.", { 0: name })
          : tr("Đã ghi khoản chi từ hũ {0}.", { 0: name }),
        saved && {
          label: tr("Hoàn tác"),
          run: () => void revert(saved, undo, name),
        },
      );
      await onSaved(saved);
    } catch (e) {
      if (e instanceof RequestError && e.status === 401) {
        router.replace("/login?next=%2Fbudgets");
        return;
      }
      if (unknownWrite(e)) {
        setUncertain(true);
        setError(
          tr(
            "Chưa xác nhận kết quả lưu. Nội dung của bạn được giữ; bấm xác nhận lại để kiểm tra.",
          ),
        );
      } else {
        setUncertain(false);
        setConflict(e instanceof RequestError && e.code === "VERSION_CONFLICT");
        setError(
          e instanceof Error
            ? e.message
            : tr("Không thể lưu. Vui lòng thử lại."),
        );
      }
    } finally {
      setBusy(false);
    }
  }
  /** Restores what was stored before, and only while nothing else has changed. */
  async function revert(
    from: ExpenseView,
    undo: ExpenseAction[],
    name: string,
  ) {
    let current = from;
    try {
      for (const action of undo) {
        const next = await send(current, {
          id: crypto.randomUUID(),
          expectedVersion: current.book?.version ?? 0,
          action,
        });
        current = next ?? (await onReload());
        onView(current);
      }
      toast("success", tr("Đã hoàn tác thay đổi của {0}.", { 0: name }));
    } catch (e) {
      toast(
        "error",
        e instanceof RequestError && e.code === "VERSION_CONFLICT"
          ? tr(
              "Không hoàn tác được vì dữ liệu đã thay đổi sau đó. Hãy cập nhật lại số còn lại của hũ.",
            )
          : e instanceof Error
            ? e.message
            : tr("Không thể lưu. Vui lòng thử lại."),
      );
      await onReload().catch(() => {});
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
  const { close, discardConfirmation } = useDiscardChanges(
    value !== "",
    busy || uncertain,
    onClose,
    formId,
  );
  return {
    tr,
    money,
    hidden,
    formId,
    jars,
    row,
    fixed: !!initialJar,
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
      setFieldErrors({});
    },
    value,
    setValue: (next: string) => {
      setValue(next);
      setFieldErrors({});
    },
    add: (step: string) =>
      setValue((BigInt(amount || "0") + BigInt(step)).toString()),
    amount,
    before,
    after,
    shortfall: result && BigInt(result.shortfall) > 0n ? result.shortfall : "",
    funds: result?.funds ? (input?.funding ?? row!.required) : "",
    busy,
    waiting: waiting || settling,
    uncertain,
    conflict,
    error,
    fieldErrors,
    submit,
    refresh,
    close,
    discardConfirmation,
  };
}

async function send(
  view: ExpenseView,
  command: ExpenseCommand,
): Promise<ExpenseView | undefined> {
  const result = await apiJSON<{ view?: ExpenseView }>(
    "/commands?return=view",
    {
      method: "POST",
      headers: generationHeaders(generationOf(view)),
      body: JSON.stringify(command),
    },
  );
  return result.view;
}
/** The server may have saved the command although the answer was lost. */
const unknownWrite = (e: unknown) =>
  !(e instanceof RequestError) ||
  !e.status ||
  e.status >= 500 ||
  e.code === "INVALID_RESPONSE";
