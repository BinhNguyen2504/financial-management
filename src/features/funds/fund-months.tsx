"use client";
import { LocalizedInput } from "@/components/localized-input";
import { targetAmount } from "@/domain/funds/engine";
import { multiplierSchema, type FundId } from "@/domain/funds/schema";
import { fundNames } from "./content";
import type { useFundEditor } from "./use-fund-editor";

const presets = ["3", "6", "9"];

/** How many months each fund should cover, with the amount that choice means. */
export function FundMonths({
  controller,
}: {
  controller: ReturnType<typeof useFundEditor>;
}) {
  const {
    tr,
    money,
    livingTotal,
    multipliers,
    setMonths,
    usedFunds,
    setUsed,
    customMonths,
    setCustomMonths,
    fieldErrors,
    fieldId,
    id,
  } = controller;
  const errorOf = (fund: FundId) =>
    fieldErrors[`multipliers.${fund}`] ?? fieldErrors[fund];
  const target = (fund: FundId) =>
    multiplierSchema.safeParse(multipliers[fund]).success && livingTotal !== "0"
      ? targetAmount(livingTotal, multipliers[fund])
      : null;
  const result = (fund: FundId) => {
    const amount = target(fund);
    return (
      amount && (
        <p className="fund-months-result" role="status">
          {tr("Cần {0}", { 0: money(amount) })}{" "}
          <small>
            {tr("{0} tháng × {1}", {
              0: multipliers[fund].replace(".", ","),
              1: money(livingTotal),
            })}
          </small>
        </p>
      )
    );
  };
  const monthsInput = (fund: FundId) => {
    const key = `multipliers.${fund}`,
      error = errorOf(fund),
      label = tr("Số tháng của {0}", { 0: tr(fundNames[fund]) });
    return (
      <div className="fund-field">
        <label htmlFor={fieldId(key)}>{label}</label>
        <LocalizedInput
          id={fieldId(key)}
          numberKind="decimal"
          precision={2}
          inputMode="decimal"
          autoComplete="off"
          value={multipliers[fund]}
          onValueChange={(value) => setMonths(fund, value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${fieldId(key)}-error` : undefined}
        />
      </div>
    );
  };
  const errorText = (fund: FundId) =>
    errorOf(fund) && (
      <small
        id={`${fieldId(`multipliers.${fund}`)}-error`}
        className="fund-field-error"
      >
        {tr(errorOf(fund))}
      </small>
    );
  return (
    <>
      <fieldset className="fund-months">
        <legend>{tr("Muốn đủ sống mấy tháng?")}</legend>
        <p className="fund-note">
          {tr(
            "Đây là Quỹ khẩn cấp: tiền để sống tiếp khi mất thu nhập. Trang Báo cáo xem từ 6 tháng là tốt; 3 tháng là mốc đầu tiên nên đạt.",
          )}
        </p>
        <div className="fund-months-options">
          {[...presets, "custom"].map((value, index) => (
            <label key={value}>
              <input
                type="radio"
                name={`${id}-months`}
                id={
                  index === 0 && !customMonths
                    ? fieldId("multipliers.emergency")
                    : undefined
                }
                checked={
                  value === "custom"
                    ? customMonths
                    : !customMonths && multipliers.emergency === value
                }
                onChange={() => {
                  setCustomMonths(value === "custom");
                  if (value !== "custom") setMonths("emergency", value);
                }}
              />
              <span>
                {value === "custom"
                  ? tr("Khác")
                  : tr("{0} tháng", { 0: value })}
              </span>
            </label>
          ))}
        </div>
        {customMonths && monthsInput("emergency")}
        {errorText("emergency")}
        {result("emergency")}
      </fieldset>
      <fieldset className="fund-months">
        <legend>{tr("Thêm quỹ khác (không bắt buộc)")}</legend>
        <p className="fund-note">{tr("Bạn có thể bỏ qua và thêm sau.")}</p>
        {(["rainy_day", "sinking"] as const).map((fund) => (
          <div key={fund} className="fund-optional">
            <label className="fund-check">
              <input
                type="checkbox"
                checked={usedFunds[fund]}
                onChange={(e) => setUsed(fund, e.target.checked)}
              />
              <span>
                {tr(fundNames[fund])}
                <small>
                  {fund === "rainy_day"
                    ? tr("Cho việc bất ngờ nhỏ, như sửa xe.")
                    : tr("Cho khoản đã biết trước, như bảo dưỡng.")}
                </small>
              </span>
            </label>
            {usedFunds[fund] && (
              <>
                {monthsInput(fund)}
                {errorText(fund)}
                {result(fund)}
              </>
            )}
          </div>
        ))}
      </fieldset>
    </>
  );
}
