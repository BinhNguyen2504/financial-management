import { describe, expect, it } from "vitest";
import { spendPace } from "../src/domain/overview/pace";
import { overviewSegments } from "../src/domain/overview/segments";
import { defaultLayout } from "../src/domain/overview/layout";
import { periodRange, shiftMonth } from "../src/lib/month-period";

describe("spending beside the month", () => {
  it("compares the share spent with the share of the month gone", () => {
    expect(spendPace("5359000", "10423500", "2026-12-25")).toEqual({
      spent: 51,
      month: 81,
    });
    expect(spendPace("0", "1000", "2026-02-28")).toEqual({
      spent: 0,
      month: 100,
    });
  });
  it("passes 100 when more was spent than put in", () => {
    expect(spendPace("1500", "1000", "2026-12-01")?.spent).toBe(150);
  });
  it("stays exact for amounts beyond the safe integer range", () => {
    expect(
      spendPace("9007199254740993000", "18014398509481986000", "2026-12-31")
        ?.spent,
    ).toBe(50);
  });
  it("says nothing without money in the jars", () => {
    expect(spendPace("0", "0", "2026-12-25")).toBeNull();
    expect(spendPace("10", "-5", "2026-12-25")).toBeNull();
  });
});

describe("Overview cards", () => {
  it("puts the four books of the default layout in one card", () => {
    expect(overviewSegments(defaultLayout().widgets)).toEqual([
      "expenses",
      "attention",
      ["income", "savings", "investments", "funds"],
      "goals",
    ]);
  });
  it("never changes the order an account saved", () => {
    const saved = [
      "savings",
      "expenses",
      "funds",
      "income",
      "goals",
      "investments",
    ] as const;
    const segments = overviewSegments(saved);
    expect(segments).toEqual([
      ["savings"],
      "expenses",
      ["funds", "income"],
      "goals",
      ["investments"],
    ]);
    expect(segments.flat()).toEqual(saved);
  });
  it("accepts an empty layout", () => {
    expect(overviewSegments([])).toEqual([]);
  });
});

describe("the month a page shows", () => {
  it("steps across a year in both directions", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });
  it("offers ten years back, next year, and always the year in use", () => {
    const now = new Date().getFullYear();
    expect(periodRange(`${now}-05`).years).toEqual(
      Array.from({ length: 12 }, (_, i) => now - 10 + i),
    );
    expect(periodRange(`${now - 12}-05`).years[0]).toBe(now - 12);
    expect(periodRange(`${now}-05`, `${now}-03`, `${now}-06`)).toEqual({
      min: `${now}-03`,
      max: `${now}-06`,
      years: [now],
    });
  });
});
