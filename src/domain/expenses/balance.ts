import type { ExpenseRow, MonthInput } from "./types";

/**
 * A monthly jar of the current month that holds money but whose remaining
 * balance has not been typed yet. The engine then assumes a closing balance of
 * 0, so `spent`/`closing`/`over` are an assumption rather than something the
 * user recorded; the UI must say so instead of showing the jar as used up.
 * Presentation only: no stored value and no calculation depends on it.
 */
export function isBalancePending(
  row: ExpenseRow,
  inputs: readonly Pick<MonthInput, "jarId" | "month" | "closing">[],
): boolean {
  return (
    row.kind === "monthly" &&
    row.status === "provisional" &&
    row.active &&
    row.funded !== false &&
    BigInt(row.available) > 0n &&
    inputs.find((i) => i.jarId === row.jarId && i.month === row.month)
      ?.closing == null
  );
}

/** Money to show as "still in the jar": nothing typed yet means nothing spent yet. */
export const moneyLeft = (
  row: Pick<ExpenseRow, "available" | "closing">,
  pending: boolean,
): string => (pending ? row.available : row.closing);

/** Amount that marking this jar as funded will put in. */
export const fundingDue = (
  row: Pick<ExpenseRow, "required">,
  input: Pick<MonthInput, "funding"> | undefined,
): string => input?.funding ?? row.required;

/**
 * A jar worth looking at this month: over its limit, or with less than a fifth
 * of the limit left. An untyped balance proves nothing, so it never counts.
 */
export function needsAttention(row: ExpenseRow, pending: boolean): boolean {
  return (
    row.kind === "monthly" &&
    row.status === "provisional" &&
    row.active &&
    row.funded !== false &&
    !pending &&
    BigInt(row.target) > 0n &&
    (BigInt(row.over) > 0n || nearlyEmpty(row.closing, row.target))
  );
}
const nearlyEmpty = (left: string, target: string) =>
  BigInt(left) * 5n < BigInt(target);

/**
 * How full to draw a jar, 0–100: money left against what the jar held this
 * month or its monthly limit, whichever is larger. A jar holding a small
 * leftover and no new money is therefore nearly empty, not full. Money left
 * always shows at least a sliver. Presentation only.
 */
export function jarLevel(
  left: string,
  row: Pick<ExpenseRow, "available" | "target">,
): number {
  const amount = BigInt(left);
  if (amount <= 0n) return 0;
  const available = BigInt(row.available),
    target = BigInt(row.target);
  const full = available > target ? available : target;
  if (amount >= full) return 100;
  const percent = Number((amount * 100n) / full);
  return percent < 5 ? 5 : percent;
}

/**
 * The jar as a purchase would leave it. `before` may already count money that
 * saving puts in first, which the row does not hold yet; without it the jar
 * would look full until that much was spent.
 */
export function jarAfterSpending(
  row: ExpenseRow,
  before: string,
  left: string,
  pending: boolean,
): { level: number; low: boolean } {
  const available =
    BigInt(before) > BigInt(row.available) ? before : row.available;
  return {
    level: jarLevel(left, { available, target: row.target }),
    low:
      row.kind === "monthly" &&
      BigInt(row.target) > 0n &&
      ((!pending && BigInt(row.over) > 0n) || nearlyEmpty(left, row.target)),
  };
}
