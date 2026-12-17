"use client";
import { MonthYearSelect } from "@/components/month-year-select";
import { LocalizedInput } from "@/components/localized-input";

import { MoneyHint } from "@/components/money-hint";

import { formatMonth as monthName } from "@/i18n/format";

import { normalizeInteger } from "@/lib/form-values";

import { type useIncomeEditor } from "./use-income-editor";

export function IncomeEditorFields({
  controller,
}: {
  controller: ReturnType<typeof useIncomeEditor>;
}) {
  const {
    fieldErrors,
    tr,
    busy,
    uncertain,
    initialRow,
    locale,
    deleting,
    mode,
    config,
    money,
    hasName,
    hasReceiveDay,
    receiveDay,
    setReceiveDay,
    name,
    setName,
    description,
    setDescription,
    needsPreview,
    hasAmount,
    hasFirstAmount,
    today,
    period,
    setPeriod,
    hidden,
    amount,
    setAmount,
    note,
    setNote,
  } = controller;
  const fieldError = (key: string) =>
    fieldErrors[key] ? (
      <span className="expense-error" id={`income-error-${key}`}>
        {tr(fieldErrors[key])}
      </span>
    ) : null;
  const descriptionField = hasName && (
    <label>
      {tr("Mô tả (tùy chọn)")}
      <textarea
        maxLength={1000}
        value={description}
        disabled={busy}
        onChange={(e) => setDescription(e.target.value)}
      />
    </label>
  );
  return (
    <fieldset className="dialog-form-section" disabled={busy || uncertain}>
      <legend>{tr("Thông tin thu nhập")}</legend>
      {initialRow && (
        <p>
          <strong>{initialRow.name}</strong> ·{" "}
          {monthName(initialRow.month, locale)}
        </p>
      )}
      {deleting ? (
        <p className="expense-notice">
          {mode.type === "deleteCategory"
            ? tr(
                "Xóa nguồn thu “{0}”? Nguồn thu hiện không còn số thu ở bất kỳ tháng nào. Lịch sử thay đổi vẫn được giữ.",
                { 0: config?.name },
              )
            : tr(
                "Xóa số thu {0} của {1}? Tổng đã ghi nhận sẽ được tính lại. Lịch sử thay đổi vẫn được giữ.",
                {
                  0: money(initialRow!.amount!),
                  1: monthName(initialRow!.month, locale),
                },
              )}
        </p>
      ) : (
        <>
          {hasName && (
            <label>
              {tr("Tên")}
              <span className="required-mark" aria-hidden="true">
                *
              </span>
              <input
                aria-label={tr("Tên")}
                id="income-field-name"
                required
                maxLength={100}
                value={name}
                disabled={busy}
                aria-invalid={!!fieldErrors.name}
                aria-describedby={
                  fieldErrors.name ? "income-error-name" : undefined
                }
                onChange={(e) => setName(e.target.value)}
              />
              {fieldError("name")}
            </label>
          )}
          {hasFirstAmount && (
            <label>
              {tr("Số tiền đã nhận · {0} (tùy chọn)", {
                0: monthName(period, locale),
              })}
              <LocalizedInput
                id="income-field-amount"
                inputMode="numeric"
                maxLength={40}
                value={amount}
                disabled={busy}
                aria-invalid={!!fieldErrors.amount}
                aria-describedby={`income-hint-amount income-hint-first-amount${fieldErrors.amount ? " income-error-amount" : ""}`}
                numberKind="integer"
                onValueChange={setAmount}
                onBlur={() => setAmount(normalizeInteger(amount))}
              />
              <MoneyHint id="income-hint-amount" value={amount} />
              {fieldError("amount")}
              <span className="expense-muted" id="income-hint-first-amount">
                {tr("Để trống nếu bạn chưa nhận tiền tháng này.")}
              </span>
            </label>
          )}
          {mode.type !== "create" && descriptionField}
          {hasReceiveDay && (
            <label>
              {tr("Ngày nhận tiền hằng tháng")}
              <select
                id="income-field-receiveDay"
                value={receiveDay}
                disabled={busy}
                aria-invalid={!!fieldErrors.receiveDay}
                aria-describedby={
                  fieldErrors.receiveDay
                    ? "income-error-receiveDay"
                    : "income-receive-day-hint"
                }
                onChange={(e) => setReceiveDay(e.target.value)}
              >
                {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                  <option key={day} value={day}>
                    {tr("Ngày {0}", { 0: day })}
                  </option>
                ))}
              </select>
              {fieldError("receiveDay")}
              <span className="expense-muted" id="income-receive-day-hint">
                {tr(
                  "Chỉ nhắc nhập từ ngày này trở đi. Ngày 29–31 tính là ngày cuối tháng ở tháng ngắn hơn.",
                )}
              </span>
            </label>
          )}
          <MonthYearSelect
            label={
              mode.type === "create"
                ? tr("Tháng bắt đầu")
                : needsPreview
                  ? tr("Tháng hiệu lực")
                  : tr("Tháng")
            }
            id={
              mode.type === "create"
                ? "income-field-start"
                : "income-field-month"
            }
            invalid={!!(fieldErrors.month || fieldErrors.start)}
            describedBy={
              fieldErrors.start
                ? "income-error-start"
                : fieldErrors.month
                  ? "income-error-month"
                  : undefined
            }
            required
            min={"category" in mode ? mode.category.start : "2000-01"}
            max={hasAmount ? today.slice(0, 7) : "2099-12"}
            value={period}
            disabled={busy || mode.type === "monthly"}
            onChange={setPeriod}
          >
            {fieldError("month")}
            {fieldError("start")}
          </MonthYearSelect>
          {hasAmount && (
            <label>
              {tr("Số tiền thực nhận (VND)")}
              <span className="required-mark" aria-hidden="true">
                *
              </span>
              {hidden ? (
                <input
                  aria-label={tr("Số tiền thực nhận (VND)")}
                  id="income-field-amount"
                  value="••••••"
                  readOnly
                  autoComplete="off"
                />
              ) : (
                <LocalizedInput
                  aria-label={tr("Số tiền thực nhận (VND)")}
                  id="income-field-amount"
                  required
                  inputMode="numeric"
                  maxLength={40}
                  value={amount}
                  disabled={busy}
                  aria-invalid={!!fieldErrors.amount}
                  aria-describedby={`income-hint-amount${fieldErrors.amount ? " income-error-amount" : ""}`}
                  numberKind="integer"
                  onValueChange={setAmount}
                  onBlur={() => setAmount(normalizeInteger(amount))}
                />
              )}
              <MoneyHint id="income-hint-amount" value={amount} />
              {fieldError("amount")}
            </label>
          )}
          {mode.type === "create" && descriptionField}
          {mode.type === "monthly" && (
            <label>
              {tr("Ghi chú (tùy chọn)")}
              <textarea
                maxLength={1000}
                value={note}
                disabled={busy}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
          )}
          {mode.type === "stop" && (
            <p className="expense-notice">
              {tr("Ngừng “")}
              {config?.name}
              {tr(
                "” từ tháng hiệu lực, gồm các năm sau. Số thu đã ghi vẫn được giữ và có thể sửa.",
              )}
            </p>
          )}
        </>
      )}
    </fieldset>
  );
}
