/** Month-only values stay strings: changing a period must never introduce a timezone. */
export function monthInYear(
  value: string,
  year: number,
  min: string,
  max: string,
) {
  const next = `${year}-${value.slice(5, 7) || "01"}`;
  return next < min ? min : next > max ? max : next;
}

/** The month `delta` months away from "YYYY-MM". */
export function shiftMonth(value: string, delta: number) {
  const index =
    Number(value.slice(0, 4)) * 12 + Number(value.slice(5, 7)) - 1 + delta;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
}

/**
 * The months and years a picker offers. Without bounds, a short list around
 * today instead of a whole century: ten years back for older records, and next
 * year for planning. The year in use is always part of the list.
 */
export function periodRange(value: string, min?: string, max?: string) {
  const thisYear = new Date().getFullYear();
  min ??= `${thisYear - 10}-01`;
  max ??= `${thisYear + 1}-12`;
  const year = Number(value.slice(0, 4));
  const first = Math.min(Number(min.slice(0, 4)), year);
  const last = Math.max(Math.min(Number(max.slice(0, 4)), thisYear + 1), year);
  return {
    min,
    max,
    years: Array.from(
      { length: Math.max(0, last - first + 1) },
      (_, i) => first + i,
    ),
  };
}
