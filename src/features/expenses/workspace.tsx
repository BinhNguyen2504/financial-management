"use client";
import { EmptyState } from "@/components/empty-state";
import { PageGuide } from "@/features/help/page-guide";
import { useUser } from "@/features/profile/user-provider";
import { FilterOptions } from "@/components/filter-options";
import { MultiSelectFilter } from "@/components/multi-select-filter";
import { expenseSortKeys, nextSort, type ExpenseSortKey } from "./sort";
import { CurrentPeriodButton } from "@/components/view-controls";
import { AnimatedDetails } from "@/components/animated-details";
import { StatusBadge } from "@/components/status-badge";
import { MonthYearSelect } from "@/components/month-year-select";
import { ScrollTabs } from "@/components/scroll-tabs";
import { useI18n } from "@/i18n/provider";
import { ColumnPicker, ColumnTable } from "@/components/column-table";
import { Garden } from "@/components/garden";
import { LoadingSpinner, LoadingStatus } from "@/components/loading";
import { focusPointerControl } from "@/components/pointer-focus";

import { ThemeIcon, ThemeText } from "@/components/theme-decoration";

import { jarEmoji } from "@/domain/expenses/emoji";

import type { ExpenseRow } from "@/domain/expenses/types";
import { HelpPageTitle } from "@/features/help/provider";
import {
  Archive,
  ArrowUpRight,
  Check,
  CircleDashed,
  Pencil,
  Plus,
  Settings2,
  Wallet,
} from "lucide-react";
import Link from "next/link";

import { ExpenseDetails, ExpenseLabels } from "./details";
import { ExpenseEditor } from "./editor";

import { monthName, ratio } from "./format";
import { JarClassification } from "./label-visual";
import { ExpenseReports } from "./report-panel";
import { useExpenseWorkspace } from "./use-expense-workspace";
import { canMarkFunded, isFunded } from "./use-funded-toggle";
function JarProgress({ row, pending }: { row: ExpenseRow; pending: boolean }) {
  const { t: tr, numberLocale } = useI18n("expenses");

  if (row.kind === "accumulation")
    return (
      <p className="jar-growth">
        <ThemeIcon size={16} kind="sprout" />{" "}
        {row.status === "planned" ? (
          tr("Dành sẵn cho tương lai")
        ) : (
          <ThemeText name="accumulation" />
        )}
      </p>
    );
  if (row.status === "planned")
    return <p className="jar-growth">{tr("Kế hoạch cho tháng tới")}</p>;
  // Without a typed balance there is nothing to measure: an "used 100%" bar
  // would read as if the money just put in were already gone.
  if (pending)
    return <p className="jar-growth">{tr("Chưa cập nhật số còn lại")}</p>;
  if (BigInt(row.target) === 0n)
    return <p className="jar-growth">{tr("Chưa đặt mức tháng")}</p>;
  const used = ratio(row.spent, row.target);
  return (
    <div className={`jar-progress ${used > 100 ? "is-over" : ""}`}>
      <span>
        {tr("Đã dùng")}{" "}
        {used.toLocaleString(numberLocale, { maximumFractionDigits: 1 })}
        {tr("% mức tháng")}
      </span>
      <div aria-hidden="true">
        <span style={{ width: `${Math.min(100, used)}%` }} />
      </div>
    </div>
  );
}
export function ExpenseWorkspace(
  props: Parameters<typeof useExpenseWorkspace>[0],
) {
  const { user } = useUser();
  return <AccountExpense key={user?.id ?? "guest"} {...props} />;
}
function AccountExpense(props: Parameters<typeof useExpenseWorkspace>[0]) {
  const controller = useExpenseWorkspace(props);
  const {
    balancePending,
    pendingCount,
    tr,
    view,
    setLabelsOpen,
    readonly,
    openEditor,
    configured,
    loading,
    notice,
    error,
    needsLogin,
    reload,
    outsideYears,
    selectedYear,
    locale,
    currentYear,
    setYear,
    setMonth,
    setMethod,
    setGroup,
    setTab,
    month,
    tab,
    archivedTotals,
    money,
    archivedMonths,
    kind,
    setKind,
    filtered,
    sort,
    setSort,
    method,
    methods,
    group,
    groups,
    inactive,
    setInactive,
    funded,
    setFunded,
    fundedCounts,
    fundedToggle,
    selectedMonth,
    total,
    future,
    funding,
    rows,
    setDetail,
    hidden,
    editor,
    editorKey,
    setEditor,
    saved,
    acceptView,
    detail,
    yearRows,
    labelsOpen,
  } = controller;
  const multiLabels = {
    all: tr("Tất cả"),
    count: (selected: number) => tr("{0} đã chọn", { 0: selected }),
    clear: tr("Bỏ chọn tất cả"),
  };
  const sortNames: Record<ExpenseSortKey, string> = {
    name: tr("Khoản chi"),
    target: tr("Mức tháng"),
    opening: tr("Chuyển sang"),
    required: tr("Cần thêm"),
    funded: future ? tr("Dự kiến bỏ") : tr("Đã bỏ hũ"),
    spent: tr("Thực chi"),
    closing: tr("Còn lại"),
  };
  // A plain function (not a component) so ColumnTable can still read the header text.
  const sortHeader = (key: ExpenseSortKey) => {
    const active = sort.key === key;
    return (
      <th
        scope="col"
        aria-sort={
          active
            ? sort.direction === "asc"
              ? "ascending"
              : "descending"
            : "none"
        }
      >
        <button
          type="button"
          className="expense-sort-button"
          onClick={() => setSort(nextSort(sort, key))}
        >
          {sortNames[key]}
          <span aria-hidden="true">
            {active ? (sort.direction === "asc" ? "↑" : "↓") : "↕"}
          </span>
        </button>
      </th>
    );
  };

  // One-tap mark; the label stays constant and aria-pressed carries the state.
  // While its command is saving the icon becomes a spinner and the button stays
  // in place, so the row does not jump.
  const fundedButton = (row: ExpenseRow) => {
    if (readonly || !canMarkFunded(row)) return null;
    const saving = fundedToggle.isPending(row);
    return (
      <button
        type="button"
        className="expense-fund-button"
        aria-pressed={isFunded(row)}
        aria-busy={saving}
        aria-label={tr("Đánh dấu {0} đã bỏ hũ", { 0: row.name })}
        disabled={saving}
        onClick={() => fundedToggle.toggle(row)}
      >
        {saving ? (
          <LoadingSpinner />
        ) : isFunded(row) ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <CircleDashed size={16} aria-hidden="true" />
        )}
        {tr("Đã bỏ hũ")}
      </button>
    );
  };
  const updateBalance = (row: ExpenseRow) =>
    openEditor({ mode: "month", row, balanceOnly: true });
  const fundedBadge = (row: ExpenseRow) =>
    canMarkFunded(row) ? (
      <StatusBadge tone={isFunded(row) ? "success" : "warning"} size="compact">
        {isFunded(row) ? tr("Đã bỏ hũ") : tr("Chưa bỏ hũ")}
      </StatusBadge>
    ) : null;
  // Figures that are still zero only because the money has not been put in yet.
  const pendingFigure = (row: ExpenseRow) =>
    canMarkFunded(row) && !isFunded(row) ? "expense-figure-pending" : undefined;
  const fundedClass = (row: ExpenseRow) =>
    [
      canMarkFunded(row) ? (isFunded(row) ? "is-funded" : "is-unfunded") : "",
      fundedToggle.isPending(row) ? "is-updating" : "",
    ]
      .filter(Boolean)
      .join(" ");
  return (
    <div
      className="expenses-workspace"
      onMouseDownCapture={focusPointerControl}
    >
      <div className="expense-page-heading illustrated-heading">
        <div className="heading-copy">
          <p className="eyebrow">{tr("MỖI KHOẢN TIỀN, MỘT MỤC ĐÍCH")}</p>
          <HelpPageTitle>{tr("Chi tiêu")}</HelpPageTitle>
          <p className="lead">
            {tr("Chuẩn bị cho tháng này. Dành sẵn cho những đợt chi sắp tới.")}
          </p>
        </div>
        <div className="heading-art">
          <Garden variant="jar" />
        </div>
        {view?.book && (
          <div className="expense-actions heading-actions">
            <button
              className="expense-secondary"
              onClick={() => setLabelsOpen(true)}
            >
              <Settings2 size={17} /> {tr("Phân loại")}
            </button>
            {!readonly && (
              <button
                className="expense-primary"
                onClick={() => openEditor({ mode: "create" })}
              >
                <Plus size={18} /> {tr("Thêm hũ")}
              </button>
            )}
          </div>
        )}
      </div>
      <PageGuide pageId="budgets" />
      {!configured ? (
        <section className="panel expense-setup">
          <Garden variant="jar" />
          <h2>{tr("Sẵn sàng cho những khoản chi của bạn")}</h2>
          <p>{tr("Tính năng này chưa sẵn sàng. Bạn có thể thử lại sau.")}</p>
          <p className="expense-muted">
            {tr("Dữ liệu chi tiêu không được lưu tạm trong trình duyệt.")}
          </p>
          <Link className="expense-secondary" href="/login">
            {tr("Đến trang đăng nhập")}
          </Link>
        </section>
      ) : (
        <>
          {loading && !view ? (
            <LoadingStatus>{tr("Đang tải dữ liệu chi tiêu…")}</LoadingStatus>
          ) : (
            <p role="status" className="expense-status">
              {tr(notice)}
            </p>
          )}
          {error && (
            <div className="expense-notice expense-feedback" role="alert">
              <p>{tr(error)}</p>
              {needsLogin ? (
                <Link className="expense-primary" href="/login">
                  {tr("Đăng nhập")}
                </Link>
              ) : (
                <button
                  className="expense-secondary"
                  disabled={loading}
                  aria-busy={loading}
                  onClick={() => void reload().catch(() => {})}
                >
                  {loading && <LoadingSpinner />} {tr("Thử tải lại")}
                </button>
              )}
            </div>
          )}
          {view && !view.book && (
            <section className="panel expense-setup">
              <Garden variant="sprout" />
              <h2>{tr("Bắt đầu từ tháng bạn chọn")}</h2>
              <p>
                {tr(
                  "Thêm các khoản chi định kỳ và khoản cần tích lũy. Ứng dụng tự tính tiền cần bỏ hũ; bạn chỉ điều chỉnh những tháng có thay đổi.",
                )}
              </p>
              <button
                className="expense-primary"
                onClick={() => openEditor({ mode: "initialize" })}
              >
                {tr("Chọn tháng bắt đầu")}
              </button>
            </section>
          )}
          {view?.book && (
            <>
              {outsideYears && (
                <div className="data-warning" role="status">
                  {tr("Năm")} {selectedYear}{" "}
                  {tr("chưa có dữ liệu. Sổ đang quản lý từ")}{" "}
                  {monthName(view.book.start, locale)} {tr("đến năm")}{" "}
                  {currentYear}.
                  <button
                    type="button"
                    className="expense-secondary"
                    onClick={() => {
                      setYear(currentYear);
                      setMonth(Number(view.today.slice(5, 7)));
                    }}
                  >
                    {tr("Về năm hiện tại")}
                  </button>
                </div>
              )}
              <div className="expense-toolbar">
                <div className="expense-filters">
                  <MonthYearSelect
                    monthDisabled={(period) => period < view.book!.start}
                    value={`${selectedYear}-${String(month ?? 1).padStart(2, "0")}`}
                    onChange={(period) => {
                      const nextYear = Number(period.slice(0, 4));
                      if (nextYear !== selectedYear) {
                        setMethod([]);
                        setGroup([]);
                        setTab("month");
                      }
                      setYear(nextYear);
                      const requested =
                        period < view.book!.start &&
                        nextYear === Number(view.book!.start.slice(0, 4))
                          ? view.book!.start
                          : period;
                      setMonth(Number(requested.slice(5, 7)));
                    }}
                    yearLabel={(value) => {
                      const entry = view.book!.years.find(
                        (item) => item.year === value,
                      );
                      return `${value}${entry?.closedAt ? tr(" · Đã chốt") : !entry ? tr(" · Chưa có dữ liệu") : value === currentYear ? tr(" · Hiện tại") : tr(" · Chưa chốt")}`;
                    }}
                  >
                    {selectedMonth !== view.today.slice(0, 7) && (
                      <CurrentPeriodButton
                        onClick={() => {
                          setYear(currentYear);
                          setMonth(Number(view.today.slice(5, 7)));
                        }}
                      />
                    )}
                  </MonthYearSelect>
                </div>
                <ScrollTabs
                  className="expense-segment"
                  role="group"
                  aria-label={tr("Nội dung chi tiêu")}
                >
                  <button
                    aria-pressed={tab === "month"}
                    onClick={() => setTab("month")}
                  >
                    {tr("Theo tháng")}
                  </button>
                  <button
                    aria-pressed={tab === "reports"}
                    disabled={selectedYear !== currentYear}
                    onClick={() => setTab("reports")}
                  >
                    {tr("Báo cáo năm")}
                  </button>
                </ScrollTabs>
              </div>
              {selectedYear < currentYear && !outsideYears && (
                <div className="expense-notice expense-archive-note">
                  <Archive size={20} aria-hidden="true" />
                  <p>
                    {readonly
                      ? tr(
                          "Năm {0} đã chốt. Bạn có thể xem lịch sử. Sao lưu toàn bộ dữ liệu trong Cài đặt.",
                          { 0: selectedYear },
                        )
                      : tr(
                          "Năm {0} chưa chốt. Hoàn tất dữ liệu trước khi lưu trữ; số dư năm mới sẽ được cập nhật theo.",
                          { 0: selectedYear },
                        )}
                  </p>
                  {!readonly && (
                    <button
                      className="expense-primary"
                      onClick={() =>
                        openEditor({ mode: "closeYear", year: selectedYear })
                      }
                    >
                      {tr("Chốt năm")} {selectedYear}
                    </button>
                  )}
                </div>
              )}
              {selectedYear < currentYear && !outsideYears && (
                <AnimatedDetails className="panel expense-archive-summary">
                  <summary>
                    <span className="status-meta">
                      <span>
                        {tr("Tổng kết năm")} {selectedYear}
                      </span>
                      <StatusBadge
                        size="compact"
                        tone={readonly ? "success" : "warning"}
                      >
                        {readonly ? tr("Đã lưu") : tr("Chưa chốt")}
                      </StatusBadge>
                    </span>
                  </summary>
                  <p className="expense-muted">
                    {tr(
                      "Tổng hợp toàn bộ hũ của năm, không áp dụng bộ lọc bên dưới.",
                    )}
                  </p>
                  {archivedTotals && (
                    <div className="expense-report-totals">
                      <span>
                        {tr("Đầu năm:")}{" "}
                        <strong>{money(archivedTotals.opening)}</strong>
                      </span>
                      <span>
                        {tr("Bỏ hũ:")}{" "}
                        <strong>{money(archivedTotals.funding)}</strong>
                      </span>
                      <span>
                        {tr("Thực chi:")}{" "}
                        <strong>{money(archivedTotals.spent)}</strong>
                      </span>
                      <span>
                        {tr("Cuối năm:")}{" "}
                        <strong>{money(archivedTotals.closing)}</strong>
                      </span>
                    </div>
                  )}
                  <div className="expense-table-scroll">
                    <ColumnTable tableId="expenses-workspace-1">
                      <caption className="sr-only">
                        {tr("Tổng kết từng tháng năm")} {selectedYear}
                        {tr(", đơn vị VND")}
                      </caption>
                      <thead>
                        <tr>
                          <th>{tr("Tháng")}</th>
                          <th>{tr("Bỏ hũ")}</th>
                          <th>{tr("Thực chi")}</th>
                          <th>{tr("Còn lại")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {archivedMonths.map((item) => (
                          <tr key={item.key}>
                            <th>{monthName(item.key, locale)}</th>
                            <td>{money(item.funding)}</td>
                            <td>{money(item.spent)}</td>
                            <td>{money(item.closing)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </ColumnTable>
                  </div>
                </AnimatedDetails>
              )}
              {tab === "month" && (
                <section
                  className="expense-metrics"
                  aria-label={tr("Tổng hợp {0}", {
                    0: monthName(selectedMonth, locale),
                  })}
                >
                  {[
                    { name: tr("Mức tháng"), value: total("target") },
                    {
                      name: tr("Cần thêm mặc định"),
                      value: total("required"),
                    },
                    {
                      name: future
                        ? tr("Dự kiến bỏ hũ")
                        : tr("Đã ghi nhận bỏ hũ"),
                      value: funding,
                    },
                    {
                      name: future
                        ? tr("Thực chi chưa phát sinh")
                        : selectedMonth === view.today.slice(0, 7)
                          ? tr("Thực chi · tạm tính")
                          : tr("Thực chi"),
                      value: total("spent"),
                      assumed: pendingCount > 0,
                    },
                    {
                      name: future ? tr("Số dư dự kiến") : tr("Số còn lại"),
                      value: total("closing"),
                      assumed: pendingCount > 0,
                    },
                  ].map((metric) => (
                    <article className="metric" key={metric.name}>
                      <h2>{metric.name}</h2>
                      <p>{money(metric.value)}</p>
                      {metric.assumed && (
                        <small>
                          {tr("Tạm tính {0} hũ đã chi hết", {
                            0: pendingCount,
                          })}
                        </small>
                      )}
                    </article>
                  ))}
                </section>
              )}
              <FilterOptions
                resetPlacement="after"
                count={
                  [
                    kind.length > 0,
                    method.length > 0,
                    group.length > 0,
                    funded.length > 0,
                    inactive,
                  ].filter(Boolean).length
                }
                onReset={() => {
                  setKind([]);
                  setMethod([]);
                  setGroup([]);
                  setFunded([]);
                  setInactive(false);
                }}
              >
                <div className="expense-filters expense-filter-panel">
                  <MultiSelectFilter
                    labels={multiLabels}
                    legend={tr("Loại hũ")}
                    value={kind}
                    onChange={setKind}
                    options={[
                      { value: "monthly", label: tr("Chi trong tháng") },
                      { value: "accumulation", label: tr("Tích lũy") },
                    ]}
                  />
                  <MultiSelectFilter
                    labels={multiLabels}
                    legend={tr("Phương thức")}
                    value={method}
                    onChange={setMethod}
                    options={methods.map((m) => ({ value: m, label: m }))}
                  />
                  <MultiSelectFilter
                    labels={multiLabels}
                    legend={tr("Nhóm mục đích")}
                    value={group}
                    onChange={setGroup}
                    options={groups.map((g) => ({ value: g, label: g }))}
                  />
                  <MultiSelectFilter
                    labels={multiLabels}
                    legend={tr("Tình trạng bỏ hũ")}
                    value={funded}
                    onChange={setFunded}
                    options={[
                      {
                        value: "unfunded",
                        label: `${tr("Chưa bỏ hũ")} (${fundedCounts.unfunded})`,
                      },
                      {
                        value: "funded",
                        label: `${tr("Đã bỏ hũ")} (${fundedCounts.funded})`,
                      },
                    ]}
                  />
                  <label className="expense-checkbox">
                    <input
                      type="checkbox"
                      checked={inactive}
                      onChange={(e) => setInactive(e.target.checked)}
                    />{" "}
                    {tr("Gồm hũ đã ngừng")}
                  </label>
                </div>
              </FilterOptions>
              {tab === "reports" ? (
                <ExpenseReports view={view} filters={{ kind, method, group }} />
              ) : (
                <>
                  <div className="expense-section-heading">
                    <h2>{monthName(selectedMonth, locale)}</h2>
                    <div className="expense-section-tools">
                      <span className="expense-muted">
                        {rows.length} {tr("hũ")}
                        {future ? tr(" · Kế hoạch") : ""}
                        {readonly ? tr(" · Chỉ xem") : ""}
                      </span>
                      <span
                        className={`expense-saving ${fundedToggle.saving ? "is-active" : ""}`}
                      >
                        {fundedToggle.saving && (
                          <>
                            <LoadingSpinner /> {tr("Đang lưu thay đổi…")}
                          </>
                        )}
                      </span>
                      {rows.length > 1 && (
                        <div className="expense-sort-control">
                          <label>
                            <span>{tr("Sắp xếp theo")}</span>
                            <select
                              value={sort.key}
                              onChange={(e) =>
                                setSort({
                                  ...sort,
                                  key: e.target.value as ExpenseSortKey | "",
                                })
                              }
                            >
                              <option value="">{tr("Mặc định")}</option>
                              {expenseSortKeys.map((key) => (
                                <option key={key} value={key}>
                                  {sortNames[key]}
                                </option>
                              ))}
                            </select>
                          </label>
                          <button
                            type="button"
                            className="expense-secondary"
                            disabled={!sort.key}
                            onClick={() =>
                              setSort({
                                ...sort,
                                direction:
                                  sort.direction === "asc" ? "desc" : "asc",
                              })
                            }
                          >
                            {sort.direction === "asc"
                              ? tr("Tăng dần")
                              : tr("Giảm dần")}
                          </button>
                        </div>
                      )}
                      {rows.length > 0 && (
                        <ColumnPicker
                          tableId="expenses-workspace-2"
                          columns={[
                            { id: tr("Khoản chi"), fixed: true },
                            ...[
                              tr("Mức tháng"),
                              tr("Chuyển sang"),
                              tr("Cần thêm"),
                              future ? tr("Dự kiến bỏ") : tr("Đã bỏ hũ"),
                              tr("Thực chi"),
                              tr("Còn lại"),
                            ].map((id) => ({ id })),
                            { id: tr("Thao tác"), fixed: true },
                          ]}
                        />
                      )}
                    </div>
                  </div>
                  {pendingCount > 0 && (
                    <p className="expense-notice">
                      {tr(
                        "{0} hũ chưa cập nhật số còn lại, nên số tổng ở trên tạm tính là đã chi hết. Khi bạn nhập số tiền còn trong hũ, số tổng và tháng sau sẽ tính theo số đó.",
                        { 0: pendingCount },
                      )}
                    </p>
                  )}
                  {rows.length ? (
                    <>
                      <div className="expense-desktop-table expense-table-scroll">
                        <ColumnTable
                          tableId="expenses-workspace-2"
                          showColumnPicker={false}
                        >
                          <caption className="sr-only">
                            {tr("Các hũ trong")}{" "}
                            {monthName(selectedMonth, locale)}
                            {tr(", đơn vị VND")}
                          </caption>
                          <thead>
                            <tr>
                              {sortHeader("name")}
                              {sortHeader("target")}
                              {sortHeader("opening")}
                              {sortHeader("required")}
                              {sortHeader("funded")}
                              {sortHeader("spent")}
                              {sortHeader("closing")}
                              <th>{tr("Thao tác")}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {rows.map((row) => (
                              <tr key={row.jarId} className={fundedClass(row)}>
                                <th>
                                  <button
                                    className="expense-name-button"
                                    onClick={() => setDetail(row)}
                                  >
                                    <span
                                      className="jar-emoji"
                                      aria-hidden="true"
                                    >
                                      {jarEmoji(row.name, row.kind, row.emoji)}
                                    </span>
                                    {row.name}
                                    <ArrowUpRight
                                      size={14}
                                      aria-hidden="true"
                                    />
                                  </button>
                                  <JarClassification
                                    row={row}
                                    labels={view.book?.labels}
                                  />
                                  <JarProgress
                                    row={row}
                                    pending={balancePending(row)}
                                  />
                                </th>
                                <td>{money(row.target)}</td>
                                <td>{money(row.opening)}</td>
                                <td>{money(row.required)}</td>
                                {/* The row itself (background, edge bar, muted figures) shows the state; the text is for assistive tech. */}
                                <td className={pendingFigure(row)}>
                                  {money(
                                    (
                                      BigInt(row.funding) + BigInt(row.extra)
                                    ).toString(),
                                  )}
                                  {canMarkFunded(row) && (
                                    <span className="sr-only">
                                      {" "}
                                      {isFunded(row)
                                        ? tr("Đã bỏ hũ")
                                        : tr("Chưa bỏ hũ")}
                                    </span>
                                  )}
                                  {canMarkFunded(row) &&
                                    !isFunded(row) &&
                                    BigInt(row.required) > 0n && (
                                      <small className="expense-fund-need">
                                        {tr("Cần bỏ {0}", {
                                          0: money(row.required),
                                        })}
                                      </small>
                                    )}
                                </td>
                                <td className={pendingFigure(row)}>
                                  {balancePending(row)
                                    ? tr("Chưa cập nhật")
                                    : money(row.spent)}
                                  {BigInt(row.over) > 0n &&
                                    !balancePending(row) && (
                                      <small className="expense-over">
                                        {tr("Vượt")} {money(row.over)}
                                      </small>
                                    )}
                                </td>
                                <td>
                                  {money(
                                    balancePending(row)
                                      ? row.available
                                      : row.closing,
                                  )}
                                  {!readonly && balancePending(row) && (
                                    <button
                                      type="button"
                                      className="expense-balance-button"
                                      aria-label={tr(
                                        "Cập nhật số còn lại của {0}",
                                        { 0: row.name },
                                      )}
                                      onClick={() => updateBalance(row)}
                                    >
                                      {tr("Cập nhật")}
                                    </button>
                                  )}
                                </td>
                                <td>
                                  <div className="expense-row-actions">
                                    {fundedButton(row)}
                                    {!readonly && (
                                      <button
                                        className="expense-icon-button expense-edit-action"
                                        aria-label={tr("Điều chỉnh {0}", {
                                          0: row.name,
                                        })}
                                        data-tooltip={tr("Điều chỉnh {0}", {
                                          0: row.name,
                                        })}
                                        onClick={() =>
                                          openEditor({ mode: "month", row })
                                        }
                                      >
                                        <Pencil size={17} aria-hidden="true" />
                                      </button>
                                    )}
                                    {!readonly &&
                                      !future &&
                                      row.kind === "accumulation" && (
                                        <button
                                          className="expense-icon-button expense-spend-action"
                                          aria-label={tr("Dùng tiền")}
                                          data-tooltip={tr("Dùng tiền")}
                                          onClick={() =>
                                            openEditor({ mode: "spend", row })
                                          }
                                        >
                                          <Wallet
                                            size={17}
                                            aria-hidden="true"
                                          />
                                        </button>
                                      )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </ColumnTable>
                      </div>
                      <div className="expense-mobile-cards">
                        {rows.map((row) => (
                          <article
                            key={row.jarId}
                            className={`panel expense-jar-card ${fundedClass(row)}`}
                          >
                            <div>
                              <button
                                className="expense-name-button"
                                onClick={() => setDetail(row)}
                              >
                                <span className="jar-emoji" aria-hidden="true">
                                  {jarEmoji(row.name, row.kind, row.emoji)}
                                </span>
                                {row.name}
                                <ArrowUpRight size={16} />
                              </button>
                              <JarClassification
                                row={row}
                                labels={view.book?.labels}
                              />
                              {fundedBadge(row)}
                            </div>
                            <div className="jar-balance">
                              <span>
                                {future
                                  ? tr("Số dư dự kiến")
                                  : balancePending(row)
                                    ? tr("Có trong hũ")
                                    : tr("Còn trong hũ")}
                              </span>
                              <strong>
                                {money(
                                  balancePending(row)
                                    ? row.available
                                    : row.closing,
                                )}
                              </strong>
                            </div>
                            <JarProgress
                              row={row}
                              pending={balancePending(row)}
                            />
                            <AnimatedDetails className="jar-details">
                              <summary>{tr("Các khoản trong hũ")}</summary>
                              <dl>
                                {[
                                  [tr("Mức tháng"), row.target],
                                  [tr("Chuyển sang"), row.opening],
                                  [tr("Cần thêm"), row.required],
                                  [
                                    future ? tr("Dự kiến bỏ") : tr("Đã bỏ hũ"),
                                    (
                                      BigInt(row.funding) + BigInt(row.extra)
                                    ).toString(),
                                  ],
                                  [
                                    tr("Thực chi"),
                                    balancePending(row) ? null : row.spent,
                                  ],
                                  [
                                    tr("Còn lại"),
                                    balancePending(row) ? null : row.closing,
                                  ],
                                ]
                                  .filter(([label]) => !hidden.includes(label!))
                                  .map(([label, value]) => (
                                    <div key={label}>
                                      <dt>{label}</dt>
                                      <dd>
                                        {value === null
                                          ? tr("Chưa cập nhật")
                                          : money(value)}
                                      </dd>
                                    </div>
                                  ))}
                              </dl>
                            </AnimatedDetails>
                            {BigInt(row.over) > 0n && !balancePending(row) && (
                              <p className="expense-over">
                                {tr("Vượt mức")} {money(row.over)}
                              </p>
                            )}
                            {!readonly && (
                              <div className="expense-actions">
                                {fundedButton(row)}
                                {balancePending(row) && (
                                  <button
                                    className="expense-secondary"
                                    onClick={() => updateBalance(row)}
                                  >
                                    {tr("Cập nhật số còn lại")}
                                  </button>
                                )}
                                <button
                                  className="expense-secondary"
                                  onClick={() =>
                                    openEditor({ mode: "month", row })
                                  }
                                >
                                  {tr("Điều chỉnh")}
                                </button>
                                {row.kind === "accumulation" && !future && (
                                  <button
                                    className="expense-primary"
                                    onClick={() =>
                                      openEditor({ mode: "spend", row })
                                    }
                                  >
                                    {tr("Dùng tiền")}
                                  </button>
                                )}
                              </div>
                            )}
                          </article>
                        ))}
                      </div>
                    </>
                  ) : (
                    <section className="panel expense-empty">
                      <EmptyState
                        title={tr(
                          filtered
                            ? "Không có hũ phù hợp bộ lọc"
                            : "Chưa có hũ trong tháng này",
                        )}
                        description={tr(
                          filtered
                            ? "Bỏ điều kiện lọc để xem lại các hũ trong tháng đang chọn."
                            : "Tạo hũ đầu tiên theo mục đích như sinh hoạt. Nếu đã tạo hũ ở kỳ khác, kiểm tra lại tháng đang xem.",
                        )}
                      >
                        {filtered ? (
                          <button
                            className="expense-secondary"
                            onClick={() => {
                              setKind([]);
                              setMethod([]);
                              setGroup([]);
                              setFunded([]);
                              setInactive(false);
                            }}
                          >
                            {tr("Đặt lại bộ lọc")}
                          </button>
                        ) : (
                          !readonly && (
                            <button
                              className="expense-primary"
                              onClick={() => openEditor({ mode: "create" })}
                            >
                              <Plus size={17} aria-hidden="true" />
                              {tr("Thêm hũ chi tiêu")}
                            </button>
                          )
                        )}
                      </EmptyState>
                    </section>
                  )}
                </>
              )}
            </>
          )}
        </>
      )}
      {editor && view && (
        <ExpenseEditor
          key={editorKey}
          editor={editor}
          view={view}
          month={selectedMonth}
          onClose={() => setEditor(null)}
          onSaved={saved}
          onView={acceptView}
          onReload={reload}
        />
      )}
      {detail && view?.book && (
        <ExpenseDetails
          key={detail.jarId}
          row={detail}
          yearRows={yearRows}
          book={view.book}
          year={selectedYear}
          readonly={readonly}
          onClose={() => setDetail(null)}
          onEdit={openEditor}
        />
      )}
      {labelsOpen && view?.book && (
        <ExpenseLabels
          book={view.book}
          onClose={() => setLabelsOpen(false)}
          onEdit={openEditor}
        />
      )}
    </div>
  );
}
