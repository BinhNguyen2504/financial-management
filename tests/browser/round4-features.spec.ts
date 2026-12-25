import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { vietnamClock } from "../../src/domain/shared/clock";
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
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  await expect(page.locator(".privacy-toggle")).toBeEnabled();
}

async function command(page: Page, module: string, action: unknown) {
  const view = await (await page.request.get(`/api/v1/${module}`)).json();
  const r = await page.request.post(`/api/v1/${module}/commands`, {
    headers: { origin: process.env.TEST_BASE_URL! },
    data: {
      id: randomUUID(),
      expectedVersion: view.book?.version ?? 0,
      action,
    },
  });
  expect(r.ok(), await r.text()).toBe(true);
}

test("Overview quote shows Vietnam date, lunar date and time, and turns the minute", async ({
  page,
}) => {
  await login(page, "/overview");
  // 23:59 on 16/02/2026 in Vietnam; the next minute is Tết Bính Ngọ.
  await page.clock.install({ time: new Date("2026-02-16T16:59:10Z") });
  await page.goto("/overview");
  const line = page.locator(".daily-note-date");
  await expect(line).toContainText("Thứ Hai, 16/02/2026");
  await expect(line).toContainText("năm Ất Tỵ");
  await expect(line).toContainText("23:59 giờ Việt Nam");
  await expect(line.locator("time").first()).toHaveAttribute(
    "datetime",
    "2026-02-16",
  );
  await expect(line).not.toHaveAttribute("aria-live");
  await page.clock.runFor(60_000);
  await expect(line).toContainText("Thứ Ba, 17/02/2026");
  await expect(line).toContainText("Âm lịch 1/1 năm Bính Ngọ");
  await expect(line).toContainText("00:00 giờ Việt Nam");
  // Other pages keep the plain quote.
  await page.goto("/budgets");
  await expect(page.locator(".daily-note-date")).toHaveCount(0);
});

test("Help search finds every guide without accents, from Ctrl+K or the panel", async ({
  page,
}, info) => {
  await login(page, "/budgets");
  await page.waitForLoadState("networkidle");
  const panel = page.locator("dialog.dialog-help");
  const input = panel.getByLabel("Tìm trong tất cả hướng dẫn", { exact: true });
  if (info.project.name === "desktop") {
    await page.keyboard.press("ControlOrMeta+K");
    await expect(input).toBeFocused();
  } else {
    await page.getByRole("button", { name: "Hướng dẫn", exact: true }).click();
    await expect(input).toBeVisible();
  }
  await input.fill("gia vang");
  await expect(panel.getByRole("status")).toContainText("mục phù hợp");
  const savings = panel.getByRole("heading", {
    name: "Tiết kiệm",
    exact: true,
  });
  await expect(savings).toBeVisible();
  const marks = await panel.locator(".help-search-result mark").allInnerTexts();
  expect(marks.length).toBeGreaterThan(0);
  for (const mark of marks)
    // Accent-free word starts: "gia" may mark "giá" or "già(u)", never "giao".
    expect(["gia", "vang"]).toContain(
      mark
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .replace(/đ/g, "d")
        .toLowerCase(),
    );
  await panel.locator(".help-search-result").first().click();
  await expect(panel.getByRole("heading", { level: 2 })).toHaveText(
    "Hướng dẫn · Tiết kiệm",
  );
  await expect(panel.locator("[data-help-id]:focus")).toHaveCount(1);
  await expect(
    panel.getByRole("button", { name: "Về hướng dẫn trang này", exact: true }),
  ).toBeVisible();
  await input.fill("zzzqqq");
  await expect(panel.getByRole("status")).toContainText("Chưa thấy mục nào");
  // Esc clears the search first, then closes Help.
  await input.press("Escape");
  await expect(input).toHaveValue("");
  await expect(panel).toBeVisible();
  await input.press("Escape");
  await expect(panel).toBeHidden();
});

test("gold price and investment value histories list each update with its change", async ({
  page,
}) => {
  await login(page, "/savings");
  const { today } = vietnamClock();
  const gold = randomUUID();
  await command(page, "savings", {
    type: "createCategory",
    id: gold,
    kind: "gold",
    name: "Vàng nhẫn",
    start: today.slice(0, 7),
    description: "",
    emoji: "🪙",
    unit: "chỉ",
  });
  await command(page, "savings", {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      kind: "openingGold",
      categoryId: gold,
      date: today,
      note: "",
      quantity: "2",
      amount: "16000000",
      unitPrice: "8000000",
    },
  });
  for (const price of ["8250000", "8100000"])
    await command(page, "savings", {
      type: "setPrice",
      id: randomUUID(),
      categoryId: gold,
      date: today,
      price,
    });
  await page.reload();
  await page
    .getByRole("button", { name: "Chi tiết Vàng nhẫn", exact: true })
    .click();
  await page.getByRole("tab", { name: /Lịch sử giá/ }).click();
  const rows = page.getByRole("list", { name: "Lịch sử giá vàng" });
  await expect(rows.locator("li")).toHaveCount(3);
  await expect(rows.locator("li").first()).toContainText("8.100.000");
  await expect(rows.locator("li").first()).toContainText("Giảm");
  await expect(rows.locator("li").first()).toContainText("1,82%");
  await expect(rows.locator("li").nth(1)).toContainText("Tăng");
  await expect(rows.locator("li").nth(1)).toContainText("3,13%");
  await expect(rows.locator("li").last()).toContainText(
    "Giá lúc nhập số dư đầu",
  );
  // Privacy Mode hides the amounts and percentages, not the direction.
  await page.keyboard.press("Escape");
  await page.locator(".privacy-toggle").click();
  await page
    .getByRole("button", { name: "Chi tiết Vàng nhẫn", exact: true })
    .click();
  await page.getByRole("tab", { name: /Lịch sử giá/ }).click();
  await expect(rows).not.toContainText("8.100.000");
  await expect(rows).not.toContainText("%");
  await expect(rows.locator("li").first()).toContainText("Giảm");
  await page.keyboard.press("Escape");
  await page.locator(".privacy-toggle").click();

  const asset = randomUUID(),
    wallet = randomUUID();
  await page.goto("/investments");
  await command(page, "investments", {
    type: "createCategory",
    id: asset,
    walletId: wallet,
    start: today,
    kind: "investment",
    name: "Quỹ thử",
  });
  for (const transaction of [
    { kind: "deposit", categoryId: wallet, amount: "1000000" },
    {
      kind: "buy",
      categoryId: asset,
      amount: "500000",
      value: "500000",
      cashCategoryId: wallet,
    },
    { kind: "valuation", categoryId: asset, value: "550000" },
  ])
    await command(page, "investments", {
      type: "postTransaction",
      transaction: { id: randomUUID(), date: today, ...transaction },
    });
  await page.reload();
  await page.getByRole("button", { name: "Chi tiết Quỹ thử" }).first().click();
  const values = page.getByRole("list", {
    name: "Lịch sử giá trị khoản đầu tư",
  });
  await expect(values.locator("li")).toHaveCount(2);
  await expect(values.locator("li").first()).toContainText("Định giá lại");
  await expect(values.locator("li").first()).toContainText("10,00%");
  await expect(values.locator("li").last()).toContainText(
    "Mua thêm (tiền vào)",
  );
  await expect(values.locator("li").last()).not.toContainText("%");
});
