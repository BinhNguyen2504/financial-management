import { describe, it, expect, vi } from "vitest";
import { defaultLayout, layoutSchema } from "../src/domain/overview/layout";
import {
  expenseSummary,
  incomeSummary,
  savingsSummary,
  investmentSummary,
  fundSummary,
  goalSummary,
  type OverviewData,
} from "../src/domain/overview/summary";
import { readOverview } from "../src/application/overview";
import { toView as expenseView } from "../src/domain/expenses/engine";
import { toView as incomeView } from "../src/domain/income/engine";
import { toView as savingsView } from "../src/domain/savings/engine";
import { toView as investmentView } from "../src/domain/investments/engine";
import { toView as fundView } from "../src/domain/funds/engine";
import type { IncomeView } from "../src/domain/income/types";
import type { ExpenseRow } from "../src/domain/expenses/types";
import { isBalancePending } from "../src/domain/expenses/balance";
import { view as goalView } from "../src/domain/goals/engine";
import { goalSources } from "../src/domain/goals/sources";
import { startState } from "../src/features/overview/start-steps";
const clock = { today: "2026-10-29", now: "2026-10-29T00:00:00.000Z" };
function empty(): OverviewData {
  return {
    expenses: expenseSummary(expenseView(null, clock)),
    income: incomeSummary(incomeView(null, 2026, clock)),
    savings: savingsSummary(savingsView(null, clock.today, clock)),
    investments: investmentSummary(investmentView(null, clock.today, clock)),
    funds: fundSummary(
      fundView(null, { expenseVersion: 0, month: "2026-10", items: [] }, clock),
    ),
    goals: goalSummary(
      goalView(
        null,
        goalSources(
          { savings: null, investments: null, funds: null },
          clock.today,
        ),
        clock,
      ),
    ),
  };
}
describe("overview contracts and financial summaries", () => {
  it("opens with spending, warnings, the four books and goals by default and rejects duplicate, unknown and excessive selections", () => {
    expect(defaultLayout().widgets).toEqual([
      "expenses",
      "attention",
      "income",
      "savings",
      "investments",
      "funds",
      "goals",
    ]);
    const { revision, ...layout } = defaultLayout();
    expect(revision).toBe(0);
    expect(layoutSchema.parse(layout)).toBeDefined();
  });
  it("accepts an empty layout, limits watched jars, and validates persisted schema", () => {
    const base = { schemaVersion: 1, widgets: [], jarIds: [] };
    expect(layoutSchema.parse(base).widgets).toEqual([]);
    for (const extra of [
      { widgets: ["income", "income"] },
      { widgets: ["networth"] },
      {
        jarIds: Array.from(
          { length: 6 },
          (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
        ),
      },
      { schemaVersion: 2 },
    ])
      expect(layoutSchema.safeParse({ ...base, ...extra }).success).toBe(false);
  });
  it("keeps missing income distinct from a recorded zero and excludes other periods", () => {
    const view: IncomeView = {
      book: null,
      year: 2026,
      today: clock.today,
      rows: [
        {
          key: "a",
          categoryId: "a",
          kind: "fixed",
          month: "2026-10",
          name: "Salary",
          description: "",
          amount: null,
          note: "",
          active: true,
          receiveDay: 1,
        },
        {
          key: "b",
          categoryId: "b",
          kind: "fixed",
          month: "2026-10",
          name: "Other",
          description: "",
          amount: "0",
          note: "",
          active: true,
          receiveDay: 1,
        },
        {
          key: "c",
          categoryId: null,
          kind: "oneoff",
          month: "2026-09",
          name: "Old",
          description: "",
          amount: "9999",
          note: "",
          active: true,
          receiveDay: 1,
        },
      ],
    };
    expect(incomeSummary(view)).toMatchObject({
      total: "0",
      missing: 1,
    });
    expect(incomeSummary({ ...view, rows: [view.rows[0]] }).total).toBeNull();
  });
  it("does not count income that has not reached its receive day as missing", () => {
    const row = (receiveDay: number): IncomeView["rows"][number] => ({
      key: String(receiveDay),
      categoryId: String(receiveDay),
      kind: "fixed",
      month: "2026-10",
      name: "Salary",
      description: "",
      amount: null,
      note: "",
      active: true,
      receiveDay,
    });
    const view: IncomeView = {
      book: null,
      year: 2026,
      today: "2026-10-29",
      rows: [row(1), row(29), row(30)],
    };
    expect(incomeSummary(view)).toMatchObject({ missing: 2 });
  });
  it("uses jar reports with exact sums and preserves provisional status and overspending", () => {
    const row: ExpenseRow = {
      jarId: "j",
      month: "2026-10",
      kind: "monthly",
      name: "Food",
      description: "",
      method: "",
      group: "Living",
      active: true,
      target: "9007199254740993",
      opening: "0",
      required: "0",
      funding: "0",
      extra: "0",
      available: "0",
      spent: "9007199254740994",
      closing: "5",
      over: "1",
      status: "provisional",
    };
    const result = expenseSummary({
      book: null,
      currentYear: 2026,
      today: clock.today,
      rows: [row, { ...row, month: "2026-09", spent: "999" }],
    });
    expect(result.total).toMatchObject({
      spent: "9007199254740994",
      provisional: true,
    });
    expect(result.groups).toEqual([
      { name: "Living", value: "9007199254740994", unlabeled: false },
    ]);
    expect(result.over).toBe(1);
  });
  it("preserves unknown valuation instead of turning an incomplete total into zero", () => {
    const view = savingsView(null, clock.today, clock);
    view.state = {
      ...view.state,
      total: null,
      knownValue: "1200",
      missing: ["g"],
      positions: [
        {
          id: "g",
          name: "Gold",
          emoji: "",
          description: "",
          kind: "gold",
          unit: "chi",
          active: true,
          cash: "0",
          quantity: "1",
          cost: "500",
          value: null,
          price: null,
          priceDate: null,
          stale: true,
          unrealized: null,
        },
      ],
    };
    const result = savingsSummary(view);
    expect(result).toMatchObject({
      total: null,
      knownValue: "1200",
      missing: 1,
      stale: 1,
    });
    expect(result).not.toHaveProperty("kinds");
    const investment = investmentView(null, clock.today, clock);
    investment.state = {
      ...investment.state,
      positions: [
        {
          id: "i",
          name: "Stock",
          emoji: "",
          description: "",
          kind: "investment",
          active: true,
          cash: "0",
          cost: "100",
          value: null,
          valueDate: null,
          stale: true,
          unrealized: null,
          realized: "0",
          roi: null,
        },
      ],
      total: null,
      missing: ["i"],
    };
    expect(investmentSummary(investment)).toMatchObject({
      total: null,
      unrealized: null,
    });
  });
  it("loads each necessary source once, omits hidden sources and isolates errors", async () => {
    const data = empty(),
      loaders = Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, vi.fn(async () => v)]),
      ) as {
        [K in keyof OverviewData]: ReturnType<
          typeof vi.fn<() => Promise<OverviewData[K]>>
        >;
      };
    loaders.income.mockRejectedValue(new Error("private diagnostic"));
    const result = await readOverview(
      ["income", "expenses", "allocation", "jars"],
      loaders,
      clock,
    );
    expect(loaders.expenses).toHaveBeenCalledTimes(1);
    expect(loaders.savings).not.toHaveBeenCalled();
    expect(result.sources.income).toEqual({ status: "error" });
    expect(JSON.stringify(result)).not.toContain("private diagnostic");
    expect(result.sources.expenses?.status).toBe("ready");
    const all = await readOverview(["attention"], loaders, clock);
    expect(all.sources).toEqual({});
    const scoped = await readOverview(["attention", "funds"], loaders, clock);
    expect(Object.keys(scoped.sources)).toEqual(["funds"]);
    const none = await readOverview(["peace"], loaders, clock);
    expect(none.sources).toEqual({});
  });
});

describe("first steps and untyped jar balances", () => {
  const ready = (data: OverviewData) =>
    Object.fromEntries(
      Object.entries(data).map(([key, value]) => [
        key,
        { status: "ready", data: value },
      ]),
    ) as Parameters<typeof startState>[1];
  it("shows the steps only for a default layout whose ledgers are known to be empty", () => {
    const data = empty();
    expect(startState(defaultLayout(), ready(data))).toEqual({
      incomeTotal: null,
      hasJars: false,
    });
    expect(
      startState({ ...defaultLayout(), revision: 1 }, ready(data)),
    ).toBeNull();
    expect(
      startState(defaultLayout(), {
        ...ready(data),
        savings: { status: "error" },
      }),
    ).toBeNull();
    const { funds, ...partial } = ready(data);
    expect(funds?.status).toBe("ready");
    expect(startState(defaultLayout(), partial)).toBeNull();
    data.savings = { ...data.savings, empty: false };
    expect(startState(defaultLayout(), ready(data))).toBeNull();
  });
  it("keeps spending totals but not the over warning for an assumed balance", () => {
    const row = {
      jarId: "a",
      month: "2026-10",
      kind: "monthly",
      status: "provisional",
      active: true,
      funded: true,
      opening: "0",
      required: "100",
      funding: "150",
      extra: "0",
      target: "100",
      available: "150",
      spent: "150",
      closing: "0",
      over: "50",
    } as ExpenseRow;
    const view = {
      book: null,
      rows: [row],
      today: clock.today,
      currentYear: 2026,
    };
    const typed = [
      {
        jarId: "a",
        month: "2026-10",
        target: null,
        funding: null,
        extra: "0",
        closing: "0",
      },
    ];
    expect(isBalancePending(row, [])).toBe(true);
    expect(isBalancePending(row, typed)).toBe(false);
    const summary = expenseSummary(view, ["expenses", "jars"]);
    expect(summary).toMatchObject({ pending: 1, over: 0 });
    expect(summary.total?.spent).toBe("150");
    // Nothing recorded yet: the card counts the jar as untouched, and adds up.
    expect(summary.month).toEqual({
      opening: "0",
      added: "150",
      held: "150",
      spent: "0",
      target: row.target,
      savingsSpent: "0",
    });
    // The purpose card says the same as the spending card.
    expect(expenseSummary(view, ["allocation"]).groups?.[0].value).toBe("0");
    expect(summary.jars?.[0]).toMatchObject({
      available: "150",
      pending: true,
    });
    expect(expenseSummary(view, ["expenses"], typed)).toMatchObject({
      pending: 0,
      over: 1,
    });
  });

  it("keeps savings jars out of the monthly spending card", () => {
    const monthly = {
      jarId: "m",
      month: clock.today.slice(0, 7),
      kind: "monthly",
      active: true,
      status: "open",
      target: "1000",
      required: "1000",
      available: "900",
      spent: "300",
      opening: "0",
      funding: "900",
      extra: "0",
      closing: "600",
      over: "0",
    } as unknown as ExpenseRow;
    const savings = {
      ...monthly,
      jarId: "s",
      kind: "accumulation",
      target: "5000",
      available: "5000",
      spent: "4000",
      closing: "1000",
    } as ExpenseRow;
    const view = {
      book: null,
      rows: [monthly, savings],
      today: clock.today,
      currentYear: 2026,
    };
    const entered = ["m", "s"].map((jarId) => ({
      jarId,
      month: monthly.month,
      target: null,
      funding: null,
      extra: "0",
      closing: "600",
    }));
    const card = expenseSummary(view, ["expenses"], entered);
    expect(card.left).toBe("600");
    expect(card.reserve).toBe("1000");
    expect(card.month).toEqual({
      opening: "0",
      added: "900",
      held: "900",
      spent: "300",
      target: "1000",
      savingsSpent: "4000",
    });
    expect(
      expenseSummary({ ...view, rows: [savings] }, ["expenses"], entered).month,
    ).toBeNull();
  });
});
