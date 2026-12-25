"use client";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHero } from "@/components/page-hero";
import {
  FigureRows,
  PageCard,
  RowIcon,
  type RowTone,
} from "@/components/page-parts";
import { StatusBadge } from "@/components/status-badge";
import { incomeDueDay, isIncomeDue } from "@/domain/income/engine";
import type { IncomeRow } from "@/domain/income/types";
import { monthChange } from "@/domain/shared/month-compare";
import { HelpButton } from "@/features/help/provider";
import { formatMonth as monthName } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import {
  Archive,
  CalendarClock,
  Check,
  CircleAlert,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { useIncomeWorkspace } from "./use-income-workspace";

type State = "missing" | "upcoming" | "planned" | "filled" | "inactive";
const order: State[] = ["missing", "upcoming", "planned", "filled", "inactive"];
const looks: Record<State, { Icon: typeof Check; tone?: RowTone }> = {
  missing: { Icon: CircleAlert, tone: "warm" },
  upcoming: { Icon: CalendarClock, tone: "info" },
  planned: { Icon: CalendarClock, tone: "quiet" },
  filled: { Icon: Check },
  inactive: { Icon: Archive, tone: "quiet" },
};
const sum = (rows: IncomeRow[]) =>
  rows.some((row) => row.amount !== null)
    ? rows.reduce((n, row) => n + BigInt(row.amount ?? 0), 0n).toString()
    : null;

/** One month of income: how much came in, and what still waits to be entered. */
export function IncomeMonth({
  controller,
  actions,
}: {
  controller: ReturnType<typeof useIncomeWorkspace>;
  actions: ReactNode;
}) {
  const { t: tr, locale } = useI18n("income");
  const {
    money,
    displayMoney,
    open,
    future,
    selectedMonth,
    total,
    previousMonth,
    previousTotal,
    missing,
    upcoming,
    fixedRows,
    oneOffRows,
    today,
    categories,
  } = controller;
  const stateOf = (row: IncomeRow): State =>
    row.amount !== null
      ? row.active
        ? "filled"
        : "inactive"
      : !row.active
        ? "inactive"
        : future
          ? "planned"
          : isIncomeDue(row, today)
            ? "missing"
            : "upcoming";
  // What waits to be entered comes first; the order within a state is kept.
  const rows = fixedRows
    .map((row) => ({ row, state: stateOf(row) }))
    .sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state));
  const received = rows.filter(({ state }) => state === "filled").length;
  const due = received + missing;

  // Last month as a reference under the total, like "spent" on Budgets: a
  // running month shows only last month's figure (salary may not be in yet),
  // a finished month also says how much more or less came in.
  const previousLine = () => {
    if (future || previousTotal === null) return undefined;
    const before = monthName(previousMonth, locale);
    if (selectedMonth === today.slice(0, 7))
      return tr("Cả {0}: {1}", {
        0: locale === "vi" ? before.toLowerCase() : before,
        1: displayMoney(previousTotal),
      });
    const change = total === null ? null : monthChange(total, previousTotal);
    if (!change)
      return tr("{0}: {1}", { 0: before, 1: displayMoney(previousTotal) });
    return tr(
      change.direction === "more"
        ? "{0}: {1} · tháng này nhiều hơn {2}%"
        : "{0}: {1} · tháng này ít hơn {2}%",
      { 0: before, 1: displayMoney(previousTotal), 2: change.percent },
    );
  };
  const status = !fixedRows.some((row) => row.active)
    ? categories.length
      ? tr("Tháng này chưa có nguồn thu đều đặn.")
      : tr("Bạn chưa thêm nguồn thu đều đặn nào, ví dụ lương.")
    : future
      ? tr("Tháng tương lai: chỉ xem nguồn thu, chưa ghi thực nhận.")
      : missing
        ? tr("{0} nguồn thu chưa nhập trong {1}.", {
            0: missing,
            1: monthName(selectedMonth, locale),
          })
        : upcoming
          ? tr(
              "Đã ghi nhận đủ các nguồn thu đến ngày nhận. Còn {0} nguồn thu chưa đến ngày nhận.",
              { 0: upcoming },
            )
          : tr("Đã ghi nhận đủ các nguồn thu đến hạn.");

  return (
    <>
      <section
        className="page-summary income-month"
        aria-label={tr("Tóm tắt thu nhập tháng")}
      >
        <div className="page-lead">
          <PageHero
            label={tr("Đã nhận trong tháng")}
            value={total}
            missing={displayMoney(null)}
            // How many of the sources due so far have been entered.
            level={
              due
                ? Math.round((received / due) * 100)
                : total === null
                  ? 0
                  : 100
            }
            notes={[status, previousLine()]}
          />
          <div className="expense-actions page-actions">{actions}</div>
          <div className="page-hero-card">
            <FigureRows
              rows={[
                {
                  label: tr("Từ nguồn đều đặn"),
                  value: displayMoney(sum(fixedRows)),
                },
                {
                  label: tr("Từ khoản thu khác"),
                  value: displayMoney(sum(oneOffRows)),
                },
              ]}
            />
            <p className="page-fine">
              {tr("Chỉ để ghi nhận: không tự cộng vào tài khoản hay hũ.")}
            </p>
          </div>
        </div>
      </section>
      <div className="page-columns">
        <PageCard
          title={tr("Nguồn thu đều đặn")}
          help={
            <HelpButton
              pageId="income"
              sectionId="fixed"
              label={tr("Nguồn thu đều đặn là gì?")}
            />
          }
        >
          {!rows.length ? (
            <EmptyState
              title={tr("Chưa có nguồn thu trong tháng này")}
              description={tr(
                "Thêm nguồn thu như lương để ghi số thực nhận mỗi tháng. Nếu đã có nguồn thu, kiểm tra tháng bắt đầu của nguồn đó.",
              )}
            />
          ) : (
            <div className="income-list page-rows">
              {rows.map(({ row, state }) => {
                const { Icon, tone } = looks[state];
                return (
                  <article
                    key={row.key}
                    className={`income-item page-row is-${state}`}
                  >
                    <RowIcon tone={tone}>
                      <Icon size={22} />
                    </RowIcon>
                    <div className="page-row-body">
                      <div className="page-row-text">
                        <h3>{row.name}</h3>
                        {row.description && <p>{row.description}</p>}
                        {row.active && (
                          <p className="income-receive-day">
                            {tr("Nhận ngày {0} hằng tháng", {
                              0: incomeDueDay(row.month, row.receiveDay),
                            })}
                          </p>
                        )}
                        {row.note && row.note !== row.description && (
                          <p>{row.note}</p>
                        )}
                      </div>
                      <div className="page-row-figure income-receipt">
                        {row.amount !== null && (
                          <strong className="income-amount">
                            {money(row.amount)}
                          </strong>
                        )}
                        {state !== "filled" && (
                          <StatusBadge
                            size="compact"
                            tone={
                              state === "missing"
                                ? "warning"
                                : state === "inactive"
                                  ? "neutral"
                                  : "info"
                            }
                          >
                            {state === "missing"
                              ? tr("Chưa nhập")
                              : state === "upcoming"
                                ? tr("Chưa đến ngày nhận")
                                : state === "planned"
                                  ? tr("Chưa đến kỳ nhập")
                                  : tr("Đã ngừng")}
                          </StatusBadge>
                        )}
                      </div>
                    </div>
                    <div className="expense-actions">
                      {row.amount === null ? (
                        <button
                          className="expense-secondary page-row-do"
                          disabled={future}
                          aria-label={tr("Nhập {0}", { 0: row.name })}
                          onClick={() => open({ type: "monthly", row })}
                        >
                          <Plus size={18} aria-hidden="true" />
                          {tr("Nhập tiền")}
                        </button>
                      ) : (
                        <>
                          <button
                            className="expense-secondary icon-action action-edit"
                            disabled={future}
                            aria-label={tr("Nhập {0}", { 0: row.name })}
                            data-tooltip={tr("Sửa số thu")}
                            onClick={() => open({ type: "monthly", row })}
                          >
                            <Pencil size={18} aria-hidden="true" />
                          </button>
                          <button
                            className="expense-secondary icon-action action-delete"
                            aria-label={tr("Xóa số thu {0}", { 0: row.name })}
                            data-tooltip={tr("Xóa số thu")}
                            onClick={() => open({ type: "clear", row })}
                          >
                            <Trash2 size={18} aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <button
            className="expense-secondary page-add"
            onClick={() => open({ type: "create" })}
          >
            <Plus size={18} aria-hidden="true" />
            {tr("Thêm nguồn thu")}
          </button>
          {missing > 0 && (
            <p className="page-fine income-zero-note">
              {tr("Tháng này không nhận tiền từ nguồn nào thì nhập 0 ₫.")}
            </p>
          )}
        </PageCard>
        <PageCard
          title={tr("Khoản thu khác")}
          help={
            <HelpButton
              pageId="income"
              sectionId="oneoff"
              label={tr("Khoản thu khác là gì?")}
            />
          }
        >
          {oneOffRows.length ? (
            <div className="income-list page-rows">
              {oneOffRows.map((row) => (
                <article
                  className="income-item page-row is-oneoff"
                  key={row.key}
                >
                  <RowIcon>
                    <Sparkles size={22} />
                  </RowIcon>
                  <div className="page-row-body">
                    <div className="page-row-text">
                      <h3>{row.name}</h3>
                      {row.description && <p>{row.description}</p>}
                    </div>
                    <div className="page-row-figure income-receipt">
                      <strong className="income-amount">
                        {money(row.amount!)}
                      </strong>
                    </div>
                  </div>
                  <div className="expense-actions">
                    <button
                      className="expense-secondary icon-action action-edit"
                      onClick={() => open({ type: "oneoff", row })}
                      aria-label={tr("Sửa {0}", { 0: row.name })}
                      data-tooltip={tr("Sửa")}
                    >
                      <Pencil size={18} aria-hidden="true" />
                    </button>
                    <button
                      className="expense-secondary icon-action action-delete"
                      onClick={() => open({ type: "deleteOneOff", row })}
                      aria-label={tr("Xóa {0}", { 0: row.name })}
                      data-tooltip={tr("Xóa")}
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title={tr("Chưa có khoản thu thêm trong kỳ này")}
              description={tr(
                "Khi nhận thưởng, quà tặng hoặc một khoản thu một lần, bạn có thể ghi tại đây.",
              )}
            >
              <button
                className="expense-secondary"
                disabled={future}
                onClick={() => open({ type: "oneoff" })}
              >
                {tr("Ghi khoản thu thêm")}
              </button>
            </EmptyState>
          )}
        </PageCard>
      </div>
    </>
  );
}
