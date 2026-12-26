"use client";
import { GoalPicture } from "@/components/pictures";
import { FilterOptions } from "@/components/filter-options";
import { EmptyState } from "@/components/empty-state";
import { PageGuide } from "@/features/help/page-guide";
import { useViewState } from "@/components/use-view-state";
import { useState } from "react";
import { ArrowDownUp, Plus, RotateCw } from "lucide-react";
import { useMoney } from "@/components/privacy";
import { JarVessel } from "@/components/jar-vessel";
import { PageHero } from "@/components/page-hero";
import { FigureRows, RowOpen } from "@/components/page-parts";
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
import {
  editGoal,
  newGoal,
  postGoal,
  purposeNames,
  statusNames,
} from "./editor-config";
import { GoalDetails } from "./details";
import { MonthlyShortfall } from "./progress";

export function GoalsWorkspace() {
  const controller = useGoals();
  return (
    <Workspace key={controller.owner ?? "guest"} controller={controller} />
  );
}
/** How full a goal's jar and bar are drawn; its exact share stands in words. */
const level = (percent: string | null) =>
  Math.min(100, Math.floor(Number(percent ?? "0")));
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
  /** What the drawing climbs: the first goal, or the only one. */
  const climbing = first ?? (all.length === 1 ? all[0] : undefined);
  const climbed = climbing ? stateOf(climbing.id).percent : null;
  const goalShare = climbed === null ? null : level(climbed);
  const selected = view?.book?.goals.find((g) => g.id === detail);
  const createButton = (className: string) => (
    <button
      className={className}
      disabled={!view}
      onClick={() => setEditor(newGoal())}
    >
      {className === "expense-primary" && <Plus size={18} aria-hidden="true" />}
      {tr("Tạo mục tiêu")}
    </button>
  );
  /** On phones it shares the row of the search button. */
  const reorderButton = (className = "") => (
    <button
      type="button"
      className={`expense-secondary ${className}`.trim()}
      disabled={all.length < 2}
      onClick={() => setEditor({ type: "reorder", ids: all.map((g) => g.id) })}
    >
      <ArrowDownUp size={18} aria-hidden="true" />
      {tr("Sắp xếp ưu tiên")}
    </button>
  );
  function reset() {
    setQuery("");
    setFilter("following");
  }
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
      <div className="page-top" data-joined={!!first && !error}>
        <header className="goal-heading illustrated-heading">
          <div className="heading-copy">
            <HelpPageTitle>{tr("Mục tiêu")}</HelpPageTitle>
            <p>
              {tr("Biết bạn đã chuẩn bị được bao nhiêu cho điều muốn đạt.")}
            </p>
          </div>
          <div className="heading-art">
            <GoalPicture percent={goalShare} />
          </div>
        </header>
        <PageGuide pageId="goals" hasData={view ? all.length > 0 : undefined} />
      </div>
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
              <GoalPicture percent={null} />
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
              {first && firstState ? (
                <section
                  className="goal-first page-summary"
                  aria-label={tr("Mục tiêu ưu tiên nhất")}
                >
                  <div className="page-lead">
                    <PageHero
                      label={tr("Ưu tiên nhất · {0}", { 0: first.name })}
                      value={firstState.current}
                      missing={tr("Chưa đủ dữ liệu")}
                      level={level(firstState.percent)}
                      picture={<GoalPicture percent={goalShare} />}
                      notes={[
                        firstState.percent === null
                          ? tr("Mục tiêu {0}", { 0: money(first.target) })
                          : tr("{0}% của mục tiêu {1}", {
                              0: formatDecimal(firstState.percent, locale),
                              1: money(first.target),
                            }),
                        first.deadline
                          ? tr("Hạn {0}", {
                              0: formatDate(first.deadline, locale),
                            })
                          : tr("Không đặt hạn"),
                      ]}
                    />
                    <div className="expense-actions page-actions">
                      {first.mode === "ledger" && (
                        <button
                          className="expense-primary"
                          onClick={() => setEditor(postGoal(first.id))}
                        >
                          <Plus size={18} aria-hidden="true" />
                          {tr("Góp tiền")}
                        </button>
                      )}
                      {createButton(
                        first.mode === "ledger"
                          ? "expense-secondary"
                          : "expense-primary",
                      )}
                    </div>
                    <div className="page-hero-card">
                      <FigureRows
                        rows={[
                          {
                            label: tr("Còn thiếu"),
                            value:
                              firstState.remaining === null
                                ? "—"
                                : money(firstState.remaining),
                          },
                          {
                            label: tr("Cần góp / tháng"),
                            note: tr("Để kịp hạn bạn đặt"),
                            value:
                              firstState.requiredMonthly === null
                                ? "—"
                                : money(firstState.requiredMonthly),
                          },
                        ]}
                      />
                      <MonthlyShortfall
                        goal={first}
                        required={firstState.requiredMonthly}
                        onAdjust={() => setEditor(editGoal(first))}
                      />
                      {firstState.overdue && (
                        <p className="goal-warning">{tr("Quá hạn")}</p>
                      )}
                      {firstState.stale && (
                        <p className="goal-warning">{tr("Định giá đã cũ")}</p>
                      )}
                    </div>
                  </div>
                </section>
              ) : (
                <div className="expense-actions page-actions is-apart">
                  {createButton("expense-primary")}
                </div>
              )}
              <section
                className="goal-toolbar"
                aria-label={tr("Tìm và sắp xếp mục tiêu")}
              >
                <FilterOptions
                  label={tr("Tìm, lọc")}
                  resetPlacement="after"
                  count={(query ? 1 : 0) + (filter !== "following" ? 1 : 0)}
                  onReset={reset}
                  before={reorderButton("expense-list-action")}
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
                </FilterOptions>
                <div className="goal-toolbar-bottom">
                  <p className="goal-result-count" role="status">
                    {tr("{0} / {1} mục tiêu", {
                      0: goals.length,
                      1: all.length,
                    })}
                  </p>
                  {reorderButton()}
                </div>
              </section>
              <div className="goal-grid">
                {goals.map((g) => {
                  const s = view.states.find((s) => s.id === g.id)!;
                  return (
                    <article
                      key={g.id}
                      className="goal-card page-row"
                      data-goal={g.id}
                    >
                      <JarVessel level={level(s.percent)} />
                      <div className="goal-card-body">
                        <div className="goal-card-top">
                          <h2>{g.name}</h2>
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
                        <p className="page-fine">
                          {tr(purposeNames[g.purpose])} ·{" "}
                          {tr(
                            g.mode === "ledger"
                              ? "Sổ góp riêng"
                              : "Liên kết dữ liệu sẵn có",
                          )}
                        </p>
                      </div>
                      <RowOpen
                        label={tr("Xem mục tiêu {0}", { 0: g.name })}
                        onClick={() => setDetail(g.id)}
                      />
                      <div className="goal-card-progress">
                        <div className="goal-amount">
                          <strong>
                            {s.current === null
                              ? tr("Chưa đủ dữ liệu")
                              : money(s.current)}
                          </strong>
                          <span>/ {money(g.target)}</span>
                          <span className="goal-percent">
                            {s.percent === null
                              ? "—"
                              : `${formatDecimal(s.percent, locale)}%`}
                          </span>
                        </div>
                        <progress
                          className="page-progress"
                          max={100}
                          value={level(s.percent)}
                          aria-label={tr("Tiến độ {0}", { 0: g.name })}
                        />
                        <dl className="goal-facts">
                          <div>
                            <dt>{tr("Còn thiếu")}</dt>
                            <dd>
                              {s.remaining === null ? "—" : money(s.remaining)}
                            </dd>
                          </div>
                          <div>
                            <dt>{tr("Cần góp / tháng")}</dt>
                            <dd>
                              {s.requiredMonthly === null
                                ? "—"
                                : money(s.requiredMonthly)}
                            </dd>
                          </div>
                          <div>
                            <dt>{tr("Hạn hoàn thành")}</dt>
                            <dd>
                              {g.deadline
                                ? formatDate(g.deadline, locale)
                                : tr("Không đặt hạn")}
                            </dd>
                          </div>
                        </dl>
                        <MonthlyShortfall
                          goal={g}
                          required={s.requiredMonthly}
                        />
                        {s.overdue && g.status === "active" && (
                          <p className="goal-warning">{tr("Quá hạn")}</p>
                        )}
                        {s.stale && (
                          <p className="goal-warning">{tr("Định giá đã cũ")}</p>
                        )}
                      </div>
                      {g.mode === "ledger" && g.status === "active" && (
                        <div className="expense-actions">
                          <button
                            className="expense-secondary page-row-do"
                            aria-label={tr("Góp tiền cho {0}", { 0: g.name })}
                            onClick={() => setEditor(postGoal(g.id))}
                          >
                            {tr("Góp tiền")}
                          </button>
                        </div>
                      )}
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
                    <button className="expense-secondary" onClick={reset}>
                      {tr("Đặt lại bộ lọc")}
                    </button>
                  </EmptyState>
                </section>
              )}
            </>
          )}
          <p className="page-fine">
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
