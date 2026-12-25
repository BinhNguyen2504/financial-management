"use client";
import type { ReactNode } from "react";
import { useI18n } from "@/i18n/provider";
import { Modal } from "./modal";
import { recordTitle, type RecordFrame } from "./record-choices";

/** "Ghi" before the fields of the chosen kind can be shown. */
export function RecordShell({
  frame,
  onClose,
  children,
}: {
  frame: RecordFrame;
  onClose: () => void;
  children?: ReactNode;
}) {
  const { t: tr } = useI18n();
  return (
    <Modal
      title={tr(recordTitle(frame.kind))}
      size="confirm"
      onClose={onClose}
      footer={
        <button type="button" className="expense-secondary" onClick={onClose}>
          {tr("Hủy")}
        </button>
      }
    >
      <div className="expense-form">
        {frame.header((next) => next(), false)}
        {children}
      </div>
    </Modal>
  );
}
