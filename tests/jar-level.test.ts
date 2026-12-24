import type { ExpenseRow } from "../src/domain/expenses/types";
import { describe, expect, it } from "vitest";
import { jarAfterSpending, jarLevel } from "../src/domain/expenses/balance";

const row = (available: string, target: string) => ({ available, target });

describe("how full a jar is drawn", () => {
  it("measures money left against what the jar held", () => {
    expect(jarLevel("2000000", row("2000000", "2000000"))).toBe(100);
    expect(jarLevel("1300000", row("2000000", "2000000"))).toBe(65);
    expect(jarLevel("0", row("2000000", "2000000"))).toBe(0);
  });
  it("does not draw a small leftover without new money as full", () => {
    expect(jarLevel("30000", row("30000", "200000"))).toBe(15);
  });
  it("uses the money held when savings carry more than the monthly amount", () => {
    expect(jarLevel("4000000", row("5000000", "500000"))).toBe(80);
  });
  it("keeps a sliver while any money is left, and never passes the rim", () => {
    expect(jarLevel("1", row("9000000000000000000000", "0"))).toBe(5);
    expect(jarLevel("300", row("200", "100"))).toBe(100);
  });
  it("draws a jar without money or limit, or below zero, as empty", () => {
    expect(jarLevel("0", row("0", "0"))).toBe(0);
    expect(jarLevel("-5", row("0", "100"))).toBe(0);
  });
});

describe("the jar while a purchase is typed", () => {
  const jar = (fields: Partial<ExpenseRow>) =>
    ({
      kind: "monthly",
      available: "2000000",
      target: "2000000",
      over: "0",
      ...fields,
    }) as ExpenseRow;

  it("drops at once in a savings jar whose first use also pays money in", () => {
    // 500k carried over plus 500k that saving puts in first.
    const savings = jar({
      kind: "accumulation",
      available: "500000",
      target: "500000",
    });
    const at = (left: string) =>
      jarAfterSpending(savings, "1000000", left, false).level;
    expect(at("1000000")).toBe(100);
    expect(at("600000")).toBe(60);
  });
  it("keeps the level of a jar that already has purchases", () => {
    expect(jarAfterSpending(jar({}), "500000", "500000", false)).toEqual({
      level: 25,
      low: false,
    });
  });
  it("turns to the attention colour where the list would", () => {
    const low = (row: ExpenseRow, left: string, pending = false) =>
      jarAfterSpending(row, "500000", left, pending).low;
    expect(low(jar({}), "200000")).toBe(true);
    expect(low(jar({ over: "100000" }), "500000")).toBe(true);
    // Without a typed balance "over" is an assumption, not a fact.
    expect(low(jar({ over: "100000" }), "500000", true)).toBe(false);
    expect(low(jar({ kind: "accumulation" }), "1")).toBe(false);
  });
});
