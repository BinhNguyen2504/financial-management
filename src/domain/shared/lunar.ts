/**
 * Vietnamese lunar calendar after Hồ Ngọc Đức's astronomical algorithm.
 * Months start at the new moon and are numbered by the winter solstice, both
 * observed at UTC+7. The Chinese calendar (UTC+8) differs in some years.
 */

export type LunarDate = {
  day: number;
  month: number;
  year: number;
  leap: boolean;
};

const VIETNAM_OFFSET_HOURS = 7;
const SYNODIC_MONTH = 29.530588853;
const RAD = Math.PI / 180;

/** Julian day number of a Gregorian calendar date. */
function julianDay(year: number, month: number, day: number) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/** Local day containing the k-th new moon after January 1900. */
function newMoonDay(k: number) {
  const t = k / 1236.85;
  const t2 = t * t;
  const t3 = t2 * t;
  const mean =
    2415020.75933 +
    29.53058868 * k +
    0.0001178 * t2 -
    0.000000155 * t3 +
    0.00033 * Math.sin((166.56 + 132.87 * t - 0.009173 * t2) * RAD);
  const sun = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3;
  const moon = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3;
  const node = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3;
  const sin = (degrees: number) => Math.sin(degrees * RAD);
  const correction =
    (0.1734 - 0.000393 * t) * sin(sun) +
    0.0021 * sin(2 * sun) -
    0.4068 * sin(moon) +
    0.0161 * sin(2 * moon) -
    0.0004 * sin(3 * moon) +
    0.0104 * sin(2 * node) -
    0.0051 * sin(sun + moon) -
    0.0074 * sin(sun - moon) +
    0.0004 * sin(2 * node + sun) -
    0.0004 * sin(2 * node - sun) -
    0.0006 * sin(2 * node + moon) +
    0.001 * sin(2 * node - moon) +
    0.0005 * sin(2 * moon + sun);
  const deltaT = -0.000278 + 0.000265 * t + 0.000262 * t2;
  return Math.floor(
    mean + correction - deltaT + 0.5 + VIETNAM_OFFSET_HOURS / 24,
  );
}

/** Sun longitude at local midnight, as one of twelve 30-degree sectors. */
function sunSector(day: number) {
  const t = (day - 0.5 - VIETNAM_OFFSET_HOURS / 24 - 2451545) / 36525;
  const t2 = t * t;
  const anomaly =
    357.5291 + 35999.0503 * t - 0.0001559 * t2 - 0.00000048 * t * t2;
  const mean = 280.46645 + 36000.76983 * t + 0.0003032 * t2;
  const centre =
    (1.9146 - 0.004817 * t - 0.000014 * t2) * Math.sin(anomaly * RAD) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * anomaly * RAD) +
    0.00029 * Math.sin(3 * anomaly * RAD);
  const longitude = (((mean + centre) % 360) + 360) % 360;
  return Math.floor(longitude / 30);
}

/** First day of the month holding the winter solstice (lunar month 11). */
function monthElevenStart(year: number) {
  const k = Math.floor((julianDay(year, 12, 31) - 2415021) / SYNODIC_MONTH);
  const start = newMoonDay(k);
  return sunSector(start) >= 9 ? newMoonDay(k - 1) : start;
}

/** The leap month is the first one in which the sun enters no new sector. */
function leapMonthOffset(start: number) {
  const k = Math.floor((start - 2415021.076998695) / SYNODIC_MONTH + 0.5);
  let offset = 1;
  let sector = sunSector(newMoonDay(k + offset));
  let previous: number;
  do {
    previous = sector;
    offset += 1;
    sector = sunSector(newMoonDay(k + offset));
  } while (sector !== previous && offset < 14);
  return offset - 1;
}

/** Converts a Gregorian date (1900–2199) to the Vietnamese lunar date. */
export function vietnamLunarDate(
  year: number,
  month: number,
  day: number,
): LunarDate {
  const today = julianDay(year, month, day);
  const k = Math.floor((today - 2415021.076998695) / SYNODIC_MONTH);
  let monthStart = newMoonDay(k + 1);
  if (monthStart > today) monthStart = newMoonDay(k);
  let first = monthElevenStart(year);
  let next = first;
  let lunarYear = year;
  if (first >= monthStart) first = monthElevenStart(year - 1);
  else {
    lunarYear = year + 1;
    next = monthElevenStart(year + 1);
  }
  const offset = Math.floor((monthStart - first) / 29);
  let lunarMonth = offset + 11;
  let leap = false;
  if (next - first > 365) {
    const leapOffset = leapMonthOffset(first);
    if (offset >= leapOffset) {
      lunarMonth = offset + 10;
      leap = offset === leapOffset;
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && offset < 4) lunarYear -= 1;
  return {
    day: today - monthStart + 1,
    month: lunarMonth,
    year: lunarYear,
    leap,
  };
}

const stems = [
  "Giáp",
  "Ất",
  "Bính",
  "Đinh",
  "Mậu",
  "Kỷ",
  "Canh",
  "Tân",
  "Nhâm",
  "Quý",
];
const branches = [
  "Tý",
  "Sửu",
  "Dần",
  "Mão",
  "Thìn",
  "Tỵ",
  "Ngọ",
  "Mùi",
  "Thân",
  "Dậu",
  "Tuất",
  "Hợi",
];

/** Position of a lunar year in the twelve-animal cycle, where 0 is Tý. */
export function zodiacIndex(year: number) {
  return (year + 8) % 12;
}

/** Can Chi name of a lunar year, for example 2026 is Bính Ngọ. */
export function canChiYear(year: number) {
  return `${stems[(year + 6) % 10]} ${branches[zodiacIndex(year)]}`;
}
