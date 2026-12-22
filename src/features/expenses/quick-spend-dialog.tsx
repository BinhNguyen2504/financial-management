"use client";
import { Save, TriangleAlert } from "lucide-react";
import { LoadingSpinner } from "@/components/loading";
import { Modal } from "@/components/modal";
import { PrivacyReveal, PrivacyScope } from "@/components/privacy";
import { jarEmoji } from "@/domain/expenses/emoji";
import type { ExpenseRow } from "@/domain/expenses/types";
import { Amount, ExpenseErrors } from "./editor-fields";
import { useQuickSpend } from "./use-quick-spend";

const steps = ["20000", "50000", "100000"];

export function QuickSpendDialog(props: Parameters<typeof useQuickSpend>[0]) {
  return (
    <PrivacyScope>
      <QuickSpendForm {...props} />
    </PrivacyScope>
  );
}
function QuickSpendForm(props: Parameters<typeof useQuickSpend>[0]) {
  const {
    tr,
    money,
    hidden,
    formId,
    jars,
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
    amount,
    before,
    after,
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
    discardConfirmation,
  } = useQuickSpend(props);
  const name = (item: ExpenseRow) =>
    `${jarEmoji(item.name, item.kind, item.emoji)} ${item.name}`;
  const balance = mode === "balance";
  const over = !balance && !!shortfall;
  const options = (kind: ExpenseRow["kind"]) =>
    jars
      .filter((item) => item.kind === kind)
      .map((item) => (
        <option key={item.jarId} value={item.jarId}>
          {name(item)}
        </option>
      ));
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
              {tr("Hủy")}
            </button>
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
          <PrivacyReveal />
          <fieldset
            className="quick-spend-fields"
            disabled={busy || uncertain || waiting}
            aria-label={tr("Thông tin cần nhập")}
          >
            {!fixed && (
              <label htmlFor="quick-jar">
                {tr("Chi từ hũ nào?")}
                <select
                  id="quick-jar"
                  value={jarId}
                  aria-invalid={!!fieldErrors.jar}
                  aria-describedby={
                    fieldErrors.jar ? "quick-jar-error" : undefined
                  }
                  onChange={(event) => setJarId(event.target.value)}
                >
                  <option value="">{tr("Chọn hũ")}</option>
                  <optgroup label={tr("Chi trong tháng")}>
                    {options("monthly")}
                  </optgroup>
                  <optgroup label={tr("Tích lũy")}>
                    {options("accumulation")}
                  </optgroup>
                </select>
                {fieldErrors.jar && (
                  <small id="quick-jar-error" className="field-error">
                    {fieldErrors.jar}
                  </small>
                )}
              </label>
            )}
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
                {steps.map((step) => (
                  <button type="button" key={step} onClick={() => add(step)}>
                    +{money(step)}
                  </button>
                ))}
              </div>
            )}
            {row && before !== null && (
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
            )}
            {!balance && funds && (
              <p className="expense-notice">
                {tr(
                  "Hũ chưa được bỏ tiền tháng này. Khi lưu, ứng dụng ghi luôn là đã bỏ {0} vào hũ.",
                  { 0: money(funds) },
                )}
              </p>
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
            {row?.kind === "monthly" && !balance && (
              <p className="expense-muted">
                {tr(
                  "Muốn xem lại từng lần ghi, mở hũ và chọn Lịch sử thay đổi.",
                )}
              </p>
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
