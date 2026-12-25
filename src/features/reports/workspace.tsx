"use client";
import { Garden } from "@/components/garden";
import { PageGuide } from "@/features/help/page-guide";
import { useViewState } from "@/components/use-view-state";
import { PeriodPicker } from "@/components/period-picker";
import { CurrentPeriodButton } from "@/components/view-controls";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { HelpPageTitle } from "@/features/help/provider";
import { useUser } from "@/features/profile/user-provider";
import { useI18n } from "@/i18n/provider";
import { formatDate, formatTime } from "@/i18n/format";
import { AnimatedDetails } from "@/components/animated-details";
import { LoadingStatus, LoadingSpinner } from "@/components/loading";
import { ScrollTabs } from "@/components/scroll-tabs";
import { useForegroundRefresh } from "@/components/use-foreground-refresh";
import { focusPointerControl } from "@/components/pointer-focus";
import { vietnamClock } from "@/domain/shared/clock";
import {
  parseQuery,
  querySchema,
  tabs,
  type Report,
  type ReportQuery,
  type Metric,
} from "@/domain/reports/model";
import { reportCSV } from "@/i18n/report-exports/reports";
import { reportsJSON, ReportAPIError } from "./api";
import { ReportTable } from "./table";
import { ReportChart } from "./chart";
import { ReportDetails } from "./details";
import { ReportAssets } from "./assets";
import { ReportHealth } from "./health";
import { MetricCard } from "./metric-card";
import {
  periodFlow,
  ReportConclusion,
  ReportEmpty,
  reportIsEmpty,
} from "./conclusion";
import { RecentMonths } from "./recent";
import { sourceNames } from "./names";
import "@/components/page-parts.css";
import "./reports.css";

const tabNames = {
  summary: "Tổng hợp",
  cashflow: "Thu–chi",
  savings: "Tiết kiệm",
  investments: "Đầu tư",
  funds: "Quỹ an toàn",
  goals: "Mục tiêu",
};
const periodNames = { month: "Tháng", quarter: "Quý", year: "Năm" };
/** Ten years back for history and next year for plans, plus the one in view. */
function reportYears(selected: number) {
  const now = Number(vietnamClock().today.slice(0, 4));
  const first = Math.min(now - 10, selected),
    last = Math.max(now + 1, selected);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}
const validQuery = (value: unknown) => querySchema.safeParse(value).success;
const encodeQuery = (query: ReportQuery) =>
  new URLSearchParams(
    Object.fromEntries(Object.entries(query).map(([k, v]) => [k, String(v)])),
  ).toString();
export function ReportsWorkspace({ configured }: { configured: boolean }) {
  const { user } = useUser();
  return (
    <AccountReports key={user?.id ?? "unconfigured"} configured={configured} />
  );
}
function AccountReports({ configured }: { configured: boolean }) {
  const { t, locale } = useI18n("reports"),
    search = useSearchParams();
  const [rememberedQuery, rememberQuery] = useViewState<ReportQuery>(
    "reports",
    "query",
    parseQuery({}, vietnamClock()),
    validQuery,
  );
  const raw = search.toString();
  const selection = useMemo(() => {
    try {
      return {
        query: parseQuery(
          raw ? Object.fromEntries(new URLSearchParams(raw)) : rememberedQuery,
          vietnamClock(),
        ),
        invalid: false,
      };
    } catch {
      return { query: parseQuery({}, vietnamClock()), invalid: true };
    }
  }, [raw, rememberedQuery]);
  const query = selection.query,
    key = encodeQuery(query);
  useEffect(() => {
    if (raw && !selection.invalid && key !== encodeQuery(rememberedQuery))
      rememberQuery(query);
  }, [raw, selection.invalid, key, rememberedQuery, rememberQuery, query]);
  const [loaded, setLoaded] = useState<{ key: string; report: Report } | null>(
      null,
    ),
    [busy, setBusy] = useState(configured && !selection.invalid),
    [error, setError] = useState(""),
    [needsLogin, setNeedsLogin] = useState(false),
    [detail, setDetail] = useState<Metric | null>(null);
  const sequence = useRef(0),
    abort = useRef<AbortController | null>(null);
  const load = useCallback(async () => {
    if (!configured || selection.invalid) return;
    const id = ++sequence.current;
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true);
    setError("");
    setNeedsLogin(false);
    try {
      const report = await reportsJSON<Report>(`?${key}`, controller.signal);
      if (id === sequence.current) {
        setLoaded({ key, report });
        setDetail(null);
      }
    } catch (e) {
      if (id === sequence.current && !controller.signal.aborted) {
        setError(
          e instanceof Error
            ? e.message
            : "Chưa tải được Báo cáo. Hãy thử lại.",
        );
        setNeedsLogin(e instanceof ReportAPIError && e.status === 401);
      }
    } finally {
      if (id === sequence.current) setBusy(false);
    }
  }, [configured, key, selection.invalid]);
  const reload = useForegroundRefresh(load, configured && !selection.invalid);
  useEffect(() => {
    void reload();
    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps -- This counter invalidates pending requests; it is not a DOM ref.
      sequence.current++;
      abort.current?.abort();
    };
  }, [reload]);
  const report =
    loaded?.key === key && !selection.invalid ? loaded.report : null;
  function change(next: Partial<ReportQuery>) {
    setDetail(null);
    rememberQuery({ ...query, ...next });
    window.history.pushState(
      null,
      "",
      `/reports?${encodeQuery({ ...query, ...next })}`,
    );
  }
  function download() {
    if (!report || busy || error || needsLogin) return;
    const url = URL.createObjectURL(
      new Blob([reportCSV(report, locale)], { type: "text/csv;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `reports-${query.tab}-${report.period.from}-${report.period.to}.csv`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  // Everything worth a second look about the figures, counted once.
  const emptySources = report
    ? Object.entries(report.sources).filter(
        ([source, state]) =>
          state.empty &&
          !report.metrics.some((metric) => metric.source === source),
      )
    : [];
  const notes = report ? report.warnings.length + emptySources.length : 0;
  const goalsNote = report
    ? `${t("Mục tiêu hiển thị tiến độ hiện tại, độc lập với kỳ báo cáo đang chọn.")} · ${formatTime(report.generatedAt, locale)}`
    : undefined;
  /** Balances sit under the asset total; the remaining figures describe the period. */
  const isBalance = (metric: Metric) =>
    ["savings", "investments", "funds"].includes(metric.source);
  /** The number the summary opens with; without it the page has no green field. */
  const flow =
    report?.overview && !needsLogin && !error && !reportIsEmpty(report)
      ? periodFlow(report)
      : null;
  const chart = report && (
    <ReportChart
      key={key}
      report={report}
      goalsNote={query.tab === "summary" ? goalsNote : undefined}
    />
  );
  function metricCards(current: Report, list: Metric[], heading: "h2" | "h3") {
    const difference = list.some((m) => m.id === "cashflow.difference");
    return (
      <div className="reports-metrics">
        {list.map((metric) => (
          <MetricCard
            key={metric.id}
            report={current}
            metric={metric}
            heading={heading}
            disabled={busy || !!error}
            onDetail={setDetail}
          />
        ))}
        {difference && !flow && (
          <p className="reports-note">
            {t(
              "Thu nhập trừ Chi tiêu theo sổ hũ; chưa phải số dư tài khoản hoặc tiền có thể sử dụng.",
            )}
          </p>
        )}
      </div>
    );
  }
  function reportTables(current: Report) {
    return (
      <div className="reports-tables">
        {current.tables.map((table) => (
          <div key={table.id}>
            <ReportTable
              key={`${key}:${table.id}`}
              table={table}
              note={table.id === "goals.current" ? goalsNote : undefined}
            />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="reports-workspace" onMouseDownCapture={focusPointerControl}>
      <div className="page-top" data-joined={!!flow}>
        <header className="reports-heading illustrated-heading">
          <div className="heading-copy">
            <HelpPageTitle>{t("Báo cáo")}</HelpPageTitle>
            <p>{t("Nhìn lại từng kỳ, hiểu rõ từng sổ.")}</p>
          </div>
          <div className="heading-art">
            <Garden variant="balance" />
          </div>
        </header>
        <PageGuide
          pageId="reports"
          hasData={report ? !reportIsEmpty(report) : undefined}
        />
        <div className="page-toolbar">
          <section className="reports-filters" aria-label={t("Bộ lọc báo cáo")}>
            <div
              className="reports-period-kind page-tabs"
              role="group"
              aria-label={t("Kỳ báo cáo")}
            >
              {(["month", "quarter", "year"] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  aria-pressed={query.period === period}
                  onClick={() => change({ period })}
                >
                  {t(periodNames[period])}
                </button>
              ))}
            </div>
            {query.period === "month" ? (
              // Same one-line "◂ month year ▸" as Budgets and Income.
              <PeriodPicker
                value={`${query.year}-${String(query.month).padStart(2, "0")}`}
                onChange={(period) =>
                  change({
                    year: Number(period.slice(0, 4)),
                    month: Number(period.slice(5, 7)),
                  })
                }
              />
            ) : (
              <label>
                {t("Năm")}
                <select
                  value={query.year}
                  onChange={(e) => change({ year: Number(e.target.value) })}
                >
                  {reportYears(query.year).map((year) => (
                    <option key={year}>{year}</option>
                  ))}
                </select>
              </label>
            )}
            {query.period === "quarter" && (
              <label>
                {t("Quý")}
                <select
                  value={Math.ceil(query.month / 3)}
                  onChange={(e) =>
                    change({ month: (Number(e.target.value) - 1) * 3 + 1 })
                  }
                >
                  {Array.from({ length: 4 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(query.period !== "month" ||
              query.year !== Number(vietnamClock().today.slice(0, 4)) ||
              query.month !== Number(vietnamClock().today.slice(5, 7))) && (
              <CurrentPeriodButton
                onClick={() =>
                  change({ ...parseQuery({}, vietnamClock()), tab: query.tab })
                }
              />
            )}
          </section>
          <ScrollTabs
            as="nav"
            className="reports-tabs page-tabs"
            aria-label={t("Báo cáo")}
          >
            {tabs.map((tab) => (
              <button
                key={tab}
                className={query.tab === tab ? "active" : ""}
                aria-pressed={query.tab === tab}
                onClick={() => change({ tab })}
              >
                {t(tabNames[tab])}
              </button>
            ))}
          </ScrollTabs>
        </div>
        {busy && report && (
          <LoadingStatus>{t("Đang tải Báo cáo…")}</LoadingStatus>
        )}
      </div>
      {!configured && (
        <p className="expense-notice">
          {t("Kết nối dịch vụ đăng nhập và lưu trữ để bắt đầu.")}
        </p>
      )}
      {selection.invalid && (
        <div className="expense-notice" role="alert">
          <p>{t("Kỳ báo cáo trên URL không hợp lệ.")}</p>
          <button
            className="expense-secondary"
            onClick={() => change(parseQuery({}, vietnamClock()))}
          >
            {t("Về tháng hiện tại")}
          </button>
        </div>
      )}
      {error && (
        <div className="expense-notice" role="alert">
          <p>{t(error)}</p>
          <button
            className="expense-secondary"
            disabled={busy}
            onClick={() => void reload()}
          >
            {t("Thử tải lại")}
          </button>
          {needsLogin && (
            <Link href="/login?next=/reports">{t("Đăng nhập")}</Link>
          )}
        </div>
      )}
      {busy && !report && !selection.invalid && (
        <LoadingStatus>{t("Đang tải Báo cáo…")}</LoadingStatus>
      )}
      {flow && report && (
        <section
          className="page-summary"
          aria-label={t("Thu nhập và chi tiêu")}
        >
          <div className="page-lead">
            <ReportConclusion report={report} flow={flow} />
            <div className="page-hero-card">
              <RecentMonths
                months={report.overview!.recent}
                income={flow.income}
                spent={flow.spent}
                onMonth={(month) =>
                  change({
                    period: "month",
                    year: Number(month.slice(0, 4)),
                    month: Number(month.slice(5, 7)),
                  })
                }
              />
            </div>
          </div>
        </section>
      )}
      <div className="reports-period">
        <div>
          {report && !needsLogin && (
            <>
              <p>
                <strong>
                  {formatDate(report.period.from, locale)} –{" "}
                  {formatDate(report.period.to, locale)}
                </strong>{" "}
                · {t("Số liệu đến")} {formatDate(report.period.asOf, locale)}
              </p>
              {report.period.partial && !flow && (
                <p className="reports-inline-state">
                  {t("Kỳ này chưa kết thúc")}
                </p>
              )}
              {report.period.future && (
                <p className="reports-inline-state">
                  {t("Kỳ này chưa diễn ra; chưa có số thực tế.")}
                </p>
              )}
            </>
          )}
        </div>
        <div className="expense-actions reports-tools">
          <button
            className="expense-secondary"
            disabled={busy || !configured || selection.invalid}
            aria-busy={busy}
            onClick={() => void reload()}
          >
            {busy ? (
              <LoadingSpinner />
            ) : (
              <RefreshCw size={18} aria-hidden="true" />
            )}
            <span>{t("Cập nhật báo cáo")}</span>
          </button>
          <button
            className="expense-secondary"
            disabled={!report || busy || !!error || needsLogin}
            onClick={download}
          >
            <Download size={18} aria-hidden="true" />
            <span>{t("Xuất bảng dữ liệu")}</span>
          </button>
        </div>
      </div>
      {report && !needsLogin && (
        <div
          className="reports-content"
          data-report-ready="true"
          aria-busy={busy}
        >
          {Object.entries(report.sources)
            .filter(([, state]) => state.status === "error")
            .map(([source]) => (
              <p key={source} role="alert">
                {t(sourceNames[source as keyof typeof sourceNames])}:{" "}
                {t("Lỗi tải nguồn")}
              </p>
            ))}
          {query.tab === "summary" && reportIsEmpty(report) ? (
            <ReportEmpty report={report} />
          ) : report.overview ? (
            <>
              <ReportHealth
                key={key}
                indicators={report.overview.indicators}
                asOf={report.period.asOf}
              />
              <div className="reports-columns">
                <div className="reports-main">
                  <section
                    className="panel reports-figures"
                    aria-labelledby="reports-figures-title"
                  >
                    <header className="reports-card-heading">
                      <h2 id="reports-figures-title">
                        {t("Số liệu trong kỳ")}
                      </h2>
                    </header>
                    {metricCards(
                      report,
                      report.metrics.filter((metric) => !isBalance(metric)),
                      "h3",
                    )}
                  </section>
                  {chart}
                </div>
                <ReportAssets assets={report.overview.assets}>
                  {metricCards(report, report.metrics.filter(isBalance), "h3")}
                </ReportAssets>
              </div>
            </>
          ) : (
            metricCards(report, report.metrics, "h2")
          )}
          {!(query.tab === "summary" && reportIsEmpty(report)) && (
            <>
              <details className="reports-explanation">
                <summary>
                  {notes
                    ? t("{count} điều cần lưu ý về số liệu", { count: notes })
                    : t("Chi tiết kỳ báo cáo")}
                </summary>
                <p>
                  {t("Kỳ trước đầy đủ")}:{" "}
                  {formatDate(report.previousPeriod.from, locale)} –{" "}
                  {formatDate(report.previousPeriod.to, locale)}
                </p>
                <p>
                  {t("Cập nhật lúc")} {formatTime(report.generatedAt, locale)}
                </p>
                {report.period.partial && (
                  <p>{t("So sánh kỳ chưa kết thúc với toàn bộ kỳ trước.")}</p>
                )}
                {report.warnings.map((warning) => (
                  <p key={warning}>{t(warning)}</p>
                ))}
                {emptySources.map(([source]) => (
                  <p key={source}>
                    {t(sourceNames[source as keyof typeof sourceNames])}:{" "}
                    {t("Chưa có dữ liệu")}
                  </p>
                ))}
              </details>
              {!report.overview && chart}
              {query.tab === "summary" ? (
                <AnimatedDetails
                  key={`tables:${key}`}
                  className="reports-all-tables"
                >
                  <summary>
                    {t("Bảng chi tiết")} · {report.tables.length}
                  </summary>
                  {reportTables(report)}
                </AnimatedDetails>
              ) : (
                reportTables(report)
              )}
            </>
          )}
          {detail && (
            <ReportDetails
              key={detail.id}
              report={report}
              metric={detail}
              onClose={() => setDetail(null)}
              onRefresh={() => void reload()}
            />
          )}
        </div>
      )}
    </div>
  );
}
