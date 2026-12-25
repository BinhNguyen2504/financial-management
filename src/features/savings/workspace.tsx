"use client";
import { EmptyState } from "@/components/empty-state";
import { ProfitLoss } from "@/components/profit-loss";
import { ValueChange } from "@/components/value-history";
import { PageGuide } from "@/features/help/page-guide";
import { FilterOptions } from "@/components/filter-options";
import { useUser } from "@/features/profile/user-provider";
import { CurrentPeriodButton, ViewControls } from "@/components/view-controls";
import { ActionOptions } from "@/components/action-options";
import { StatusBadge } from "@/components/status-badge";
import { MonthYearSelect } from "@/components/month-year-select";
import { ScrollTabs } from "@/components/scroll-tabs";
import { formatDate } from "@/i18n/format";

import { Garden } from "@/components/garden";
import { AssetScene } from "@/components/asset-scene";
import { LoadingStatus } from "@/components/loading";
import { focusPointerControl } from "@/components/pointer-focus";

import { endOfMonth, ruleAt } from "@/domain/savings/engine";
import { type ReportFilter } from "@/domain/savings/reports";
import type { CategoryPosition } from "@/domain/savings/types";
import { HelpButton, HelpPageTitle } from "@/features/help/provider";
import { formatDecimal } from "@/i18n/format";
import { Download, Plus, RefreshCw } from "lucide-react";
import { useAddRequest } from "@/components/use-add-request";
import Link from "next/link";

import { SavingsDetails } from "./details";
import { SavingsCategoryTable, SavingsTransactionTable } from "./ledger-tables";
import { SavingsEditor } from "./editor";
import { SavingsHistory } from "./history";

import { kindNames, transactionNames } from "./editor-config";
import { SavingsReports } from "./report-panel";
import { useSavingsWorkspace } from "./use-savings-workspace";
import { MoneyFigure } from "@/components/privacy";
import "@/components/main-figures.css";

export function SavingsWorkspace(
  props: Parameters<typeof useSavingsWorkspace>[0],
) {
  const { user } = useUser();
  return <AccountSavings key={user?.id ?? "guest"} {...props} />;
}
function AccountSavings(props: Parameters<typeof useSavingsWorkspace>[0]) {
  const controller = useSavingsWorkspace(props);
  const {
    localize,
    tr,
    display,
    hidden,
    locale,
    money,
    setDetails,
    configured,
    error,
    status,
    load,
    acceptView,
    loading,
    view,
    month,
    today,
    setMonth,
    setEditor,
    categories,
    tab,
    setTab,
    monthly,
    overviewReport,
    activityCategory,
    setActivityCategory,
    activityKind,
    setActivityKind,
    monthlyTransactions,
    setFilter,
    filter,
    report,
    download,
    reportTransactions,
    selected,
    editor,
    toast,
  } = controller;
  useAddRequest("deposit", !!view, () => {
    // Money put aside just now belongs to today, whatever month was open last.
    setMonth(today.slice(0, 7));
    if (!categories.length) setEditor({ type: "create" });
    else if (categories.some((c) => c.kind === "cash"))
      setEditor({ type: "transaction", kind: "deposit" });
    else setEditor({ type: "transaction" });
  });
  function position(p: CategoryPosition) {
    return (
      <>
        <div>
          <h3>
            <span aria-hidden="true">{p.emoji}</span> {p.name}
          </h3>
          <p className="expense-muted">
            {localize(kindNames)[p.kind]}
            {!p.active ? tr(" · đã lưu trữ") : ""}
          </p>
        </div>
        <strong className="savings-value">{display(p.value)}</strong>
        <div className="savings-position-meta">
          {p.kind === "gold" ? (
            <>
              <span>
                {hidden ? "••••••" : formatDecimal(p.quantity, locale)}{" "}
                {tr(p.unit ?? "")}
              </span>
              <span>
                {tr("Giá vốn")} {money(p.cost)}
              </span>
              <span>
                <ProfitLoss value={p.unrealized} missing={display(null)} />
              </span>
              <span>
                {tr("Giá")}{" "}
                {p.priceDate ? formatDate(p.priceDate, locale) : tr("chưa có")}
                {p.stale ? tr(" · cần cập nhật") : ""}
              </span>
            </>
          ) : (
            <span>
              {p.kind === "deposit"
                ? tr("Gốc đang gửi")
                : tr("Số dư theo giao dịch")}
            </span>
          )}
        </div>
        <button
          className="expense-secondary"
          onClick={() => setDetails(p.id)}
          aria-label={tr("Chi tiết {0}", { 0: p.name })}
        >
          {tr("Chi tiết")}
        </button>
      </>
    );
  }
  const createButton = (
    <button
      className={categories.length ? "expense-secondary" : "expense-primary"}
      onClick={() => setEditor({ type: "create" })}
      disabled={loading}
    >
      {!categories.length && <Plus size={18} aria-hidden="true" />}
      {tr("Thêm khoản tiết kiệm")}
    </button>
  );
  return (
    <div className="savings-workspace" onMouseDownCapture={focusPointerControl}>
      <div className="expense-page-heading illustrated-heading">
        <div className="heading-copy">
          <p className="eyebrow">{tr("Tích lũy có lịch sử")}</p>
          <HelpPageTitle>{tr("Tiết kiệm")}</HelpPageTitle>
          <p className="lead">
            {tr("Tiền, sổ tiết kiệm và vàng — từng bước vun đắp theo tháng.")}
          </p>
        </div>
        <div className="heading-art">
          <AssetScene kind="savings" />
        </div>
      </div>
      <PageGuide
        pageId="savings"
        hasData={view ? categories.length > 0 : undefined}
      />
      {!configured ? (
        <section className="panel">
          <h2>{tr("Tiết kiệm chưa sẵn sàng")}</h2>
          <p>{tr("Tính năng này chưa sẵn sàng. Bạn có thể thử lại sau.")}</p>
        </section>
      ) : (
        <>
          {error && (
            <div role="alert" className="expense-error expense-feedback">
              <p>{tr(error)}</p>
              {status === 401 ? (
                <Link href="/login?next=/savings" className="expense-primary">
                  {tr("Đăng nhập")}
                </Link>
              ) : (
                <button
                  className="expense-secondary"
                  onClick={() => void load().catch(() => {})}
                >
                  {tr("Thử lại")}
                </button>
              )}
            </div>
          )}
          {loading && (
            <LoadingStatus>
              {view
                ? tr("Đang cập nhật sổ tiết kiệm…")
                : tr("Đang mở sổ tiết kiệm…")}
            </LoadingStatus>
          )}
          {view && (
            <>
              <div className="savings-toolbar">
                <MonthYearSelect
                  stepper
                  label={tr("Tháng đang xem")}
                  labelAccessory={
                    <StatusBadge
                      size="compact"
                      tone={view.closed.includes(month) ? "success" : "warning"}
                    >
                      {view.closed.includes(month)
                        ? tr("Đã chốt")
                        : month === today.slice(0, 7)
                          ? tr("Tạm tính")
                          : tr("Chưa chốt")}
                    </StatusBadge>
                  }
                  value={month}
                  min={categories.map((c) => c.start).sort()[0]}
                  max={today.slice(0, 7)}
                  onChange={setMonth}
                >
                  {month !== today.slice(0, 7) && (
                    <CurrentPeriodButton
                      onClick={() => setMonth(today.slice(0, 7))}
                    />
                  )}
                </MonthYearSelect>
              </div>
              <div className="expense-actions savings-main-actions">
                {/* The first step stays in view until there is something to
                    record against; after that it moves into the options. */}
                {categories.length ? (
                  <button
                    className="expense-primary"
                    onClick={() => setEditor({ type: "transaction" })}
                    disabled={loading}
                  >
                    <Plus size={18} aria-hidden="true" />
                    {tr("Ghi giao dịch")}
                  </button>
                ) : (
                  createButton
                )}
                <ActionOptions>
                  {categories.length > 0 && createButton}
                  <button
                    className="expense-secondary"
                    onClick={() => void load().catch(() => {})}
                    disabled={loading}
                  >
                    <RefreshCw size={16} aria-hidden="true" />
                    {tr("Tải lại")}
                  </button>
                  <button
                    className="expense-secondary"
                    onClick={() =>
                      setEditor({
                        type: view.closed.includes(month) ? "reopen" : "close",
                      })
                    }
                  >
                    {view.closed.includes(month)
                      ? tr("Mở lại tháng")
                      : tr("Chốt tháng")}
                  </button>
                  <button
                    className="expense-secondary"
                    onClick={() => setEditor({ type: "price" })}
                    disabled={!categories.some((c) => c.kind === "gold")}
                  >
                    {tr("Cập nhật giá vàng")}
                  </button>
                </ActionOptions>
              </div>
              <ViewControls
                count={
                  tab === "reports"
                    ? [
                        filter.from !== `${today.slice(0, 4)}-01-01`,
                        filter.to !== today,
                        filter.kind,
                        filter.categoryId,
                        filter.transactionKind,
                      ].filter(Boolean).length
                    : 0
                }
                onReset={() => {
                  setActivityCategory("");
                  setActivityKind("");
                  setFilter({ from: `${today.slice(0, 4)}-01-01`, to: today });
                }}
              />
              <ScrollTabs
                className="savings-tabs page-tabs"
                role="tablist"
                aria-label={tr("Tiết kiệm")}
              >
                {Object.entries({
                  overview: tr("Tổng quan"),
                  transactions: tr("Giao dịch"),
                  reports: tr("Báo cáo"),
                  categories: tr("Khoản tiết kiệm"),
                }).map(([id, label], i) => (
                  <button
                    id={`savings-tab-${id}`}
                    key={id}
                    role="tab"
                    aria-selected={tab === id}
                    aria-controls="savings-tabpanel"
                    tabIndex={tab === id ? 0 : -1}
                    onClick={() => setTab(id)}
                    onKeyDown={(e) => {
                      const ids = [
                        "overview",
                        "transactions",
                        "reports",
                        "categories",
                      ];
                      if (
                        ["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                          e.key,
                        )
                      ) {
                        e.preventDefault();
                        const next =
                          e.key === "Home"
                            ? 0
                            : e.key === "End"
                              ? 3
                              : (i + (e.key === "ArrowRight" ? 1 : 3)) % 4;
                        setTab(ids[next]);
                        document
                          .getElementById(`savings-tab-${ids[next]}`)
                          ?.focus({ preventScroll: true });
                      }
                    }}
                  >
                    {label}
                  </button>
                ))}
              </ScrollTabs>
              <div
                role="tabpanel"
                id="savings-tabpanel"
                aria-labelledby={`savings-tab-${tab}`}
                aria-busy={loading}
              >
                {tab === "overview" && monthly && !categories.length && (
                  // Nothing to add up yet: one picture, one sentence, one step.
                  <div className="expense-empty savings-first-step">
                    <Garden variant="jar" />
                    <EmptyState
                      title={tr("Bắt đầu bằng số tiền bạn đang có")}
                      description={tr(
                        "Thêm một khoản tiết kiệm như tiền mặt, sổ tiết kiệm hoặc vàng, kèm số tiền hiện có. Các con số và biểu đồ sẽ hiện khi đã có khoản đầu tiên.",
                      )}
                    >
                      <button
                        className="expense-primary"
                        onClick={() => setEditor({ type: "create" })}
                      >
                        <Plus size={18} aria-hidden="true" />
                        {tr("Thêm khoản tiết kiệm đầu tiên")}
                      </button>
                    </EmptyState>
                  </div>
                )}
                {tab === "overview" && monthly && categories.length > 0 && (
                  <>
                    <div className="savings-metrics main-figures">
                      <article className="metric">
                        <h2>
                          {tr("Tài sản tiết kiệm ·")}{" "}
                          {formatDate(view.state.asOf!, locale)}
                        </h2>
                        <strong>
                          {view.state.total === null ? (
                            display(null)
                          ) : (
                            <MoneyFigure value={view.state.total} />
                          )}
                        </strong>
                        {view.state.total === null && (
                          <p>
                            {tr("Đã định giá")} {money(view.state.knownValue)}
                          </p>
                        )}
                      </article>
                      <article className="metric">
                        <h2>{tr("Biến động tháng")}</h2>
                        <strong>
                          {monthly.before.total === null ||
                          monthly.after.total === null ? (
                            tr("Thiếu dữ liệu")
                          ) : (
                            <ValueChange
                              value={(
                                BigInt(monthly.after.total) -
                                BigInt(monthly.before.total)
                              ).toString()}
                            />
                          )}
                        </strong>
                        <p>{tr("Gồm cả tiền góp thêm và rút ra")}</p>
                      </article>
                      <article className="metric">
                        <h2>{tr("Đã góp thêm tháng này")}</h2>
                        <strong>{money(monthly.activity.external)}</strong>
                        <p>{tr("Không gồm chuyển nội bộ / mở đầu")}</p>
                      </article>
                      <article className="metric">
                        <h2>{tr("Tiền lãi/lỗ tháng này")}</h2>
                        <strong>
                          <ProfitLoss
                            value={monthly.result}
                            missing={display(null)}
                          />
                        </strong>
                        <p>{tr("Đã loại vốn mở đầu và nạp/rút")}</p>
                      </article>
                    </div>
                    {view.due.length > 0 && (
                      <section className="panel savings-alert">
                        <h2>
                          {tr("Sổ đã đến hạn / sắp đến hạn trong 7 ngày")}
                        </h2>
                        {view.due.map((c) => (
                          <p key={c.id}>
                            {c.name} · {formatDate(c.maturity!, locale)} ·{" "}
                            {money(c.principal)}
                          </p>
                        ))}
                      </section>
                    )}
                    {view.state.positions.some((p) => p.stale) && (
                      <p className="expense-notice">
                        {tr("Cần cập nhật giá:")}{" "}
                        {view.state.positions
                          .filter((p) => p.stale)
                          .map((p) => p.name)
                          .join(", ")}
                        {tr(". Giá cũ đang được mang tiếp đến")}{" "}
                        {formatDate(view.state.asOf!, locale)}.
                      </p>
                    )}
                    <section className="panel">
                      <div className="expense-section-heading">
                        <h2>{tr("Các khoản đang tích lũy")}</h2>
                        <HelpButton
                          pageId="savings"
                          sectionId="valuation"
                          label={tr("Vốn và lãi/lỗ")}
                        />
                        <span className="expense-muted">
                          {tr("Mỗi tài sản được tính một lần")}
                        </span>
                      </div>
                      <div className="savings-positions">
                        {view.state.positions
                          .filter((p) => p.active || p.value !== "0")
                          .map((p) => (
                            <article className="savings-position" key={p.id}>
                              {position(p)}
                            </article>
                          ))}
                      </div>
                    </section>
                    <SavingsReports
                      report={overviewReport ?? monthly}
                      compact
                    />
                    <p className="expense-muted">
                      {tr(
                        "Xem tab Báo cáo để đọc bảng số liệu và xuất dữ liệu.",
                      )}
                    </p>
                  </>
                )}
                {tab === "transactions" && (
                  <section className="panel">
                    <h2>
                      {tr("Giao dịch tháng")} {month}
                    </h2>
                    <FilterOptions
                      count={
                        [activityCategory, activityKind].filter(Boolean).length
                      }
                      onReset={() => {
                        setActivityCategory("");
                        setActivityKind("");
                      }}
                    >
                      <div className="savings-filters">
                        <label>
                          {tr("Lọc giao dịch theo khoản tiết kiệm")}
                          <select
                            aria-label={tr(
                              "Lọc giao dịch theo khoản tiết kiệm",
                            )}
                            value={activityCategory}
                            onChange={(e) =>
                              setActivityCategory(e.target.value)
                            }
                          >
                            <option value="">{tr("Tất cả")}</option>
                            {categories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {(ruleAt(c, month) ?? c.rules[0]).name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          {tr("Loại giao dịch lọc")}
                          <select
                            aria-label={tr("Loại giao dịch lọc")}
                            value={activityKind}
                            onChange={(e) => setActivityKind(e.target.value)}
                          >
                            <option value="">{tr("Tất cả")}</option>
                            {Object.entries(localize(transactionNames)).map(
                              ([k, v]) => (
                                <option key={k} value={k}>
                                  {v}
                                </option>
                              ),
                            )}
                          </select>
                        </label>
                      </div>
                    </FilterOptions>
                    <SavingsTransactionTable
                      transactions={monthlyTransactions}
                      categories={categories}
                      effects={view.state.effects}
                      label={`${tr("Giao dịch tháng")} ${month}`}
                      onEdit={setEditor}
                    />
                    <SavingsHistory audit={view.book?.audit ?? []} />
                  </section>
                )}
                {tab === "categories" && (
                  <section className="panel">
                    <h2>{tr("Khoản tiết kiệm")}</h2>
                    <p className="expense-muted">
                      {tr(
                        "Thay đổi theo tháng hiệu lực. Lưu trữ giữ nguyên lịch sử.",
                      )}
                    </p>
                    <SavingsCategoryTable
                      categories={categories}
                      month={month}
                      onEdit={setEditor}
                    />
                  </section>
                )}
                {tab === "reports" && (
                  <>
                    <section className="panel savings-filters">
                      <label>
                        {tr("Kỳ báo cáo")}
                        <select
                          aria-label={tr("Kỳ báo cáo")}
                          defaultValue="custom"
                          onChange={(e) => {
                            const y = month.slice(0, 4),
                              m = Number(month.slice(5));
                            if (e.target.value === "month")
                              setFilter((f) => ({
                                ...f,
                                from: `${month}-01`,
                                to: endOfMonth(month),
                              }));
                            if (e.target.value === "quarter") {
                              const q = String(
                                Math.floor((m - 1) / 3) * 3 + 1,
                              ).padStart(2, "0");
                              setFilter((f) => ({
                                ...f,
                                from: `${y}-${q}-01`,
                                to: endOfMonth(
                                  `${y}-${String(Number(q) + 2).padStart(2, "0")}`,
                                ),
                              }));
                            }
                            if (e.target.value === "year")
                              setFilter((f) => ({
                                ...f,
                                from: `${y}-01-01`,
                                to: `${y}-12-31`,
                              }));
                          }}
                        >
                          <option value="custom">
                            {tr("Khoảng tùy chọn")}
                          </option>
                          <option value="month">{tr("Tháng đang xem")}</option>
                          <option value="quarter">{tr("Quý đang xem")}</option>
                          <option value="year">{tr("Năm đang xem")}</option>
                        </select>
                      </label>
                      <label>
                        {tr("Từ ngày")}
                        <input
                          type="date"
                          value={filter.from}
                          max={today}
                          onChange={(e) =>
                            setFilter((f) => ({ ...f, from: e.target.value }))
                          }
                        />
                      </label>
                      <label>
                        {tr("Đến ngày")}
                        <input
                          type="date"
                          value={filter.to}
                          onChange={(e) =>
                            setFilter((f) => ({ ...f, to: e.target.value }))
                          }
                        />
                      </label>
                      <label>
                        {tr("Lọc báo cáo theo khoản tiết kiệm")}
                        <select
                          aria-label={tr("Lọc báo cáo theo khoản tiết kiệm")}
                          value={filter.categoryId ?? ""}
                          onChange={(e) =>
                            setFilter((f) => ({
                              ...f,
                              categoryId: e.target.value || undefined,
                            }))
                          }
                        >
                          <option value="">{tr("Tất cả")}</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {
                                (ruleAt(c, filter.to.slice(0, 7)) ?? c.rules[0])
                                  .name
                              }
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        {tr("Loại tài sản lọc")}
                        <select
                          aria-label={tr("Loại tài sản lọc")}
                          value={filter.kind ?? ""}
                          onChange={(e) =>
                            setFilter((f) => ({
                              ...f,
                              kind:
                                (e.target.value as ReportFilter["kind"]) ||
                                undefined,
                            }))
                          }
                        >
                          <option value="">{tr("Tất cả")}</option>
                          {Object.entries(localize(kindNames)).map(([k, v]) => (
                            <option value={k} key={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        {tr("Loại giao dịch báo cáo")}
                        <select
                          aria-label={tr("Loại giao dịch báo cáo")}
                          value={filter.transactionKind ?? ""}
                          onChange={(e) =>
                            setFilter((f) => ({
                              ...f,
                              transactionKind: e.target.value || undefined,
                            }))
                          }
                        >
                          <option value="">{tr("Tất cả")}</option>
                          {Object.entries(localize(transactionNames)).map(
                            ([k, v]) => (
                              <option key={k} value={k}>
                                {v}
                              </option>
                            ),
                          )}
                        </select>
                      </label>
                      <button
                        className="expense-secondary"
                        disabled={!report}
                        onClick={() => {
                          const p = new URLSearchParams(
                            Object.fromEntries(
                              Object.entries(filter).filter(([, v]) => v),
                            ) as Record<string, string>,
                          );
                          void download(
                            `/reports?${p}&format=csv&locale=${locale}`,
                            `savings-${filter.from}-${filter.to}.csv`,
                          );
                        }}
                      >
                        <Download size={16} aria-hidden="true" />
                        {tr("Xuất bảng dữ liệu")}
                      </button>
                    </section>
                    {report ? (
                      <>
                        <SavingsReports report={report} />
                        <section className="panel">
                          <h2>{tr("Giao dịch nguồn trong kỳ")}</h2>
                          <SavingsTransactionTable
                            transactions={reportTransactions}
                            categories={categories}
                            effects={report.effects}
                            label={tr("Giao dịch nguồn trong kỳ")}
                            report
                            onEdit={setEditor}
                          />
                        </section>
                      </>
                    ) : (
                      <p role="alert" className="expense-error">
                        {tr("Kiểm tra khoảng ngày báo cáo.")}
                      </p>
                    )}
                  </>
                )}
              </div>
              {selected && (
                <SavingsDetails
                  key={selected.id}
                  view={view}
                  position={selected}
                  onClose={() => setDetails(null)}
                  onEdit={setEditor}
                />
              )}
              {editor && (
                <SavingsEditor
                  mode={editor}
                  view={view}
                  month={month}
                  onClose={() => setEditor(null)}
                  onReload={load}
                  onSaved={async (next) => {
                    setEditor(null);
                    if (next) {
                      acceptView(next);
                      return;
                    }
                    try {
                      await load();
                    } catch {
                      toast(
                        "warning",
                        tr("Đã lưu thay đổi nhưng chưa tải lại được dữ liệu."),
                      );
                    }
                  }}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
