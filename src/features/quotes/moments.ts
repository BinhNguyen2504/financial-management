import type { Note } from "./catalog";

/** What is going on today that a note can speak to. */
export type Moment = "funded" | "month" | "over";

/** The small line above the note says why this one is shown. */
export const momentLabels = {
  funded: "Vừa góp vào quỹ",
  month: "Đầu tháng",
  over: "Khi một hũ vượt mức",
} as const satisfies Record<Moment, string>;

/** Never blames, never names an amount, and offers at most one small step. */
const collections: Record<Moment, readonly (readonly [string, string])[]> = {
  funded: [
    [
      "Bạn vừa để dành thêm cho mình của ngày mai. Cứ vui với điều đó.",
      "You just set more aside for your future self. Enjoy that.",
    ],
    [
      "Khoản vừa góp dù lớn hay nhỏ đều đưa quỹ gần đích hơn.",
      "Large or small, what you just added brings the fund closer.",
    ],
    [
      "Lần sau có chuyện bất ngờ, bạn sẽ cảm ơn mình của hôm nay.",
      "Next time something unexpected happens, you will thank today's you.",
    ],
    [
      "Góp xong rồi, phần còn lại của hôm nay cứ thong thả.",
      "The saving is done; take the rest of today slowly.",
    ],
    [
      "Một lần góp nữa đã xong. Chọn luôn ngày cho lần tới nhé?",
      "One more contribution done. Pick a day for the next one?",
    ],
  ],
  month: [
    [
      "Tháng mới bắt đầu. Chia tiền vào các hũ trước rồi tiêu cho thoải mái.",
      "A new month begins. Fill the jars first, then spend with ease.",
    ],
    [
      "Đầu tháng là lúc dễ nhất để nới hũ hay thiếu và siết hũ hay dư.",
      "The start of a month is the easiest time to widen a tight jar and trim a loose one.",
    ],
    [
      "Tháng này có việc gì cần tiền không? Ghi ra trước, lúc đến sẽ đỡ lo.",
      "Will anything need money this month? Note it now and worry less later.",
    ],
    [
      "Để dành ngay từ đầu tháng, cuối tháng khỏi phải chờ phần dư.",
      "Save at the start of the month, and there is no need to wait for leftovers.",
    ],
    [
      "Tháng trước đã khép lại. Mang theo một điều học được là đủ.",
      "Last month is closed. One thing learned is enough to carry forward.",
    ],
  ],
  over: [
    [
      "Một hũ vượt mức không làm hỏng cả tháng. Chọn một khoản có thể lùi sang tháng sau.",
      "One jar over its limit does not spoil the month. Pick one expense that can wait until next month.",
    ],
    [
      "Tháng này có chuyện ngoài dự tính, vậy thôi. Tháng sau đặt mức rộng hơn một chút.",
      "Something unplanned came up, that is all. Give the jar a little more room next month.",
    ],
    [
      "Biết chỗ nào đang vượt là đã xong phần khó. Phần còn lại cứ từ từ.",
      "Knowing where you went over is the hard part done. Take the rest slowly.",
    ],
    [
      "Vài ngày chi nhẹ tay thường giúp dễ thở hơn. Bắt đầu từ bữa tối nay cũng được.",
      "A few lighter days often bring some relief. Tonight's dinner is a fine place to start.",
    ],
    [
      "Khoản ấy có thể là cần thiết. Nếu tháng nào cũng vậy, chiếc hũ cần rộng hơn.",
      "It may well have been necessary. If it happens every month, the jar needs more room.",
    ],
  ],
};

export const momentNotes: readonly Note[] = Object.entries(collections).flatMap(
  ([moment, entries]) =>
    entries.map(([vi, en], index) => ({
      id: `${moment}-${index + 1}`,
      vi,
      en,
    })),
);

/** A fresh contribution first, then the first three days of a month. A jar over
 * its limit speaks every other day, so it never turns into nagging. */
export function momentOf(
  date: string,
  { funded, over }: { funded: boolean; over: boolean },
): Moment | null {
  if (funded) return "funded";
  if (Number(date.slice(8)) <= 3) return "month";
  return over && dayNumber(date) % 2 === 0 ? "over" : null;
}

export function momentNote(moment: Moment, date: string): Note {
  const index = dayNumber(date) % collections[moment].length;
  return momentNotes.find(({ id }) => id === `${moment}-${index + 1}`)!;
}

/** Whole days since 1970 for a `YYYY-MM-DD` date. */
export function dayNumber(date: string) {
  return Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
}
