"use client";
import { PageGuide } from "@/features/help/page-guide";
import { useUser } from "@/features/profile/user-provider";
import { CurrentPeriodButton, ViewControls } from "@/components/view-controls";
import { generationOf } from "@/lib/data-generation";
import { StatusBadge } from "@/components/status-badge";
import { PageCard, RowIcon } from "@/components/page-parts";
import { PeriodPicker } from "@/components/period-picker";
import { ScrollTabs } from "@/components/scroll-tabs";

import { Garden } from "@/components/garden";
import { LoadingSpinner, LoadingStatus } from "@/components/loading";
import { focusPointerControl } from "@/components/pointer-focus";

import {
  DEFAULT_RECEIVE_DAY,
  hasMonthlyIncome,
  ruleAt,
} from "@/domain/income/engine";
import { type ReportFilter } from "@/domain/income/reports";
import { formatMonth as monthName } from "@/i18n/format";
import { HelpPageTitle } from "@/features/help/provider";
import {
  Archive,
  Trash2 as DeleteCommandGlyph,
  Download,
  Pencil as EditActionIcon,
  Plus,
  Repeat,
} from "lucide-react";
import { useAddRequest } from "@/components/use-add-request";
import Link from "next/link";
import { useEffect } from "react";

import { IncomeDetails } from "./details";
import { IncomeEditor } from "./editor";
import { IncomeMonth } from "./month-panel";

import { MissingIncome, missingIncomeRows } from "./missing-income";
import { IncomeReports } from "./report-panel";
import { useIncomeWorkspace } from "./use-income-workspace";

export function IncomeWorkspace(
  props: Parameters<typeof useIncomeWorkspace>[0],
) {
  const { user } = useUser();
  return <AccountIncome key={user?.id ?? "guest"} {...props} />;
}
function AccountIncome(props: Parameters<typeof useIncomeWorkspace>[0]) {
  const controller = useIncomeWorkspace(props);
  const {
    tr,
    locale,
    open,
    configured,
    error,
    loading,
    reload,
    needsLogin,
    view,
    notice,
    year,
    setYear,
    month,
    setMonth,
    future,
    tab,
    setTab,
    selectedMonth,
    displayMoney,
    fixedRows,
    today,
    categories,
    report,
    from,
    to,
    setFrom,
    setTo,
    kind,
    setKind,
    setCategoryId,
    categoryId,
    download,
    setDetails,
    editor,
    editorKey,
    setEditor,
    saved,
    authLost,
    details,
  } = controller;
  const thisMonth = today.slice(0, 7);
  const addRequested = useAddRequest(
    "income",
    !!view && selectedMonth === thisMonth,
    () => {
      setTab("month");
      const due = missingIncomeRows(fixedRows, today);
      // One source is waiting: that is what arrived. With several, the list of
      // missing sources at the top of the page is the choice to make.
      if (due.length === 1) open({ type: "monthly", row: due[0] });
      else if (!due.length) open({ type: "oneoff" });
    },
  );
  useEffect(() => {
    if (!addRequested || selectedMonth === thisMonth) return;
    setYear(Number(thisMonth.slice(0, 4)));
    setMonth(Number(thisMonth.slice(5, 7)));
  }, [addRequested, selectedMonth, thisMonth, setYear, setMonth]);
  const actions = (
    <>
      {!categories.length && (
        <button
          className="expense-primary"
          onClick={() => open({ type: "create", name: tr("Lương") })}
        >
          <Plus size={18} aria-hidden="true" />
          {tr("Thêm lương")}
        </button>
      )}
      <button
        className={categories.length ? "expense-primary" : "expense-secondary"}
        onClick={() => open({ type: "oneoff" })}
        disabled={future}
      >
        <Plus size={18} aria-hidden="true" />
        {tr("Thêm khoản thu khác")}
      </button>
    </>
  );
  return (
    <div
      className="income-workspace expenses-workspace"
      onMouseDownCapture={focusPointerControl}
    >
      <div
        className="page-top"
        data-joined={!!view && tab === "month" && !error && !notice}
      >
        <div className="expense-page-heading illustrated-heading">
          <div className="heading-copy">
            <p className="eyebrow">{tr("Thực nhận theo tháng")}</p>
            <HelpPageTitle>{tr("Thu nhập")}</HelpPageTitle>
            <p className="lead">
              {tr(
                "Biết tháng này bạn đã nhận bao nhiêu và nguồn thu nào chưa được ghi.",
              )}
            </p>
          </div>
          <div className="heading-art">
            <Garden variant="harvest" />
          </div>
        </div>
        <PageGuide
          pageId="income"
          hasData={view ? categories.length > 0 : undefined}
        />
        {view && (
          <div className="expense-toolbar page-toolbar">
            <div className="expense-filters">
              <PeriodPicker
                min={categories.map((c) => c.start).sort()[0]}
                value={`${year}-${String(month).padStart(2, "0")}`}
                onChange={(period) => {
                  setYear(Number(period.slice(0, 4)));
                  setMonth(Number(period.slice(5, 7)));
                }}
              >
                {selectedMonth !== today.slice(0, 7) && (
                  <CurrentPeriodButton
                    onClick={() => {
                      setYear(Number(today.slice(0, 4)));
                      setMonth(Number(today.slice(5, 7)));
                    }}
                  />
                )}
              </PeriodPicker>
            </div>
            <ScrollTabs
              as="nav"
              className="expense-segment page-tabs"
              aria-label={tr("Khu vực thu nhập")}
            >
              {[
                ["month", tr("Nhập thu nhập")],
                ["reports", tr("Báo cáo")],
                ["categories", tr("Nguồn thu đều đặn")],
              ].map(([key, label]) => (
                <button
                  key={key}
                  aria-pressed={tab === key}
                  onClick={() => setTab(key)}
                >
                  {label}
                </button>
              ))}
            </ScrollTabs>
          </div>
        )}
      </div>
      {!configured ? (
        <section className="panel">
          <h2>{tr("Thu nhập chưa sẵn sàng")}</h2>
          <p>{tr("Tính năng này chưa sẵn sàng. Bạn có thể thử lại sau.")}</p>
        </section>
      ) : (
        <>
          {error && (
            <div className="expense-error expense-feedback" role="alert">
              <p>{tr(error)}</p>
              <button
                className="expense-secondary"
                disabled={loading}
                aria-busy={loading}
                onClick={() => void reload().catch(() => {})}
              >
                {loading && <LoadingSpinner />} {tr("Thử tải lại")}
              </button>
            </div>
          )}
          {needsLogin && (
            <section className="panel action-message">
              <h2>{tr("Đăng nhập để quản lý thu nhập")}</h2>
              <Link className="expense-primary" href="/login?next=/income">
                {tr("Đăng nhập")}
              </Link>
            </section>
          )}
          {loading && !view && (
            <LoadingStatus>{tr("Đang tải thu nhập…")}</LoadingStatus>
          )}
          <p className="expense-status" role="status">
            {tr(notice)}
          </p>
          {view && (
            <>
              {tab !== "month" && (
                <div className="expense-actions page-actions is-apart">
                  {actions}
                </div>
              )}
              <ViewControls
                count={
                  tab === "reports"
                    ? [
                        kind !== "all",
                        !!categoryId,
                        from !== 1,
                        to !== 12,
                      ].filter(Boolean).length
                    : 0
                }
                onReset={() => {
                  setKind("all");
                  setCategoryId("");
                  setFrom(1);
                  setTo(12);
                }}
              />
              {tab === "month" && (
                <IncomeMonth controller={controller} actions={actions} />
              )}
              {tab === "categories" && (
                <PageCard title={tr("Nguồn thu đều đặn")}>
                  <p className="page-fine income-configuration-note">
                    {tr("Cấu hình tại")} {monthName(selectedMonth, locale)}
                    {tr(
                      ". Nguồn thu tự tiếp tục qua năm mới; tiền mỗi tháng nhập riêng.",
                    )}
                  </p>
                  {!categories.length && (
                    <p className="expense-empty">
                      {tr("Chưa có nguồn thu đều đặn.")}
                    </p>
                  )}
                  <div className="income-list page-rows">
                    {categories.map((c) => {
                      const rule = ruleAt(c, selectedMonth) ?? c.rules[0];
                      const hasReceipts = hasMonthlyIncome(view.book!, c.id);
                      return (
                        <article
                          className={`income-item page-row${selectedMonth >= c.start && !rule.active ? " is-inactive" : ""}`}
                          key={c.id}
                          data-long-actions
                        >
                          <RowIcon
                            tone={
                              selectedMonth >= c.start && rule.active
                                ? undefined
                                : "quiet"
                            }
                          >
                            <Repeat size={22} />
                          </RowIcon>
                          <div className="page-row-body">
                            <div className="page-row-text">
                              <div className="status-heading">
                                <h3>{rule.name}</h3>
                                <StatusBadge
                                  size="compact"
                                  tone={
                                    selectedMonth < c.start
                                      ? "info"
                                      : rule.active
                                        ? "success"
                                        : "neutral"
                                  }
                                >
                                  {selectedMonth < c.start
                                    ? tr("Chưa bắt đầu")
                                    : rule.active
                                      ? tr("Đang hoạt động")
                                      : tr("Đã ngừng")}
                                </StatusBadge>
                              </div>
                              <p>
                                {tr("Từ")} {monthName(c.start, locale)}
                                {" · "}
                                {tr("Nhận ngày {0} hằng tháng", {
                                  0: rule.receiveDay ?? DEFAULT_RECEIVE_DAY,
                                })}
                              </p>
                              {rule.description && <p>{rule.description}</p>}
                            </div>
                          </div>
                          <div className="expense-actions">
                            <button
                              className="expense-secondary"
                              onClick={() =>
                                open({ type: "configure", category: c })
                              }
                              aria-label={tr("Sửa nguồn thu {0}", {
                                0: rule.name,
                              })}
                            >
                              <EditActionIcon size={18} aria-hidden="true" />
                              {tr("Sửa")}
                            </button>
                            {(!hasReceipts ||
                              (selectedMonth >= c.start && rule.active)) && (
                              <button
                                className={
                                  hasReceipts
                                    ? "expense-secondary expense-warning"
                                    : "expense-secondary action-delete"
                                }
                                onClick={() =>
                                  open({
                                    type: hasReceipts
                                      ? "stop"
                                      : "deleteCategory",
                                    category: c,
                                  })
                                }
                                aria-label={tr("{0} nguồn thu {1}", {
                                  0: hasReceipts ? tr("Ngừng") : tr("Xóa"),
                                  1: rule.name,
                                })}
                              >
                                {hasReceipts ? (
                                  <Archive size={18} aria-hidden="true" />
                                ) : (
                                  <DeleteCommandGlyph
                                    size={18}
                                    aria-hidden="true"
                                  />
                                )}
                                {hasReceipts
                                  ? tr("Ngừng từ tháng…")
                                  : tr("Xóa")}
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                  <button
                    className="expense-secondary page-add"
                    onClick={() => open({ type: "create" })}
                  >
                    <Plus size={18} aria-hidden="true" />
                    {tr("Thêm nguồn thu")}
                  </button>
                </PageCard>
              )}
              {tab === "reports" && report && (
                <>
                  <div className="income-filters">
                    <label className="income-select">
                      {tr("Kỳ")}
                      <select
                        value={
                          from === 1 && to === 12
                            ? "year"
                            : to - from === 2 && from % 3 === 1
                              ? String(Math.ceil(from / 3))
                              : "custom"
                        }
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v === "custom") return;
                          if (v === "year") {
                            setFrom(1);
                            setTo(12);
                          } else {
                            setFrom((Number(v) - 1) * 3 + 1);
                            setTo(Number(v) * 3);
                          }
                        }}
                      >
                        <option value="year">{tr("Cả năm")}</option>
                        {[1, 2, 3, 4].map((q) => (
                          <option key={q} value={q}>
                            {tr("Quý")} {q}
                          </option>
                        ))}
                        <option value="custom">
                          {tr("Khoảng tháng tùy chọn")}
                        </option>
                      </select>
                    </label>
                    <label className="income-select">
                      {tr("Từ tháng")}
                      <select
                        value={from}
                        onChange={(e) => {
                          const m = Number(e.target.value);
                          setFrom(m);
                          if (m > to) setTo(m);
                        }}
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i} value={i + 1}>
                            {i + 1}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="income-select">
                      {tr("Đến tháng")}
                      <select
                        value={to}
                        onChange={(e) => {
                          const m = Number(e.target.value);
                          setTo(m);
                          if (m < from) setFrom(m);
                        }}
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i} value={i + 1}>
                            {i + 1}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="income-select">
                      {tr("Loại thu")}
                      <select
                        value={kind}
                        onChange={(e) => {
                          setKind(e.target.value as ReportFilter["kind"]);
                          if (e.target.value === "oneoff") setCategoryId("");
                        }}
                      >
                        <option value="all">{tr("Tất cả")}</option>
                        <option value="fixed">{tr("Cố định")}</option>
                        <option value="oneoff">{tr("Phát sinh")}</option>
                      </select>
                    </label>
                    <label className="income-select">
                      {tr("Nguồn thu")}
                      <select
                        value={categoryId}
                        disabled={kind === "oneoff"}
                        onChange={(e) => setCategoryId(e.target.value)}
                      >
                        <option value="">{tr("Tất cả nguồn thu")}</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {(ruleAt(c, `${year}-12`) ?? c.rules[0]).name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      className="expense-secondary"
                      onClick={() => void download()}
                    >
                      <Download size={18} aria-hidden="true" />
                      {tr("Xuất bảng dữ liệu")}
                    </button>
                  </div>
                  <section className="income-summary">
                    <article>
                      <h2>{tr("Tổng đã ghi nhận trong kỳ")}</h2>
                      <strong>{displayMoney(report.total)}</strong>
                      {report.missing > 0 && (
                        <div className="status-meta income-summary-status">
                          <StatusBadge tone="warning" size="compact">
                            {tr("{0} khoản cần bổ sung", { 0: report.missing })}
                          </StatusBadge>
                        </div>
                      )}
                    </article>
                    <article>
                      <h3>
                        {tr("Năm")} {year} {tr("· tháng")} {from}–{to}
                      </h3>
                      <p>
                        {report.categories.length} {tr("nguồn thu ·")}{" "}
                        {report.oneOffs.length} {tr("khoản phát sinh")}
                      </p>
                    </article>
                  </section>
                  <MissingIncome
                    rows={report.rows}
                    today={today}
                    onEnter={(row) => open({ type: "monthly", row })}
                  />
                  <IncomeReports
                    today={today}
                    onEnter={(row) => open({ type: "monthly", row })}
                    report={report}
                    onDetails={(m) => setDetails({ month: m })}
                  />
                </>
              )}
            </>
          )}
        </>
      )}
      {editor && view && (
        <IncomeEditor
          key={editorKey}
          mode={editor}
          month={selectedMonth}
          today={today}
          version={view.book?.version ?? 0}
          dataGeneration={generationOf(view)}
          onClose={() => setEditor(null)}
          onSaved={saved}
          onReload={reload}
          onAuthLost={authLost}
        />
      )}
      {details && report && (
        <IncomeDetails
          key={details.month ?? "period"}
          rows={report.oneOffs}
          month={details.month}
          onClose={() => setDetails(null)}
          onEdit={open}
        />
      )}
    </div>
  );
}
