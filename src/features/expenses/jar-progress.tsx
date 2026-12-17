"use client";
import { ThemeIcon, ThemeText } from "@/components/theme-decoration";
import type { ExpenseRow } from "@/domain/expenses/types";
import { useI18n } from "@/i18n/provider";
import { ratio } from "./format";

/** Share of the monthly limit used, or the one sentence that replaces it. */
export function JarProgress({
  row,
  pending,
}: {
  row: ExpenseRow;
  pending: boolean;
}) {
  const { t: tr, numberLocale } = useI18n("expenses");

  if (row.kind === "accumulation")
    return (
      <span className="jar-growth">
        <ThemeIcon size={16} kind="sprout" />{" "}
        {row.status === "planned" ? (
          tr("Dành sẵn cho tương lai")
        ) : (
          <ThemeText name="accumulation" />
        )}
      </span>
    );
  if (row.status === "planned")
    return <span className="jar-growth">{tr("Kế hoạch cho tháng tới")}</span>;
  // Without a typed balance there is nothing to measure: an "used 100%" bar
  // would read as if the money just put in were already gone.
  if (pending)
    return <span className="jar-growth">{tr("Chưa ghi khoản chi nào")}</span>;
  if (BigInt(row.target) === 0n)
    return <span className="jar-growth">{tr("Chưa đặt mức tháng")}</span>;
  const used = ratio(row.spent, row.target);
  return (
    <span className={`jar-progress ${used > 100 ? "is-over" : ""}`}>
      <span>
        {tr("Đã dùng")}{" "}
        {used.toLocaleString(numberLocale, { maximumFractionDigits: 1 })}
        {tr("% mức tháng")}
      </span>
      <span className="jar-progress-bar" aria-hidden="true">
        <span style={{ width: `${Math.min(100, used)}%` }} />
      </span>
    </span>
  );
}
