import { describe, expect, it } from "vitest";
import { historyAction, historyAmount } from "@/features/expenses/history";

const entry = (action: string, detail: unknown) =>
  ({ version: 1, action, detail }) as never;

describe("jar history amounts", () => {
  it("shows what was spent or what was left", () => {
    expect(historyAmount(entry("quickSpend", { amount: "35000" }))).toEqual({
      kind: "spent",
      amount: "35000",
    });
    expect(historyAmount(entry("upsertSpend", { amount: "0" }))).toEqual({
      kind: "spent",
      amount: "0",
    });
    expect(historyAmount(entry("editMonth", { closing: "0" }))).toEqual({
      kind: "left",
      amount: "0",
    });
  });
  it("shows nothing for entries without a stored amount or in another shape", () => {
    expect(historyAmount(entry("editMonth", { closing: null }))).toBeNull();
    expect(historyAmount(entry("quickSpend", { amount: 35000 }))).toBeNull();
    expect(historyAmount(entry("quickSpend", null))).toBeNull();
    expect(historyAmount(entry("future", { amount: "1" }))).toBeNull();
  });
  it("tells setting a funding mark from taking it back", () => {
    expect(historyAction(entry("setJarFunded", { funded: true }))).toBe(
      "setJarFunded",
    );
    expect(historyAction(entry("setJarFunded", { funded: false }))).toBe(
      "unsetJarFunded",
    );
  });
});
