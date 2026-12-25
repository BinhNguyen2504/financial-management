"use client";
import { LocalizedInput } from "@/components/localized-input";
import { MonthYearSelect } from "@/components/month-year-select";
import { formatDate } from "@/i18n/format";

import { decimalLabel } from "@/components/dialog-content";

import { MoneyHint } from "@/components/money-hint";

import { normalizeInteger } from "@/lib/form-values";

import { type ReactNode } from "react";
import { type useSavingsEditor } from "./use-savings-editor";

export function SavingsEditorFields({
  controller,
}: {
  controller: ReturnType<typeof useSavingsEditor>;
}) {
  const {
    fieldErrors,
    hidden,
    f,
    busy,
    set,
    view,
    tr,
    categories,
    addsTo,
    setAllocations,
    uncertain,
    mode,
    localizedKindNames,
    names,
    selectedCategory,
    localizedTransactionNames,
    localizedTransactionHints,
    transactionKinds,
    changeCategory,
    changeTransactionKind,
    txKind,
    hasAmount,
    hasContract,
    inventory,
    opensContract,
    hasWallet,
    hasCharges,
    saleQuantity,
    setSaleQuantity,
    suggestLots,
    saleLots,
    locale,
    allocations,
    setPreview,
    old,
  } = controller;
  function input(
    key: string,
    label: string,
    type = "text",
    secret = false,
    required = true,
    help?: string,
  ) {
    if (type === "month")
      return (
        <MonthYearSelect
          key={key}
          label={label}
          value={f[key]}
          id={`savings-field-${key}`}
          name={key}
          onChange={(value) => set(key, value)}
          disabled={busy}
          required={required}
          invalid={!!fieldErrors[key]}
          describedBy={fieldErrors[key] ? `savings-error-${key}` : undefined}
        >
          {fieldErrors[key] && (
            <small id={`savings-error-${key}`} className="field-error">
              {tr(fieldErrors[key])}
            </small>
          )}
        </MonthYearSelect>
      );
    return (
      <label key={key} htmlFor={`savings-field-${key}`}>
        {label}
        {required && (
          <span className="required-mark" aria-hidden="true">
            *
          </span>
        )}
        <LocalizedInput
          aria-label={label}
          id={`savings-field-${key}`}
          name={key}
          aria-invalid={!!fieldErrors[key]}
          aria-describedby={
            [
              secret && key !== "quantity" ? `savings-hint-${key}` : "",
              help ? `savings-help-${key}` : "",
              fieldErrors[key] ? `savings-error-${key}` : "",
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
          type={secret && hidden ? "password" : type}
          inputMode={secret ? "decimal" : undefined}
          value={secret && hidden ? "••••••" : f[key]}
          disabled={busy || (secret && hidden)}
          numberKind={
            secret ? (key === "quantity" ? "decimal" : "integer") : undefined
          }
          onValueChange={(value) => set(key, value)}
          onBlur={() => {
            if (secret && key !== "quantity")
              set(key, normalizeInteger(f[key]));
          }}
          required={required}
          autoComplete="off"
          max={
            type === "date" && !["maturity"].includes(key)
              ? view.today
              : undefined
          }
        />
        {secret && key !== "quantity" && (
          <MoneyHint id={`savings-hint-${key}`} value={f[key]} />
        )}
        {help && (
          <small id={`savings-help-${key}`} className="expense-muted">
            {help}
          </small>
        )}
        {fieldErrors[key] && (
          <small id={`savings-error-${key}`} className="field-error">
            {tr(fieldErrors[key])}
          </small>
        )}
      </label>
    );
  }
  function select(
    key: string,
    label: string,
    options: ReactNode,
    onChange: (value: string) => void = (value) => set(key, value),
    help?: string,
  ) {
    return (
      <label>
        {label}
        <span className="required-mark" aria-hidden="true">
          *
        </span>
        <select
          id={`savings-field-${key}`}
          required
          aria-invalid={!!fieldErrors[key]}
          aria-describedby={
            [
              help ? `savings-help-${key}` : "",
              fieldErrors[key] ? `savings-error-${key}` : "",
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
          aria-label={label}
          value={f[key]}
          onChange={(e) => onChange(e.target.value)}
          disabled={busy}
        >
          {options}
        </select>
        {help && (
          <small id={`savings-help-${key}`} className="expense-muted">
            {help}
          </small>
        )}
        {fieldErrors[key] && (
          <small id={`savings-error-${key}`} className="field-error">
            {tr(fieldErrors[key])}
          </small>
        )}
      </label>
    );
  }
  return (
    <fieldset className="dialog-form-section" disabled={busy || uncertain}>
      <legend className={mode.type === "transaction" ? "sr-only" : undefined}>
        {tr("Thông tin cần nhập")}
      </legend>
      {["create", "configure"].includes(mode.type) && (
        <>
          {input("name", tr("Tên khoản tiết kiệm"))}
          {input("description", tr("Mô tả"), "text", false, false)}
          {select(
            "emoji",
            tr("Biểu tượng"),
            // A restored or earlier icon outside the preset list must stay selectable.
            [
              ...new Set([
                "🌱",
                "💰",
                "🏦",
                "🪙",
                "💛",
                "🏡",
                "✈️",
                "🎯",
                ...(f.emoji ? [f.emoji] : []),
              ]),
            ].map((v) => <option key={v}>{v}</option>),
          )}
          {mode.type === "create" && (
            <>
              {select(
                "kind",
                tr("Loại tài sản"),
                Object.entries(localizedKindNames).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                )),
              )}
              {f.kind === "gold" &&
                select(
                  "unit",
                  tr("Đơn vị vàng"),
                  <>
                    <option value="">{tr("Chọn đơn vị")}</option>
                    {["chỉ", "lượng/cây", "gram"].map((v) => (
                      <option key={v} value={v}>
                        {tr(v)}
                      </option>
                    ))}
                  </>,
                )}
            </>
          )}
        </>
      )}
      {mode.type === "create" &&
        f.kind === "cash" &&
        input(
          "opening",
          `${tr("Hiện đang có bao nhiêu?")} ${tr("(không bắt buộc)")}`,
          "text",
          true,
          false,
          tr(
            "Số tiền đang có trong khoản này. Được ghi là số dư mở đầu vào ngày 1 của tháng bắt đầu; để trống nếu bắt đầu từ 0.",
          ),
        )}
      {[
        "create",
        "configure",
        "archive",
        "restore",
        "close",
        "reopen",
      ].includes(mode.type) &&
        input(
          "month",
          mode.type === "create" ? tr("Tháng bắt đầu") : tr("Tháng hiệu lực"),
          "month",
        )}
      {mode.type === "archive" && (
        <p className="expense-notice">
          {tr(
            "Chỉ lưu trữ sau khi xử lý hết tiền, vàng và sổ tiền gửi. Chọn tháng sau lần giao dịch cuối; lịch sử và báo cáo vẫn được giữ.",
          )}
        </p>
      )}
      {mode.type === "reopen" && (
        <p className="expense-notice">
          {tr(
            "Tháng được chọn và các tháng đã chốt sau đó sẽ cần chốt lại. Bản chốt cũ vẫn được giữ.",
          )}
        </p>
      )}
      {mode.type === "close" && (
        <label className="savings-check">
          <input
            type="checkbox"
            checked={f.acceptStalePrices === "true"}
            onChange={(e) => set("acceptStalePrices", String(e.target.checked))}
          />
          {tr("Chấp nhận giá vàng mang từ tháng trước")}
        </label>
      )}
      {mode.type === "price" && (
        <>
          {select(
            "categoryId",
            tr("Khoản vàng"),
            <>
              <option value="">{tr("Chọn khoản tiết kiệm")}</option>
              {categories
                .filter((c) => c.kind === "gold")
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {names(c)} · {tr(c.unit ?? "")}
                  </option>
                ))}
            </>,
          )}
          {input("date", tr("Ngày giá"), "date")}
          {input(
            "unitPrice",
            tr("Giá bán lại dự kiến (VND/{0})", {
              0: tr(selectedCategory?.unit ?? "đơn vị"),
            }),
            "text",
            true,
          )}
        </>
      )}
      {mode.type === "transaction" && (
        <>
          {select(
            "categoryId",
            tr("Khoản tiết kiệm"),
            <>
              <option value="">{tr("Chọn khoản tiết kiệm")}</option>
              {(addsTo
                ? categories.filter((c) => addsTo.includes(c.id))
                : categories
              ).map((c) => (
                <option key={c.id} value={c.id}>
                  {names(c)}
                </option>
              ))}
            </>,
            changeCategory,
          )}
          {!addsTo &&
            select(
              "transactionKind",
              tr("Loại giao dịch"),
              transactionKinds.map((k) => (
                <option key={k} value={k}>
                  {localizedTransactionNames[k]}
                </option>
              )),
              changeTransactionKind,
              localizedTransactionHints[txKind],
            )}
          {hasAmount &&
            input(
              "amount",
              txKind === "openingGold"
                ? tr("Giá vốn mở đầu (VND)")
                : txKind === "withdrawDeposit"
                  ? tr("Gốc rút (VND)")
                  : tr("Số tiền (VND)"),
              "text",
              true,
              true,
              txKind === "openingGold"
                ? tr(
                    "Tổng giá vốn của toàn bộ số vàng mở đầu. Ví dụ: 7 chỉ có tổng giá vốn 79.400.000đ thì nhập 79.400.000.",
                  )
                : undefined,
            )}
          {["openingGold", "buyGold"].includes(txKind) &&
            input(
              "quantity",
              tr("Số lượng ({0})", {
                0: tr(selectedCategory?.unit ?? "đơn vị"),
              }),
              "text",
              true,
            )}
          {["openingGold", "buyGold", "sellGold"].includes(txKind) &&
            input(
              "unitPrice",
              tr(
                txKind === "buyGold"
                  ? "Giá mua (VND/{0})"
                  : txKind === "sellGold"
                    ? "Giá bán (VND/{0})"
                    : "Giá bán lại dự kiến (VND/{0})",
                { 0: tr(selectedCategory?.unit ?? "đơn vị") },
              ),
              "text",
              true,
              true,
              txKind === "openingGold"
                ? tr(
                    "Giá dự kiến nhận được khi bán 1 {0} tại ngày ghi nhận; dùng để định giá số vàng đang giữ, không phải tổng giá vốn.",
                    { 0: tr(selectedCategory?.unit ?? "đơn vị") },
                  )
                : undefined,
            )}
          {input("date", tr("Ngày giao dịch"), "date")}
          {hasContract &&
            select(
              "contractId",
              tr("Sổ tiền gửi"),
              <>
                <option value="">{tr("Chọn sổ")}</option>
                {inventory.contracts
                  .filter((c) => c.categoryId === f.categoryId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} · {c.opened}
                    </option>
                  ))}
              </>,
            )}
          {opensContract && (
            <>
              {input("name", tr("Tên sổ"))}
              {input("maturity", tr("Ngày đáo hạn"), "date")}
              {input("term", tr("Kỳ hạn / ghi chú sổ"), "text", false, false)}
            </>
          )}
          {["withdrawDeposit", "rollover"].includes(txKind) &&
            input("interest", tr("Lãi thực nhận (VND)"), "text", true)}
          {txKind === "rollover" &&
            input(
              "reinvestInterest",
              tr("Lãi nhập sổ mới (VND)"),
              "text",
              true,
            )}
          {txKind === "interest" &&
            select(
              "capitalize",
              tr("Cách nhận lãi"),
              <>
                <option value="true">{tr("Nhập gốc sổ hiện tại")}</option>
                <option value="false">{tr("Nhận tiền")}</option>
              </>,
            )}
          {hasWallet &&
            !(txKind === "interest" && f.capitalize === "true") &&
            select(
              "cashCategoryId",
              ["buyGold", "openDeposit"].includes(txKind)
                ? tr("Nguồn tiền")
                : tr("Ví nhận tiền"),
              <>
                <option value="">
                  {txKind === "transfer"
                    ? tr("Chọn ví nhận")
                    : tr("Bên ngoài Tiết kiệm")}
                </option>
                {categories
                  .filter((c) => c.kind === "cash" && c.id !== f.categoryId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {names(c)}
                    </option>
                  ))}
              </>,
            )}
          {hasCharges && (
            <fieldset className="dialog-form-section">
              <legend>{tr("Phí và thuế")}</legend>
              <div className="savings-form-grid">
                {input("fee", tr("Phí (VND)"), "text", true)}
                {input("tax", tr("Thuế (VND)"), "text", true)}
              </div>
            </fieldset>
          )}
          {txKind === "sellGold" && (
            <fieldset>
              <legend>{tr("Chọn đợt mua để bán · ưu tiên đợt cũ nhất")}</legend>
              <label>
                {tr("Tổng lượng muốn bán (để gợi ý)")}
                <LocalizedInput
                  numberKind="decimal"
                  type={hidden ? "password" : "text"}
                  inputMode="decimal"
                  disabled={hidden || busy}
                  value={hidden ? "••••••" : saleQuantity}
                  onValueChange={setSaleQuantity}
                />
              </label>
              <button
                type="button"
                className="expense-secondary"
                disabled={hidden || busy || !saleQuantity}
                onClick={suggestLots}
              >
                {tr("Gợi ý theo đợt cũ nhất")}
              </button>
              {saleLots.map((l) => (
                <label key={l.id}>
                  {tr("Đợt")} {formatDate(l.date!, locale)} {tr("· còn")}{" "}
                  {hidden ? "••••••" : decimalLabel(l.quantity, locale)}{" "}
                  {tr(selectedCategory?.unit ?? "")}
                  <LocalizedInput
                    numberKind="decimal"
                    aria-label={tr("Lượng bán đợt {0} {1}", {
                      0: l.date,
                      1: l.id.slice(0, 4),
                    })}
                    type={hidden ? "password" : "text"}
                    inputMode="decimal"
                    disabled={busy || hidden}
                    value={hidden ? "••••••" : (allocations[l.id] ?? "")}
                    placeholder="0"
                    onValueChange={(value) => {
                      setAllocations((a) => ({
                        ...a,
                        [l.id]: value,
                      }));
                      setPreview(null);
                    }}
                  />
                </label>
              ))}
              <p className="expense-muted">
                {tr(
                  "Nhập lượng bán vào một hoặc nhiều đợt; để trống những đợt không bán.",
                )}
              </p>
            </fieldset>
          )}
          {input("note", tr("Ghi chú"), "text", false, false)}
        </>
      )}
      {(mode.type === "reopen" ||
        mode.type === "void" ||
        (old && mode.type === "transaction")) &&
        input("reason", tr("Lý do thay đổi"))}
    </fieldset>
  );
}
