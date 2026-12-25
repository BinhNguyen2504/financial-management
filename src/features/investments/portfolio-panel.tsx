"use client";
import type { ReactNode } from "react";
import { ColumnTable } from "@/components/column-table";
import { EmptyState } from "@/components/empty-state";
import { Garden } from "@/components/garden";
import { PageHero } from "@/components/page-hero";
import {
  FigureRows,
  PageCard,
  RowIcon,
  RowOpen,
} from "@/components/page-parts";
import { ProfitLoss } from "@/components/profit-loss";
import type { Position, PortfolioPosition } from "@/domain/investments/types";
import { HelpButton } from "@/features/help/provider";
import { formatDate } from "@/i18n/format";
import { CirclePlus, Info } from "lucide-react";
import { formatROI } from "./format";
import type { useInvestmentWorkspace } from "./use-investment-workspace";

/** What the investments are worth beside what was paid for them, then each one. */
export function InvestmentPortfolio({
  controller,
  actions,
}: {
  controller: ReturnType<typeof useInvestmentWorkspace>;
  actions: ReactNode;
}) {
  const {
    setDetails,
    tr,
    open,
    display,
    money,
    locale,
    state,
    sum,
    investments,
    wallets,
    unrealized,
    categories,
  } = controller;
  if (!categories.length)
    return (
      <section className="panel investment-empty">
        <Garden variant="sprout" />
        <EmptyState
          title={tr("Bắt đầu từ những gì bạn đang có")}
          description={tr(
            "Tạo khoản đầu tư với ví tiền chờ riêng. Nạp tiền vào ví rồi ghi mua, hoặc nhập tài sản mở đầu nếu đã có.",
          )}
        >
          <button
            className="expense-primary"
            onClick={() => open({ type: "create" })}
          >
            {tr("Tạo khoản đầu tư đầu tiên")}
          </button>
        </EmptyState>
      </section>
    );
  const cost = sum(investments.map((p) => p.cost));
  const value = investments.some((p) => p.value === null)
    ? null
    : sum(investments.map((p) => p.value));
  const active = investments.filter((p) => p.active);

  /** Shorter in the table, where the accessible names add the position. */
  function positionActions(p: Position) {
    const actions = [
      {
        label: tr("Chi tiết"),
        hint: tr("Chi tiết"),
        Icon: Info,
        run: () => setDetails(p.id),
      },
      {
        label: tr("Giao dịch"),
        hint: tr("Ghi giao dịch"),
        Icon: CirclePlus,
        run: () => open({ type: "transaction", kind: "buy", categoryId: p.id }),
      },
    ];
    return (
      <div className="expense-actions investment-position-actions">
        {actions.map(({ label, hint, Icon, run }) => (
          <button
            type="button"
            key={label}
            className="expense-secondary is-compact"
            aria-label={`${label} ${p.name}`}
            title={hint}
            onClick={run}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
    );
  }
  function positionCard(p: PortfolioPosition) {
    return (
      <article className="investment-card page-row" key={p.id} data-stacked>
        <RowIcon>{p.emoji}</RowIcon>
        <div className="page-row-body">
          <div className="page-row-text">
            <h3>{p.name}</h3>
            <p className={p.stale ? "is-warning" : undefined}>
              {tr("Định giá {0}{1}", {
                0: p.valueDate
                  ? formatDate(p.valueDate, locale)
                  : tr("chưa có"),
                1: p.stale ? tr(" · từ kỳ trước") : "",
              })}
            </p>
          </div>
          <div className="page-row-figure">
            <strong className="investment-card-value">
              {display(p.total)}
            </strong>
            <ProfitLoss
              value={p.unrealized}
              percent={p.roi === null ? undefined : formatROI(p.roi, locale)}
              missing={tr("Thiếu định giá")}
            />
          </div>
        </div>
        <RowOpen
          label={tr("Chi tiết {0}", { 0: p.name })}
          onClick={() => setDetails(p.id)}
        />
        <div className="investment-card-foot">
          <dl>
            <div>
              <dt>{tr("Vốn")}</dt>
              <dd>{money(p.cost)}</dd>
            </div>
            <div>
              <dt>{tr("Tiền chờ")}</dt>
              <dd>{money(p.cash)}</dd>
            </div>
          </dl>
          <button
            type="button"
            className="expense-secondary page-row-do"
            onClick={() =>
              open({ type: "transaction", kind: "buy", categoryId: p.id })
            }
          >
            <CirclePlus size={18} aria-hidden="true" />
            <span>
              {tr("Giao dịch")} <span className="sr-only">{p.name}</span>
            </span>
          </button>
        </div>
      </article>
    );
  }

  return (
    <>
      <section
        className="page-summary investment-summary"
        aria-label={tr("Tóm tắt đầu tư")}
      >
        <div className="page-lead">
          <PageHero
            label={tr("Đang có trong Đầu tư")}
            value={state!.total}
            missing={display(null)}
            icon="investments"
            notes={[
              tr("Gồm {0} tiền chờ, chưa dùng để mua.", {
                0: display(sum(wallets.map((p) => p.cash))),
              }),
            ]}
          />
          <div className="expense-actions page-actions">{actions}</div>
          <div className="page-hero-card">
            <FigureRows
              rows={[
                {
                  label: tr("Vốn đang đầu tư"),
                  note: tr("Tiền đã bỏ ra để mua"),
                  value: money(cost),
                },
                {
                  label: tr("Giá trị tài sản đã mua"),
                  note: tr("Theo lần định giá gần nhất"),
                  value: display(value),
                },
                {
                  label: tr("Lãi/lỗ phần đang giữ"),
                  note: tr("Giá trị trừ vốn, không tính tiền chờ"),
                  value: (
                    <ProfitLoss
                      value={unrealized}
                      missing={tr("Thiếu định giá")}
                    />
                  ),
                },
              ]}
            />
          </div>
        </div>
      </section>
      <PageCard
        title={tr("Khoản đầu tư")}
        help={
          <HelpButton
            pageId="investments"
            sectionId="profit"
            label={tr("Hiểu kết quả đầu tư")}
          />
        }
      >
        <div className="investment-table-scroll investment-desktop">
          <ColumnTable
            tableId="investments-workspace-1"
            className="investment-table"
          >
            <thead>
              <tr>
                <th>{tr("Khoản đầu tư")}</th>
                <th>{tr("Vốn đang đầu tư")}</th>
                <th>{tr("Giá trị tài sản đã mua")}</th>
                <th>{tr("Tiền chờ")}</th>
                <th>{tr("Tổng giá trị hiện tại")}</th>
                <th>{tr("Lãi/lỗ / Tỷ lệ")}</th>
                <th>{tr("Định giá")}</th>
                <th>{tr("Thao tác")}</th>
              </tr>
            </thead>
            <tbody>
              {active.map((p) => (
                <tr key={p.id}>
                  <th scope="row">
                    {p.emoji} {p.name}
                  </th>
                  <td>{money(p.cost)}</td>
                  <td>{display(p.value)}</td>
                  <td>{money(p.cash)}</td>
                  <td>{display(p.total)}</td>
                  <td>
                    <ProfitLoss
                      value={p.unrealized}
                      percent={
                        p.roi === null ? undefined : formatROI(p.roi, locale)
                      }
                      missing={tr("Thiếu định giá")}
                    />
                  </td>
                  <td>
                    {p.valueDate
                      ? formatDate(p.valueDate, locale)
                      : tr("Chưa có")}
                    {p.stale && <small>{tr("Từ kỳ trước")}</small>}
                  </td>
                  <td>{positionActions(p)}</td>
                </tr>
              ))}
            </tbody>
          </ColumnTable>
        </div>
        <div className="investment-mobile page-rows">
          {active.map(positionCard)}
        </div>
      </PageCard>
    </>
  );
}
