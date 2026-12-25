"use client";
import type { CSSProperties } from "react";
import Link from "next/link";
import { FigureReason } from "@/components/figure-reason";
import { JarVessel } from "@/components/jar-vessel";
import { MoneyFigure, useMoney, useMoneyHidden } from "@/components/privacy";
import { jarLevel } from "@/domain/expenses/balance";
import type { WidgetId } from "@/domain/overview/layout";
import { spendPace } from "@/domain/overview/pace";
import type { OverviewData } from "@/domain/overview/summary";
import { useI18n } from "@/i18n/provider";
import { formatMonthOnly } from "@/i18n/format";
import { breaks, Chevron } from "./figures";

type Expenses = OverviewData["expenses"];

/** Roughly how wide the amount is, in ems, so that it fills its line and fits. */
const figureWidth = (value: string) =>
  Number(
    (
      value.length * 0.6 +
      Math.floor((value.length - 1) / 3) * 0.25 +
      0.7
    ).toFixed(2),
  );

/** The main number, what a day can take, the jar, and how the number comes about. */
export function SpendingHero({
  data: v,
  today,
}: {
  data: Expenses;
  today: string;
}) {
  const { t, locale, numberLocale } = useI18n("overview"),
    money = useMoney(),
    hidden = useMoneyHidden();
  const number = (n: number) => new Intl.NumberFormat(numberLocale).format(n);
  const main = v.left ?? v.reserve ?? "0";
  return (
    <div
      className="overview-hero"
      // From 100 million up, a phone needs the whole width.
      data-long={(!hidden && main.length > 8) || undefined}
      style={{ "--figure-em": hidden ? 5 : figureWidth(main) } as CSSProperties}
    >
      <dl>
        <div className="overview-value-main">
          <dt>
            {v.left === null && v.reserve !== null
              ? t("Đang để dành")
              : t("Còn tiêu được trong {0}", {
                  0: formatMonthOnly(today, locale),
                })}
          </dt>
          <dd data-breaks={breaks(main)}>
            <MoneyFigure value={main} />
          </dd>
        </div>
        {v.daily && (
          <div className="overview-value">
            <dt className="sr-only">{t("Còn được tiêu mỗi ngày")}</dt>
            <dd>
              {money(v.daily.amount)}{" "}
              <span>
                {t("mỗi ngày, còn {0} ngày", {
                  0: number(v.daily.days),
                })}
              </span>
            </dd>
          </div>
        )}
      </dl>
      {v.month && v.left && (
        <JarVessel
          size="large"
          level={jarLevel(v.left, {
            available: v.month.held,
            target: v.month.target,
          })}
        />
      )}
      {v.month && v.left && (
        <FigureReason
          lines={[
            { label: t("Còn dư từ tháng trước"), value: v.month.opening },
            {
              label: t("Đã bỏ vào hũ chi tháng này"),
              value: v.month.added,
              href: "/budgets",
            },
            {
              label: t("Đã chi từ các hũ đó"),
              value: v.month.spent,
              minus: true,
              href: "/budgets",
            },
          ]}
          total={{ label: t("Còn tiêu được"), value: v.left }}
          notes={[
            v.daily && (
              <>
                {t(
                  v.daily.fixed > 0
                    ? "Số mỗi ngày chia đều cho {0} ngày còn lại, tính cả hôm nay, không gồm {1} hũ cố định."
                    : v.daily.chosen
                      ? "Số mỗi ngày chia đều cho {0} ngày còn lại, tính cả hôm nay."
                      : "Số mỗi ngày chia đều cho {0} ngày còn lại. Đang gồm cả tiền nhà, điện… nên có thể cao hơn thực tế.",
                  { 0: number(v.daily.days), 1: number(v.daily.fixed) },
                )}{" "}
                <Link href="/budgets?add=fixed">
                  {t(v.daily.chosen ? "Đổi hũ cố định" : "Chọn hũ cố định")}
                </Link>
              </>
            ),
            v.main && t("Mức tháng: {0}.", { 0: money(v.main.target) }),
            BigInt(v.month.savingsSpent) > 0n &&
              t("Đã chi chưa gồm {0} lấy từ hũ tích lũy.", {
                0: money(v.month.savingsSpent),
              }),
            v.reserve !== null &&
              BigInt(v.reserve) > 0n &&
              t(
                "Không gồm {0} đang để dành trong hũ tích lũy, vì tiền đó dành cho đợt chi sau.",
                { 0: money(v.reserve) },
              ),
            v.pending > 0 &&
              t("Tính từ các hũ bạn đã ghi, không phải số dư tài khoản."),
          ]}
        />
      )}
    </div>
  );
}

/** Spent beside what was put in, and the share of the month already gone. */
export function SpendingPace({
  data: v,
  today,
  widgets,
}: {
  data: Expenses;
  today: string;
  widgets: readonly WidgetId[];
}) {
  const { t, numberLocale } = useI18n("overview"),
    money = useMoney(),
    hidden = useMoneyHidden();
  const number = (n: number) => new Intl.NumberFormat(numberLocale).format(n);
  const pace =
    v.main && !hidden ? spendPace(v.main.spent, v.main.held, today) : null;
  return (
    <>
      {v.main && (
        <dl className="overview-pair">
          <div>
            <dt>{t("Đã chi")}</dt>
            <dd data-breaks={breaks(v.main.spent)}>{money(v.main.spent)}</dd>
          </div>
          <div>
            <dt>{t("Tiền đã có trong hũ")}</dt>
            <dd data-breaks={breaks(v.main.held)}>{money(v.main.held)}</dd>
          </div>
        </dl>
      )}
      {pace && (
        <div className="overview-pace">
          <span className="overview-track" aria-hidden="true">
            <span style={{ width: `${Math.min(100, pace.spent)}%` }} />
            <span style={{ insetInlineStart: `${pace.month}%` }} />
          </span>
          <p>
            {t("Đã chi {0}% khi tháng đã qua {1}%", {
              0: number(pace.spent),
              1: number(pace.month),
            })}
          </p>
        </div>
      )}
      {/* "Cần chú ý" names each jar; this line is for those who hid that card. */}
      {v.over > 0 && !widgets.includes("attention") && (
        <p className="overview-warning">
          {t("{0} hũ vượt mức tháng", { 0: number(v.over) })}
        </p>
      )}
      <p className="overview-fine">
        {v.pending > 0
          ? t("Tạm tính: {0} hũ chưa ghi khoản chi, đang tính là còn nguyên.", {
              0: number(v.pending),
            })
          : t("Tính từ các hũ bạn đã ghi, không phải số dư tài khoản.")}
      </p>
      <Link className="text-link overview-next-step" href="/budgets">
        {t("Xem các hũ")}
        <Chevron />
      </Link>
    </>
  );
}
