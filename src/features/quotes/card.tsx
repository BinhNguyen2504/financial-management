"use client";

import { useI18n } from "@/i18n/provider";
import { Noto_Serif } from "next/font/google";
import type { ReactNode } from "react";
import type { Note } from "./catalog";
import "@/components/daily-note.css";

const quoteFont = Noto_Serif({
  weight: "400",
  style: "italic",
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-quote",
});

/** Shared presentation; previews pass fixed copy instead of the note of the day. */
export function QuoteCard({
  quote,
  showLabel = true,
  label,
  action,
}: {
  quote: Note | null;
  showLabel?: boolean;
  /** Replaces the usual line above the note. */
  label?: string;
  /** What the reader can do with the note; previews have none. */
  action?: ReactNode;
}) {
  const { locale, t } = useI18n();
  return (
    <figure
      className="daily-note"
      data-quote-id={quote?.id}
      data-quote-pending={!quote || undefined}
    >
      {showLabel && (
        <figcaption className="daily-note-label">
          {label ?? t("Một chút bình yên")}
        </figcaption>
      )}
      <svg
        className="daily-note-mark"
        width="40"
        height="36"
        viewBox="0 0 40 36"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M2 21C2 10 7 4 17 2v5C11 9 9 12 9 17h8v17H2V21Zm21 0C23 10 28 4 38 2v5c-6 2-8 5-8 10h8v17H23V21Z" />
      </svg>
      <blockquote
        className={`${quoteFont.variable} daily-note-message`}
        aria-live={action ? "polite" : undefined}
      >
        {quote ? (
          quote[locale]
        ) : (
          <span className="daily-note-placeholder" aria-hidden="true" />
        )}
      </blockquote>
      {action}
    </figure>
  );
}
