"use client";
import { PageGuide } from "@/features/help/page-guide";
import { AnimatedDetails } from "@/components/animated-details";
import { PageHero } from "@/components/page-hero";
import { FigureRows, PageCard, RowIcon } from "@/components/page-parts";
import { MonthJars } from "./month-jars";
import { StatusBadge } from "@/components/status-badge";

import { SafetyScene } from "@/components/safety-scene";
import { LoadingStatus } from "@/components/loading";
import { focusPointerControl } from "@/components/pointer-focus";

import { ThemeIcon, ThemeText } from "@/components/theme-decoration";

import type { FundId } from "@/domain/funds/schema";

import { Modal as ExpenseModal } from "@/components/modal";
import { HelpButton, HelpPageTitle } from "@/features/help/provider";

import { ArrowRight, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { fundNames, guides } from "./content";
import { FundDetails, FundGuide, FundLocations } from "./details";
import { FundEditor } from "./editor";

import { FundLedger } from "./ledger";
import { fundDisplay } from "./linked";
import { ProgressScene } from "./progress-scene";
import { useFundsWorkspace } from "./use-funds-workspace";
import { formatDecimal, formatMonth } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import { ActionOptions } from "@/components/action-options";

export function FundsWorkspace() {
  const controller = useFundsWorkspace();
  // "4,50 tháng" reads as "4,5 tháng": drop trailing zeros, keep the data.
  const { locale } = useI18n();
  const {
    tr,
    view,
    setDetail,
    setEditor,
    loading,
    error,
    reload,
    config,
    money,
    next,
    celebration,
    detail,
    editor,
    saved,
    authLost,
  } = controller;

  const { state } = view ?? {};
  const emergency = state?.funds.find((f) => f.id === "emergency");
  const following = next && state?.funds.find((f) => f.id === next);
  const months = state && formatDecimal(state.emergencyMonths, locale);
  const actions = (
    <>
      <button
        className="expense-primary"
        onClick={() => setEditor({ type: "transaction" })}
      >
        <Plus size={18} aria-hidden="true" />
        {tr("Ghi giao dịch")}
      </button>
      <ActionOptions>
        <button
          className="expense-secondary"
          onClick={() => setDetail("locations")}
        >
          {tr("Nơi giữ tiền")}
        </button>
        <button
          className="expense-secondary"
          onClick={() => setEditor({ type: "configure" })}
        >
          {tr("Điều chỉnh mục tiêu")}
        </button>
      </ActionOptions>
    </>
  );

  return (
    <div className="fund-workspace" onMouseDownCapture={focusPointerControl}>
      <div className="page-top" data-joined={!!view?.book && !error}>
        <header className="fund-heading illustrated-heading">
          <div className="heading-copy">
            <p className="eyebrow">
              <ThemeIcon size={16} /> <ThemeText name="fundsEyebrow" />
            </p>
            <HelpPageTitle>{tr("Quỹ an toàn")}</HelpPageTitle>
            <p>{tr("Từng khoản dự phòng nhỏ, một nền tảng an tâm hơn.")}</p>
          </div>
          <div className="heading-art">
            <SafetyScene />
          </div>
        </header>
        <PageGuide pageId="funds" hasData={view ? !!view.book : undefined} />
      </div>
      {loading && !view && (
        <LoadingStatus>
          <ThemeText name="fundsLoading" />
        </LoadingStatus>
      )}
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
      {view && !view.book && (
        <>
          <section className="fund-welcome panel">
            <div>
              <h2>{tr("Hiểu trước, bắt đầu từng chút.")}</h2>
              <div className="status-meta fund-welcome-status">
                <StatusBadge tone="info" size="compact" icon={ShieldCheck}>
                  {tr("Chuẩn bị theo nhịp của bạn")}
                </StatusBadge>
              </div>
              <p>
                {tr(
                  "Chọn các hũ chi thiết yếu, chọn muốn đủ sống mấy tháng và ứng dụng tính số tiền cần có. Bắt đầu với Quỹ khẩn cấp; hai quỹ còn lại thêm sau khi cần.",
                )}
              </p>
              <div className="action-group action-group-separated">
                <button
                  className="expense-primary"
                  onClick={() => setEditor({ type: "configure" })}
                >
                  {tr("Bắt đầu xây quỹ")}{" "}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="fund-note">
                {tr(
                  "Quỹ ghi lại tiền bạn đã dành riêng; ứng dụng không tự chuyển tiền. Theo dõi kế hoạch mua sắm và cuộc sống ở Mục tiêu.",
                )}
              </p>
            </div>
            <ProgressScene fund="emergency" percent="35" />
          </section>
          <div className="fund-card-grid">
            {(["emergency", "rainy_day", "sinking"] as FundId[]).map((id) => (
              <article className="fund-card fund-card-intro" key={id}>
                <ProgressScene fund={id} percent="0" />
                <p className="eyebrow">
                  <ThemeText name={id} />
                </p>
                <h2>{tr(fundNames[id])}</h2>
                <p className="fund-note">{tr(guides[id].concept)}</p>
                <AnimatedDetails>
                  <summary>{tr("Tìm hiểu cách xây quỹ")}</summary>
                  <FundGuide fund={id} />
                </AnimatedDetails>
              </article>
            ))}
          </div>
        </>
      )}
      {view?.book && config && state && emergency && (
        <>
          <section
            className="fund-health page-summary"
            aria-label={tr("Sức đệm tài chính")}
          >
            <div className="page-lead">
              <PageHero
                label={tr("Nếu tạm mất thu nhập, bạn đủ sống")}
                value={null}
                figure={{
                  text: `${months} ${tr("tháng")}`,
                  em: (months!.length + 6) * 0.56,
                }}
                notes={[
                  tr("Quỹ khẩn cấp có {0}, mỗi tháng cần {1}.", {
                    0: money(emergency.balance),
                    1: money(config.living.total),
                  }),
                ]}
                drawing={
                  <MonthJars
                    months={state.emergencyMonths}
                    target={config.multipliers.emergency}
                  />
                }
              />
              <div className="expense-actions page-actions">{actions}</div>
              <div className="page-hero-card">
                <FigureRows
                  rows={[
                    {
                      label: tr("Tổng dự phòng"),
                      note: tr("Tiền đang có trong cả ba quỹ"),
                      value: money(state.total),
                    },
                    {
                      label: tr("Tổng mục tiêu"),
                      value: money(state.target),
                    },
                    {
                      label: tr("Các quỹ còn thiếu, cộng lại"),
                      value: money(state.missing),
                    },
                  ]}
                />
              </div>
            </div>
          </section>
          {view.sourceChanged && (
            <section className="fund-source-change" role="status">
              <strong>{tr("Chi phí sinh hoạt có thay đổi.")}</strong>
              <p>
                {view.sourceUnavailable
                  ? tr(
                      "Một số hũ đã ngừng hoạt động hoặc mức sinh hoạt không còn phù hợp. Hãy chọn lại nguồn.",
                    )
                  : tr(
                      "Mức hiện tại từ Chi tiêu: {0}/tháng. Xem chênh lệch trước khi áp dụng.",
                      { 0: money(view.proposedLiving!.total) },
                    )}{" "}
                {tr("Mục tiêu đã xác nhận đang được giữ.")}
              </p>
              <button
                className="expense-secondary"
                onClick={() => setEditor({ type: "configure" })}
              >
                {tr("Xem lại mức sinh hoạt")}
              </button>
            </section>
          )}
          <section className="fund-next page-card">
            <div className="page-row">
              <RowIcon>
                <ThemeIcon size={22} />
              </RowIcon>
              <div className="page-row-body">
                <div className="page-row-text">
                  <h2>
                    {following
                      ? tr("Nên góp trước: {0}", {
                          0: tr(fundNames[following.id]),
                        })
                      : tr("Các quỹ đã đủ mức bạn đặt.")}
                  </h2>
                  <p>
                    {following
                      ? tr("Còn thiếu {0}. Bắt đầu bằng một khoản vừa sức.", {
                          0: money(following.missing),
                        })
                      : tr(
                          "Duy trì dự phòng và xem lại khi nhu cầu sinh hoạt thay đổi.",
                        )}
                  </p>
                </div>
              </div>
              {following && (
                <div className="expense-actions">
                  <button
                    className="expense-secondary page-row-do"
                    onClick={() =>
                      setEditor({
                        type: "transaction",
                        fundId: following.id,
                        kind: "deposit",
                      })
                    }
                  >
                    {tr("Thêm tiền")}
                  </button>
                </div>
              )}
            </div>
          </section>
          <div className="fund-card-grid">
            {state.funds.map((f) => {
              const display = fundDisplay(view, f);
              const unused = config.multipliers[f.id] === "0";
              const percent = formatDecimal(display.percent, locale);
              return (
                <article className="fund-card" key={f.id} data-fund={f.id}>
                  <ProgressScene
                    key={`${f.id}-${celebration}`}
                    fund={f.id}
                    percent={display.percent}
                    animate={celebration > 0}
                  />
                  <div className="fund-card-body">
                    <div className="fund-card-title">
                      <h2>{tr(fundNames[f.id])}</h2>
                      {!unused && (
                        <span className="fund-percentage">{percent}%</span>
                      )}
                    </div>
                    <p className="fund-note fund-card-concept">
                      {tr(guides[f.id].concept)}
                    </p>
                    <p className="fund-card-amount">
                      <strong className="fund-balance">
                        {money(f.balance)}
                      </strong>{" "}
                      <span>
                        {unused
                          ? tr("Chưa đặt mục tiêu")
                          : tr("/ {0} ({1} tháng)", {
                              0: money(f.target),
                              1: formatDecimal(
                                config.multipliers[f.id],
                                locale,
                              ),
                            })}
                      </span>
                    </p>
                    {!unused && (
                      <progress
                        className="page-progress"
                        max={100}
                        value={Math.min(100, Number(display.percent))}
                        aria-label={tr("Tiến độ {0}", {
                          0: tr(fundNames[f.id]),
                        })}
                      />
                    )}
                    <p className="fund-note">
                      {unused
                        ? tr("Bạn có thể thêm quỹ này sau.")
                        : !display.reached && BigInt(f.excess) > 0n
                          ? tr("Vượt mục tiêu {0}", { 0: money(f.excess) })
                          : BigInt(f.missing) > 0n
                            ? tr("Còn {0} để đủ mức bạn chọn", {
                                0: money(f.missing),
                              })
                            : tr("Đã đủ mức dự phòng")}
                    </p>
                    {display.places.length > 0 && (
                      <p className="fund-note">
                        {tr("Gồm {0} từ Tiết kiệm", {
                          0: money(display.fromSavings),
                        })}
                      </p>
                    )}
                  </div>
                  <div className="fund-actions">
                    <button
                      className="expense-secondary"
                      aria-label={tr("Xem {0}", { 0: tr(fundNames[f.id]) })}
                      onClick={() => setDetail(f.id)}
                    >
                      {tr("Chi tiết")}
                    </button>
                    <button
                      className="expense-secondary page-row-do"
                      onClick={() =>
                        setEditor(
                          unused
                            ? { type: "configure" }
                            : {
                                type: "transaction",
                                fundId: f.id,
                                kind: "deposit",
                              },
                        )
                      }
                    >
                      {unused ? tr("Đặt mục tiêu") : tr("Thêm tiền")}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="page-columns">
            <div className="page-side">
              <PageCard
                className="fund-living"
                title={tr("Mỗi tháng bạn cần bao nhiêu")}
                help={
                  <HelpButton
                    pageId="funds"
                    sectionId="living"
                    label={tr("Mức sinh hoạt và mục tiêu")}
                  />
                }
              >
                <p className="fund-living-amount">
                  <strong>{money(config.living.total)}</strong>
                  <span>{tr("/tháng")}</span>
                </p>
                <p className="fund-note">
                  {tr("Tính số tháng đủ sống theo mức xác nhận từ {0}.", {
                    0: formatMonth(config.living.month, locale),
                  })}
                </p>
                <AnimatedDetails className="fund-living-breakdown">
                  <summary>{tr("Xem các hũ cấu thành")}</summary>
                  <dl className="fund-amount-rows">
                    {config.living.items.map((i) => (
                      <div key={i.jarId}>
                        <dt>{i.name}</dt>
                        <dd>{money(i.amount)}</dd>
                      </div>
                    ))}
                  </dl>
                  <Link href="/budgets">{tr("Mở Chi tiêu →")}</Link>
                </AnimatedDetails>
              </PageCard>
            </div>
            <div className="panel">
              <FundLedger view={view} onEdit={setEditor} />
            </div>
          </div>
        </>
      )}
      {view?.book &&
        detail &&
        (detail === "locations" ? (
          <ExpenseModal
            title={tr("Nơi giữ tiền")}
            size="detail"
            onClose={() => setDetail(null)}
          >
            <FundLocations view={view} onEdit={setEditor} />
          </ExpenseModal>
        ) : (
          <FundDetails
            fund={detail}
            view={view}
            onClose={() => setDetail(null)}
            onEdit={setEditor}
          />
        ))}
      {view && editor && (
        <FundEditor
          mode={editor}
          view={view}
          refresh={reload}
          onSaved={saved}
          onClose={() => setEditor(null)}
          onAuthLost={authLost}
        />
      )}
    </div>
  );
}
