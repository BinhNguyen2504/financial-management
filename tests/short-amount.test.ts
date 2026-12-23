import { describe, expect, it } from "vitest";
import {
  isUnfinishedAmount,
  parseInteger,
  parseShortAmount,
} from "@/i18n/format";

describe("amounts typed the way people say them", () => {
  it.each([
    ["45k", "45000"],
    ["45 K", "45000"],
    ["1,5tr", "1500000"],
    ["1.5tr", "1500000"],
    ["1tr2", "1200000"],
    ["1tr25", "1250000"],
    ["1tr250", "1250000"],
    ["2 triệu", "2000000"],
    ["300 nghìn", "300000"],
    ["2 tỷ", "2000000000"],
    ["1tỷ2", "1200000000"],
    ["1.500k", "1500000"],
  ])("reads %s", (typed, amount) => {
    expect(parseShortAmount(typed)).toBe(amount);
  });
  it("uses the reader's own grouping", () => {
    expect(parseShortAmount("1,500k", "en")).toBe("1500000");
    expect(parseShortAmount("1.5m", "en")).toBe("1500000");
  });
  it("asks again when a full group could be the other language's thousands", () => {
    expect(parseShortAmount("1.500k", "en")).toBeNull();
    expect(parseShortAmount("45,000k", "vi")).toBeNull();
  });
  it.each([
    "",
    "k",
    "45x",
    "1.2.3tr",
    "1,5tr2",
    "1,500k",
    "1tr2000",
    "1.2345678k",
    "45k5k",
    "-5k",
  ])("refuses %s", (typed) => {
    expect(parseShortAmount(typed)).toBeNull();
  });
  it("leaves plain numbers to the ordinary reader", () => {
    expect(parseShortAmount("45000")).toBeNull();
    expect(parseInteger("45k")).toBeNull();
  });
  it("knows a unit that is still being typed", () => {
    expect(["1t", "2 tri", "300ngh"].every(isUnfinishedAmount)).toBe(true);
    expect(["1tr", "45x", "45"].some(isUnfinishedAmount)).toBe(false);
  });
});
