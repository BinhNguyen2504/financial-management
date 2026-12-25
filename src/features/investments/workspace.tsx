"use client";
import { useRef, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageGuide } from "@/features/help/page-guide";
import { FilterOptions } from "@/components/filter-options";
import { useUser } from "@/features/profile/user-provider";
import { CurrentPeriodButton, ViewControls } from "@/components/view-controls";
import { ActionOptions } from "@/components/action-options";
import { ScrollTabs } from "@/components/scroll-tabs";
import { formatDate } from "@/i18n/format";

import { ColumnTable } from "@/components/column-table";
import { Garden } from "@/components/garden";
import { AssetScene } from "@/components/asset-scene";
import { LoadingStatus } from "@/components/loading";
import { focusPointerControl } from "@/components/pointer-focus";

import { ruleAt } from "@/domain/investments/engine";

import type { Position, PortfolioPosition } from "@/domain/investments/types";
import { HelpButton, HelpPageTitle } from "@/features/help/provider";
import {
  Archive,
  ArchiveRestore,
  Ban,
  CirclePlus,
  Plus,
  History,
  Info,
  Pencil as EditCommandGlyph,
} from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import Link from "next/link";

import { activityStyles } from "./activity-style";
import { InvestmentDetails, InvestmentTransactionDetails } from "./details";
import { InvestmentEditor } from "./editor";

import { transactionNames } from "./editor-config";
import { formatROI } from "./format";
import { ProfitLoss } from "@/components/profit-loss";
import { AnimatedDetails } from "@/components/animated-details";
import { InvestmentReports } from "./report-panel";
import { useInvestmentWorkspace } from "./use-investment-workspace";
import { MoneyFigure } from "@/components/privacy";
import "@/components/main-figures.css";

export function InvestmentWorkspace(
  props: Parameters<typeof useInvestmentWorkspace>[0],
) {
  const { user } = useUser();
  return <AccountInvestment key={user?.id ?? "guest"} {...props} />;
}
function AccountInvestment(
  props: Parameters<typeof useInvestmentWorkspace>[0],
) {
  const controller = useInvestmentWorkspace(props);
  // Back to today closes the date line; focus returns to its summary instead
  // of falling to the page when the reset button goes away.
  const dateSummary = useRef<HTMLElement>(null);
  const dateLine = useRef<HTMLDetailsElement>(null);
  /** On phones the date line waits in the options until it is asked for. */
  const [dateAsked, setDateAsked] = useState(false);
  const {
    setDetails,
    tr,
    open,
    display,
    money,
    locale,
    configured,
    date,
    initialToday,
    setDate,
    view,
    loading,
    load,
    error,
    status,
    notice,
    localizedTabs,
    tab,
    setTab,
    state,
    sum,
    investments,
    wallets,
    unrealized,
    categories,
    from,
    setFrom,
    to,
    setTo,
    activityCategory,
    setActivityCategory,
    name,
    activityKind,
    setActivityKind,
    localize,
    includeCancelled,
    setIncludeCancelled,
    visible,
    setTransaction,
    report,
    filter,
    setFilter,
    download,
    selected,
    transaction,
    editor,
    saved,
    setEditor,
    hidden,
  } = controller;
  /** Both the table and the cards show words; the table's are shorter and
   * its accessible names add the position ("Chi tiết Bitcoin"). */
  function positionActions(p: Position, compact: boolean) {
    const actions = [
      {
        label: tr("Chi tiết"),
        hint: tr("Chi tiết"),
        Icon: Info,
        run: () => setDetails(p.id),
      },
      ...(p.active
        ? [
            {
              label: tr("Giao dịch"),
              hint: tr("Ghi giao dịch"),
              Icon: CirclePlus,
              run: () =>
                open({ type: "transaction", kind: "buy", categoryId: p.id }),
            },
          ]
        : []),
    ];
    return (
      <div className="expense-actions investment-position-actions">
        {actions.map(({ label, hint, Icon, run }) => (
          <button
            type="button"
            key={label}
            className={
              compact ? "expense-secondary is-compact" : "expense-secondary"
            }
            aria-label={compact ? `${label} ${p.name}` : undefined}
            title={compact ? hint : undefined}
            onClick={run}
          >
            <Icon size={compact ? 16 : 18} aria-hidden="true" />
            {compact ? (
              label
            ) : (
              <>
                {label} <span className="sr-only">{p.name}</span>
              </>
            )}
          </button>
        ))}
      </div>
    );
  }
  function positionCard(p: PortfolioPosition) {
    return (
      <article className="panel investment-card" key={p.id}>
        <h3>
          <span aria-hidden="true">{p.emoji}</span> {p.name}
        </h3>
        <strong className="investment-card-value">{display(p.total)}</strong>
        <dl>
          <div>
            <dt>{tr("Giá trị tài sản đã mua")}</dt>
            <dd>{display(p.value)}</dd>
          </div>
          <div>
            <dt>{tr("Vốn đang đầu tư")}</dt>
            <dd>{money(p.cost)}</dd>
          </div>
          <div>
            <dt>{tr("Lãi/lỗ phần đang giữ")}</dt>
            <dd>
              <ProfitLoss value={p.unrealized} missing={tr("Thiếu định giá")} />
            </dd>
          </div>
          <div>
            <dt>{tr("Tiền chờ")}</dt>
            <dd>{money(p.cash)}</dd>
          </div>
          <div>
            <dt>{tr("Tỷ lệ lãi/lỗ")}</dt>
            <dd>{formatROI(p.roi, locale)}</dd>
          </div>
        </dl>
        <p className="expense-muted">
          {p.kind === "cash"
            ? tr("Số dư theo giao dịch")
            : tr("Định giá {0}{1}", {
                0: p.valueDate
                  ? formatDate(p.valueDate, locale)
                  : tr("chưa có"),
                1: p.stale ? tr(" · từ kỳ trước") : "",
              })}
        </p>
        {positionActions(p, false)}
      </article>
    );
  }
  function journalRow({ t, cancelled }: (typeof visible)[number]) {
    const effect = state!.effects.find((e) => e.id === t.id);
    const { Icon, tone } = activityStyles[t.kind];
    const Chip = cancelled ? Ban : Icon;
    // A voided transaction has no effect; show what was originally entered.
    const entered =
      "amount" in t ? t.amount : "value" in t ? t.value : undefined;
    return (
      <article
        className="investment-activity investment-journal-row"
        data-kind={t.kind}
        data-cancelled={cancelled || undefined}
        key={t.id}
      >
        <span className="investment-journal-icon" aria-hidden="true">
          <Chip size={20} />
        </span>
        <div className="investment-journal-body">
          <div className="investment-journal-heading">
            <h3>{name(t.categoryId)}</h3>
            <StatusBadge size="compact" tone={tone} icon={false}>
              {localize(transactionNames)[t.kind]}
            </StatusBadge>
            {cancelled && (
              <StatusBadge size="compact" icon={Ban}>
                {tr("Đã hủy")}
              </StatusBadge>
            )}
          </div>
          <p>
            {formatDate(t.date!, locale)}
            {"cashCategoryId" in t && t.cashCategoryId
              ? ` · ${name(t.cashCategoryId)}`
              : ""}
            {t.note ? ` · ${t.note}` : ""}
          </p>
          <strong>
            {effect ? (
              money(effect.net)
            ) : cancelled && entered !== undefined ? (
              <s>{money(entered)}</s>
            ) : (
              "—"
            )}
          </strong>
        </div>
        <button
          className="expense-secondary investment-view-transaction"
          onClick={() => setTransaction(t.id)}
        >
          {tr("Xem giao dịch")}
          <span className="sr-only">
            {" "}
            {formatDate(t.date!, locale)} {name(t.categoryId)}
          </span>
        </button>
      </article>
    );
  }
  const empty = !!view && !categories.length;
  const createButton = (
    <button
      className={empty ? "expense-primary" : "expense-secondary"}
      disabled={!view || loading}
      onClick={() => open({ type: "create" })}
    >
      {tr("Thêm khoản đầu tư")}
    </button>
  );
  return (
    <div
      className="investment-workspace"
      onMouseDownCapture={focusPointerControl}
    >
      <header className="investment-heading illustrated-heading">
        <div className="heading-copy">
          <p className="eyebrow">{tr("Vốn và giá trị hiện tại")}</p>
          <HelpPageTitle>{tr("Đầu tư")}</HelpPageTitle>
          <p className="lead">
            {tr(
              "Theo dõi từng khoản đầu tư, giữ rõ dòng tiền và những thay đổi theo thời gian.",
            )}
          </p>
        </div>
        <div className="heading-art">
          <AssetScene kind="investments" />
        </div>
      </header>
      <PageGuide
        pageId="investments"
        hasData={view ? categories.length > 0 : undefined}
      />
      {!configured ? (
        <section className="panel">
          <h2>{tr("Đầu tư chưa sẵn sàng")}</h2>
          <p>{tr("Tính năng này chưa sẵn sàng. Bạn có thể thử lại sau.")}</p>
        </section>
      ) : (
        <>
          <div className="investment-toolbar">
            {/* Looking back is an advanced view: one quiet line until used,
                and it says so plainly while a past date is shown. */}
            <details
              ref={dateLine}
              className="investment-date"
              data-idle={!dateAsked && date === initialToday}
              open={date !== initialToday ? true : undefined}
            >
              <summary ref={dateSummary}>
                {date === initialToday
                  ? tr("Xem tài sản tại ngày khác")
                  : tr("Đang xem tài sản ngày {0}", {
                      0: formatDate(date, locale),
                    })}
              </summary>
              <div className="investment-date-body">
                <label>
                  {tr("Xem tài sản tại ngày")}
                  <input
                    type="date"
                    value={date}
                    max={initialToday}
                    onChange={(e) => {
                      if (e.target.value) setDate(e.target.value);
                    }}
                  />
                </label>
                {date !== initialToday && (
                  <CurrentPeriodButton
                    onClick={() => {
                      setDate(initialToday);
                      setDateAsked(true);
                      requestAnimationFrame(() => dateSummary.current?.focus());
                    }}
                  />
                )}
              </div>
            </details>
            <div className="expense-actions">
              {/* As in Savings: the first step stays in view until there is
                  something to record against, then moves into the options. */}
              {empty ? (
                createButton
              ) : (
                <button
                  className="expense-primary"
                  disabled={!view || loading}
                  onClick={() => open({ type: "transaction" })}
                >
                  <Plus size={18} aria-hidden="true" />
                  {tr("Ghi giao dịch")}
                </button>
              )}
              <ActionOptions>
                {!empty && createButton}
                {!dateAsked && date === initialToday && (
                  <button
                    className="expense-secondary investment-date-ask"
                    onClick={() => {
                      setDateAsked(true);
                      requestAnimationFrame(() => {
                        const line = dateLine.current;
                        if (!line) return;
                        line.open = true;
                        line.querySelector("input")?.focus();
                      });
                    }}
                  >
                    {tr("Xem tài sản tại ngày khác")}
                  </button>
                )}
                <button
                  className="expense-secondary"
                  disabled={loading}
                  onClick={() => void load().catch(() => {})}
                >
                  {tr("Tải lại")}
                </button>
              </ActionOptions>
            </div>
          </div>
          <ViewControls
            count={
              tab === "reports"
                ? [
                    filter.from !== `${initialToday.slice(0, 4)}-01-01`,
                    filter.to !== initialToday,
                    filter.kind,
                    filter.categoryId,
                    filter.transactionKind,
                  ].filter(Boolean).length
                : 0
            }
            onReset={() => {
              setActivityCategory("");
              setActivityKind("");
              setFrom("");
              setTo(initialToday);
              setIncludeCancelled(false);
              setFilter({
                from: `${initialToday.slice(0, 4)}-01-01`,
                to: initialToday,
              });
            }}
          />
          {error && (
            <div className="expense-error action-message" role="alert">
              <p>{tr(error)}</p>
              {status === 401 && (
                <Link href="/login?next=/investments">
                  {" "}
                  {tr("Đăng nhập lại")}
                </Link>
              )}
              {status === 503 && (
                <p>
                  {tr(
                    "Chưa tải được dữ liệu đầu tư. Hãy thử lại; nội dung đang nhập được giữ.",
                  )}
                </p>
              )}
            </div>
          )}
          {notice && (
            <p role="status" className="expense-notice">
              {tr(notice)}
            </p>
          )}
          {loading && (
            <LoadingStatus>{tr("Đang tải khoản đầu tư…")}</LoadingStatus>
          )}
          {view && (
            <>
              <ScrollTabs
                role="tablist"
                aria-label={tr("Đầu tư")}
                className="investment-tabs page-tabs"
              >
                {localizedTabs.map(([id, label], i) => (
                  <button
                    key={id}
                    role="tab"
                    id={`investment-tab-${id}`}
                    aria-selected={tab === id}
                    aria-controls={`investment-panel-${id}`}
                    tabIndex={tab === id ? 0 : -1}
                    onClick={() => setTab(id)}
                    onKeyDown={(e) => {
                      let next = i;
                      if (e.key === "ArrowRight")
                        next = (i + 1) % localizedTabs.length;
                      else if (e.key === "ArrowLeft")
                        next =
                          (i + localizedTabs.length - 1) % localizedTabs.length;
                      else if (e.key === "Home") next = 0;
                      else if (e.key === "End") next = localizedTabs.length - 1;
                      else return;
                      e.preventDefault();
                      setTab(localizedTabs[next][0]);
                      document
                        .getElementById(
                          `investment-tab-${localizedTabs[next][0]}`,
                        )
                        ?.focus({ preventScroll: true });
                    }}
                  >
                    {label}
                  </button>
                ))}
              </ScrollTabs>
              <div
                role="tabpanel"
                id={`investment-panel-${tab}`}
                aria-labelledby={`investment-tab-${tab}`}
              >
                {tab === "portfolio" && (
                  <>
                    {/* Three answers first: how much, gain or loss, cash not
                        yet invested. Cost and bought value open on request. */}
                    <div className="investment-metrics investment-summary main-figures">
                      <article className="metric">
                        <span>{tr("Tài sản trong Đầu tư")}</span>
                        <strong>
                          {state!.total === null ? (
                            display(null)
                          ) : (
                            <MoneyFigure value={state!.total} />
                          )}
                        </strong>
                        <p>{tr("Tài sản đã mua và tiền chờ")}</p>
                      </article>
                      <article className="metric">
                        <span>{tr("Lãi/lỗ phần đang giữ")}</span>
                        <strong>
                          <ProfitLoss
                            value={unrealized}
                            missing={tr("Thiếu định giá")}
                          />
                        </strong>
                        <p>{tr("So với số vốn đã bỏ ra để mua")}</p>
                      </article>
                      <article className="metric">
                        <span>{tr("Tiền chờ")}</span>
                        <strong>
                          {display(sum(wallets.map((p) => p.cash)))}
                        </strong>
                        <p>{tr("Tiền trong ví, chưa dùng để mua")}</p>
                      </article>
                    </div>
                    <AnimatedDetails className="investment-metrics-more">
                      <summary>
                        {tr("Xem vốn và giá trị phần đang giữ")}
                      </summary>
                      <dl>
                        <div>
                          <dt>{tr("Vốn đang đầu tư")}</dt>
                          <dd>
                            {display(sum(investments.map((p) => p.cost)))}
                          </dd>
                        </div>
                        <div>
                          <dt>{tr("Giá trị tài sản đã mua")}</dt>
                          <dd>
                            {display(
                              investments.some((p) => p.value === null)
                                ? null
                                : sum(investments.map((p) => p.value)),
                            )}
                          </dd>
                        </div>
                      </dl>
                      <p className="expense-muted">
                        {tr(
                          "Lãi/lỗ = giá trị tài sản đã mua − vốn đang đầu tư. Tiền chờ không tính vào lãi/lỗ.",
                        )}
                      </p>
                    </AnimatedDetails>
                    {!categories.length ? (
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
                    ) : (
                      <>
                        <section className="panel investment-desktop">
                          <h2>{tr("Khoản đầu tư")}</h2>
                          <HelpButton
                            pageId="investments"
                            sectionId="profit"
                            label={tr("Hiểu kết quả đầu tư")}
                          />
                          <div className="investment-table-scroll">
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
                                {investments
                                  .filter((p) => p.active)
                                  .map((p) => (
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
                                            p.roi === null
                                              ? undefined
                                              : formatROI(p.roi, locale)
                                          }
                                          missing={tr("Thiếu định giá")}
                                        />
                                      </td>
                                      <td>
                                        {p.valueDate
                                          ? formatDate(p.valueDate, locale)
                                          : tr("Chưa có")}
                                        {p.stale && (
                                          <small>{tr("Từ kỳ trước")}</small>
                                        )}
                                      </td>
                                      <td>{positionActions(p, true)}</td>
                                    </tr>
                                  ))}
                              </tbody>
                            </ColumnTable>
                          </div>
                        </section>
                        <div className="investment-mobile investment-card-grid">
                          {investments
                            .filter((p) => p.active)
                            .map(positionCard)}
                        </div>
                      </>
                    )}
                  </>
                )}
                {tab === "transactions" && (
                  <>
                    <FilterOptions
                      count={
                        [
                          activityCategory,
                          activityKind,
                          from,
                          to !== initialToday,
                          includeCancelled,
                        ].filter(Boolean).length
                      }
                      onReset={() => {
                        setActivityCategory("");
                        setActivityKind("");
                        setFrom("");
                        setTo(initialToday);
                        setIncludeCancelled(false);
                      }}
                    >
                      <section className="panel investment-filters">
                        <div className="investment-filter-fields">
                          <label>
                            {tr("Từ ngày giao dịch")}
                            <input
                              type="date"
                              value={from}
                              max={date}
                              onChange={(e) => setFrom(e.target.value)}
                            />
                          </label>
                          <label>
                            {tr("Đến ngày giao dịch")}
                            <input
                              type="date"
                              value={to}
                              max={date}
                              onChange={(e) => setTo(e.target.value)}
                            />
                          </label>
                          <label>
                            {tr("Lọc giao dịch theo khoản đầu tư / ví")}
                            <select
                              value={activityCategory}
                              onChange={(e) =>
                                setActivityCategory(e.target.value)
                              }
                            >
                              <option value="">{tr("Tất cả")}</option>
                              {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {name(c.id)}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            {tr("Loại giao dịch lọc")}
                            <select
                              value={activityKind}
                              onChange={(e) => setActivityKind(e.target.value)}
                            >
                              <option value="">{tr("Tất cả loại")}</option>
                              {Object.entries(localize(transactionNames)).map(
                                ([id, name]) => (
                                  <option key={id} value={id}>
                                    {name}
                                  </option>
                                ),
                              )}
                            </select>
                          </label>
                        </div>
                        <label className="investment-checkbox">
                          <input
                            type="checkbox"
                            checked={includeCancelled}
                            onChange={(e) =>
                              setIncludeCancelled(e.target.checked)
                            }
                          />
                          <span>{tr("Hiện cả giao dịch đã hủy")}</span>
                        </label>
                      </section>{" "}
                    </FilterOptions>

                    <section className="panel">
                      <h2>{tr("Nhật ký giao dịch")}</h2>
                      {!visible.length ? (
                        <p>{tr("Chưa có giao dịch phù hợp bộ lọc.")}</p>
                      ) : (
                        <div className="investment-journal">
                          {visible.map(journalRow)}
                        </div>
                      )}
                    </section>
                  </>
                )}
                {tab === "reports" && (
                  <InvestmentReports
                    report={report}
                    filter={filter}
                    onFilter={setFilter}
                    categories={categories}
                    today={view.today}
                    onExport={() => {
                      const q = new URLSearchParams(
                        Object.entries(filter).filter(
                          ([, v]) => v !== undefined,
                        ) as [string, string][],
                      );
                      q.set("format", "csv");
                      q.set("locale", locale);
                      void download(
                        `/reports?${q}`,
                        `investments-${filter.from}-${filter.to}.csv`,
                      );
                    }}
                  />
                )}
                {tab === "manage" && (
                  <>
                    <section className="panel">
                      <h2>{tr("Khoản đầu tư và ví")}</h2>
                      <p className="expense-muted">
                        {tr(
                          "Xóa khỏi danh sách đang dùng bằng cách lưu trữ khi hết tài sản. Toàn bộ lịch sử vẫn được giữ.",
                        )}
                      </p>
                      {categories
                        .filter((c) => c.kind === "investment")
                        .map((c) => {
                          const r = ruleAt(c, date);
                          return (
                            <article key={c.id} className="investment-activity">
                              <div>
                                <h3>
                                  {r?.emoji ?? c.rules[0].emoji} {name(c.id)}
                                </h3>
                                <p>
                                  {c.kind === "cash"
                                    ? tr("Ví tiền chờ")
                                    : tr("Khoản đầu tư")}{" "}
                                  {tr("· từ")} {formatDate(c.start!, locale)}
                                  {r?.active === false
                                    ? tr(" · đã lưu trữ")
                                    : ""}
                                </p>
                              </div>
                              <div className="expense-actions">
                                <button
                                  className="expense-secondary"
                                  onClick={() =>
                                    open({
                                      type: "configure",
                                      categoryId: c.id,
                                    })
                                  }
                                >
                                  <EditCommandGlyph
                                    size={18}
                                    aria-hidden="true"
                                  />
                                  {tr("Sửa")}
                                  <span className="sr-only"> {name(c.id)}</span>
                                </button>
                                <button
                                  className="expense-secondary"
                                  onClick={() =>
                                    open({
                                      type: "transaction",
                                      kind:
                                        c.kind === "cash"
                                          ? "openingCash"
                                          : "openingInvestment",
                                      categoryId: c.id,
                                    })
                                  }
                                >
                                  <History size={18} aria-hidden="true" />
                                  {tr("Mở đầu")}
                                  <span className="sr-only"> {name(c.id)}</span>
                                </button>
                                <button
                                  className="expense-secondary"
                                  onClick={() =>
                                    open({
                                      type:
                                        r?.active === false
                                          ? "restore"
                                          : "archive",
                                      categoryId: c.id,
                                    })
                                  }
                                >
                                  {r?.active === false ? (
                                    <ArchiveRestore
                                      size={18}
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Archive size={18} aria-hidden="true" />
                                  )}
                                  {r?.active === false
                                    ? tr("Khôi phục")
                                    : tr("Xóa / lưu trữ")}
                                  <span className="sr-only"> {name(c.id)}</span>
                                </button>
                              </div>
                            </article>
                          );
                        })}
                      {!categories.length && (
                        <p>{tr("Chưa có khoản đầu tư.")}</p>
                      )}
                    </section>
                  </>
                )}
              </div>
            </>
          )}
        </>
      )}
      {selected && view && (
        <InvestmentDetails
          key={selected.id}
          view={view}
          position={selected}
          onClose={() => setDetails(null)}
          onEdit={open}
          onTransaction={setTransaction}
        />
      )}
      {transaction && view && (
        <InvestmentTransactionDetails
          key={transaction}
          view={view}
          id={transaction}
          onClose={() => setTransaction(null)}
          onEdit={open}
        />
      )}
      {editor && view && (
        <InvestmentEditor
          key={JSON.stringify(editor)}
          mode={editor}
          view={view}
          refresh={load}
          onSaved={saved}
          onClose={() => setEditor(null)}
        />
      )}
      {hidden && <p className="sr-only">{tr("Số tiền đang được che.")}</p>}
    </div>
  );
}
