import { openPeriod } from "./helpers/month-year";
import { expect, test, type Locator } from "@playwright/test";
import { openReviewAccount } from "./helpers/review-account";

/** What the reader sees after the words: one arrow, and which way it points. */
async function arrow(summary: Locator) {
  return summary.evaluate((element) => {
    const after = getComputedStyle(element, "::after");
    const matrix = new DOMMatrixReadOnly(
      after.transform === "none" ? "" : after.transform,
    );
    return {
      drawn: after.content === '""' && after.maskImage.startsWith("url("),
      width: after.width,
      points: matrix.a < 0 ? "up" : "down",
      // A grid or flex row that is one margin too wide pushes the arrow out.
      inside: element.scrollWidth <= element.clientWidth + 1,
      others:
        element.querySelectorAll('[class*="chevron"]').length +
        (getComputedStyle(element, "::before").content === "none" ? 0 : 1) +
        (getComputedStyle(element).listStyleType === "none" ? 0 : 1),
    };
  });
}

test("everything that opens in place uses the same arrow", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openReviewAccount(page);
  const check = async (summary: Locator) => {
    await expect(summary).toBeVisible();
    const details = summary.locator("xpath=..");
    const wasOpen = await details.evaluate(
      (element) => (element as HTMLDetailsElement).open,
    );
    const sides = wasOpen ? ["up", "down"] : ["down", "up"];
    const same = { drawn: true, width: "18px", inside: true, others: 0 };
    expect(await arrow(summary)).toEqual({ ...same, points: sides[0] });
    await summary.click();
    await expect
      .poll(() => arrow(summary))
      .toEqual({
        ...same,
        points: sides[1],
      });
  };
  // By name: the guide line of a page still loading is there for a moment only.
  for (const [path, names] of [
    ["savings", ["Xem bảng diễn biến"]],
    ["reports", ["Cách tính", "điều cần lưu ý", "Bảng chi tiết"]],
    ["settings", ["Có dữ liệu", "Vì sao tài khoản", "Cài lên màn hình chính"]],
  ] as const) {
    await page.goto(`/${path}`);
    for (const name of names)
      await check(
        page.locator("main summary").filter({ hasText: name }).first(),
      );
  }
  await page.goto("/funds");
  await page
    .locator("main button")
    .filter({ hasText: /^Chi tiết$/ })
    .first()
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Lịch sử", { exact: true }).click();
  await check(dialog.locator(".fund-history summary").first());
  await dialog.screenshot({ path: info.outputPath("fund-history.png") });
});

test("Reports shows the whole month and year on the narrowest phone", async ({
  page,
}) => {
  await openReviewAccount(page);
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/reports");
  // The kind of period, the month in view, then every year in the open panel.
  const month = page.locator(".reports-filters .period-trigger");
  await expect(month).toContainText(/Tháng \d+\/\d{4}/);
  expect(
    await month.evaluate(
      (element) => element.scrollWidth - element.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
  expect(
    await page
      .getByRole("group", { name: "Kỳ báo cáo", exact: true })
      .getByRole("button")
      .evaluateAll((kinds) =>
        kinds.map((kind) => [
          kind.textContent,
          kind.scrollWidth <= kind.clientWidth,
        ]),
      ),
  ).toEqual([
    ["Tháng", true],
    ["Quý", true],
    ["Năm", true],
  ]);
  const panel = await openPeriod(page.locator(".reports-filters"));
  expect(
    await panel
      .getByRole("button")
      .evaluateAll((months) =>
        months.filter((item) => item.scrollWidth > item.clientWidth + 1),
      ),
  ).toEqual([]);
  const selects = page.locator(".reports-filters select");
  await expect(selects).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  const cut = await selects.evaluateAll((elements) =>
    (elements as HTMLSelectElement[]).flatMap((select) => {
      const style = getComputedStyle(select);
      const context = document.createElement("canvas").getContext("2d")!;
      context.font = style.font;
      const room =
        select.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      return [...select.options]
        .filter((option) => context.measureText(option.label).width > room)
        .map((option) => option.label);
    }),
  );
  expect(cut).toEqual([]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
