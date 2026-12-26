"use client";
import { PageGuide } from "@/features/help/page-guide";
import { DailyNote, useDailyNoteShown } from "@/components/daily-note";
import Link from "next/link";
import { useRef } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Garden } from "@/components/garden";
import { LoadingSpinner, LoadingStatus } from "@/components/loading";
import { HelpPageTitle } from "@/features/help/provider";
import { useUser } from "@/features/profile/user-provider";
import { useI18n } from "@/i18n/provider";
import { vietnamClock } from "@/domain/shared/clock";
import { Customize } from "./customize";
import { usePreference } from "@/components/ui-preferences";
import { StartSteps, startState } from "./start-steps";
import { overviewSegments } from "@/domain/overview/segments";
import { OverviewBooks } from "./books";
import { DateLine } from "./date-line";
import { OverviewWidget } from "./widgets";
import { useOverview } from "./use-overview";
import "./overview.css";
export function OverviewWorkspace({ configured }: { configured: boolean }) {
  const { user } = useUser();
  return (
    <AccountOverview
      key={user?.id ?? "unconfigured"}
      configured={configured}
      accountId={user?.id ?? ""}
    />
  );
}
function AccountOverview({
  configured,
  accountId,
}: {
  configured: boolean;
  accountId: string;
}) {
  const { t, locale } = useI18n("overview"),
    vm = useOverview(configured);
  const expenses = vm.sources.expenses;
  // A per-browser convenience; it never hides or changes recorded data.
  const [startHidden, setStartHidden] = usePreference(
    `fm-overview-start:${accountId}`,
    "",
  );
  const start =
    vm.draft || startHidden ? null : startState(vm.layout, vm.sources);
  // Wide screens keep "Tùy chỉnh" in the heading; phones show it after the
  // cards so the first card's number sits higher. Only one is ever shown.
  const customizeTop = useRef<HTMLButtonElement>(null);
  const customizeEnd = useRef<HTMLButtonElement>(null);
  const customizeTrigger = () =>
    [customizeTop.current, customizeEnd.current].find(
      (button) => button?.offsetParent,
    ) ?? customizeTop.current;
  function openCustomizer() {
    customizeTrigger()?.focus({ preventScroll: true });
    vm.open();
  }
  function closeCustomizer() {
    vm.edit(null);
    vm.setCustomizing(false);
    requestAnimationFrame(() =>
      customizeTrigger()?.focus({ preventScroll: true }),
    );
  }
  const [noteShown] = useDailyNoteShown();
  const widgets = (vm.layout?.widgets ?? []).filter(
    (id) => noteShown || id !== "peace",
  );
  const segments = overviewSegments(widgets);
  // Placed by the user as a card, else under "Cần chú ý", else at the end.
  const placed = widgets.includes("peace");
  const note = {
    accountId,
    over: expenses?.status === "ready" && expenses.data.over > 0,
  };
  const noteInGrid =
    configured && (!start || start.hasJars) && segments.includes("attention");
  // One title for the books, even when the user's order keeps them apart.
  const titledBooks = segments.find(
    (segment) => Array.isArray(segment) && segment.length > 1,
  );
  const shared = {
    note: <DailyNote {...note} showLabel={false} />,
    sources: vm.sources,
    staleSources: vm.staleSources,
    loading: vm.loading,
    today: vm.summary?.today ?? vietnamClock().today,
    jarIds: vm.layout?.jarIds ?? [],
    widgets: vm.layout?.widgets ?? [],
    onRetry: () => void vm.reload().catch(() => {}),
  };
  // On a phone the main number continues the green heading, unless something
  // that has to be read first stands between them.
  const joined =
    configured &&
    !start &&
    !vm.error &&
    !vm.draft &&
    segments[0] === "expenses" &&
    expenses?.status === "ready" &&
    !expenses.data.empty &&
    !!expenses.data.total;
  return (
    <div className="zen-overview overview-workspace">
      <header className="page-top overview-heading" data-joined={joined}>
        <DateLine locale={locale} />
        <HelpPageTitle>{t("Tổng quan")}</HelpPageTitle>
        <Garden variant="jar" />
        <button
          ref={customizeTop}
          className="expense-secondary overview-customize-top"
          disabled={!configured || !vm.layoutReady}
          onClick={openCustomizer}
        >
          <SlidersHorizontal size={18} aria-hidden="true" />
          {t("Tùy chỉnh Tổng quan")}
        </button>
        {vm.loading && vm.summary && (
          <p className="overview-refresh" role="status">
            <LoadingSpinner />
            {t("Đang cập nhật Tổng quan…")}
          </p>
        )}
      </header>
      <PageGuide pageId="overview" />
      {!configured && (
        <div className="expense-notice">
          {t("Kết nối dịch vụ đăng nhập và lưu trữ để bắt đầu.")}
        </div>
      )}
      {vm.error && (
        <div className="expense-notice" role="alert">
          <p>{t(vm.error)}</p>
          <button
            className="expense-secondary"
            aria-busy={vm.loading}
            disabled={vm.loading}
            onClick={() => void vm.reload().catch(() => {})}
          >
            {vm.loading && <LoadingSpinner />}
            {t("Thử tải lại")}
          </button>
          {vm.needsLogin && (
            <Link className="text-link" href="/login?next=/overview">
              {t("Đăng nhập")}
            </Link>
          )}
        </div>
      )}
      {vm.draft && (
        <div className="overview-preview-note">
          <p role="status">
            {t("Đang xem thử bố cục. Chưa lưu vào tài khoản.")}
          </p>
          <div className="expense-actions">
            <button
              className="expense-secondary"
              disabled={vm.saving}
              onClick={openCustomizer}
            >
              {t("Chỉnh tiếp")}
            </button>
            <button
              className="expense-secondary"
              disabled={vm.saving}
              onClick={() => {
                vm.edit(null);
                vm.setCustomizing(false);
              }}
            >
              {t("Hủy")}
            </button>
            <button
              className="expense-primary"
              disabled={vm.saving || vm.conflict}
              aria-busy={vm.saving}
              onClick={() => void vm.save()}
            >
              {vm.saving && <LoadingSpinner />}
              {t("Lưu")}
            </button>
          </div>
          {vm.saveError && (
            <p role="alert">
              {t(vm.saveError)}
              {vm.conflict && (
                <button
                  className="text-link"
                  onClick={() => void vm.loadLatest()}
                >
                  {t("Tải bố cục mới")}
                </button>
              )}
            </p>
          )}
        </div>
      )}
      {vm.layout && !widgets.length && (
        <div className="panel overview-empty-layout">
          <h2>{t("Tổng quan theo cách của bạn")}</h2>
          <p>{t("Thêm thẻ thông tin để xem nhanh những điều bạn quan tâm.")}</p>
          <button
            className="expense-primary"
            disabled={!vm.layoutReady}
            onClick={openCustomizer}
          >
            {t("Tùy chỉnh Tổng quan")}
          </button>
        </div>
      )}
      {configured && !vm.layout && vm.loading && (
        <div className="panel overview-initial-loading">
          <LoadingStatus>{t("Đang tải Tổng quan…")}</LoadingStatus>
        </div>
      )}
      <div className="overview-widget-grid" data-ready={!!vm.summary}>
        {start && (
          <StartSteps state={start} onHide={() => setStartHidden("hidden")} />
        )}
        {/* Until the first jar exists every card is empty, so the steps stand alone. */}
        {configured &&
          (!start || start.hasJars) &&
          segments.map((segment) =>
            Array.isArray(segment) ? (
              <OverviewBooks
                key={segment[0]}
                ids={segment}
                titled={segment === titledBooks}
                {...shared}
              />
            ) : segment === "attention" && noteShown && !placed ? (
              <div className="overview-with-note" key={segment}>
                <OverviewWidget id={segment} {...shared} />
                <DailyNote {...note} />
              </div>
            ) : (
              <OverviewWidget key={segment} id={segment} {...shared} />
            ),
          )}
      </div>
      <button
        ref={customizeEnd}
        className="expense-secondary overview-customize-end"
        disabled={!configured || !vm.layoutReady}
        onClick={openCustomizer}
      >
        <SlidersHorizontal size={18} aria-hidden="true" />
        {t("Tùy chỉnh Tổng quan")}
      </button>
      {(!configured || vm.layout || !vm.loading) && !placed && !noteInGrid && (
        <DailyNote {...note} />
      )}
      {vm.draft && vm.customizing && (
        <Customize
          layout={vm.draft}
          onChange={vm.edit}
          onClose={closeCustomizer}
          onPreview={() => vm.setCustomizing(false)}
          onSave={() => void vm.save()}
          onLatest={() => void vm.loadLatest()}
          saving={vm.saving}
          error={vm.saveError}
          conflict={vm.conflict}
          jars={expenses?.status === "ready" ? expenses.data.jars : undefined}
          jarsLoading={vm.loading}
          onRetry={() => void vm.reload().catch(() => {})}
        />
      )}
    </div>
  );
}
