"use client";
import { useChartTooltip } from "@/components/chart-tooltip";
import { useMoney, useMoneyHidden } from "@/components/privacy";
import { useI18n } from "@/i18n/provider";
import { formatMonth, formatMonthTick } from "@/i18n/format";
import type { Cell, MonthFlow } from "@/domain/reports/model";

/**
 * What came in beside what went out, month by month. Income is an outlined
 * light column and spending a solid dark one, so the two stay apart without
 * telling colours apart. Choosing a month opens its report.
 */
export function RecentMonths({
  months,
  income,
  spent,
  onMonth,
}: {
  months: MonthFlow[];
  /** Totals of the period in view; they double as the legend. */
  income: Cell;
  spent: Cell;
  onMonth(month: string): void;
}) {
  const { t, locale } = useI18n("reports"),
    money = useMoney(),
    hidden = useMoneyHidden(),
    tooltip = useChartTooltip();
  const figure = (value: Cell) => (value === null ? "—" : money(value));
  const peak = months.reduce((most, month) => {
    for (const value of [month.income, month.spent])
      if (value !== null && BigInt(value) > most) most = BigInt(value);
    return most;
  }, 1n);
  /** Share of the tallest column; any recorded money stays visible. */
  const height = (value: Cell) =>
    value === null || BigInt(value) <= 0n
      ? 0
      : Math.max(2, Number((BigInt(value) * 1000n) / peak) / 10);
  const active = months.find((m) => m.month === tooltip.active);
  const last = months.at(-1)!.month;
  const recorded = months.some((m) => m.income !== null || m.spent !== null);
  return (
    <section
      className="reports-recent"
      aria-label={t("Thu và chi {count} tháng gần đây", {
        count: months.length,
      })}
    >
      <dl>
        <div>
          <dt data-flow="income">{t("Thu")}</dt>
          <dd>{figure(income)}</dd>
        </div>
        <div>
          <dt data-flow="spent">{t("Chi")}</dt>
          <dd>{figure(spent)}</dd>
        </div>
      </dl>
      {recorded && (
        <div {...tooltip.container}>
          <div className="reports-recent-months">
            {months.map((m, i) => (
              <button
                key={m.month}
                type="button"
                {...tooltip.trigger(
                  m.month,
                  t("{month}: thu {income}, chi {spent}", {
                    month: formatMonth(m.month, locale),
                    income: figure(m.income),
                    spent: figure(m.spent),
                  }),
                )}
                role={undefined}
                aria-current={m.month === last ? "true" : undefined}
                onClick={() => {
                  tooltip.close();
                  onMonth(m.month);
                }}
              >
                <span className="reports-recent-bars" aria-hidden="true">
                  {!hidden && (
                    <>
                      <span
                        data-flow="income"
                        style={{ height: `${height(m.income)}%` }}
                      />
                      <span
                        data-flow="spent"
                        style={{ height: `${height(m.spent)}%` }}
                      />
                    </>
                  )}
                </span>
                <span aria-hidden="true">
                  {formatMonthTick(
                    m.month,
                    locale,
                    i === 0 || m.month.endsWith("-01"),
                  )}
                </span>
              </button>
            ))}
          </div>
          {tooltip.tooltip(
            active && (
              <>
                <strong>{formatMonth(active.month, locale)}</strong>
                <span>
                  {t("Thu")}: {figure(active.income)}
                </span>
                <span>
                  {t("Chi")}: {figure(active.spent)}
                </span>
              </>
            ),
          )}
        </div>
      )}
      {recorded && (
        <p className="page-fine">
          {t("Chọn một tháng để xem báo cáo của tháng đó.")}
        </p>
      )}
    </section>
  );
}
