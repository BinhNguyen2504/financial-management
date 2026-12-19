import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { valueHistory } from "../src/domain/shared/value-history";
import { applyAction as applySavings } from "../src/domain/savings/engine";
import { actionSchema as savingsAction } from "../src/domain/savings/schema";
import { goldPriceHistory } from "../src/domain/savings/price-history";
import type { SavingsBook } from "../src/domain/savings/types";
import {
  applyAction as applyInvestment,
  emptyBook,
} from "../src/domain/investments/engine";
import {
  actionSchema as investmentAction,
  transactionSchema as investmentTransaction,
} from "../src/domain/investments/schema";
import { investmentValueHistory } from "../src/domain/investments/value-history";

const clock = { today: "2027-03-15", now: "2027-03-15T00:00:00Z" };

describe("value history", () => {
  it("orders by date then sequence and computes exact changes", () => {
    const rows = valueHistory([
      {
        id: "c",
        date: "2027-02-01",
        value: "9007199254740993",
        sequence: 3,
        source: "x",
      },
      {
        id: "a",
        date: "2027-01-01",
        value: "9007199254740990",
        sequence: 9,
        source: "x",
      },
      {
        id: "b",
        date: "2027-01-01",
        value: "9007199254740991",
        sequence: 10,
        source: "x",
      },
    ]);
    expect(rows.map((r) => r.id)).toEqual(["a", "b", "c"]);
    expect(rows[0]).toMatchObject({ change: null, changeBasisPoints: null });
    expect(rows[1].change).toBe("1");
    expect(rows[2].change).toBe("2");
  });

  it("rounds basis points half away from zero, both directions", () => {
    const rows = valueHistory([
      {
        id: "a",
        date: "2027-01-01",
        value: "8000000",
        sequence: 1,
        source: "x",
      },
      {
        id: "b",
        date: "2027-01-02",
        value: "8250000",
        sequence: 2,
        source: "x",
      },
      {
        id: "c",
        date: "2027-01-03",
        value: "8000000",
        sequence: 3,
        source: "x",
      },
      { id: "d", date: "2027-01-04", value: "3", sequence: 4, source: "x" },
      { id: "e", date: "2027-01-05", value: "4", sequence: 5, source: "x" },
    ]);
    expect(rows[1].changeBasisPoints).toBe("313"); // +3,125% → +3,13%
    expect(rows[2].changeBasisPoints).toBe("-303"); // -3,0303% → -3,03%
    expect(rows[4].changeBasisPoints).toBe("3333"); // +33,33%
  });

  it("skips the change for non-comparable points and from zero", () => {
    const rows = valueHistory([
      { id: "a", date: "2027-01-01", value: "0", sequence: 1, source: "x" },
      { id: "b", date: "2027-01-02", value: "100", sequence: 2, source: "x" },
      {
        id: "c",
        date: "2027-01-03",
        value: "200",
        sequence: 3,
        source: "x",
        comparable: false,
      },
    ]);
    expect(rows[1]).toMatchObject({ change: "100", changeBasisPoints: null });
    expect(rows[2]).toMatchObject({ change: null, changeBasisPoints: null });
  });
});

describe("gold price history", () => {
  it("lists the opening price and each price update of one gold category", () => {
    const gold = randomUUID(),
      other = randomUUID();
    const add = (book: SavingsBook | null, action: unknown) =>
      applySavings(book, savingsAction.parse(action), clock);
    const category = (id: string, name: string) => ({
      type: "createCategory",
      id,
      kind: "gold",
      name,
      start: "2026-12",
      description: "",
      emoji: "🪙",
      unit: "chỉ",
    });
    let book = add(null, category(gold, "Vàng nhẫn"));
    book = add(book, category(other, "Vàng miếng"));
    book = add(book, {
      type: "postTransaction",
      transaction: {
        id: randomUUID(),
        kind: "openingGold",
        categoryId: gold,
        date: "2026-12-01",
        note: "",
        quantity: "2",
        amount: "16000000",
        unitPrice: "8000000",
      },
    });
    for (const [date, price, id] of [
      ["2027-02-01", "8400000", gold],
      ["2027-01-01", "8250000", gold],
      ["2027-01-15", "9000000", other],
    ])
      book = add(book, {
        type: "setPrice",
        id: randomUUID(),
        categoryId: id,
        date,
        price,
      });
    const rows = goldPriceHistory(book, gold);
    expect(rows.map((r) => [r.date, r.value, r.source])).toEqual([
      ["2026-12-01", "8000000", "opening"],
      ["2027-01-01", "8250000", "update"],
      ["2027-02-01", "8400000", "update"],
    ]);
    expect(rows.map((r) => r.change)).toEqual([null, "250000", "150000"]);
    expect(goldPriceHistory(book, other)).toHaveLength(1);
  });
});

describe("investment value history", () => {
  it("uses the current revision and marks buy/sell as money movements", () => {
    let book = emptyBook();
    const wallet = randomUUID(),
      asset = randomUUID();
    const act = (action: unknown) => {
      book = applyInvestment(book, investmentAction.parse(action), clock);
    };
    const tx = (
      kind: string,
      date: string,
      fields: Record<string, unknown>,
    ) => {
      const t = investmentTransaction.parse({
        id: randomUUID(),
        date,
        categoryId: kind === "deposit" ? wallet : asset,
        kind,
        ...(kind === "buy" ? { cashCategoryId: wallet } : {}),
        ...fields,
      });
      act({ type: "postTransaction", transaction: t });
      return t;
    };
    act({
      type: "createCategory",
      id: asset,
      walletId: wallet,
      start: "2026-12-01",
      kind: "investment",
      name: "Quỹ chỉ số",
    });
    tx("deposit", "2026-12-01", { amount: "1000" });
    tx("buy", "2026-12-01", { amount: "500", value: "500" });
    const valuation = tx("valuation", "2027-01-01", { value: "520" });
    tx("valuation", "2027-02-01", { value: "494" });
    act({
      type: "reviseTransaction",
      transactionId: valuation.id,
      replacement: { ...valuation, value: "550" },
      reason: "Nhập nhầm",
    });
    const rows = investmentValueHistory(book, asset);
    expect(rows.map((r) => [r.date, r.value, r.source])).toEqual([
      ["2026-12-01", "500", "buy"],
      ["2027-01-01", "550", "valuation"],
      ["2027-02-01", "494", "valuation"],
    ]);
    expect(rows[0].change).toBeNull();
    expect(rows[1]).toMatchObject({ change: "50", changeBasisPoints: "1000" });
    expect(rows[2]).toMatchObject({
      change: "-56",
      changeBasisPoints: "-1018",
    });
  });
});
