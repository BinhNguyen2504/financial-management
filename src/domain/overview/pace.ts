import type { Money } from "../expenses/types";

/**
 * How much of the month's money is spent beside how much of the month has
 * passed, both in whole percent. Null without money in the jars, where a
 * share would mean nothing. Spending can pass 100.
 */
export function spendPace(spent: Money, held: Money, today: string) {
  if (BigInt(held) <= 0n) return null;
  const [year, month, day] = today.split("-").map(Number);
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return {
    spent: Number((BigInt(spent) * 100n) / BigInt(held)),
    month: Math.round((day * 100) / days),
  };
}
