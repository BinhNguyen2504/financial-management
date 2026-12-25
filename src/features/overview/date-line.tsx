"use client";

import { useSyncExternalStore } from "react";
import {
  lunarYearName,
  vietnamMoment,
  type VietnamMoment,
} from "@/domain/shared/lunar-calendar";
import type { Locale } from "@/i18n/locale";

const WEEKDAYS_VI = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
];
const WEEKDAYS_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** Text for the three parts, kept apart so a narrow line breaks between them. */
export function dateLineParts(moment: VietnamMoment, locale: Locale) {
  const [year, month, day] = moment.date.split("-");
  const { lunar } = moment;
  const lunarMonth = `${lunar.month}${lunar.leap ? (locale === "vi" ? " nhuận" : " leap") : ""}`;
  const yearName = lunarYearName(lunar.year);
  return locale === "vi"
    ? {
        solar: `${WEEKDAYS_VI[moment.weekday]}, ${day}/${month}/${year}`,
        lunar: `Âm lịch ${lunar.day}/${lunarMonth} năm ${yearName}`,
        time: `${moment.time} giờ Việt Nam`,
      }
    : {
        solar: `${WEEKDAYS_EN[moment.weekday]}, ${day}/${month}/${year}`,
        lunar: `Lunar ${lunar.day}/${lunarMonth}, ${yearName} year`,
        time: `${moment.time} Vietnam time`,
      };
}

/** Minute store: the snapshot is the current minute number, so it is stable
 * between renders and changes once a minute. The server has no clock (null). */
function subscribeMinute(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(
      () => {
        onChange();
        schedule();
      },
      60_000 - (Date.now() % 60_000) + 50,
    );
  };
  const onVisibility = () => {
    if (document.visibilityState === "visible") {
      onChange();
      schedule();
    } else clearTimeout(timer);
  };
  schedule();
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
const currentMinute = () => Math.floor(Date.now() / 60_000);
const serverMinute = () => null;

/** Today in Vietnam: Gregorian and lunar date plus the minute. Read on the
 * client only so server and first render match; updates quietly on the
 * minute (no seconds, no live region) and pauses while the tab is hidden. */
export function DateLine({ locale }: { locale: Locale }) {
  const minute = useSyncExternalStore(
    subscribeMinute,
    currentMinute,
    serverMinute,
  );
  if (minute === null)
    return <p className="today-line" data-pending="true" aria-hidden="true" />;
  const moment = vietnamMoment(new Date(minute * 60_000));
  const parts = dateLineParts(moment, locale);
  return (
    <p className="today-line">
      <time dateTime={moment.date}>{parts.solar}</time>
      <span className="today-line-lunar">{parts.lunar}</span>
      <time dateTime={`${moment.date}T${moment.time}+07:00`}>
        {moment.time}
        {/* Phones keep only the hour in view. */}
        <span className="today-line-zone">
          {parts.time.slice(moment.time.length)}
        </span>
      </time>
    </p>
  );
}
