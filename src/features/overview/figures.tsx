"use client";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { LoadingSpinner } from "@/components/loading";
import { ModuleIcon } from "@/components/module-icon";
import { useI18n } from "@/i18n/provider";
import type { ModuleIcon as IconName } from "@/features/catalog";
import type { WidgetId } from "@/domain/overview/layout";
import {
  sourcesForWidget,
  type OverviewData,
  type OverviewSummary,
  type SourceId,
} from "@/domain/overview/summary";

export type WidgetProps = {
  sources: OverviewSummary["sources"];
  staleSources: Set<SourceId>;
  loading: boolean;
  today: string;
  jarIds: string[];
  widgets: readonly WidgetId[];
  onRetry: () => void;
};

/** What one card can show now: its data, or why there is none. */
export function widgetState(
  id: WidgetId,
  {
    sources,
    staleSources,
    widgets,
  }: Pick<WidgetProps, "sources" | "staleSources" | "widgets">,
) {
  const needed = sourcesForWidget(id, widgets);
  const expenses = sources.expenses;
  const savings = sources.savings;
  const missingDetail =
    (id === "jars" && expenses?.status === "ready" && !expenses.data.jars) ||
    (id === "allocation" &&
      expenses?.status === "ready" &&
      !expenses.data.groups) ||
    (id === "maturities" && savings?.status === "ready" && !savings.data.due);
  return {
    needed,
    failed: needed.some(
      (k) => sources[k]?.status === "error" || staleSources.has(k),
    ),
    /** Older figures are still on screen. */
    stale: needed.some((k) => staleSources.has(k)),
    pending: needed.some((k) => !sources[k]) || missingDetail,
    data: <K extends SourceId>(key: K): OverviewData[K] | undefined => {
      if (!needed.includes(key) || missingDetail) return undefined;
      const result = sources[key];
      return result?.status === "ready" ? result.data : undefined;
    },
  };
}

export function SourceError({
  stale,
  loading,
  onRetry,
}: {
  stale: boolean;
  loading: boolean;
  onRetry: () => void;
}) {
  const { t } = useI18n("overview");
  return (
    <div className="overview-source-error" role="status">
      <p>
        {t(
          stale
            ? "Chưa cập nhật được. Đang hiển thị số liệu lần tải trước."
            : "Chưa tải được nguồn dữ liệu của thẻ thông tin.",
        )}
      </p>
      <button
        disabled={loading}
        aria-busy={loading}
        className="text-link"
        onClick={onRetry}
      >
        {loading && <LoadingSpinner />}
        {t("Thử tải lại")}
      </button>
    </div>
  );
}

export function RoundIcon({
  name,
  warm = false,
  children,
}: {
  name?: IconName;
  /** Asks to be looked at soon. The words beside it say the same. */
  warm?: boolean;
  children?: ReactNode;
}) {
  return (
    <span className="overview-icon" data-warm={warm || undefined}>
      {children ?? (name && <ModuleIcon name={name} size={22} />)}
    </span>
  );
}

export const Chevron = () => (
  <ChevronRight className="overview-chevron" size={20} aria-hidden="true" />
);

/** An amount too long for one line on a phone may break; the rest never do. */
export const breaks = (value: string | null) =>
  (value !== null && value.length > 15) || undefined;
