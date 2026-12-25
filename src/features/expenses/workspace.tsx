"use client";
import { monthChange } from "@/domain/shared/month-compare";
import { EmptyState } from "@/components/empty-state";
import { PageGuide } from "@/features/help/page-guide";
import { useUser } from "@/features/profile/user-provider";
import { FilterOptions } from "@/components/filter-options";
import { MultiSelectFilter } from "@/components/multi-select-filter";
import { expenseSortKeys, nextSort, type ExpenseSortKey } from "./sort";
import { CurrentPeriodButton } from "@/components/view-controls";
import { AnimatedDetails } from "@/components/animated-details";
import { FigureReason } from "@/components/figure-reason";
import { StatusBadge } from "@/components/status-badge";
import { PeriodPicker } from "@/components/period-picker";
import { ScrollTabs } from "@/components/scroll-tabs";
import { ColumnPicker, ColumnTable } from "@/components/column-table";
import { Garden } from "@/components/garden";
import { LoadingSpinner, LoadingStatus } from "@/components/loading";
import { JarVessel } from "@/components/jar-vessel";
import { breaks, PageHero } from "@/components/page-hero";
import { MoneyFigure } from "@/components/privacy";
import { focusPointerControl } from "@/components/pointer-focus";

import { useAddRequest } from "@/components/use-add-request";
import {
  fundingDue,
  jarLevel,
  moneyLeft,
  needsAttention,
} from "@/domain/expenses/balance";
import { jarEmoji } from "@/domain/expenses/emoji";

import type { ExpenseRow } from "@/domain/expenses/types";
import { HelpPageTitle } from "@/features/help/provider";
import {
  Archive,
  ArrowUpRight,
  Check,
  PiggyBank,
  Pencil,
  Plus,
  Receipt,
  Tags,
} from "lucide-react";
import Link from "next/link";

import { ExpenseDetails, ExpenseLabels } from "./details";
import { ExpenseEditor } from "./editor";

import { JarCards } from "./jar-cards";
import { spendableJars } from "./use-quick-spend";
import { JarProgress } from "./jar-progress";
import { PurchaseList, type PurchaseActions } from "./purchase-list";
import { QuickSpendDialog } from "./quick-spend-dialog";
import { RecordForms } from "./record-dialog";
import { FixedJarsDialog, RemovePurchaseDialog } from "./small-dialogs";
import { monthName } from "./format";
import { JarClassification } from "./label-visual";
import { ExpenseReports } from "./report-panel";
import { useExpenseWorkspace } from "./use-expense-workspace";
import { canMarkFunded, isFunded } from "./use-funded-toggle";
export function ExpenseWorkspace(
  props: Parameters<typeof useExpenseWorkspace>[0],
) {
  const { user } = useUser();
  return <AccountExpense key={user?.id ?? "guest"} {...props} />;
}
/** Columns that explain where the money came from; shown on request. */
const defaultHiddenColumns = ["Còn dư từ tháng trước", "Cần bỏ thêm"];
function AccountExpense(props: Parameters<typeof useExpenseWorkspace>[0]) {
  const controller = useExpenseWorkspace(props);
  const {
    allPurchases,
    purchases,
    monthJars,
    listedSpent,
    asking,
    setAsking,
    quick,
    setQuick,
    currentMonth,
    canSpend,
    inputOf,
    balancePending,
    pendingCount,
    tr,
    view,
    savedView,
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
    previousMonth,
    previousSpent,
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
    totals,
    future,
    rows,
    setDetail,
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
    name: tr("Hũ"),
    target: tr("Mức tháng"),
    opening: tr("Còn dư từ tháng trước"),
    required: tr("Cần bỏ thêm"),
    funded: future ? tr("Dự kiến bỏ vào") : tr("Đã bỏ vào"),
    spent: tr("Đã chi"),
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

  // Without a jar there is nothing to spend from: offer the step that is missing.
  useAddRequest("spend", !!view, () => {
    if (!view?.book) openEditor({ mode: "initialize" });
    else if (spendableJars(view).length) setQuick({});
    else openEditor({ mode: "create" });
  });
  // "Ghi" on the phone bar.
  useAddRequest("record", !!view, () => {
    setAsking({ kind: "record" });
  });
  useAddRequest("fixed", !!view, () => {
    if (view?.book) setAsking({ kind: "fixed" });
  });
  const purchaseActions: PurchaseActions = {
    onEdit: (purchase) => {
      const spend = view?.book?.spends.find((s) => s.id === purchase.spendId);
      const row = view?.rows.find(
        (r) =>
          r.jarId === purchase.jarId && r.month === purchase.date.slice(0, 7),
      );
      if (spend && row) openEditor({ mode: "spend", row, spend });
    },
    onRemove: (purchase) => {
      const spend = view?.book?.spends.find((s) => s.id === purchase.spendId);
      if (spend) openEditor({ mode: "deleteSpend", spend });
      else setAsking({ kind: "remove", purchase });
    },
  };
  const waiting = rows.filter((row) => canMarkFunded(row) && !isFunded(row));
  const due = (row: ExpenseRow) => fundingDue(row, inputOf(row));
  const dueTotal = waiting
    .reduce((sum, row) => sum + BigInt(due(row)), 0n)
    .toString();
  // The button says what it does. A tap shows the result at once; the spinner
  // on whichever control the row now has says that it is still being saved.
  const fundButton = (row: ExpenseRow) => {
    const saving = fundedToggle.isPending(row);
    const text =
      BigInt(due(row)) > 0n
        ? tr("Bỏ tiền vào {0}", { 0: money(due(row)) })
        : tr("Hũ đã đủ tiền");
    return (
      <button
        type="button"
        className="expense-fund-button"
        aria-busy={saving}
        aria-label={`${text} · ${row.name}`}
        disabled={saving}
        onClick={() => fundedToggle.toggle(row)}
      >
        {saving ? <LoadingSpinner /> : <PiggyBank size={18} aria-hidden />}
        {text}
      </button>
    );
  };
  // The label says the state; undoing is a separate, quieter control.
  const fundedState = (row: ExpenseRow) => {
    const saving = fundedToggle.isPending(row);
    return (
      <span className="expense-funded-state">
        {saving ? <LoadingSpinner /> : <Check size={14} aria-hidden="true" />}
        {tr("Đã bỏ tiền")}
        {!readonly && (
          <button
            type="button"
            aria-busy={saving}
            aria-label={tr("Hoàn tác bỏ tiền vào {0}", { 0: row.name })}
            disabled={saving}
            onClick={() => fundedToggle.toggle(row)}
          >
            {tr("Hoàn tác")}
          </button>
        )}
      </span>
    );
  };
  // Spending waits until the jar's own mark is saved.
  const spendButton = (row: ExpenseRow) =>
    currentMonth && row.active ? (
      <button
        type="button"
        className="expense-spend-button"
        aria-busy={fundedToggle.isPending(row)}
        aria-label={tr("Vừa chi từ {0}", { 0: row.name })}
        disabled={fundedToggle.isPending(row)}
        onClick={() => setQuick({ jarId: row.jarId })}
      >
        {fundedToggle.isPending(row) ? (
          <LoadingSpinner />
        ) : (
          <Receipt size={18} aria-hidden="true" />
        )}
        {tr("Vừa chi")}
      </button>
    ) : null;
  /** The one thing this jar most likely needs next. */
  const mainAction = (row: ExpenseRow) =>
    readonly
      ? null
      : canMarkFunded(row) && !isFunded(row)
        ? fundButton(row)
        : spendButton(row);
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
  // On the desktop these sit beside the title, on phones above the list.
  const labelsButton = (place = "") => (
    <button
      className={`expense-secondary ${place}`}
      onClick={() => setLabelsOpen(true)}
    >
      <Tags size={18} /> {tr("Phân loại")}
    </button>
  );
  const addJar = (place = "") =>
    !readonly && (
      <button
        className={`${canSpend ? "expense-secondary" : "expense-primary"} ${place}`}
        onClick={() => openEditor({ mode: "create" })}
      >
        <Plus size={18} /> {tr("Thêm hũ")}
      </button>
    );
  // Last month as a reference under "spent". While this month is still
  // running only last month's figure is shown: a part month against a whole
  // one would make every early week look like a big saving.
  /** One name for each meaning: spendable now, set aside, or a month's end. */
  const leftName = future
    ? tr("Số dư dự kiến")
    : !totals.spending
      ? tr("Đang để dành")
      : currentMonth
        ? tr("Còn tiêu được")
        : tr("Còn lại cuối tháng");
  /** Savings jars are counted apart; their share stays readable beside it. */
  const savingsPart = (amount = "0") =>
    totals.spending && BigInt(amount) > 0n
      ? tr("Hũ tích lũy: {0}", { 0: money(amount) })
      : undefined;
  const spentComparison = () => {
    if (future || !totals.main || previousSpent === null) return undefined;
    const before = monthName(previousMonth, locale);
    if (currentMonth)
      return tr("Cả {0}: {1}", {
        0: locale === "vi" ? before.toLowerCase() : before,
        1: money(previousSpent),
      });
    const change = monthChange(totals.main!.spent, previousSpent);
    if (!change) return tr("{0}: {1}", { 0: before, 1: money(previousSpent) });
    return tr(
      change.direction === "more"
        ? "{0}: {1} · tháng này nhiều hơn {2}%"
        : "{0}: {1} · tháng này ít hơn {2}%",
      { 0: before, 1: money(previousSpent), 2: change.percent },
    );
  };
  /** What stands behind the main number, the most asked first. */
  const figures: { name: string; value: string; note?: string }[] = [
    {
      name: future ? tr("Chưa chi") : tr("Đã chi"),
      value: totals.main?.spent ?? "0",
      note: spentComparison(),
    },
    ...(totals.spending && totals.reserve
      ? [
          {
            name: tr("Đang để dành"),
            value: totals.reserve.left,
            note: tr("Trong hũ tích lũy"),
          },
        ]
      : []),
    {
      name: tr("Mức tháng"),
      value: totals.main?.target ?? "0",
      note: future ? savingsPart(totals.reserve?.target) : undefined,
    },
    {
      name: future ? tr("Dự kiến bỏ vào") : tr("Đã bỏ vào"),
      value: totals.main?.added ?? "0",
      note: future ? savingsPart(totals.reserve?.added) : undefined,
    },
  ];
  // A coming month is a plan, not a sum of what happened.
  const reason = !future && totals.main && (
    <FigureReason
      lines={[
        {
          label: tr("Còn dư từ tháng trước"),
          value: totals.main.opening,
        },
        {
          label: tr("Đã bỏ vào"),
          value: totals.main.added,
        },
        {
          label: tr("Đã chi"),
          value: totals.main.spent,
          minus: true,
        },
      ]}
      total={{ label: leftName, value: totals.main.left }}
      notes={[
        totals.spending &&
          totals.reserve &&
          tr(
            "Chỉ tính các hũ chi trong tháng. {0} đang để dành trong hũ tích lũy được tách riêng, vì tiền đó dành cho đợt chi sau.",
            { 0: money(totals.reserve.left) },
          ),
        totals.reserve &&
          totals.spending &&
          tr(
            "Hũ tích lũy: mức tháng {0}, đã bỏ vào {1}, đã dùng {2} trong tháng.",
            {
              0: money(totals.reserve.target),
              1: money(totals.reserve.added),
              2: money(totals.reserve.spent),
            },
          ),
        totals.pending > 0 &&
          tr("{0} hũ chưa ghi khoản chi, đang tính là còn nguyên.", {
            0: totals.pending,
          }),
        tr("Tính từ các hũ bạn đã ghi, không phải số dư tài khoản."),
      ]}
    />
  );
  // On a phone the main number continues the green title, unless something
  // that has to be read first stands between them.
  const joined =
    !!view?.book && tab === "month" && !outsideYears && !error && !notice;
  return (
    <div
      className="expenses-workspace"
      onMouseDownCapture={focusPointerControl}
    >
      <div className="page-top" data-joined={joined}>
        <div className="expense-page-heading illustrated-heading">
          <div className="heading-copy">
            <p className="eyebrow">{tr("Mỗi khoản tiền, một mục đích")}</p>
            <HelpPageTitle>{tr("Chi tiêu")}</HelpPageTitle>
            <p className="lead">
              {tr(
                "Chuẩn bị cho tháng này. Dành sẵn cho những đợt chi sắp tới.",
              )}
            </p>
          </div>
          <div className="heading-art">
            <Garden variant="jar" />
          </div>
          {view?.book && (
            <div className="expense-actions heading-actions">
              {labelsButton()}
              {addJar()}
              {canSpend && (
                <button
                  className="expense-primary heading-spend"
                  onClick={() => setQuick({})}
                >
                  <Receipt size={18} aria-hidden="true" /> {tr("Vừa chi")}
                </button>
              )}
            </div>
          )}
        </div>
        <PageGuide pageId="budgets" hasData={view ? !!view.book : undefined} />
        {view?.book && (
          <div className="expense-toolbar page-toolbar">
            <div className="expense-filters">
              <PeriodPicker
                min={view.book!.start}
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
                  return `${value}${entry?.closedAt ? tr(" · Đã chốt") : !entry ? tr(" · Chưa có dữ liệu") : value === currentYear ? "" : tr(" · Chưa chốt")}`;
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
              </PeriodPicker>
            </div>
            <ScrollTabs
              className="expense-segment page-tabs"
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
                aria-pressed={tab === "purchases"}
                onClick={() => setTab("purchases")}
              >
                {tr("Khoản chi")}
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
        )}
      </div>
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
                  "Thêm các khoản chi định kỳ và khoản cần tích lũy. Ứng dụng tự tính tiền cần bỏ vào hũ; bạn chỉ điều chỉnh những tháng có thay đổi.",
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
              {tab === "month" && (
                <section
                  className="expense-metrics"
                  aria-label={tr("Tổng hợp {0}", {
                    0: monthName(selectedMonth, locale),
                  })}
                >
                  <div className="page-lead">
                    <PageHero
                      label={leftName}
                      value={totals.main?.left ?? "0"}
                      level={
                        totals.main
                          ? jarLevel(totals.main.left, {
                              available: (
                                BigInt(totals.main.opening) +
                                BigInt(totals.main.added)
                              ).toString(),
                              target: totals.main.target,
                            })
                          : undefined
                      }
                      reason={reason}
                    />
                    <div className="page-hero-card">
                      {figures.map((figure) => (
                        <article className="metric" key={figure.name}>
                          <h2>{figure.name}</h2>
                          <p data-breaks={breaks(figure.value)}>
                            <MoneyFigure value={figure.value} />
                          </p>
                          {figure.note && (
                            <small className="metric-note">
                              {/* The currency sign never starts a line. */}
                              {figure.note.replaceAll(" ₫", "\u00a0₫")}
                            </small>
                          )}
                        </article>
                      ))}
                    </div>
                  </div>
                </section>
              )}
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
                        {tr("Đã bỏ vào hũ:")}{" "}
                        <strong>{money(archivedTotals.funding)}</strong>
                      </span>
                      <span>
                        {tr("Đã chi:")}{" "}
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
                          <th>{tr("Đã bỏ vào")}</th>
                          <th>{tr("Đã chi")}</th>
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
                <div className="expense-section-heading">
                  <h2>
                    {tr("Các hũ")}{" "}
                    <span className="expense-count">
                      {rows.length}
                      <span className="sr-only"> {tr("hũ")}</span>
                    </span>
                  </h2>
                  <div className="expense-section-tools">
                    {(future || readonly) && (
                      <span className="expense-muted">
                        {future ? tr("Kế hoạch") : tr("Chỉ xem")}
                      </span>
                    )}
                    <span
                      className={`expense-saving ${fundedToggle.saving ? "is-active" : ""}`}
                    >
                      {fundedToggle.saving && (
                        <>
                          <LoadingSpinner /> {tr("Đang lưu thay đổi…")}
                        </>
                      )}
                    </span>
                    {rows.length > 0 && (
                      <ColumnPicker
                        tableId="expenses-workspace-2"
                        defaultHidden={defaultHiddenColumns}
                        columns={[
                          { id: tr("Hũ"), fixed: true },
                          ...[
                            tr("Mức tháng"),
                            tr("Còn dư từ tháng trước"),
                            tr("Cần bỏ thêm"),
                            future ? tr("Dự kiến bỏ vào") : tr("Đã bỏ vào"),
                            tr("Đã chi"),
                            tr("Còn lại"),
                          ].map((id) => ({ id })),
                          { id: tr("Thao tác"), fixed: true },
                        ]}
                      />
                    )}
                  </div>
                </div>
              )}
              <FilterOptions
                resetPlacement="after"
                label={tab === "month" ? tr("Lọc, sắp xếp") : undefined}
                before={tab === "month" && addJar("expense-list-action")}
                after={tab === "month" && labelsButton("expense-list-action")}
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
                    legend={tr("Nơi để tiền")}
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
                    legend={tr("Đã bỏ tiền chưa?")}
                    value={funded}
                    onChange={setFunded}
                    options={[
                      {
                        value: "unfunded",
                        label: `${tr("Chưa bỏ tiền")} (${fundedCounts.unfunded})`,
                      },
                      {
                        value: "funded",
                        label: `${tr("Đã bỏ tiền")} (${fundedCounts.funded})`,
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
                  {tab === "month" && rows.length > 1 && (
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
                </div>
              </FilterOptions>
              {tab === "reports" ? (
                <ExpenseReports view={view} filters={{ kind, method, group }} />
              ) : tab === "purchases" ? (
                <PurchaseList
                  key={selectedMonth}
                  purchases={purchases}
                  rows={monthJars}
                  today={view.today}
                  spent={listedSpent}
                  readonly={readonly}
                  filtered={filtered}
                  onAdd={canSpend ? () => setQuick({}) : undefined}
                  {...purchaseActions}
                />
              ) : (
                <>
                  {!readonly && waiting.length > 1 && (
                    <div className="expense-notice expense-fund-all">
                      <p>
                        {tr("{0} hũ chưa được bỏ tiền tháng này.", {
                          0: waiting.length,
                        })}
                      </p>
                      <button
                        type="button"
                        className="expense-primary"
                        disabled={fundedToggle.saving}
                        onClick={() => void fundedToggle.markAll(waiting)}
                      >
                        <PiggyBank size={18} aria-hidden="true" />
                        {tr("Bỏ tiền vào tất cả · {0}", {
                          0: money(dueTotal),
                        })}
                      </button>
                    </div>
                  )}
                  {pendingCount > 0 && (
                    <p className="expense-notice">
                      {tr(
                        "{0} hũ chưa ghi khoản chi nào. Nếu để nguyên đến hết tháng, ứng dụng tính là đã chi hết và tháng sau hũ bắt đầu từ 0.",
                        { 0: pendingCount },
                      )}
                    </p>
                  )}
                  {rows.length ? (
                    <>
                      <div className="expense-desktop-table expense-table-scroll">
                        <ColumnTable
                          tableId="expenses-workspace-2"
                          defaultHidden={defaultHiddenColumns}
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
                                  <div className="expense-jar-name">
                                    <button
                                      className="expense-name-button"
                                      onClick={() => setDetail(row)}
                                    >
                                      <JarVessel
                                        level={jarLevel(
                                          moneyLeft(row, balancePending(row)),
                                          row,
                                        )}
                                        low={needsAttention(
                                          row,
                                          balancePending(row),
                                        )}
                                      >
                                        {jarEmoji(
                                          row.name,
                                          row.kind,
                                          row.emoji,
                                        )}
                                      </JarVessel>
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
                                  </div>
                                  <JarProgress
                                    row={row}
                                    pending={balancePending(row)}
                                  />
                                </th>
                                <td>{money(row.target)}</td>
                                <td>{money(row.opening)}</td>
                                <td>{money(row.required)}</td>
                                <td className={pendingFigure(row)}>
                                  {money(
                                    (
                                      BigInt(row.funding) + BigInt(row.extra)
                                    ).toString(),
                                  )}
                                  {canMarkFunded(row) &&
                                    (isFunded(row) ? (
                                      fundedState(row)
                                    ) : (
                                      <small className="expense-fund-need">
                                        {tr("Chưa bỏ tiền")}
                                      </small>
                                    ))}
                                </td>
                                <td className={pendingFigure(row)}>
                                  {balancePending(row)
                                    ? tr("Chưa ghi")
                                    : money(row.spent)}
                                  {BigInt(row.over) > 0n &&
                                    !balancePending(row) && (
                                      <small className="expense-over">
                                        {tr("Vượt")} {money(row.over)}
                                      </small>
                                    )}
                                </td>
                                <td>
                                  <strong>
                                    {money(moneyLeft(row, balancePending(row)))}
                                  </strong>
                                </td>
                                <td>
                                  <div className="expense-row-actions">
                                    {mainAction(row)}
                                    {!readonly && (
                                      <button
                                        className="expense-icon-button expense-edit-action"
                                        aria-label={tr(
                                          "Sửa kế hoạch tháng của {0}",
                                          { 0: row.name },
                                        )}
                                        data-tooltip={tr(
                                          "Sửa kế hoạch tháng của {0}",
                                          { 0: row.name },
                                        )}
                                        onClick={() =>
                                          openEditor({ mode: "month", row })
                                        }
                                      >
                                        <Pencil size={18} aria-hidden="true" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </ColumnTable>
                      </div>
                      <JarCards
                        rows={rows}
                        grouped={!sort.key}
                        balancePending={balancePending}
                        rowClass={fundedClass}
                        action={mainAction}
                        onOpen={setDetail}
                      />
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
                              <Plus size={18} aria-hidden="true" />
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
      {editor && savedView && (
        <ExpenseEditor
          key={editorKey}
          editor={editor}
          view={savedView}
          month={selectedMonth}
          onClose={() => setEditor(null)}
          onSaved={saved}
          onView={acceptView}
          onReload={reload}
        />
      )}
      {quick && savedView && (
        <QuickSpendDialog
          {...quick}
          view={savedView}
          settling={fundedToggle.saving}
          onClose={() => setQuick(null)}
          onSaved={saved}
          onView={acceptView}
          onReload={reload}
        />
      )}
      {asking?.kind === "record" && savedView && (
        <RecordForms
          view={savedView}
          settling={fundedToggle.saving}
          onClose={() => setAsking(null)}
          onSaved={saved}
          onView={acceptView}
          onReload={reload}
        />
      )}
      {asking?.kind === "fixed" && savedView && (
        <FixedJarsDialog
          view={savedView}
          onClose={() => setAsking(null)}
          onSaved={saved}
          onReload={reload}
        />
      )}
      {asking?.kind === "remove" && savedView && (
        <RemovePurchaseDialog
          view={savedView}
          purchase={asking.purchase}
          name={
            savedView.rows.find((r) => r.jarId === asking.purchase.jarId)
              ?.name ?? ""
          }
          onClose={() => setAsking(null)}
          onSaved={saved}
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
          purchases={allPurchases}
          onFixedJars={() => setAsking({ kind: "fixed" })}
          onEditPurchase={purchaseActions.onEdit}
          onRemovePurchase={purchaseActions.onRemove}
          actions={
            <>
              {mainAction(detail)}
              {currentMonth &&
                !readonly &&
                detail.active &&
                detail.kind === "monthly" &&
                isFunded(detail) && (
                  <button
                    type="button"
                    className="expense-secondary"
                    disabled={fundedToggle.isPending(detail)}
                    onClick={() =>
                      setQuick({ jarId: detail.jarId, entry: "balance" })
                    }
                  >
                    {tr("Cập nhật số còn lại")}
                  </button>
                )}
              {canMarkFunded(detail) && isFunded(detail) && fundedState(detail)}
            </>
          }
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
