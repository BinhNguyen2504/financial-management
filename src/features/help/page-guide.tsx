"use client";
import { useI18n } from "@/i18n/provider";
import { pageGuidance } from "./guidance";
import type { HelpPageId } from "./types";

export function GuideSummary({ pageId }: { pageId: HelpPageId }) {
  const { t } = useI18n();
  const guide = pageGuidance[pageId];
  return (
    <dl className="page-guide-copy">
      <div>
        <dt>{t("Bắt đầu thế nào")}</dt>
        <dd>{t(guide.start)}</dd>
      </div>
      <div>
        <dt>{t("Đọc kết quả ra sao")}</dt>
        <dd>{t(guide.reading)}</dd>
      </div>
    </dl>
  );
}
/**
 * The short guide is open while a page has nothing in it and goes away once
 * it does; the "Hướng dẫn" button and the "?" beside terms stay available.
 * `hasData` is undefined while loading, which keeps it closed.
 */
export function PageGuide({
  pageId,
  hasData,
}: {
  pageId: HelpPageId;
  hasData?: boolean;
}) {
  const { t } = useI18n();
  if (hasData) return null;
  return (
    <details
      key={String(hasData)}
      className="page-guide"
      open={hasData === false || undefined}
    >
      <summary>{t("Cách bắt đầu và đọc số liệu")}</summary>
      <GuideSummary pageId={pageId} />
    </details>
  );
}
