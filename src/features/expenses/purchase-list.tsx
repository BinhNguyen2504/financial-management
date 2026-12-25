"use client";
import { Pencil, Receipt, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { useMoney } from "@/components/privacy";
import { jarEmoji } from "@/domain/expenses/emoji";
import type { Purchase } from "@/domain/expenses/purchases";
import type { ExpenseRow } from "@/domain/expenses/types";
import { formatDate, parseShortAmount } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import { sum } from "./format";

/** Shown at first, and added by each "show more". */
const PAGE = 40;
const plain = (value: string) =>
  value
    .toLocaleLowerCase("vi-VN")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

export type PurchaseActions = {
  onEdit: (purchase: Purchase) => void;
  onRemove: (purchase: Purchase) => void;
};

/** Icon buttons of one purchase; nothing when it can only be read. */
export function PurchaseButtons({
  purchase,
  name,
  readonly,
  onEdit,
  onRemove,
}: { purchase: Purchase; name: string; readonly: boolean } & PurchaseActions) {
  const { t: tr } = useI18n("expenses");
  const money = useMoney();
  if (readonly || (!purchase.removable && !purchase.spendId)) return null;
  const labels = { 0: money(purchase.amount), 1: name };
  return (
    <span className="purchase-actions">
      {purchase.spendId && (
        <button
          type="button"
          className="expense-icon-button"
          aria-label={tr("Sửa khoản {0} từ {1}", labels)}
          data-tooltip={tr("Sửa")}
          onClick={() => onEdit(purchase)}
        >
          <Pencil size={18} aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        className="expense-icon-button"
        aria-label={tr("Xóa khoản {0} từ {1}", labels)}
        data-tooltip={tr("Xóa")}
        onClick={() => onRemove(purchase)}
      >
        <Trash2 size={18} aria-hidden="true" />
      </button>
    </span>
  );
}

/** Where the money went in one month, day by day. */
export function PurchaseList({
  purchases,
  rows,
  today,
  spent,
  readonly,
  filtered,
  onAdd,
  ...actions
}: {
  purchases: Purchase[];
  /** The month's jars, for names and icons. */
  rows: ExpenseRow[];
  today: string;
  /** What the same jars count as spent, to explain any difference. */
  spent: string;
  readonly: boolean;
  filtered: boolean;
  onAdd?: () => void;
} & PurchaseActions) {
  const { t: tr, locale, numberLocale } = useI18n("expenses");
  const money = useMoney();
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const jars = useMemo(
    () => new Map(rows.map((row) => [row.jarId, row])),
    [rows],
  );
  const words = plain(query.trim());
  // Only a query that is itself an amount looks at amounts: "Q1" is a note.
  const digits = /^[\d.,\s₫đ]+$/i.test(query) ? query.replace(/\D/g, "") : "";
  const said = parseShortAmount(query, locale);
  const found = words
    ? purchases.filter(
        (p) =>
          plain(`${p.note} ${jars.get(p.jarId)?.name ?? ""}`).includes(words) ||
          (digits !== "" && p.amount.includes(digits)) ||
          p.amount === said,
      )
    : purchases;
  const days = new Map<string, Purchase[]>();
  for (const purchase of found.slice(0, limit))
    days.set(purchase.date, [...(days.get(purchase.date) ?? []), purchase]);
  // The day's total covers the day even when its last entries are not shown yet.
  const dayTotal = (date: string) =>
    sum(found.filter((p) => p.date === date).map((p) => p.amount));
  const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - 86_400_000)
    .toISOString()
    .slice(0, 10);
  const dayName = (date: string) => {
    const weekday = new Date(`${date}T00:00:00Z`).toLocaleDateString(
      numberLocale,
      { weekday: "long", timeZone: "UTC" },
    );
    return `${date === today ? tr("Hôm nay") : date === yesterday ? tr("Hôm qua") : weekday}, ${formatDate(date, locale)}`;
  };
  const total = sum(purchases.map((p) => p.amount));
  const rest = BigInt(spent) - BigInt(total);
  if (!purchases.length)
    return (
      <section className="panel expense-empty">
        <EmptyState
          title={tr(
            filtered
              ? "Không có khoản chi phù hợp bộ lọc"
              : "Chưa ghi khoản chi nào trong tháng này",
          )}
          description={tr(
            BigInt(spent) > 0n
              ? "Số đã chi của tháng tính từ số còn lại của hũ, nên không có từng khoản."
              : "Mỗi lần bấm Vừa chi, khoản đó hiện ở đây kèm ngày và ghi chú.",
          )}
        >
          {onAdd && (
            <button type="button" className="expense-primary" onClick={onAdd}>
              <Receipt size={18} aria-hidden="true" /> {tr("Vừa chi")}
            </button>
          )}
        </EmptyState>
      </section>
    );
  return (
    <section className="purchases" aria-label={tr("Khoản chi")}>
      <div className="purchases-heading">
        <div>
          <h2>{tr("Khoản chi")}</h2>
          <p>
            {tr("{0} khoản · {1}", { 0: purchases.length, 1: money(total) })}
          </p>
        </div>
        <label className="purchases-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={query}
            aria-label={tr("Tìm khoản chi")}
            placeholder={tr("Tìm ghi chú, hũ, số tiền")}
            onChange={(event) => {
              setQuery(event.target.value);
              setLimit(PAGE);
            }}
          />
        </label>
      </div>
      {rest > 0n && (
        <p className="expense-muted purchases-rest">
          {tr(
            "Trong tháng còn {0} đã chi không có từng khoản. Số này tính từ số còn lại của hũ.",
            { 0: money(rest.toString()) },
          )}
        </p>
      )}
      <div aria-live="polite">
        {!found.length && (
          <p className="expense-notice">
            {tr("Không tìm thấy khoản chi nào khớp.")}
          </p>
        )}
      </div>
      {[...days].map(([date, items]) => (
        <section key={date} className="purchase-day">
          <h3>
            <span>{dayName(date)}</span>
            <span>{money(dayTotal(date))}</span>
          </h3>
          <ul>
            {items.map((purchase) => {
              const row = jars.get(purchase.jarId);
              const name = row?.name ?? tr("Hũ đã ngừng");
              return (
                <li key={purchase.key}>
                  <span className="jar-emoji" aria-hidden="true">
                    {row ? jarEmoji(row.name, row.kind, row.emoji) : "🫙"}
                  </span>
                  <span className="purchase-text">
                    <strong>{purchase.note || name}</strong>
                    {purchase.note && <small>{name}</small>}
                  </span>
                  <strong className="purchase-amount">
                    {money(purchase.amount)}
                  </strong>
                  <PurchaseButtons
                    purchase={purchase}
                    name={name}
                    readonly={readonly}
                    {...actions}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {found.length > limit && (
        <button
          type="button"
          className="expense-secondary purchases-more"
          onClick={() => setLimit(limit + PAGE)}
        >
          {tr("Xem thêm {0} khoản", {
            0: Math.min(PAGE, found.length - limit),
          })}
        </button>
      )}
      {!readonly && purchases.some((p) => p.entry && !p.removable) && (
        <p className="expense-muted">
          {tr(
            purchases[0].date.slice(0, 7) < today.slice(0, 7)
              ? "Khoản của hũ chi tháng trong tháng đã qua chỉ để xem lại."
              : "Khoản không có nút xóa chỉ để xem lại, ví dụ khoản đã nằm trong số còn lại bạn nhập sau đó. Muốn sửa, hãy cập nhật số còn lại của hũ.",
          )}
        </p>
      )}
    </section>
  );
}
