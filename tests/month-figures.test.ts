import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { applyAction, toView } from "../src/domain/expenses/engine";
import { isBalancePending } from "../src/domain/expenses/balance";
import { monthFigures } from "../src/domain/expenses/month-figures";
import {
  expenseActionSchema,
  type ExpenseAction,
} from "../src/domain/expenses/schema";
import type { ExpenseBook } from "../src/domain/expenses/types";
import { expenseSummary } from "../src/domain/overview/summary";
import { buildReport } from "../src/domain/reports/build";
import { parseQuery } from "../src/domain/reports/model";

const clock = { today: "2026-10-29", now: "2026-10-29T00:00:00.000Z" };
const food = randomUUID(),
  rent = randomUUID(),
  travel = randomUUID();

/** Food spent in part, rent not recorded yet, travel is a savings jar. */
function book() {
  const jar = (id: string, name: string, kind: string, amount: string) => ({
    type: "createJar",
    id,
    kind,
    start: "2026-10",
    opening: "200",
    name,
    description: "",
    method: "Tiền mặt",
    group: "",
    amount,
  });
  return [
    { type: "initialize", start: "2026-10" },
    {
      type: "upsertLabel",
      id: randomUUID(),
      kind: "method",
      name: "Tiền mặt",
    },
    jar(food, "Ăn uống", "monthly", "3000"),
    jar(rent, "Tiền nhà", "monthly", "5000"),
    jar(travel, "Du lịch", "accumulation", "9000"),
    { type: "quickSpend", jarId: food, month: "2026-10", amount: "1200" },
    {
      type: "upsertSpend",
      id: randomUUID(),
      jarId: travel,
      date: "2026-10-12",
      amount: "150",
      note: "",
    },
  ].reduce<ExpenseBook | null>(
    (current, action) =>
      applyAction(
        current,
        expenseActionSchema.parse(action) as ExpenseAction,
        clock,
      ),
    null,
  )!;
}

describe("one name, one amount", () => {
  const stored = book();
  const view = toView(stored, clock);
  const rows = view.rows.filter((r) => r.month === "2026-10");
  const { spending, reserve } = monthFigures(rows, (r) =>
    isBalancePending(r, stored.inputs),
  );

  it("adds up line by line, as the explanation shows it", () => {
    for (const part of [spending!, reserve!]) {
      expect(BigInt(part.opening) + BigInt(part.added)).toBe(BigInt(part.held));
      expect(BigInt(part.held) - BigInt(part.spent)).toBe(BigInt(part.left));
    }
    expect(spending!.spent).toBe("1200");
    expect(reserve!.spent).toBe("150");
  });

  it("gives Overview and Budgets the same figures", () => {
    const card = expenseSummary(view);
    expect(card.left).toBe(spending!.left);
    expect(card.month).toMatchObject({
      opening: spending!.opening,
      added: spending!.added,
      held: spending!.held,
      spent: spending!.spent,
      target: spending!.target,
      savingsSpent: reserve!.spent,
    });
    expect(card.reserve).toBe(reserve!.left);
  });

  it("differs from the report only by what the report says it includes", () => {
    const { report } = buildReport(
      { books: { expenses: stored }, errors: [], generation: 0 },
      parseQuery({ year: 2026, month: 10 }, clock),
      clock,
    );
    const untouched = rows
      .filter((r) => isBalancePending(r, stored.inputs))
      .reduce((total, r) => total + BigInt(r.available), 0n);
    expect(untouched).toBeGreaterThan(0n);
    expect(report.metrics.find((m) => m.id === "expenses.spent")!.value).toBe(
      (BigInt(spending!.spent) + BigInt(reserve!.spent) + untouched).toString(),
    );
  });

  it("leaves stopped jars out of both", () => {
    const stopped = rows.map((r) =>
      r.jarId === rent ? { ...r, active: false } : r,
    );
    const left = monthFigures(stopped, () => false).spending!.left;
    expect(expenseSummary({ ...view, rows: stopped }).left).toBe(left);
    // With only savings jars left, both pages fall back to those same figures.
    const saving = rows.map((r) =>
      r.kind === "monthly" ? { ...r, active: false } : r,
    );
    expect(expenseSummary({ ...view, rows: saving })).toMatchObject({
      left: null,
      month: null,
      main: monthFigures(saving, () => false).reserve,
    });
    expect(monthFigures([], () => false)).toEqual({
      spending: null,
      reserve: null,
    });
  });
});
