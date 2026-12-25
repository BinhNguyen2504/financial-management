"use client";
import { useState } from "react";
import { Modal } from "@/components/modal";
import { RecordChoices } from "@/components/record-choices";
import type { ExpenseView } from "@/domain/expenses/types";
import { useI18n } from "@/i18n/provider";
import { announceDataChange } from "@/lib/foreground-refresh";
import { apiJSON } from "./api";
import { QuickSpendDialog } from "./quick-spend-dialog";
import { spendableJars } from "./use-quick-spend";

/** "Vừa chi" over any page. That page reads its own figures again after a save. */
export function RecordDialog({
  view: initialView,
  onClose,
}: {
  view: ExpenseView;
  onClose: () => void;
}) {
  const { t: tr } = useI18n("expenses");
  const [view, setView] = useState(initialView);
  // A toast can still undo the entry after this form has closed.
  function accept(next: ExpenseView) {
    setView(next);
    announceDataChange();
  }
  if (!spendableJars(view).length)
    return (
      <Modal title={tr("Bạn muốn ghi gì?")} size="confirm" onClose={onClose}>
        <RecordChoices onChoose={onClose} />
      </Modal>
    );
  return (
    <QuickSpendDialog
      switchable
      view={view}
      settling={false}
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
