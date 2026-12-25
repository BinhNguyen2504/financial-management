"use client";
import Link from "next/link";
import { FigureReason } from "@/components/figure-reason";
import { EmptyState } from "@/components/empty-state";
import { useMoney } from "@/components/privacy";
import { useI18n } from "@/i18n/provider";
import { formatMonth } from "@/i18n/format";
import type { Report } from "@/domain/reports/model";

/** The selected period in words: "Tháng 12/2026", "Quý 4/2026", "Năm 2026". */
function usePeriodName(report: Report) {
  const { t, locale } = useI18n("reports");
  const { period, year, month } = report.query;
  if (period === "month")
    return formatMonth(`${year}-${String(month).padStart(2, "0")}`, locale);
  if (period === "quarter")
    return t("Quý {quarter}/{year}", {
      quarter: Math.ceil(month / 3),
      year,
    });
  return t("Năm {year}", { year });
}

/**
 * Opens the summary with the answer most people came for: what came in, what
 * went out and what is left, in one sentence.
 */
export function ReportConclusion({ report }: { report: Report }) {
  const { t } = useI18n("reports"),
    money = useMoney(),
    name = usePeriodName(report);
  const value = (id: string) =>
    report.metrics.find((m) => m.id === id)?.value ?? null;
  const income = value("income.total"),
    spent = value("expenses.spent"),
    left = value("cashflow.difference");
  if (income === null || spent === null || left === null) return null;
  const short = BigInt(left) < 0n;
  return (
    <>
      <p className="reports-conclusion">
        {short
          ? t(
              "{period} bạn thu {income}, chi {spent}, chi nhiều hơn thu {left}.",
              {
                period: name,
                income: money(income),
                spent: money(spent),
                left: money((-BigInt(left)).toString()),
              },
            )
          : t(
              "{period} bạn thu {income}, chi {spent}, thu nhiều hơn chi {left}.",
              {
                period: name,
                income: money(income),
                spent: money(spent),
                left: money(left),
              },
            )}
      </p>
      <FigureReason
        lines={[
          {
            label: t("Thu nhập đã ghi nhận"),
            value: income,
            href: "/income",
          },
          {
            label: t("Chi tiêu từ mọi hũ, gồm cả hũ tích lũy"),
            value: spent,
            minus: true,
            href: "/budgets",
          },
        ]}
        total={{ label: t("Thu trừ chi"), value: left }}
        notes={[
          t(
            "Số này khác Còn tiêu được: Còn tiêu được là tiền đang nằm trong các hũ chi, gồm cả phần dư từ tháng trước.",
          ),
          t(
            "Hũ chi chưa ghi khoản nào được báo cáo tính là đã tiêu hết. Hãy ghi số còn lại của hũ để báo cáo đúng hơn.",
          ),
        ]}
      />
    </>
  );
}

/** Nothing recorded anywhere yet: say what is needed and where to add it. */
export function reportIsEmpty(report: Report) {
  const sources = Object.values(report.sources);
  return (
    sources.length > 0 &&
    sources.every((state) => state?.status === "ready" && state.empty)
  );
}

export function ReportEmpty({ report }: { report: Report }) {
  const { t } = useI18n("reports");
  const missing = (source: keyof Report["sources"]) =>
    report.sources[source]?.empty !== false;
  return (
    <div className="expense-empty reports-empty">
      <EmptyState
        title={t("Cần ít nhất một tháng số liệu")}
        description={t(
          "Báo cáo được tính từ những gì bạn đã ghi. Hãy ghi thu nhập hoặc chi tiêu của một tháng, rồi quay lại đây.",
        )}
      >
        {missing("income") && (
          <Link className="expense-primary" href="/income">
            {t("Ghi thu nhập")}
          </Link>
        )}
        {missing("expenses") && (
          <Link className="expense-secondary" href="/budgets">
            {t("Ghi chi tiêu")}
          </Link>
        )}
      </EmptyState>
    </div>
  );
}
