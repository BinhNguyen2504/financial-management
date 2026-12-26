"use client";

import { Heart, PenLine, RefreshCw } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { vietnamClock } from "@/domain/shared/clock";
import { QuoteCard } from "@/features/quotes/card";
import { dailyQuote, parseSkips } from "@/features/quotes/daily";
import { keptNotes, parseKept, type Kept } from "@/features/quotes/kept";
import { KeptNotesDialog } from "@/features/quotes/kept-dialog";
import { momentLabels, momentNote, momentOf } from "@/features/quotes/moments";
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

/** One note a day, changing at midnight in Vietnam or when asked. A fresh
 * contribution, a new month or a jar over its limit may speak first. */
export function DailyNote({
  accountId,
  over = false,
  showLabel = true,
}: {
  accountId: string;
  /** A jar went over its limit, as the page already shows. */
  over?: boolean;
  showLabel?: boolean;
}) {
  const { t } = useI18n("overview");
  const date = useSyncExternalStore(subscribeMinute, today, noDate);
  const [raw, setSkips] = usePreference("fm-daily-note-skips", "0");
  const [shown] = useDailyNoteShown();
  const [funded] = usePreference(`fm-note-funded:${accountId}`, "");
  const [passed, setPassed] = usePreference("fm-daily-note-passed", "");
  const [rawKept, setKept] = usePreference(`fm-notes:${accountId}`, "");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const kept = useMemo(() => parseKept(rawKept), [rawKept]);
  if (!shown) return null;
  const skips = parseSkips(raw);
  const now = date && momentOf(date, { funded: funded === date, over });
  const moment = now && passed !== `${date}:${now}` ? now : null;
  const quote = !date
    ? null
    : moment
      ? momentNote(moment, date)
      : dailyQuote(date, skips, keptNotes(kept));
  const own = !!quote && kept.own.some(({ id }) => id === quote.id);
  const saved = !!quote && kept.saved.includes(quote.id);
  const change = (next: Kept) => setKept(JSON.stringify(next));
  return (
    <>
      <QuoteCard
        quote={quote}
        label={
          moment ? t(momentLabels[moment]) : own ? t("Câu của bạn") : undefined
        }
        showLabel={showLabel || !!moment || own}
        action={
          <div className="daily-note-actions">
            <button
              type="button"
              disabled={!date}
              onClick={() =>
                moment
                  ? setPassed(`${date}:${moment}`)
                  : setSkips(String(skips + 1))
              }
            >
              <RefreshCw size={16} aria-hidden="true" />
              {t("Câu khác")}
            </button>
            {!own && (
              <button
                type="button"
                disabled={!quote}
                aria-pressed={saved}
                onClick={() =>
                  quote &&
                  change({
                    ...kept,
                    saved: saved
                      ? kept.saved.filter((id) => id !== quote.id)
                      : [quote.id, ...kept.saved],
                  })
                }
              >
                <Heart
                  size={16}
                  aria-hidden="true"
                  fill={saved ? "currentColor" : "none"}
                />
                {t("Lưu")}
              </button>
            )}
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
            >
              <PenLine size={16} aria-hidden="true" />
              {t("Của bạn")}
            </button>
          </div>
        }
      />
      {open && (
        <KeptNotesDialog
          kept={kept}
          onChange={change}
          draft={draft}
          onDraft={setDraft}
          onClose={() => setOpen(false)}
        />
      )}
    </>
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
