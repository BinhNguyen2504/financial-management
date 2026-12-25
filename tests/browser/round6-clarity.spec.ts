import { workspaceAction } from "./helpers/workspace-actions";
import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { enterTestLoginCode } from "./helpers/test-email-login";

async function login(page: Page, path: string) {
  await page.goto(`/login?next=${path}`);
  await page
    .getByLabel("Email", { exact: true })
    .fill(`${randomUUID()}@example.test`);
  await page
    .getByRole("button", { name: "Gửi mã đăng nhập", exact: true })
    .click();
  await enterTestLoginCode(page);
  await expect(page).toHaveURL((url) => url.pathname === path);
  await expect(page.locator(".privacy-toggle")).toBeEnabled();
}

test("Investments opens with three numbers; cost, value and past dates wait one tap away", async ({
  page,
}, info) => {
  await login(page, "/investments");
  const cards = page.locator(".investment-summary > .metric");
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toContainText("Tài sản trong Đầu tư");
  await expect(cards.nth(1)).toContainText("Lãi/lỗ phần đang giữ");
  await expect(cards.nth(2)).toContainText("Tiền chờ");
  const more = page.locator(".investment-metrics-more");
  await expect(more.locator("dl")).toBeHidden();
  await more.locator("summary").click();
  await expect(more).toContainText("Vốn đang đầu tư");
  await expect(more).toContainText("Giá trị tài sản đã mua");

  const date = page.locator(".investment-date");
  await expect(date.locator("summary")).toHaveText("Xem tài sản tại ngày khác");
  await expect(date.locator('input[type="date"]')).toBeHidden();
  if (info.project.name === "mobile") {
    // On phones the line waits in the options and opens ready to use.
    await expect(date).toBeHidden();
    await (await workspaceAction(page, "Xem tài sản tại ngày khác")).click();
    await expect(date.locator('input[type="date"]')).toBeFocused();
  } else await date.locator("summary").click();
  await date.locator('input[type="date"]').fill("2026-01-15");
  await expect(date.locator("summary")).toHaveText(
    "Đang xem tài sản ngày 15/01/2026",
  );
  await page
    .getByRole("button", { name: "Về kỳ hiện tại", exact: true })
    .click();
  await expect(date.locator("summary")).toHaveText("Xem tài sản tại ngày khác");
  await expect(date.locator("summary")).toBeFocused();
});

test("Overview puts the first card before the quote on phones only", async ({
  page,
}, info) => {
  await login(page, "/overview");
  const card = page.locator(".overview-widget-grid > *").first();
  const note = page.locator(".overview-workspace > .daily-note");
  await expect(card).toBeVisible();
  await expect(note).toBeVisible();
  const cardY = (await card.boundingBox())!.y;
  const noteY = (await note.boundingBox())!.y;
  if (info.project.name === "mobile") expect(noteY).toBeGreaterThan(cardY);
  else expect(noteY).toBeLessThan(cardY);
});

test("Settings names its parts up front and jumps to each", async ({
  page,
}) => {
  await login(page, "/settings");
  const toc = page.getByRole("navigation", { name: "Trên trang này" });
  await expect(toc.getByRole("link")).toHaveText([
    "Ngôn ngữ và giao diện",
    "Sao lưu và khôi phục",
    "Cài lên màn hình chính",
    "Làm trống dữ liệu tài chính",
  ]);
  await toc
    .getByRole("link", { name: "Sao lưu và khôi phục", exact: true })
    .click();
  await expect(page).toHaveURL(/#settings-data$/);
  await expect(
    page.getByRole("heading", { name: "Sao lưu và khôi phục", exact: true }),
  ).toBeInViewport();
});

test("Reports steps through months on one line", async ({ page }) => {
  await login(page, "/reports");
  const filters = page.locator(".reports-filters");
  const month = filters.getByRole("combobox", { name: "Tháng", exact: true });
  // Arrows, month and year share one line, and no select cuts its value.
  const prev = (await filters
    .getByRole("button", { name: "Tháng trước", exact: true })
    .boundingBox())!;
  const next = (await filters
    .getByRole("button", { name: "Tháng sau", exact: true })
    .boundingBox())!;
  expect(Math.abs(prev.y - next.y)).toBeLessThan(2);
  for (const select of await filters.locator("select").all())
    expect(
      await select.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
  const before = await month.inputValue();
  await filters
    .getByRole("button", { name: "Tháng trước", exact: true })
    .click();
  await expect(month).not.toHaveValue(before);
  await filters
    .getByRole("combobox", { name: "Kỳ báo cáo", exact: true })
    .selectOption("quarter");
  await expect(
    filters.getByRole("combobox", { name: "Quý", exact: true }),
  ).toBeVisible();
  await expect(
    filters.getByRole("button", { name: "Tháng trước", exact: true }),
  ).toHaveCount(0);
});
