import { intlLocale, type Locale } from "./locale";

export function formatMoney(value: string, locale: Locale = "vi") {
  return `${BigInt(value).toLocaleString(intlLocale(locale))} ₫`;
}

/** Format exact decimal strings without passing their significant digits through Number. */
export function formatDecimal(
  value: string,
  locale: Locale = "vi",
  minimumFractionDigits = 0,
) {
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(value);
  if (!match) return value;
  const [, sign, whole, raw = ""] = match;
  const fraction = raw.replace(/0+$/, "").padEnd(minimumFractionDigits, "0");
  return `${sign}${BigInt(whole).toLocaleString(intlLocale(locale))}${fraction ? `${locale === "vi" ? "," : "."}${fraction}` : ""}`;
}

export function formatDate(value: string, _locale: Locale = "vi") {
  const [year, month, day] = value.slice(0, 10).split("-");
  if (!day) return `${month}/${year}`;
  // Both selected locales use day/month/year. Never parse a date-only value as local time.
  return `${day}/${month}/${year}`;
}

export function formatMonth(value: string, locale: Locale = "vi") {
  const year = value.slice(0, 4),
    month = Number(value.slice(5, 7));
  return locale === "vi"
    ? `Tháng ${month}/${year}`
    : new Intl.DateTimeFormat("en-GB", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(Date.UTC(Number(year), month - 1, 1)));
}

/** Short month for chart axes: "T3" / "Mar", with the year when it starts
 * a new one or is the first label ("T1/27" / "Jan 27"). */
export function formatMonthTick(
  value: string,
  locale: Locale = "vi",
  withYear = false,
) {
  const year = value.slice(2, 4),
    month = Number(value.slice(5, 7));
  if (locale === "vi") return withYear ? `T${month}/${year}` : `T${month}`;
  const name = new Intl.DateTimeFormat("en-GB", {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2000, month - 1, 1)));
  return withYear ? `${name} ${year}` : name;
}

export function formatTime(value: string, locale: Locale = "vi") {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

/** Locale separators must form complete groups. A fractional VND amount is never rounded. */
export function parseInteger(
  value: string,
  locale: Locale = "vi",
): string | null {
  const input = value.trim().replace(/\s*₫$/, "").trim();
  if (/^\d*$/.test(input)) return input.replace(/^0+(?=\d)/, "");
  const grouped =
    locale === "vi" ? /^\d{1,3}(?:\.\d{3})+$/ : /^\d{1,3}(?:,\d{3})+$/;
  return grouped.test(input)
    ? input.replace(/[.,]/g, "").replace(/^0+(?=\d)/, "")
    : null;
}

const units: Record<string, bigint> = {
  k: 1_000n,
  n: 1_000n,
  ng: 1_000n,
  nghìn: 1_000n,
  ngàn: 1_000n,
  tr: 1_000_000n,
  triệu: 1_000_000n,
  m: 1_000_000n,
  tỷ: 1_000_000_000n,
  tỉ: 1_000_000_000n,
  ty: 1_000_000_000n,
};
/** The start of a unit someone is still typing: "1t" on the way to "1tr". */
export const isUnfinishedAmount = (value: string) =>
  /^\d[\d.,]*\s*(?:t|tri|triệ|trie|ngh|nghì|ngà|nga)$/i.test(value.trim());
/**
 * Amounts the way people say them: 45k, 1,5tr, 1tr2 (1.200.000), 2 tỷ. Null
 * when the text is not one, or does not come to whole đồng.
 */
export function parseShortAmount(
  value: string,
  locale: Locale = "vi",
): string | null {
  const match = value
    .trim()
    .toLocaleLowerCase("vi")
    .normalize("NFC")
    .match(/^(\d[\d.,]*)\s*(\p{L}+)\s*(\d{1,3})?$/u);
  const unit = match && units[match[2]];
  if (!match || !unit) return null;
  const [, number, , rest = ""] = match;
  const whole = parseInteger(number, locale);
  // Either mark can be the decimal one here. A full group of three is not: it
  // may be the other language's thousands, so 1,500k is asked again.
  const parts = whole === null ? number.split(/[.,]/) : [whole];
  if (parts.length > 2 || (parts.length === 2 && rest)) return null;
  const digits = parts[1] ?? rest;
  if (!parts[0] || (parts.length === 2 && !/^(\d{1,2}|\d{4,9})$/.test(digits)))
    return null;
  const scale = 10n ** BigInt(digits.length);
  const extra = BigInt(digits || "0") * unit;
  if (extra % scale) return null;
  return (BigInt(parts[0]) * unit + extra / scale).toString();
}

export function parseDecimal(
  value: string,
  locale: Locale = "vi",
  precision = 6,
): string | null {
  const input = value.trim();
  if (!input) return "";
  const decimal = locale === "vi" ? "," : ".";
  const parts = input.split(decimal);
  if (parts.length > 2) return null;
  const whole = parseInteger(parts[0], locale);
  if (whole === null || !whole) return null;
  if (parts.length === 1) return whole;
  if (!new RegExp(`^\\d{0,${precision}}$`).test(parts[1])) return null;
  return `${whole}.${parts[1]}`;
}

/** The month alone, for text that already sits in one year. */
export function formatMonthOnly(value: string, locale: Locale = "vi") {
  const month = Number(value.slice(5, 7));
  return locale === "vi"
    ? `tháng ${month}`
    : new Intl.DateTimeFormat("en-GB", {
        month: "long",
        timeZone: "UTC",
      }).format(new Date(Date.UTC(2000, month - 1, 1)));
}

/** "Tháng 3" / "Mar", for the twelve buttons of a month picker. */
export function formatMonthShort(value: string, locale: Locale = "vi") {
  const month = Number(value.slice(5, 7));
  return locale === "vi"
    ? `Tháng ${month}`
    : new Intl.DateTimeFormat("en-GB", {
        month: "short",
        timeZone: "UTC",
      }).format(new Date(Date.UTC(2000, month - 1, 1)));
}
