import { describe, expect, it } from "vitest";
import { RequestError } from "../src/features/expenses/api";
import { unknownWrite } from "../src/features/expenses/send-command";
import { IncomeAPIError } from "../src/features/income/api";
import {
  beforeReset,
  notSent,
  OFFLINE,
  wasRefused,
} from "../src/lib/save-outcome";

const expense = (code: string, status?: number) =>
  new RequestError("message", code, undefined, status);

describe("what a failed save means", () => {
  it("knows a request that never left the device", () => {
    for (const error of [
      expense(OFFLINE),
      new IncomeAPIError("message", OFFLINE, 0),
    ]) {
      expect(notSent(error)).toBe(true);
      expect(unknownWrite(error)).toBe(false);
      expect(wasRefused(error)).toBe(false);
    }
  });
  it("keeps a lost answer open instead of calling it saved or refused", () => {
    for (const error of [
      expense("NETWORK_ERROR"),
      expense("INVALID_RESPONSE"),
      expense("INTERNAL", 503),
      new Error("anything else"),
    ]) {
      expect(notSent(error)).toBe(false);
      expect(unknownWrite(error)).toBe(true);
      expect(wasRefused(error)).toBe(false);
    }
  });
  it("drops only what the server answered it did not store", () => {
    expect(wasRefused(expense("VERSION_CONFLICT", 409))).toBe(true);
    expect(wasRefused(expense("INVALID", 422))).toBe(true);
    // Signing in again or waiting can still confirm these.
    expect(wasRefused(expense("UNAUTHENTICATED", 401))).toBe(false);
    expect(wasRefused(expense("RATE_LIMITED", 429))).toBe(false);
    // Checked before the stored command is looked up, so it proves nothing.
    expect(wasRefused(expense("DATA_GENERATION_CHANGED", 409))).toBe(false);
    expect(beforeReset(expense("DATA_GENERATION_CHANGED", 409))).toBe(true);
  });
});
