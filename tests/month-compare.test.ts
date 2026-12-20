import { describe, expect, it } from "vitest";
import { previousMonth, monthChange } from "../src/domain/shared/month-compare";

describe("previousMonth", () => {
  it("steps back within a year and across New Year", () => {
    expect(previousMonth("2026-12")).toBe("2026-11");
    expect(previousMonth("2026-10")).toBe("2026-09");
    expect(previousMonth("2026-01")).toBe("2025-12");
  });
});

describe("monthChange", () => {
  it("rounds the whole percent half up", () => {
    expect(monthChange("4", "3")).toEqual({
      direction: "more",
      percent: "33",
    });
    expect(monthChange("3", "2")).toEqual({
      direction: "more",
      percent: "50",
    });
    expect(monthChange("2", "3")).toEqual({
      direction: "less",
      percent: "33",
    });
    expect(monthChange("199", "200")).toEqual({
      direction: "less",
      percent: "1",
    });
    expect(monthChange("1", "200")).toEqual({
      direction: "less",
      percent: "100",
    });
  });

  it("keeps large amounts exact", () => {
    expect(
      monthChange("12859000000000000000001", "9703000000000000000000"),
    ).toEqual({ direction: "more", percent: "33" });
  });

  it("has no percent when last month was zero or nothing changed", () => {
    expect(monthChange("5000", "0")).toBeNull();
    expect(monthChange("5000", "5000")).toBeNull();
  });
});
