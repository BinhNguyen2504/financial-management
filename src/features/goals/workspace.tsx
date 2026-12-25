"use client";
import { Garden } from "@/components/garden";
import { EmptyState } from "@/components/empty-state";
import { PageGuide } from "@/features/help/page-guide";
import { useViewState } from "@/components/use-view-state";
import { useState } from "react";
import { ArrowDownUp, Plus, RotateCw } from "lucide-react";
import { MoneyFigure, useMoney } from "@/components/privacy";
import "@/components/main-figures.css";
import { useToast } from "@/components/toast";
import { LoadingStatus } from "@/components/loading";
import { focusPointerControl } from "@/components/pointer-focus";
import { StatusBadge } from "@/components/status-badge";
import { HelpPageTitle } from "@/features/help/provider";
import { formatDate, formatDecimal } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import type { GoalAction } from "@/domain/goals/schema";
import { useGoals } from "./use-goals";
import { GoalEditor } from "./editor";
import { newGoal, purposeNames, statusNames } from "./editor-config";
import { GoalDetails } from "./details";
import { MonthlyShortfall } from "./progress";

export function GoalsWorkspace() {
  const controller = useGoals();
  return (
    <Workspace key={controller.owner ?? "guest"} controller={controller} />
  );
}
function Workspace({
  controller,
}: {
  controller: ReturnType<typeof useGoals>;
}) {
  const { view, error, reload, authLost, acceptView } = controller,
    { t: tr, locale } = useI18n("goals"),
    money = useMoney(),
    toast = useToast();
  const [editor, setEditor] = useState<GoalAction | null>(null),
    [detail, setDetail] = useState<string | null>(null),
    [query, setQuery] = useViewState("goals", "query", ""),
    [filter, setFilter] = useViewState(
      "goals",
      "filter",
      "following",
      (v) =>
        typeof v === "string" &&
        [
          "following",
          "all",
          "active",
          "paused",
          "completed",
          "archived",
        ].includes(v),
    );
  const all = [...(view?.book?.goals ?? [])].sort((a, b) => a.rank - b.rank),
    goals = all.filter(
      (g) =>
        (filter === "all" || filter === "following"
          ? ["active", "paused"].includes(g.status) || filter === "all"
          : g.status === filter) &&
        `${g.name} ${g.note}`
          .toLocaleLowerCase()
          .includes(query.toLocaleLowerCase()),
    );
  // Goals can share the same money, so they are never added up. The main number
  // is the first goal in the person's own order that still needs money. With a
  // single goal its card already says all of this.
  const stateOf = (id: string) => view!.states.find((s) => s.id === id)!;
  const first =
    all.length > 1
      ? all.find((g) => g.status === "active" && !stateOf(g.id).ready)
      : undefined;
  const firstState = first && stateOf(first.id);
  const selected = view?.book?.goals.find((g) => g.id === detail);
  function saved(next?: NonNullable<typeof view>) {
    setEditor(null);
    toast("success", tr("Đã lưu thay đổi"));
    if (next) {
      acceptView(next);
      return;
    }
    void reload().catch(() =>
      toast("warning", tr("Đã lưu thay đổi nhưng chưa tải lại được dữ liệu.")),
    );
  }
  return (
    <div
      className="goals-workspace expenses-workspace"
      onMouseDownCapture={focusPointerControl}
    >
      <header className="goal-heading illustrated-heading">
        <div className="heading-copy">
          <HelpPageTitle>{tr("Mục tiêu")}</HelpPageTitle>
          <p>{tr("Biết bạn đã chuẩn bị được bao nhiêu cho điều muốn đạt.")}</p>
        </div>
        <div className="heading-art">
          <Garden variant="path" />
        </div>
        {/* An empty page offers one way to start: the button in its card. */}
        {!(view && !all.length) && (
          <div className="expense-actions heading-actions">
            <button
              className="expense-primary"
              disabled={!view}
              onClick={() => setEditor(newGoal())}
            >
              <Plus size={18} aria-hidden="true" />
              {tr("Tạo mục tiêu")}
            </button>
          </div>
        )}
      </header>
      <PageGuide pageId="goals" hasData={view ? all.length > 0 : undefined} />
      {error && (
        <div role="alert" className="expense-error expense-feedback">
          <p>{tr(error)}</p>
          <button
            className="expense-secondary"
            onClick={() => void reload().catch(() => {})}
          >
            {tr("Thử tải lại")}
          </button>
        </div>
      )}
      {!view && !error && (
        <LoadingStatus>{tr("Đang tải Mục tiêu…")}</LoadingStatus>
      )}
      {view && (
        <>
          {!all.length ? (
            <section className="goal-empty panel action-message">
              <EmptyState
                level={2}
                title={tr("Bắt đầu từ điều bạn muốn đạt.")}
                description={tr(
                  "Liên kết tiền đã có hoặc ghi từng khoản góp trong sổ riêng. Chọn hạn và mức góp phù hợp với bạn.",
                )}
              >
                <button
                  className="expense-primary"
                  onClick={() => setEditor(newGoal())}
                >
                  <Plus size={18} aria-hidden="true" />
                  {tr("Tạo mục tiêu")}
                </button>
              </EmptyState>
            </section>
          ) : (
            <>
              {first && firstState && (
                <section
                  className="goal-first main-figures"
                  aria-label={tr("Mục tiêu ưu tiên nhất")}
                >
                  <div>
                    <span>{tr("Ưu tiên nhất · {0}", { 0: first.name })}</span>
                    <strong>
                      {firstState.current === null ? (
                        tr("Chưa đủ dữ liệu")
                      ) : (
                        <MoneyFigure value={firstState.current} />
                      )}
                    </strong>
                    <p>
                      {firstState.percent === null
                        ? tr("Mục tiêu {0}", { 0: money(first.target) })
                        : tr("{0}% của mục tiêu {1}", {
                            0: formatDecimal(firstState.percent, locale),
                            1: money(first.target),
                          })}
                    </p>
                  </div>
                  <div>
                    <span>{tr("Còn thiếu")}</span>
                    <strong>
                      {firstState.remaining === null
                        ? "—"
                        : money(firstState.remaining)}
                    </strong>
                  </div>
                  <div>
                    <span>{tr("Cần góp / tháng")}</span>
                    <strong>
                      {firstState.requiredMonthly === null
                        ? "—"
                        : money(firstState.requiredMonthly)}
                    </strong>
                    <p>
                      {first.deadline
                        ? tr("Hạn {0}", {
                            0: formatDate(first.deadline, locale),
                          })
                        : tr("Không đặt hạn")}
                    </p>
                  </div>
                </section>
              )}
              <section
                className="goal-toolbar"
                aria-label={tr("Tìm và sắp xếp mục tiêu")}
              >
                <div className="goal-filters">
                  <label className="goal-search">
                    {tr("Tìm mục tiêu")}
                    <input
                      type="search"
                      value={query}
                      placeholder={tr("Tên hoặc ghi chú")}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                  <label>
                    {tr("Trạng thái")}
                    <select
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      <option value="following">
                        {tr("Đang theo đuổi và tạm dừng")}
                      </option>
                      <option value="all">{tr("Tất cả")}</option>
                      {Object.entries(statusNames).map(([value, label]) => (
                        <option key={value} value={value}>
                          {tr(label)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="expense-icon-button goal-reload"
                    aria-label={tr("Tải lại")}
                    data-tooltip={tr("Tải lại")}
                    onClick={() => void reload().catch(() => {})}
                  >
                    <RotateCw size={18} aria-hidden="true" />
                  </button>
                </div>
                <div className="goal-toolbar-bottom">
                  <p className="goal-result-count" role="status">
                    {tr("{0} / {1} mục tiêu", {
                      0: goals.length,
                      1: all.length,
                    })}
                  </p>
                  <div className="goal-toolbar-actions">
                    {(query || filter !== "following") && (
                      <button
                        className="expense-secondary"
                        onClick={() => {
                          setQuery("");
                          setFilter("following");
                        }}
                      >
                        {tr("Đặt lại bộ lọc")}
                      </button>
                    )}
                    <button
                      className="expense-secondary"
                      disabled={all.length < 2}
                      onClick={() =>
                        setEditor({
                          type: "reorder",
                          ids: all.map((g) => g.id),
                        })
                      }
                    >
                      <ArrowDownUp size={18} aria-hidden="true" />
                      {tr("Sắp xếp ưu tiên")}
                    </button>
                  </div>
                </div>
              </section>
              <div className="goal-grid">
                {goals.map((g) => {
                  const s = view.states.find((s) => s.id === g.id)!;
                  return (
                    <article key={g.id} className="goal-card" data-goal={g.id}>
                      <div className="goal-card-top">
                        <span>{tr(purposeNames[g.purpose])}</span>
                        <StatusBadge
                          tone={
                            s.ready
                              ? "success"
                              : s.overdue
                                ? "warning"
                                : "neutral"
                          }
                          size="compact"
                        >
                          {tr(
                            g.status === "active" && s.ready
                              ? "Đã đủ tiền"
                              : statusNames[g.status],
                          )}
                        </StatusBadge>
                      </div>
                      <h2>
                        <button onClick={() => setDetail(g.id)}>
                          {g.name}
                        </button>
                      </h2>
                      <p>
                        {tr(
                          g.mode === "ledger"
                            ? "Sổ góp riêng"
                            : "Liên kết dữ liệu sẵn có",
                        )}
                      </p>
                      <div className="goal-amount">
                        <strong>
                          {s.current === null
                            ? tr("Chưa đủ dữ liệu")
                            : money(s.current)}
                        </strong>
                        <span>/ {money(g.target)}</span>
                      </div>
                      <progress
                        max={100}
                        value={Math.min(100, Number(s.percent ?? "0"))}
                        aria-label={tr("Tiến độ {0}", { 0: g.name })}
                      />
                      <div className="goal-card-top">
                        <span>
                          {s.percent === null
                            ? "—"
                            : `${formatDecimal(s.percent, locale)}%`}
                        </span>
                        <span>
                          {tr("Còn thiếu")}:{" "}
                          {s.remaining === null ? "—" : money(s.remaining)}
                        </span>
                      </div>
                      <dl className="goal-facts">
                        <dt>{tr("Hạn hoàn thành")}</dt>
                        <dd>
                          {g.deadline
                            ? formatDate(g.deadline, locale)
                            : tr("Không đặt hạn")}
                        </dd>
                        <dt>{tr("Cần góp / tháng")}</dt>
                        <dd>
                          {s.requiredMonthly === null
                            ? "—"
                            : money(s.requiredMonthly)}
                        </dd>
                      </dl>
                      <MonthlyShortfall goal={g} required={s.requiredMonthly} />
                      {s.overdue && g.status === "active" && (
                        <p className="goal-warning">{tr("Quá hạn")}</p>
                      )}
                      {s.stale && (
                        <p className="goal-warning">{tr("Định giá đã cũ")}</p>
                      )}
                      <div className="goal-actions">
                        <button
                          className="expense-secondary"
                          onClick={() => setDetail(g.id)}
                          aria-label={tr("Xem mục tiêu {0}", { 0: g.name })}
                        >
                          {tr("Chi tiết")}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
              {!goals.length && (
                <section className="goal-empty panel">
                  <EmptyState
                    level={2}
                    title={tr("Không có mục tiêu phù hợp.")}
                    description={tr(
                      "Thử tên khác hoặc đặt lại bộ lọc để xem các mục tiêu đang theo đuổi.",
                    )}
                  >
                    <button
                      className="expense-secondary"
                      onClick={() => {
                        setQuery("");
                        setFilter("following");
                      }}
                    >
                      {tr("Đặt lại bộ lọc")}
                    </button>
                  </EmptyState>
                </section>
              )}
            </>
          )}
          <p className="goal-note">
            {tr(
              "Một khoản tiền có thể được tính cho nhiều mục tiêu, nên tiến độ các mục tiêu không cộng lại thành tổng tài sản. Khoản góp ghi riêng cho mục tiêu không làm thay đổi Chi tiêu, Tiết kiệm hay Quỹ.",
            )}
          </p>
        </>
      )}
      {selected && view && (
        <GoalDetails
          goal={selected}
          view={view}
          onClose={() => setDetail(null)}
          onEdit={setEditor}
        />
      )}
      {editor && view && (
        <GoalEditor
          initial={editor}
          view={view}
          onClose={() => setEditor(null)}
          onSaved={saved}
          onReload={reload}
          onAuthLost={() => {
            setEditor(null);
            setDetail(null);
            authLost();
          }}
        />
      )}
    </div>
  );
}
