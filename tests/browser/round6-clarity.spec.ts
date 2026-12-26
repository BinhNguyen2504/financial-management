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

test("Investments opens with its total, then cost, value and gain; past dates wait one tap away", async ({
  page,
}, info) => {
  await login(page, "/investments");
  const created = await page.request.post("/api/v1/investments/commands", {
    headers: { origin: process.env.TEST_BASE_URL! },
    data: {
      id: randomUUID(),
      expectedVersion: 0,
      action: {
        type: "createCategory",
        id: randomUUID(),
        walletId: randomUUID(),
        kind: "investment",
        name: "Quỹ mẫu",
        start: "2026-01-01",
      },
    },
  });
  expect(created.ok(), await created.text()).toBe(true);
  await page.reload();
  const summary = page.locator(".investment-summary");
  await expect(summary.locator(".page-hero")).toContainText(
    "Đang có trong Đầu tư",
  );
  await expect(summary.locator(".page-hero")).toContainText("tiền chờ");
  const rows = summary.locator(".figure-rows > div");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText("Vốn đang đầu tư");
  await expect(rows.nth(1)).toContainText("Giá trị tài sản đã mua");
  await expect(rows.nth(2)).toContainText("Lãi/lỗ phần đang giữ");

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

test("Overview opens with its first card and closes with the quote", async ({
  page,
}) => {
  await login(page, "/overview");
  const card = page.locator(".overview-widget-grid > *").first();
  const note = page.locator(".overview-workspace > .daily-note");
  await expect(card).toBeVisible();
  await expect(note).toBeVisible();
  const cardY = (await card.boundingBox())!.y;
  const noteY = (await note.boundingBox())!.y;
  expect(noteY).toBeGreaterThan(cardY);
  // The date, the hour and the lunar date stand above every card.
  const today = page.locator(".overview-heading .today-line");
  await expect(today).toBeVisible();
  expect((await today.boundingBox())!.y).toBeLessThan(cardY);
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
    "Xóa tài khoản",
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
  // Arrows and month share one line, and no select cuts its value.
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
  const shown = filters.locator(".period-trigger time");
  const before = (await shown.getAttribute("datetime"))!;
  await filters
    .getByRole("button", { name: "Tháng trước", exact: true })
    .click();
  await expect(shown).not.toHaveAttribute("datetime", before);
  await filters
    .getByRole("group", { name: "Kỳ báo cáo", exact: true })
    .getByRole("button", { name: "Quý", exact: true })
    .click();
  await expect(
    filters.getByRole("combobox", { name: "Quý", exact: true }),
  ).toBeVisible();
  await expect(
    filters.getByRole("button", { name: "Tháng trước", exact: true }),
  ).toHaveCount(0);
});
