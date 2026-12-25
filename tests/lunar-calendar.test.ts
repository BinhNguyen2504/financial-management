import { describe, expect, it } from "vitest";
import {
  lunarYearName,
  solarToLunar,
  vietnamMoment,
} from "@/domain/shared/lunar-calendar";

describe("Vietnamese lunar calendar", () => {
  it.each([
    [2023, 1, 22, 2023],
    [2024, 2, 10, 2024],
    [2025, 1, 29, 2025],
    [2026, 2, 17, 2026],
    [2027, 2, 6, 2027],
  ])("puts Tết %i on %i/%i", (year, month, day, lunarYear) => {
    expect(solarToLunar(year, month, day)).toEqual({
      day: 1,
      month: 1,
      year: lunarYear,
      leap: false,
    });
  });

  it("keeps the last day of the lunar year in the previous year", () => {
    expect(solarToLunar(2026, 2, 16)).toMatchObject({
      month: 12,
      year: 2025,
      leap: false,
    });
  });

  it("marks leap months (nhuận tháng 6 năm 2025, nhuận tháng 2 năm 2023)", () => {
    expect(solarToLunar(2025, 6, 25)).toEqual({
      day: 1,
      month: 6,
      year: 2025,
      leap: false,
    });
    expect(solarToLunar(2025, 7, 25)).toEqual({
      day: 1,
      month: 6,
      year: 2025,
      leap: true,
    });
    expect(solarToLunar(2025, 8, 23)).toEqual({
      day: 1,
      month: 7,
      year: 2025,
      leap: false,
    });
    expect(solarToLunar(2023, 3, 22)).toEqual({
      day: 1,
      month: 2,
      year: 2023,
      leap: true,
    });
  });

  it("knows mid-autumn and the eleventh month", () => {
    expect(solarToLunar(2024, 9, 17)).toMatchObject({ day: 15, month: 8 });
    expect(solarToLunar(2026, 12, 19)).toMatchObject({
      day: 11,
      month: 11,
      year: 2026,
    });
  });

  it("names years with Can Chi", () => {
    expect(lunarYearName(2024)).toBe("Giáp Thìn");
    expect(lunarYearName(2025)).toBe("Ất Tỵ");
    expect(lunarYearName(2026)).toBe("Bính Ngọ");
    expect(lunarYearName(1984)).toBe("Giáp Tý");
  });

  it("reads the date and time in Vietnam whatever the device zone", () => {
    // 17:30 UTC on 16/02/2026 is 00:30 on Tết in Vietnam.
    expect(vietnamMoment(new Date("2026-02-16T17:30:00Z"))).toEqual({
      date: "2026-02-17",
      weekday: 2,
      time: "00:30",
      lunar: { day: 1, month: 1, year: 2026, leap: false },
    });
    expect(vietnamMoment(new Date("2026-02-16T16:59:00Z"))).toMatchObject({
      date: "2026-02-16",
      time: "23:59",
      lunar: { month: 12, year: 2025 },
    });
  });
});

describe("quote card date line", () => {
  it("reads solar, lunar and Vietnam time in both languages", async () => {
    const { dateLineParts } = await import("@/features/overview/date-line");
    const moment = vietnamMoment(new Date("2026-12-19T13:05:00Z"));
    expect(dateLineParts(moment, "vi")).toEqual({
      solar: "Thứ Bảy, 19/12/2026",
      lunar: "Âm lịch 11/11 năm Bính Ngọ",
      time: "20:05 giờ Việt Nam",
    });
    expect(dateLineParts(moment, "en")).toEqual({
      solar: "Saturday, 19/12/2026",
      lunar: "Lunar 11/11, Bính Ngọ year",
      time: "20:05 Vietnam time",
    });
    const leap = vietnamMoment(new Date("2025-07-25T03:00:00Z"));
    expect(dateLineParts(leap, "vi").lunar).toBe("Âm lịch 1/6 nhuận năm Ất Tỵ");
  });
});
