import type { ExpenseRow, Money, MonthInput } from "./types";

export interface QuickSpend {
  /** Money in the jar before and after this spending. */
  before: Money;
  after: Money;
  /** Part of the amount the jar could not cover; recorded as money added to it. */
  shortfall: Money;
  /** The jar was not marked as funded yet, so saving marks it too. */
  funds: boolean;
}

/**
 * What one "just spent" entry does to a monthly jar. The jar keeps a remaining
 * balance, not a list of purchases, so the entry lowers that balance. A jar
 * whose balance was never typed still holds all its money. Spending more than
 * the jar holds means money came from elsewhere: the difference is added to the
 * jar so that the recorded spending stays exact and the jar shows as over.
 */
export function quickSpend(
  row: ExpenseRow,
  input: Pick<MonthInput, "funding" | "closing"> | undefined,
  amount: Money,
): QuickSpend {
  const funds = row.active && row.funded === false;
  const funding = funds
    ? BigInt(input?.funding ?? row.required)
    : BigInt(row.funding);
  const available = BigInt(row.opening) + funding + BigInt(row.extra);
  const typed = input?.closing == null ? available : BigInt(input.closing);
  const before = typed > available ? available : typed;
  const left = before - BigInt(amount);
  return {
    before: before.toString(),
    after: (left > 0n ? left : 0n).toString(),
    shortfall: (left < 0n ? -left : 0n).toString(),
    funds,
  };
}
