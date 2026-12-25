import { test, expect, type Page } from "@playwright/test";
import { jarNames } from "./helpers/save-form";
import { randomUUID } from "node:crypto";
import { vietnamClock } from "../../src/domain/expenses/engine";
import { enterTestLoginCode } from "./helpers/test-email-login";

const month = vietnamClock().today.slice(0, 7);
async function seed(page: Page, count = 3) {
  await page.goto("/login?next=/budgets");
  await page
    .getByLabel("Email", { exact: true })
    .fill(`${randomUUID()}@example.test`);
  await page
    .getByRole("button", { name: "Gửi mã đăng nhập", exact: true })
    .click();
  await enterTestLoginCode(page);
  await expect(page).toHaveURL(/\/budgets$/);
  await expect(
    page.getByRole("button", { name: "Chọn tháng bắt đầu", exact: true }),
  ).toBeVisible();
  let version = 0;
  async function command(action: unknown) {
    const response = await page.request.post("/api/v1/expenses/commands", {
      headers: { origin: process.env.TEST_BASE_URL! },
      data: { id: randomUUID(), expectedVersion: version++, action },
    });
    expect(response.ok(), await response.text()).toBe(true);
  }
  await command({ type: "initialize", start: month });
  const brands = ["HSBC", "Techcombank", "Timo"];
  for (const name of brands)
    await command({
      type: "upsertLabel",
      id: randomUUID(),
      kind: "method",
      name,
    });
  await command({
    type: "upsertLabel",
    id: randomUUID(),
    kind: "group",
    name: "Bản thân",
  });
  for (let i = 0; i < count; i++)
    await command({
      type: "createJar",
      id: randomUUID(),
      start: month,
      kind: "monthly",
      name: `Ăn uống & cà phê ${String(i + 1).padStart(2, "0")}`,
      description: "Dữ liệu tổng hợp để kiểm bố cục",
      method: brands[i % brands.length],
      group: "Bản thân",
      amount: "2000000",
      opening: "0",
    });
  await page.reload();
  await expect(page.locator(jarNames).first()).toBeVisible();
}
async function withinViewport(page: Page) {
  const bounds = await page
    .getByRole("dialog", { name: "Cột hiển thị", exact: true })
    .boundingBox();
  expect(bounds).not.toBeNull();
  const viewport = page.viewportSize()!;
  expect(bounds!.x).toBeGreaterThanOrEqual(8);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width - 8);
  expect(bounds!.y).toBeGreaterThanOrEqual(8);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(viewport.height - 8);
}

test("column popover never moves the table; compact brands and preferences work across desktop and mobile", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await seed(page, 18);
  await page.setViewportSize({ width: 1440, height: 1000 });
  const trigger = page.getByRole("button", {
    name: "Cột hiển thị",
    exact: true,
  });
  const popup = page.getByRole("dialog", { name: "Cột hiển thị", exact: true });
  await trigger.scrollIntoViewIfNeeded();
  const table = page.locator(".expense-desktop-table table");
  const before = (await table.boundingBox())!;
  await trigger.click();
  await expect(popup).toBeVisible();
  await withinViewport(page);
  expect((await table.boundingBox())!.y).toBe(before.y);
  await popup
    .getByRole("checkbox", { name: "Hiện cột Mức tháng", exact: true })
    .uncheck();
  await expect(
    table.getByRole("columnheader", { name: "Mức tháng", exact: true }),
  ).toHaveCount(0);
  await popup.getByRole("button", { name: "Khôi phục mặc định" }).click();
  await expect(
    table.getByRole("columnheader", { name: "Mức tháng", exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: info.outputPath("column-popover.png"),
  });
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.locator(".expense-section-heading h2").click();
  await expect(popup).toBeHidden();

  const rows = page.locator(".expense-desktop-table tbody tr");
  for (let i = 0; i < 3; i++) {
    const row = rows.nth(i);
    const image = row.locator(".label-visual img");
    await expect(image).toHaveAttribute("src", /-symbol\./);
    expect((await image.boundingBox())!.width).toBeLessThanOrEqual(20);
    expect((await row.boundingBox())!.height).toBeLessThan(170);
    for (const label of await row.locator(".label-name").all()) {
      const icon = (await label.locator(".label-visual").boundingBox())!;
      const text = (await label.locator("span").last().boundingBox())!;
      expect(
        Math.abs(icon.y + icon.height / 2 - text.y - text.height / 2),
      ).toBeLessThan(2);
    }
  }

  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    // The narrowest width that still shows columns; below it jars are cards.
    await page.setViewportSize({ width: 900, height: 740 });
    await trigger.click();
    await expect(popup).toBeVisible();
    await withinViewport(page);
    await page.screenshot({
      path: info.outputPath(`column-900-${colorScheme}.png`),
    });
    await popup.getByRole("button", { name: "Đóng tùy chọn cột" }).click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 900, height: 390 });
  await trigger.click();
  await expect(popup).toBeVisible();
  await withinViewport(page);
  await popup.getByRole("checkbox").last().scrollIntoViewIfNeeded();
  await expect(popup.getByRole("checkbox").last()).toBeInViewport();
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 900, height: 740 });
  await trigger.click();
  await popup
    .getByRole("checkbox", { name: "Hiện cột Mức tháng", exact: true })
    .uncheck();
  await page.keyboard.press("Escape");
  // Phone cards keep one status line, so there is no column choice there.
  await page.setViewportSize({ width: 320, height: 740 });
  await expect(trigger).toBeHidden();
  await page.reload();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(
    table.getByRole("columnheader", { name: "Mức tháng", exact: true }),
  ).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("column popover stays above a scrolling dialog and Escape only dismisses the popover", async ({
  page,
}) => {
  await seed(page);
  await page
    .getByRole("button", { name: "Ăn uống & cà phê 01", exact: true })
    .filter({ visible: true })
    .click();
  const parent = page.locator(".expense-dialog[open]");
  const trigger = parent.getByRole("button", {
    name: "Cột hiển thị",
    exact: true,
  });
  const table = parent.locator("table").filter({ visible: true });
  await trigger.scrollIntoViewIfNeeded();
  const y = (await table.boundingBox())!.y;
  await trigger.click();
  const popup = page.getByRole("dialog", { name: "Cột hiển thị", exact: true });
  await expect(popup).toBeVisible();
  await withinViewport(page);
  expect((await table.boundingBox())!.y).toBe(y);
  await popup.getByRole("checkbox").first().focus();
  await page.keyboard.press("Space");
  await expect(popup.getByRole("checkbox").first()).not.toBeChecked();
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();
  await expect(parent).toBeVisible();
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(parent).toBeHidden();
});

test("classification rows stay balanced with long names, search, pagination and nested editors", async ({
  page,
}, info) => {
  await seed(page, 1);
  const current = await (await page.request.get("/api/v1/expenses")).json();
  let version = current.book.version;
  const longName =
    "Ví gia đình dành cho sinh hoạt và những chuyến du lịch cuối tuần";
  for (let i = 0; i < 22; i++) {
    const response = await page.request.post("/api/v1/expenses/commands", {
      headers: { origin: process.env.TEST_BASE_URL! },
      data: {
        id: randomUUID(),
        expectedVersion: version++,
        action: {
          type: "upsertLabel",
          id: randomUUID(),
          kind: "method",
          name: i === 0 ? longName : `Ví ${i}`,
        },
      },
    });
    expect(response.ok(), await response.text()).toBe(true);
  }
  await page.reload();
  await page.getByRole("button", { name: "Phân loại", exact: true }).click();
  const dialog = page.getByRole("dialog", {
    name: "Nơi để tiền và nhóm",
    exact: true,
  });
  const panel = dialog.getByRole("tabpanel").filter({ visible: true });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
    const rows = panel.locator(".expense-label-row");
    await expect(rows).toHaveCount(20);
    expect(
      await dialog
        .locator(".dialog-body")
        .evaluate((body) => body.scrollWidth <= body.clientWidth + 1),
    ).toBe(true);
    const row = rows.first();
    const rowBox = (await row.boundingBox())!;
    const actions = (await row.locator(".expense-actions").boundingBox())!;
    expect(actions.x + actions.width).toBeLessThanOrEqual(
      rowBox.x + rowBox.width + 1,
    );
    for (const button of await row.getByRole("button").all()) {
      const bounds = (await button.boundingBox())!;
      expect(bounds.width).toBeGreaterThanOrEqual(43.99);
      expect(bounds.height).toBeGreaterThanOrEqual(43.99);
    }
    await page.screenshot({ path: info.outputPath(`labels-${width}.png`) });
  }
  await page.setViewportSize({ width: 320, height: 740 });
  await panel.getByLabel("Tìm kiếm", { exact: true }).fill("Ví gia đình");
  await expect(panel.locator(".expense-label-row")).toHaveCount(1);
  await panel
    .getByRole("button", { name: `Sửa ${longName}`, exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Nơi để tiền và nhóm", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hủy", exact: true }).click();
  await expect(panel.getByLabel("Tìm kiếm", { exact: true })).toHaveValue(
    "Ví gia đình",
  );
  await expect(
    panel.getByRole("button", { name: `Sửa ${longName}`, exact: true }),
  ).toBeFocused();
  await page.emulateMedia({ colorScheme: "dark" });
  await page.screenshot({ path: info.outputPath("labels-long-dark-320.png") });
  await panel.getByLabel("Tìm kiếm", { exact: true }).fill("");
  await panel.getByRole("button", { name: "Trang sau", exact: true }).click();
  await expect(panel.locator(".expense-label-row")).toHaveCount(5);
  await dialog.getByRole("tab", { name: /Nhóm mục đích/ }).click();
  await expect(
    dialog
      .getByRole("tabpanel")
      .filter({ visible: true })
      .locator(".expense-label-row"),
  ).toHaveCount(1);
  await dialog.getByRole("tab", { name: /Nhóm mục đích/ }).press("ArrowLeft");
  await expect(panel.locator(".expense-label-row")).toHaveCount(5);
  await panel
    .getByLabel("Tìm kiếm", { exact: true })
    .fill("khong-khop-bat-ky-phan-loai-nao");
  await expect(panel.locator(".dialog-empty")).toBeVisible();
  await expect(panel.locator("h3")).toBeHidden();
  await panel.getByLabel("Tìm kiếm", { exact: true }).fill("");
  await page.setViewportSize({ width: 900, height: 390 });
  await expect(
    dialog.getByRole("button", { name: "Thêm phân loại", exact: true }),
  ).toBeInViewport();
  expect(
    await dialog
      .locator(".dialog-body")
      .evaluate((body) => body.scrollWidth <= body.clientWidth + 1),
  ).toBe(true);
  await page.screenshot({ path: info.outputPath("labels-landscape.png") });
});
