"use client";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ComponentProps } from "react";
import { LoadingStatus } from "@/components/loading";
import { Modal } from "@/components/modal";
import {
  RecordChoices,
  RecordKinds,
  type RecordFrame,
  type RecordKind,
} from "@/components/record-choices";
import { RecordShell } from "@/components/record-shell";
import type { ExpenseView } from "@/domain/expenses/types";
import type { IncomeView } from "@/domain/income/types";
import type { SavingsView } from "@/domain/savings/types";
import { incomeJSON } from "@/features/income/api";
import { savingsJSON } from "@/features/savings/api";
import { useI18n } from "@/i18n/provider";
import { safeReturnPath } from "@/lib/auth-return";
import { announceDataChange } from "@/lib/foreground-refresh";
import { apiJSON } from "./api";
import { QuickSpendDialog } from "./quick-spend-dialog";
import { spendableJars } from "./use-quick-spend";

async function loadIncome() {
  const [{ RecordIncome: Form }, view] = await Promise.all([
    import("@/features/income/record-income"),
    incomeJSON<IncomeView>(""),
  ]);
  return { Form, view };
}
async function loadDeposit() {
  const [{ RecordDeposit: Form }, view] = await Promise.all([
    import("@/features/savings/record-deposit"),
    savingsJSON<SavingsView>(""),
  ]);
  return { Form, view };
}
/** Income and savings are read when chosen, so their form may still be missing. */
type Opened =
  | { kind: "ask" }
  | { kind: "spend" }
  | {
      kind: "income";
      form?: Awaited<ReturnType<typeof loadIncome>>;
      error?: string;
    }
  | {
      kind: "deposit";
      form?: Awaited<ReturnType<typeof loadDeposit>>;
      error?: string;
    };

/** "Ghi": one form for the three kinds of record. The page underneath stays. */
export function RecordForms({
  view,
  settling = false,
  onClose,
  onSaved,
  onView,
  onReload,
}: Pick<
  ComponentProps<typeof QuickSpendDialog>,
  "view" | "onClose" | "onSaved" | "onView" | "onReload"
> & { settling?: boolean }) {
  const { t: tr } = useI18n("expenses");
  const router = useRouter();
  const pathname = usePathname();
  const canSpend = spendableJars(view).length > 0;
  // Someone without a jar may still have income or savings to record.
  const [opened, setOpened] = useState<Opened>(
    canSpend ? { kind: "spend" } : { kind: "ask" },
  );

  function authLost() {
    router.replace(
      `/login?next=${encodeURIComponent(safeReturnPath(pathname))}`,
    );
  }
  async function load(kind: "income" | "deposit") {
    const pending: Opened = { kind };
    // An answer for a kind the person has left again is dropped.
    const answer = (next: Opened) =>
      setOpened((current) => (current === pending ? next : current));
    setOpened(pending);
    try {
      answer(
        kind === "income"
          ? { kind, form: await loadIncome() }
          : { kind, form: await loadDeposit() },
      );
    } catch (error) {
      // Only the API's own errors carry a status and a message for the person.
      const known = error instanceof Error && "status" in error;
      if (known && error.status === 401) authLost();
      else
        answer({
          kind,
          error: known
            ? error.message
            : tr("Chưa mở được form ghi. Kiểm tra kết nối rồi thử lại."),
        });
    }
  }
  function choose(kind: RecordKind) {
    if (kind !== "spend") void load(kind);
    else if (canSpend) setOpened({ kind });
    else {
      // The first jar is created on its own page.
      onClose();
      router.push("/budgets?add=spend");
    }
  }
  const frame = (kind: RecordKind): RecordFrame => ({
    kind,
    header: (leave, disabled) => (
      <RecordKinds
        current={kind}
        disabled={disabled}
        onChoose={(next) => leave(() => choose(next))}
      />
    ),
  });
  async function saved() {
    onClose();
    announceDataChange();
  }

  if (opened.kind === "ask")
    return (
      <Modal title={tr("Bạn muốn ghi gì?")} size="confirm" onClose={onClose}>
        <RecordChoices onChoose={choose} />
      </Modal>
    );
  if (opened.kind === "spend")
    return (
      <QuickSpendDialog
        frame={frame("spend")}
        view={view}
        settling={settling}
        onClose={onClose}
        onSaved={onSaved}
        onView={onView}
        onReload={onReload}
      />
    );
  if (!opened.form)
    return (
      <RecordShell frame={frame(opened.kind)} onClose={onClose}>
        {opened.error ? (
          <>
            <p role="alert" className="expense-error">
              {tr(opened.error)}
            </p>
            <button
              type="button"
              className="expense-secondary"
              onClick={() => choose(opened.kind)}
            >
              {tr("Thử lại")}
            </button>
          </>
        ) : (
          <LoadingStatus>{tr("Đang tải…")}</LoadingStatus>
        )}
      </RecordShell>
    );
  if (opened.kind === "income")
    return (
      <opened.form.Form
        view={opened.form.view}
        frame={frame("income")}
        onClose={onClose}
        onSaved={saved}
        onAuthLost={authLost}
      />
    );
  return (
    <opened.form.Form
      view={opened.form.view}
      frame={frame("deposit")}
      onClose={onClose}
      onSaved={saved}
    />
  );
}

/** "Ghi" over any page. That page reads its own figures again after a save. */
export function RecordDialog({
  view: initialView,
  onClose,
}: {
  view: ExpenseView;
  onClose: () => void;
}) {
  const [view, setView] = useState(initialView);
  // A toast can still undo the entry after this form has closed.
  function accept(next: ExpenseView) {
    setView(next);
    announceDataChange();
  }
  return (
    <RecordForms
      view={view}
      onClose={onClose}
      onSaved={async () => {
        onClose();
        announceDataChange();
      }}
      onView={accept}
      onReload={async () => {
        const next = await apiJSON<ExpenseView>("");
        accept(next);
        return next;
      }}
    />
  );
}
