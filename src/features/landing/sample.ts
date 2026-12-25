/**
 * Fixed illustrative figures for the public pages. Every part of the landing
 * reads these, so the jars, the preview and its reports always agree. Never
 * substitute account data.
 */
export const sampleJars = [
  { name: "Ăn uống", emoji: "🍚", put: "4000000", left: "1600000" },
  { name: "Hóa đơn", emoji: "🧾", put: "5000000", left: "1500000" },
  { name: "Đi lại", emoji: "🛵", put: "1500000", left: "750000" },
  { name: "Mua sắm", emoji: "🛍️", put: "1500000", left: "800000" },
] as const;

const total = (values: readonly string[]) =>
  values.reduce((sum, value) => sum + BigInt(value), 0n);
/** Whole percent, rounded to the nearest. */
export const percent = (part: string | bigint, whole: string | bigint) =>
  Number((BigInt(part) * 200n + BigInt(whole)) / (BigInt(whole) * 2n));

const put = total(sampleJars.map((jar) => jar.put));
const left = total(sampleJars.map((jar) => jar.left));
/** Day 16 of a month of 30: half the month is gone. */
const daysLeft = 15;

export const sample = {
  period: "2026-06",
  put: put.toString(),
  left: left.toString(),
  spent: (put - left).toString(),
  spentPercent: percent(put - left, put),
  daysLeft,
  monthPercent: percent("16", "30"),
  perDay: (left / BigInt(daysLeft)).toString(),
  income: "28500000",
  savings: "85000000",
  investments: "11000000",
  profit: "1000000",
  funds: "42750000",
  living: "9000000",
  fundMonths: 3,
  fundTarget: 6,
  goal: { current: "40000000", target: "100000000", monthly: "5000000" },
  /** In and out over six months, as a share of the tallest column. */
  flow: [
    [82, 34],
    [82, 41],
    [88, 30],
    [82, 47],
    [100, 38],
    [97, 25],
  ],
} as const;
