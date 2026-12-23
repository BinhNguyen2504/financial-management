import type { Jar, Money } from "./types";

/**
 * Rent, power, a phone plan: money already promised, so not free to spend on a
 * given day. The mark describes the jar as a whole; every rule carries it so
 * that no new rule is needed in the month it is set.
 */
export const isFixedJar = (jar: Pick<Jar, "rules">) =>
  jar.rules.some((rule) => rule.fixed === true);
/** Nobody has said yet which jars are fixed, so none are known to be. */
export const fixedJarsChosen = (
  jars: readonly Pick<Jar, "rules" | "deleted">[],
) =>
  jars.some(
    (jar) => !jar.deleted && jar.rules.some((rule) => rule.fixed !== undefined),
  );

/** Days left in the month, today included. */
export function daysLeft(today: string): number {
  const [year, month, day] = today.split("-").map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate() - day + 1;
}
/** An even share for each remaining day, rounded down to whole thousands. */
export function dailyShare(left: Money, days: number): Money {
  const share = BigInt(left) / BigInt(days);
  return (share >= 1000n ? share - (share % 1000n) : share).toString();
}
