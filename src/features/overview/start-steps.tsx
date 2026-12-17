"use client";
import { Check } from "lucide-react";
import Link from "next/link";
import { useMoney } from "@/components/privacy";
import type { OverviewLayout, SavedLayout } from "@/domain/overview/layout";
import type { OverviewSummary } from "@/domain/overview/summary";
import { useI18n } from "@/i18n/provider";

export interface StartState {
  incomeTotal: string | null;
  hasJars: boolean;
}

/**
 * First steps for an account that has not set anything aside yet. Null once any
 * savings, investment or fund exists, when the layout was customized, or while
 * a source is missing: an unread ledger must not look like an empty one.
 */
export function startState(
  layout: SavedLayout | OverviewLayout | null,
  sources: OverviewSummary["sources"],
): StartState | null {
  if (!layout || !("revision" in layout) || layout.revision !== 0) return null;
  const { income, expenses, savings, investments, funds } = sources;
  if (
    income?.status !== "ready" ||
    expenses?.status !== "ready" ||
    savings?.status !== "ready" ||
    investments?.status !== "ready" ||
    funds?.status !== "ready" ||
    !savings.data.empty ||
    !investments.data.empty ||
    !funds.data.empty
  )
    return null;
  return {
    incomeTotal: income.data.total,
    hasJars: !expenses.data.empty,
  };
}

export function StartSteps({
  state,
  onHide,
}: {
  state: StartState;
  onHide(): void;
}) {
  const { t } = useI18n("overview");
  const money = useMoney();
  const steps = [
    {
      title: "Ghi lương tháng này",
      detail:
        state.incomeTotal !== null
          ? t("Đã ghi {0}", { 0: money(state.incomeTotal) })
          : t("Nhập số tiền bạn đã nhận để biết tháng này có bao nhiêu."),
      action: "Ghi thu nhập",
      href: "/income",
      done: state.incomeTotal !== null,
    },
    {
      title: "Tạo hũ đầu tiên",
      detail: state.hasJars
        ? t("Đã có hũ trong tháng này")
        : t("Hũ là phần tiền dành cho một việc, ví dụ tiền ăn."),
      action: "Tạo hũ",
      href: "/budgets",
      done: state.hasJars,
    },
    {
      title: "Ghi số tiền đang để dành",
      detail: t("Tiền mặt, sổ tiết kiệm hoặc vàng bạn đang có."),
      action: "Ghi tiền tiết kiệm",
      href: "/savings",
      done: false,
    },
  ];
  const current = steps.findIndex((step) => !step.done);
  return (
    <section
      className="panel overview-steps"
      aria-labelledby="overview-steps-title"
    >
      <header>
        <div>
          <h2 id="overview-steps-title">{t("Bắt đầu với ba bước")}</h2>
          <p>{t("Làm bước nào trước cũng được. Mỗi bước mất một hai phút.")}</p>
        </div>
        <button type="button" className="text-link" onClick={onHide}>
          {t("Ẩn phần này")}
        </button>
      </header>
      <ol>
        {steps.map((step, index) => (
          <li key={step.href} data-done={step.done}>
            <span className="overview-steps-mark" aria-hidden="true">
              {step.done ? <Check size={18} /> : index + 1}
            </span>
            <div>
              <h3>
                {t(step.title)}
                {step.done && (
                  <span className="sr-only"> · {t("Đã xong")}</span>
                )}
              </h3>
              <p>{step.detail}</p>
            </div>
            {!step.done && (
              <Link
                className={
                  index === current ? "expense-primary" : "expense-secondary"
                }
                href={step.href}
              >
                {t(step.action)}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <p className="overview-steps-later">
        {t("Khi bạn sẵn sàng:")} <Link href="/funds">{t("Quỹ an toàn")}</Link>
        {", "}
        <Link href="/goals">{t("Mục tiêu")}</Link>
        {", "}
        <Link href="/investments">{t("Đầu tư")}</Link>.
      </p>
    </section>
  );
}
