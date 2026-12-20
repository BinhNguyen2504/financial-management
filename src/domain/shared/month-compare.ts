/** The month before `month` ("YYYY-MM"), crossing into the previous year. */
export function previousMonth(month: string) {
  const index = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 2;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
}

/**
 * How a month's total (spending or income) compares with the month before,
 * both decimal strings of whole đồng. The percent is whole, rounded half up, computed in BigInt;
 * none when last month was zero or the two are equal.
 */
export function monthChange(
  now: string,
  then: string,
): { direction: "more" | "less"; percent: string } | null {
  const current = BigInt(now),
    before = BigInt(then);
  if (before <= 0n || current === before) return null;
  const change = current > before ? current - before : before - current;
  return {
    direction: current > before ? "more" : "less",
    percent: ((change * 100n + before / 2n) / before).toString(),
  };
}
