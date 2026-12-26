"use client";

import { RefreshCw } from "lucide-react";
import { useSyncExternalStore } from "react";
import { vietnamClock } from "@/domain/shared/clock";
import { QuoteCard } from "@/features/quotes/card";
import { dailyQuote, parseSkips } from "@/features/quotes/daily";
import { useI18n } from "@/i18n/provider";
import { subscribeMinute } from "./minute";
import { usePreference } from "./ui-preferences";

const today = () => vietnamClock().today;
const noDate = () => null;

/** Whether this browser shows the daily note at all. */
export function useDailyNoteShown() {
  const [value, set] = usePreference("fm-daily-note", "shown");
  return [
    value !== "hidden",
    (shown: boolean) => set(shown ? "shown" : "hidden"),
  ] as const;
}

/** One note a day, changing at midnight in Vietnam or when asked. */
export function DailyNote({ showLabel = true }: { showLabel?: boolean }) {
  const { t } = useI18n("overview");
  const date = useSyncExternalStore(subscribeMinute, today, noDate);
  const [raw, setSkips] = usePreference("fm-daily-note-skips", "0");
  const [shown] = useDailyNoteShown();
  if (!shown) return null;
  const skips = parseSkips(raw);
  return (
    <QuoteCard
      quote={date ? dailyQuote(date, skips) : null}
      showLabel={showLabel}
      action={
        <button
          type="button"
          className="daily-note-next"
          disabled={!date}
          onClick={() => setSkips(String(skips + 1))}
        >
          <RefreshCw size={16} aria-hidden="true" />
          {t("Câu khác")}
        </button>
      }
    />
  );
}

/** The switch in Settings. */
export function DailyNoteSwitch() {
  const { t } = useI18n("overview");
  const [shown, setShown] = useDailyNoteShown();
  return (
    <label className="settings-switch">
      <span>
        <strong>{t("Lời nhắn mỗi ngày")}</strong>
        <small>{t("Một câu ngắn ở Tổng quan, đổi sau nửa đêm.")}</small>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={shown}
        onChange={(event) => setShown(event.target.checked)}
      />
    </label>
  );
}
