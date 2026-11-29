"use client";

import { useSyncExternalStore } from "react";
import { vietnamDateTime } from "@/domain/shared/clock";
import {
  canChiYear,
  vietnamLunarDate,
  zodiacIndex,
} from "@/domain/shared/lunar";
import { formatDate } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";

const MINUTE = 60_000;
const weekdays = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
];
// Vietnamese zodiac order: Mão is the Cat and Sửu the Buffalo.
const animals = [
  "Chuột",
  "Trâu",
  "Hổ",
  "Mèo",
  "Rồng",
  "Rắn",
  "Ngựa",
  "Dê",
  "Khỉ",
  "Gà",
  "Chó",
  "Lợn",
];

/** Wakes at each minute boundary, and when a sleeping tab or bfcache page returns. */
function subscribeMinute(update: () => void) {
  let timer: number | undefined;
  const tick = () => {
    window.clearTimeout(timer);
    update();
    timer = window.setTimeout(tick, MINUTE - (Date.now() % MINUTE));
  };
  tick();
  document.addEventListener("visibilitychange", tick);
  window.addEventListener("pageshow", tick);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", tick);
    window.removeEventListener("pageshow", tick);
  };
}
const currentMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE;
// The server clock is not the reading time; the first client render shows a placeholder.
const unknownMinute = () => null;

function Moment({ at }: { at: number | null }) {
  const { locale, t } = useI18n();
  if (at === null)
    return (
      <p className="daily-note-when" data-clock-pending aria-hidden="true">
        <span />
        <span />
      </p>
    );
  const now = vietnamDateTime(new Date(at));
  const [year, month, day] = now.date.split("-").map(Number);
  const lunar = vietnamLunarDate(year, month, day);
  const yearName =
    locale === "vi"
      ? canChiYear(lunar.year)
      : t(animals[zodiacIndex(lunar.year)]);
  return (
    <p className="daily-note-when">
      <span>
        <time dateTime={`${now.date}T${now.time}+07:00`}>{now.time}</time>
        {" · "}
        {t(weekdays[now.weekday])}, {formatDate(now.date, locale)}
      </span>
      <span>
        {t(lunar.leap ? "Âm lịch {0}/{1} nhuận {2}" : "Âm lịch {0}/{1} {2}", {
          0: lunar.day,
          1: lunar.month,
          2: yearName,
        })}
      </span>
    </p>
  );
}

function LiveMoment() {
  return (
    <Moment
      at={useSyncExternalStore(subscribeMinute, currentMinute, unknownMinute)}
    />
  );
}

/** Vietnam time, solar and lunar date. `fixed` keeps illustrative previews still. */
export function QuoteClock({ fixed }: { fixed?: string }) {
  return fixed ? <Moment at={Date.parse(fixed)} /> : <LiveMoment />;
}
