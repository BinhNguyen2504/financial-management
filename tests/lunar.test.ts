import { describe, expect, it } from "vitest";
import { vietnamDateTime } from "../src/domain/shared/clock";
import { canChiYear, vietnamLunarDate } from "../src/domain/shared/lunar";

const lunar = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return vietnamLunarDate(year, month, day);
};

describe("Vietnamese lunar calendar", () => {
  // 1985, 2007 and 2030 are years where the Chinese calendar starts on another day.
  it.each([
    ["1985-01-21", 1985],
    ["2007-02-17", 2007],
    ["2024-02-10", 2024],
    ["2025-01-29", 2025],
    ["2026-02-17", 2026],
    ["2030-02-02", 2030],
  ])("starts the new lunar year on %s", (date, year) => {
    expect(lunar(date)).toEqual({ day: 1, month: 1, year, leap: false });
  });

  it("keeps the previous lunar year until the eve of Tết", () => {
    expect(lunar("2026-02-16")).toEqual({
      day: 29,
      month: 12,
      year: 2025,
      leap: false,
    });
    expect(lunar("2026-01-01")).toMatchObject({ month: 11, year: 2025 });
    expect(lunar("2025-12-31")).toMatchObject({ month: 11, year: 2025 });
  });

  it("marks leap months and returns to the ordinary count afterwards", () => {
    expect(lunar("2023-03-22")).toEqual({
      day: 1,
      month: 2,
      year: 2023,
      leap: true,
    });
    expect(lunar("2023-04-20")).toMatchObject({ month: 3, leap: false });
    expect(lunar("2025-07-25")).toEqual({
      day: 1,
      month: 6,
      year: 2025,
      leap: true,
    });
    expect(lunar("2025-07-24")).toMatchObject({ month: 6, leap: false });
    expect(lunar("2025-08-23")).toMatchObject({
      day: 1,
      month: 7,
      leap: false,
    });
  });

  it("matches published festival dates", () => {
    expect(lunar("2026-09-25")).toMatchObject({ day: 15, month: 8 });
    expect(lunar("2026-04-26")).toMatchObject({ day: 10, month: 3 });
    expect(lunar("2025-10-06")).toMatchObject({ day: 15, month: 8 });
  });

  it("advances one day at a time without gaps", () => {
    let previous = lunar("1999-12-31");
    for (let at = Date.UTC(2000, 0, 1); at < Date.UTC(2051, 0, 1);) {
      const current = lunar(new Date(at).toISOString().slice(0, 10));
      if (current.day === 1) expect([29, 30]).toContain(previous.day);
      else expect(current.day).toBe(previous.day + 1);
      expect(current.month).toBeGreaterThanOrEqual(1);
      expect(current.month).toBeLessThanOrEqual(12);
      previous = current;
      at += 86_400_000;
    }
  });

  it("names years by Can Chi", () => {
    expect([1984, 2024, 2025, 2026].map(canChiYear)).toEqual([
      "Giáp Tý",
      "Giáp Thìn",
      "Ất Tỵ",
      "Bính Ngọ",
    ]);
  });
});

describe("Vietnam wall clock", () => {
  it("reads date, time and weekday in Vietnam, not in the host zone", () => {
    expect(vietnamDateTime(new Date("2026-11-28T14:55:30Z"))).toEqual({
      date: "2026-11-28",
      time: "21:55",
      weekday: 6,
    });
    expect(vietnamDateTime(new Date("2026-11-28T16:59:59Z"))).toMatchObject({
      date: "2026-11-28",
      time: "23:59",
    });
    expect(vietnamDateTime(new Date("2026-11-28T17:00:00Z"))).toEqual({
      date: "2026-11-29",
      time: "00:00",
      weekday: 0,
    });
  });
});
