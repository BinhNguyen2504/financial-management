import { describe, expect, it } from "vitest";
import {
  CODE_VALID_SECONDS,
  confirmedByRecentCode,
  deletionOpenFor,
  deletionOpenToAll,
} from "@/domain/account/deletion";

describe("who can delete their account", () => {
  it("is off until it is set", () => {
    for (const setting of [undefined, "", "  "]) {
      expect(deletionOpenFor(setting, "a@example.test")).toBe(false);
      expect(deletionOpenToAll(setting)).toBe(false);
    }
  });
  it("opens for the named people only, ignoring case and spaces", () => {
    const setting = " One@example.test , two@example.test";
    expect(deletionOpenFor(setting, "one@EXAMPLE.test")).toBe(true);
    expect(deletionOpenFor(setting, "two@example.test")).toBe(true);
    for (const other of ["three@example.test", "one@example", "", undefined])
      expect(deletionOpenFor(setting, other)).toBe(false);
    expect(deletionOpenToAll(setting)).toBe(false);
  });
  it("opens for everyone only with the exact word", () => {
    expect(deletionOpenFor("ALL", "a@example.test")).toBe(true);
    expect(deletionOpenToAll("all")).toBe(true);
    for (const typo of ["true", "1", "on", "all users"])
      expect(deletionOpenFor(typo, "a@example.test")).toBe(false);
  });
});

describe("proof that the person just entered an email code", () => {
  const now = 1_800_000_000;
  const otp = (timestamp: number) => [{ method: "otp", timestamp }];
  it("accepts a code from the last ten minutes, and nothing older", () => {
    expect(confirmedByRecentCode(otp(now), now)).toBe(true);
    expect(confirmedByRecentCode(otp(now - CODE_VALID_SECONDS), now)).toBe(
      true,
    );
    expect(confirmedByRecentCode(otp(now - CODE_VALID_SECONDS - 1), now)).toBe(
      false,
    );
    expect(confirmedByRecentCode(otp(now + 3600), now)).toBe(false);
  });
  it("does not take a refreshed session or another method for a code", () => {
    expect(
      confirmedByRecentCode(
        [
          { method: "otp", timestamp: now - 86_400 },
          { method: "token_refresh", timestamp: now },
          { method: "password", timestamp: now },
        ],
        now,
      ),
    ).toBe(false);
  });
  it("refuses a claim that carries no time", () => {
    for (const amr of [
      undefined,
      null,
      "otp",
      ["otp"],
      [{ method: "otp" }],
      [{ method: "otp", timestamp: String(now) }],
      [null],
    ])
      expect(confirmedByRecentCode(amr, now)).toBe(false);
  });
});
