"use client";
import { Save, TriangleAlert } from "lucide-react";
import { useEffect } from "react";
import { LoadingSpinner } from "@/components/loading";
import { JarVessel } from "@/components/jar-vessel";
import { Modal } from "@/components/modal";
import { records } from "@/components/record-choices";
import { PrivacyReveal, PrivacyScope } from "@/components/privacy";
import { jarEmoji } from "@/domain/expenses/emoji";
import type { ExpenseRow } from "@/domain/expenses/types";
import { Amount, ExpenseErrors } from "./editor-fields";
import { useQuickSpend } from "./use-quick-spend";

const steps = ["20000", "50000", "100000"];

type Props = Parameters<typeof useQuickSpend>[0] & {
  /** Opened as "record something": the other kinds are one tap away. */
  switchable?: boolean;
};

export function QuickSpendDialog(props: Props) {
  return (
    <PrivacyScope>
      <QuickSpendForm {...props} />
    </PrivacyScope>
  );
}
function QuickSpendForm({ switchable, ...props }: Props) {
  const {
    tr,
    money,
    hidden,
    formId,
    choices,
    others,
    row,
    fixed,
    jarId,
    setJarId,
    mode,
    canTypeBalance,
    setMode,
    value,
    setValue,
    add,
    thousands,
    canAddThousands,
    note,
    setNote,
    entered,
    amount,
    before,
    after,
    jar,
    shortfall,
    funds,
    busy,
    waiting,
    uncertain,
    conflict,
    error,
    fieldErrors,
    submit,
    refresh,
    close,
    leave,
    discardConfirmation,
  } = useQuickSpend(props);
  const name = (item: ExpenseRow) =>
    `${jarEmoji(item.name, item.kind, item.emoji)} ${item.name}`;
  const balance = mode === "balance";
  const over = !balance && !!shortfall;
  const options = (kind: ExpenseRow["kind"], label: string) => {
    const items = others.filter((item) => item.kind === kind);
    return (
      items.length > 0 && (
        <optgroup label={label}>
          {items.map((item) => (
            <option key={item.jarId} value={item.jarId}>
              {name(item)}
            </option>
          ))}
        </optgroup>
      )
    );
  };
  // The next purchase starts where the last one did. Touch keeps the keyboard
  // closed, as when the form opens.
  useEffect(() => {
    if (entered && window.matchMedia("(pointer: fine)").matches)
      document.getElementById("expense-field-amount")?.focus();
  }, [entered]);
  return (
    <>
      <Modal
        title={balance ? tr("Cập nhật số còn lại") : tr("Vừa chi")}
        description={fixed && row ? name(row) : undefined}
        size="confirm"
        startInField
        busy={busy || uncertain}
        onClose={close}
        footer={
          <>
            <button
              type="button"
              className="expense-secondary"
              disabled={busy || uncertain}
              onClick={close}
            >
              {entered ? tr("Xong") : tr("Hủy")}
            </button>
            {!fixed && !balance && !over && !uncertain && (
              <button
                type="button"
                className="expense-secondary quick-again"
                disabled={busy || waiting || conflict || hidden}
                onClick={() => void submit(undefined, true)}
              >
                {tr("Lưu và ghi tiếp")}
              </button>
            )}
            <button
              form={formId}
              className="expense-primary"
              aria-busy={busy || waiting}
              disabled={busy || waiting || conflict || hidden}
            >
              {busy || waiting ? (
                <LoadingSpinner />
              ) : (
                <Save size={17} aria-hidden="true" />
              )}
              {busy
                ? tr("Đang lưu…")
                : uncertain
                  ? tr("Xác nhận lưu")
                  : over
                    ? tr("Vẫn ghi, vượt {0}", { 0: money(shortfall) })
                    : tr("Lưu")}
            </button>
          </>
        }
      >
        <form
          id={formId}
          className="expense-form quick-spend"
          noValidate
          onSubmit={submit}
        >
          {switchable && (
            <nav className="record-kinds" aria-label={tr("Bạn muốn ghi gì?")}>
              {records.map((item, index) =>
                index === 0 ? (
                  <span key={item.href} aria-current="true">
                    {tr(item.title)}
                  </span>
                ) : (
                  <button
                    type="button"
                    key={item.href}
                    disabled={busy || uncertain}
                    onClick={() => leave(item.href)}
                  >
                    {tr(item.title)}
                  </button>
                ),
              )}
            </nav>
          )}
          <PrivacyReveal />
          <fieldset
            className="quick-spend-fields"
            disabled={busy || uncertain || waiting}
            aria-label={tr("Thông tin cần nhập")}
          >
            <ExpenseErrors.Provider value={fieldErrors}>
              <Amount
                key={mode}
                label={
                  balance
                    ? tr("Hiện còn bao nhiêu trong hũ?")
                    : tr("Bạn vừa chi bao nhiêu?")
                }
                value={value}
                onChange={setValue}
              />
            </ExpenseErrors.Provider>
            <div aria-live="polite">
              {over && (
                <p className="expense-notice is-caution">
                  <TriangleAlert size={18} aria-hidden="true" />
                  <span>
                    {tr(
                      "Bạn chi nhiều hơn số đang có. Phần thiếu {0} được ghi là tiền bỏ thêm vào hũ, nên hũ về 0.",
                      { 0: money(shortfall) },
                    )}
                  </span>
                </p>
              )}
            </div>
            {!balance && !hidden && (
              <div
                className="quick-spend-steps"
                role="group"
                aria-label={tr("Cộng nhanh")}
              >
                <button
                  type="button"
                  aria-label={tr("Thêm 000 vào số đang nhập")}
                  disabled={!canAddThousands}
                  onClick={thousands}
                >
                  000
                </button>
                {steps.map((step) => (
                  <button
                    type="button"
                    key={step}
                    aria-label={`+${money(step)}`}
                    onClick={() => add(step)}
                  >
                    +{money(step).replace(/\s*₫\s*/, "")}
                  </button>
                ))}
              </div>
            )}
            {!fixed && (
              <fieldset
                className="quick-jars"
                aria-describedby={
                  fieldErrors.jar ? "quick-jar-error" : undefined
                }
              >
                <legend>{tr("Chi từ hũ nào?")}</legend>
                <div className="quick-jar-choices">
                  {choices.map((item, index) => (
                    <label key={item.jarId}>
                      <input
                        type="radio"
                        name="quick-jar"
                        id={index === 0 ? "quick-jar" : undefined}
                        checked={item.jarId === jarId}
                        onChange={() => setJarId(item.jarId)}
                      />
                      <span>{name(item)}</span>
                    </label>
                  ))}
                </div>
                {others.length > 0 && (
                  <select
                    id="quick-jar-other"
                    aria-label={tr("Hũ khác")}
                    data-chosen={
                      others.some((item) => item.jarId === jarId) || undefined
                    }
                    value={
                      others.some((item) => item.jarId === jarId) ? jarId : ""
                    }
                    onChange={(event) =>
                      event.target.value && setJarId(event.target.value)
                    }
                  >
                    <option value="">
                      {tr("Hũ khác ({0})", { 0: others.length })}
                    </option>
                    {options("monthly", tr("Chi trong tháng"))}
                    {options("accumulation", tr("Tích lũy"))}
                  </select>
                )}
                {fieldErrors.jar && (
                  <small id="quick-jar-error" className="field-error">
                    {fieldErrors.jar}
                  </small>
                )}
              </fieldset>
            )}
            {row && before !== null && jar && (
              <div className="quick-spend-outcome">
                <JarVessel level={jar.level} low={over || jar.low}>
                  {jarEmoji(row.name, row.kind, row.emoji)}
                </JarVessel>
                <dl className="quick-spend-result">
                  <div>
                    <dt>{tr("Còn trong hũ")}</dt>
                    <dd>
                      {balance
                        ? money(amount || before)
                        : after === null
                          ? "—"
                          : money(after)}
                    </dd>
                  </div>
                  <div>
                    <dt>{tr("Trước đó")}</dt>
                    <dd>{money(before)}</dd>
                  </div>
                </dl>
              </div>
            )}
            {!balance && funds && (
              <p className="expense-notice">
                {tr(
                  "Hũ chưa được bỏ tiền tháng này. Khi lưu, ứng dụng ghi luôn là đã bỏ {0} vào hũ.",
                  { 0: money(funds) },
                )}
              </p>
            )}
            {!balance && (
              <label className="quick-note">
                <span>
                  {tr("Ghi chú")} <small>{tr("(không bắt buộc)")}</small>
                </span>
                <input
                  value={note}
                  maxLength={200}
                  autoComplete="off"
                  placeholder={tr("Ví dụ: cơm trưa")}
                  onChange={(event) => setNote(event.target.value)}
                />
              </label>
            )}
            {canTypeBalance && (
              <button
                type="button"
                className="quick-spend-switch"
                onClick={() => setMode(balance ? "spend" : "balance")}
              >
                {balance
                  ? tr("Tôi nhớ số vừa chi")
                  : tr("Tôi chỉ biết số còn lại")}
              </button>
            )}
          </fieldset>
          {error && (
            <p role="alert" className="expense-error">
              {tr(error)}
            </p>
          )}
          {conflict && (
            <button
              type="button"
              className="expense-secondary"
              disabled={busy}
              onClick={refresh}
            >
              {tr("Tải dữ liệu mới, giữ nội dung đang nhập")}
            </button>
          )}
        </form>
      </Modal>
      {discardConfirmation}
    </>
  );
}
