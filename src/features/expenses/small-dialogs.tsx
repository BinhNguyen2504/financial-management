"use client";
import { Save, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { useDiscardChanges } from "@/components/discard-changes";
import { LoadingSpinner } from "@/components/loading";
import { Modal } from "@/components/modal";
import { useMoney } from "@/components/privacy";
import { useToast } from "@/components/toast";
import { fixedJarsChosen, isFixedJar } from "@/domain/expenses/daily";
import { jarEmoji } from "@/domain/expenses/emoji";
import type { Purchase } from "@/domain/expenses/purchases";
import type { ExpenseView } from "@/domain/expenses/types";
import { formatDate } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import { useOneCommand } from "./use-one-command";

type Shared = {
  view: ExpenseView;
  onClose: () => void;
  onSaved: (view?: ExpenseView) => Promise<void>;
  onReload: () => Promise<ExpenseView>;
};

/** Asks before a monthly jar's purchase is taken back, and says what changes. */
export function RemovePurchaseDialog({
  purchase,
  name,
  onClose,
  ...shared
}: Shared & { purchase: Purchase; name: string }) {
  const { t: tr, locale } = useI18n("expenses");
  const money = useMoney();
  const toast = useToast();
  const { busy, uncertain, error, save, notice, keepUnconfirmed } =
    useOneCommand({ ...shared, what: tr("Xóa khoản chi") + ` · ${name}` });
  const close = () => {
    keepUnconfirmed?.();
    onClose();
  };
  return (
    <Modal
      title={tr("Xóa khoản chi này?")}
      size="confirm"
      busy={busy}
      notice={notice}
      onClose={close}
      footer={
        <>
          <button
            type="button"
            className="expense-secondary"
            disabled={busy}
            onClick={close}
          >
            {uncertain ? tr("Kiểm tra sau") : tr("Giữ lại")}
          </button>
          <button
            type="button"
            className="expense-primary expense-danger"
            aria-busy={busy}
            disabled={busy}
            onClick={() =>
              void save(
                { type: "undoQuickSpend", entry: purchase.entry! },
                () =>
                  toast(
                    "success",
                    tr("Đã xóa khoản chi khỏi hũ {0}.", { 0: name }),
                  ),
              )
            }
          >
            {busy ? (
              <LoadingSpinner />
            ) : (
              <Trash2 size={18} aria-hidden="true" />
            )}
            {uncertain ? tr("Xác nhận lại") : tr("Xóa khoản chi")}
          </button>
        </>
      }
    >
      <p>
        <strong>{money(purchase.amount)}</strong> · {name} ·{" "}
        {formatDate(purchase.date, locale)}
        {purchase.note && ` · ${purchase.note}`}
      </p>
      <p className="expense-muted">
        {tr("Số còn lại của hũ được tính lại như chưa có khoản này.")}
      </p>
      {error && (
        <p role="alert" className="expense-error">
          {tr(error)}
        </p>
      )}
    </Modal>
  );
}

/** Which monthly jars hold regular bills, so the daily figure can skip them. */
export function FixedJarsDialog({ onClose, ...shared }: Shared) {
  const { t: tr } = useI18n("expenses");
  const money = useMoney();
  const toast = useToast();
  const formId = useId();
  const { view } = shared;
  const { busy, uncertain, error, save, notice, keepUnconfirmed } =
    useOneCommand({ ...shared, what: tr("Chọn hũ cố định") });
  const jars = view.book?.jars ?? [];
  const rows = view.rows.filter(
    (row) =>
      row.month === view.today.slice(0, 7) &&
      row.kind === "monthly" &&
      row.active,
  );
  const stored = () =>
    jars.filter((j) => !j.deleted && isFixedJar(j)).map((j) => j.id);
  const version = view.book?.version;
  const [based, setBased] = useState(version);
  const [initial, setInitial] = useState(stored);
  const [chosen, setChosen] = useState(initial);
  // Saved elsewhere meanwhile: show those marks, with this screen's own taps.
  if (based !== version && !busy && !uncertain) {
    const fresh = stored();
    const tapped = [...new Set([...initial, ...chosen])].filter(
      (id) => initial.includes(id) !== chosen.includes(id),
    );
    setBased(version);
    setInitial(fresh);
    setChosen([
      ...fresh.filter((id) => !tapped.includes(id)),
      ...tapped.filter((id) => !fresh.includes(id)),
    ]);
  }
  const same =
    chosen.length === initial.length &&
    chosen.every((id) => initial.includes(id));
  const { close, discardConfirmation } = useDiscardChanges(
    !same,
    busy,
    onClose,
    formId,
    keepUnconfirmed,
  );
  return (
    <>
      <Modal
        title={tr("Hũ nào là khoản cố định?")}
        size="confirm"
        busy={busy}
        notice={notice}
        onClose={close}
        footer={
          <>
            <button
              type="button"
              className="expense-secondary"
              disabled={busy}
              onClick={close}
            >
              {uncertain ? tr("Kiểm tra sau") : tr("Hủy")}
            </button>
            <button
              form={formId}
              className="expense-primary"
              aria-busy={busy}
              // Choosing none is an answer too, the first time.
              disabled={busy || (same && fixedJarsChosen(jars) && !uncertain)}
            >
              {busy ? (
                <LoadingSpinner />
              ) : (
                <Save size={18} aria-hidden="true" />
              )}
              {uncertain ? tr("Xác nhận lưu") : tr("Lưu")}
            </button>
          </>
        }
      >
        <form
          id={formId}
          className="expense-form"
          onSubmit={(event) => {
            event.preventDefault();
            void save({ type: "setFixedJars", jarIds: chosen }, () =>
              toast("success", tr("Đã lưu các hũ cố định.")),
            );
          }}
        >
          <p>
            {tr(
              "Chọn các hũ như tiền nhà, điện, internet. Tiền trong đó đã có chỗ dùng nên không tính vào số còn được tiêu mỗi ngày.",
            )}
          </p>
          <fieldset
            className="fixed-jars"
            disabled={busy || uncertain}
            aria-label={tr("Các hũ chi trong tháng")}
          >
            {rows.map((row) => (
              <label key={row.jarId}>
                <input
                  type="checkbox"
                  checked={chosen.includes(row.jarId)}
                  onChange={(event) =>
                    setChosen(
                      event.target.checked
                        ? [...chosen, row.jarId]
                        : chosen.filter((id) => id !== row.jarId),
                    )
                  }
                />
                <span>
                  <span aria-hidden="true">
                    {jarEmoji(row.name, row.kind, row.emoji)}{" "}
                  </span>
                  {row.name}
                </span>
                <span>{money(row.target)}</span>
              </label>
            ))}
          </fieldset>
          {!rows.length && (
            <p className="expense-notice">
              {tr("Chưa có hũ chi trong tháng nào.")}
            </p>
          )}
          {error && (
            <p role="alert" className="expense-error">
              {tr(error)}
            </p>
          )}
        </form>
      </Modal>
      {discardConfirmation}
    </>
  );
}
