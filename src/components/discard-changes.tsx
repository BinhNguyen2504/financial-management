"use client";

import { useState } from "react";
import { Modal } from "./modal";
import { useI18n } from "@/i18n/provider";

/**
 * `leave` asks the same question as closing, then does something else instead.
 * State comparison includes optional fields; the DOM check also catches invalid numeric drafts.
 */
export function useDiscardChanges(
  dirty: boolean,
  blocked: boolean,
  onClose: () => void,
  scopeId: string,
  /** Runs instead of the question when a sent save still has no answer. */
  closeUnconfirmed?: () => void,
) {
  const [confirming, setConfirming] = useState<{ next?: () => void } | null>(
    null,
  );
  function ask(next?: () => void) {
    if (blocked) return;
    if (closeUnconfirmed) {
      closeUnconfirmed();
      (next ?? onClose)();
      return;
    }
    const invalid = document
      .getElementById(scopeId)
      ?.querySelector('[data-number-invalid="true"]');
    if (dirty || invalid) setConfirming({ next });
    else (next ?? onClose)();
  }
  return {
    close: () => ask(),
    leave: (next: () => void) => ask(next),
    discardConfirmation: confirming ? (
      <DiscardConfirmation
        onContinue={() => setConfirming(null)}
        onDiscard={() => {
          if (!blocked) (confirming.next ?? onClose)();
        }}
      />
    ) : null,
  };
}

function DiscardConfirmation({
  onContinue,
  onDiscard,
}: {
  onContinue(): void;
  onDiscard(): void;
}) {
  const { t } = useI18n();
  return (
    <Modal
      title={t("Bỏ thay đổi?")}
      size="confirm"
      onClose={onContinue}
      footer={
        <>
          <button
            type="button"
            className="expense-secondary"
            onClick={onContinue}
          >
            {t("Tiếp tục nhập")}
          </button>
          <button
            type="button"
            className="expense-primary expense-danger"
            onClick={onDiscard}
          >
            {t("Bỏ thay đổi")}
          </button>
        </>
      }
    >
      <p>{t("Nội dung chưa lưu sẽ bị bỏ.")}</p>
    </Modal>
  );
}
