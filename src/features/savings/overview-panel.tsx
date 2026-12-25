"use client";
import { useState, type ReactNode } from "react";
import { PageHero } from "@/components/page-hero";
import {
  FigureRows,
  PageCard,
  RowIcon,
  RowOpen,
} from "@/components/page-parts";
import { ProfitLoss } from "@/components/profit-loss";
import { ValueChange } from "@/components/value-history";
import type { CategoryPosition, SavingsContract } from "@/domain/savings/types";
import { HelpButton } from "@/features/help/provider";
import { formatDate, formatDecimal } from "@/i18n/format";
import { TriangleAlert } from "lucide-react";
import { kindNames } from "./editor-config";
import { SavingsReports } from "./report-panel";
import type { useSavingsWorkspace } from "./use-savings-workspace";

const DAY = 86_400_000;
/** Deposits shown before the rest is asked for. */
const NEXT = 4;
const daysUntil = (date: string, today: string) =>
  Math.round((Date.parse(date) - Date.parse(today)) / DAY);

/** What the savings hold, which deposit comes back next, and each holding. */
export function SavingsOverview({
  controller,
  actions,
}: {
  controller: ReturnType<typeof useSavingsWorkspace>;
  actions: ReactNode;
}) {
  const {
    tr,
    locale,
    localize,
    money,
    display,
    hidden,
    view,
    month,
    today,
    monthly,
    overviewReport,
    setDetails,
    setEditor,
  } = controller;
  if (!view || !monthly) return null;
  const { state } = view;
  // Looking back at another month, only what is due now is worth a reminder.
  const deposits = (month === today.slice(0, 7) ? state.contracts : view.due)
    .filter((contract) => BigInt(contract.principal) > 0n)
    .sort((a, b) => a.maturity.localeCompare(b.maturity));
  const stale = state.positions.filter((position) => position.stale);
  const change =
    monthly.before.total === null || monthly.after.total === null
      ? null
      : (BigInt(monthly.after.total) - BigInt(monthly.before.total)).toString();

  function position(p: CategoryPosition) {
    return (
      <article
        className="savings-position page-row"
        key={p.id}
        data-stacked={p.kind === "gold" || undefined}
      >
        <RowIcon>{p.emoji}</RowIcon>
        <div className="page-row-body">
          <div className="page-row-text">
            <h3>{p.name}</h3>
            <p>
              {localize(kindNames)[p.kind]}
              {!p.active ? tr(" · đã lưu trữ") : ""}
              {p.kind === "gold" && (
                <>
                  {" · "}
                  {hidden ? "••••••" : formatDecimal(p.quantity, locale)}{" "}
                  {tr(p.unit ?? "")}
                </>
              )}
            </p>
            {p.kind === "gold" && (
              <p>
                {tr("Giá vốn")} {money(p.cost)}
              </p>
            )}
            {p.kind === "gold" && (
              <p className={p.stale ? "is-warning" : undefined}>
                {tr("Giá")}{" "}
                {p.priceDate ? formatDate(p.priceDate, locale) : tr("chưa có")}
                {p.stale ? tr(" · cần cập nhật") : ""}
              </p>
            )}
          </div>
          <div className="page-row-figure">
            <strong className="savings-value">{display(p.value)}</strong>
            {p.kind === "gold" && (
              <ProfitLoss value={p.unrealized} missing={display(null)} />
            )}
          </div>
        </div>
        <RowOpen
          label={tr("Chi tiết {0}", { 0: p.name })}
          onClick={() => setDetails(p.id)}
        />
      </article>
    );
  }

  return (
    <>
      <section
        className="page-summary savings-summary"
        aria-label={tr("Tóm tắt tiết kiệm")}
      >
        <div className="page-lead">
          <PageHero
            label={tr("Đang có trong Tiết kiệm")}
            value={state.total}
            missing={display(null)}
            icon="savings"
            notes={[
              tr("Tính đến {0}", { 0: formatDate(state.asOf!, locale) }),
              state.total === null &&
                `${tr("Đã định giá")} ${money(state.knownValue)}`,
            ]}
          />
          <div className="expense-actions page-actions">{actions}</div>
          <div className="page-hero-card">
            <FigureRows
              rows={[
                {
                  label: tr("Biến động tháng"),
                  note: tr("Gồm tiền góp thêm và rút ra"),
                  value:
                    change === null ? (
                      tr("Thiếu dữ liệu")
                    ) : (
                      <ValueChange value={change} />
                    ),
                },
                {
                  label: tr("Đã góp thêm tháng này"),
                  note: tr("Không gồm chuyển nội bộ"),
                  value: money(monthly.activity.external),
                },
                {
                  label: tr("Lãi/lỗ tháng này"),
                  note: tr("Không gồm tiền góp, rút"),
                  value: (
                    <ProfitLoss
                      value={monthly.result}
                      missing={display(null)}
                    />
                  ),
                },
              ]}
            />
          </div>
        </div>
      </section>
      <div className="page-columns">
        <div className="page-side">
          {stale.length > 0 && (
            <section className="page-card savings-stale">
              <div className="page-row">
                <RowIcon tone="warm">
                  <TriangleAlert size={22} />
                </RowIcon>
                <div className="page-row-body">
                  <div className="page-row-text">
                    <h3>{tr("Cần cập nhật giá vàng")}</h3>
                    <p>
                      {tr("{0} đang tính theo giá cũ.", {
                        0: stale.map((p) => p.name).join(", "),
                      })}
                    </p>
                  </div>
                </div>
                <div className="expense-actions">
                  <button
                    className="expense-secondary page-row-do"
                    onClick={() => setEditor({ type: "price" })}
                  >
                    {tr("Nhập giá")}
                  </button>
                </div>
              </div>
            </section>
          )}
          {deposits.length > 0 && (
            <DueDates
              deposits={deposits}
              today={today}
              onOpen={setDetails}
              controller={controller}
            />
          )}
        </div>
        <PageCard
          title={tr("Các khoản đang tích lũy")}
          help={
            <HelpButton
              pageId="savings"
              sectionId="valuation"
              label={tr("Vốn và lãi/lỗ")}
            />
          }
        >
          <div className="savings-positions page-rows">
            {state.positions
              .filter((p) => p.active || p.value !== "0")
              .map(position)}
          </div>
        </PageCard>
      </div>
      <SavingsReports report={overviewReport ?? monthly} compact />
      <p className="page-fine">
        {tr("Xem tab Báo cáo để đọc bảng số liệu và xuất dữ liệu.")}
      </p>
    </>
  );
}

/** The days deposits come back, the nearest first. */
function DueDates({
  deposits,
  today,
  onOpen,
  controller: { tr, locale, money },
}: {
  deposits: SavingsContract[];
  today: string;
  onOpen(categoryId: string): void;
  controller: ReturnType<typeof useSavingsWorkspace>;
}) {
  const [all, setAll] = useState(false);
  // Everything due within a week shows, however many there are.
  const near = deposits.filter((d) => daysUntil(d.maturity, today) <= 7).length;
  const shown = all ? deposits : deposits.slice(0, Math.max(near, NEXT));
  const month = (date: string) =>
    locale === "vi"
      ? `Th ${Number(date.slice(5, 7))}`
      : new Intl.DateTimeFormat("en-GB", {
          month: "short",
          timeZone: "UTC",
        }).format(new Date(`${date}T00:00:00Z`));
  const when = (days: number) =>
    days < 0
      ? tr("Đã đến hạn {0} ngày trước", { 0: -days })
      : days === 0
        ? tr("Đến hạn hôm nay")
        : days === 1
          ? tr("Đến hạn ngày mai")
          : tr("Còn {0} ngày", { 0: days });
  return (
    <PageCard title={tr("Sổ sắp đến hạn")} className="savings-due">
      <ul className="page-rows">
        {shown.map((deposit) => {
          const days = daysUntil(deposit.maturity, today);
          return (
            <li className="page-row" key={deposit.id}>
              <span
                className="savings-due-day"
                data-near={days <= 7 || undefined}
                aria-hidden="true"
              >
                <strong>{Number(deposit.maturity.slice(8, 10))}</strong>
                {month(deposit.maturity)}
              </span>
              <div className="page-row-body">
                <div className="page-row-text">
                  <h3>{deposit.name}</h3>
                  <p>
                    <time dateTime={deposit.maturity}>
                      {formatDate(deposit.maturity, locale)}
                    </time>
                    {" · "}
                    <span className={days <= 7 ? "is-warning" : undefined}>
                      {when(days)}
                    </span>
                  </p>
                </div>
                <div className="page-row-figure">
                  <strong>{money(deposit.principal)}</strong>
                </div>
              </div>
              <RowOpen
                label={tr("Xem sổ {0}", { 0: deposit.name })}
                onClick={() => onOpen(deposit.categoryId)}
              />
            </li>
          );
        })}
      </ul>
      {shown.length < deposits.length && (
        <button
          className="expense-secondary page-add"
          onClick={() => setAll(true)}
        >
          {tr("Xem thêm {0} sổ", { 0: deposits.length - shown.length })}
        </button>
      )}
    </PageCard>
  );
}
