import { test, expect, type Page, type TestInfo } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { vietnamClock } from "../../src/domain/shared/clock";
import type { ExpenseView } from "../../src/domain/expenses/types";
import { saveForm } from "./helpers/save-form";
import { completeTestEmailLogin } from "./helpers/test-email-login";

const current = vietnamClock().today.slice(0, 7);

async function login(page: Page, next: string) {
  await page.goto(`/login?next=${next}`);
  await expect(page.locator(".auth-panel")).toContainText(
    "Nếu bạn chưa có tài khoản",
  );
  await completeTestEmailLogin(page, `${randomUUID()}@example.test`);
  await expect(page).toHaveURL(new RegExp(`${next}$`));
}
async function command(page: Page, module: string, action: object) {
  const view = await (
    await page.request.get(
      `/api/v1/${module}${module === "income" ? `?year=${current.slice(0, 4)}` : ""}`,
    )
  ).json();
  const response = await page.request.post(`/api/v1/${module}/commands`, {
    headers: { origin: process.env.TEST_BASE_URL! },
    data: {
      id: randomUUID(),
      expectedVersion: view.book?.version ?? 0,
      action,
    },
  });
  expect(response.ok(), await response.text()).toBe(true);
}
const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: true });
async function capture(page: Page, info: TestInfo, name: string) {
  await page.waitForLoadState("networkidle");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
    name,
  ).toBeLessThanOrEqual(0);
  await page.screenshot({ path: info.outputPath(`${name}.png`) });
}

test("a new account goes from salary to a first jar without any setup", async ({
  page,
}, info) => {
  await login(page, "/overview");
  const steps = page.locator(".overview-steps");
  await expect(steps.locator("li")).toHaveCount(3);
  await expect(page.locator("[data-widget]")).toHaveCount(0);
  await expect(steps.locator(".expense-primary")).toHaveText("Ghi thu nhập");
  await capture(page, info, "01-steps");

  // Salary and this month's amount are one save.
  await steps.getByRole("link", { name: "Ghi thu nhập", exact: true }).click();
  await expect(page).toHaveURL(/\/income$/);
  await expect(page.locator(".income-summary")).toContainText(
    "Bạn chưa thêm nguồn thu đều đặn nào",
  );
  await expect(page.locator("main")).not.toContainText("Đã ghi nhận đủ");
  await capture(page, info, "02-income-empty");
  await button(page, "Thêm lương").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByLabel("Tên", { exact: true })).toHaveValue("Lương");
  await dialog.getByLabel(/^Số tiền đã nhận/).fill("15000000");
  await capture(page, info, "03-income-form");
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator(".income-item.is-filled")).toContainText(
    "15.000.000 ₫",
  );

  await page.goto("/overview");
  await expect(steps.locator('li[data-done="true"]')).toHaveCount(1);
  await expect(steps).toContainText("Đã ghi 15.000.000 ₫");
  await expect(steps.locator(".expense-primary")).toHaveText("Tạo hũ");
  await steps.getByRole("link", { name: "Tạo hũ", exact: true }).click();
  await expect(page).toHaveURL(/\/budgets$/);
  await button(page, "Chọn tháng bắt đầu").click();
  await saveForm(page);

  // Nothing but a name, an amount and one tap for where the money is.
  await button(page, "Thêm hũ").click();
  await expect(dialog.locator(".jar-options")).not.toHaveAttribute("open");
  await capture(page, info, "04-jar-form");
  await button(page, "Lưu").click();
  await expect(dialog.locator(".form-error-summary li")).toHaveCount(3);
  await dialog.getByLabel("Tên hũ", { exact: true }).fill("Ăn uống");
  await dialog.getByLabel("Mức mặc định mỗi tháng").fill("3000000");
  await dialog.getByText("Ngân hàng", { exact: true }).click();
  await expect(
    dialog.getByRole("radio", { name: "Ngân hàng", exact: true }),
  ).toBeChecked();
  await capture(page, info, "05-jar-filled");
  await saveForm(page);
  const view: ExpenseView = await (
    await page.request.get("/api/v1/expenses")
  ).json();
  expect(view.book!.labels.map((label) => label.name)).toEqual(["Ngân hàng"]);
  expect(view.book!.jars).toHaveLength(1);
  expect(view.rows.find((row) => row.month === current)).toMatchObject({
    name: "Ăn uống",
    method: "Ngân hàng",
    target: "3000000",
  });

  // The steps stay above the cards until something is set aside, or are hidden.
  await page.goto("/overview");
  await expect(steps.locator('li[data-done="true"]')).toHaveCount(2);
  await expect(page.locator("[data-widget]")).toHaveCount(7);
  await capture(page, info, "06-steps-with-cards");
  await button(page, "Ẩn phần này").click();
  await expect(steps).toHaveCount(0);
  await page.reload();
  await expect(page.locator("[data-widget]")).toHaveCount(7);
  await expect(steps).toHaveCount(0);
});

test("a jar shows its money until the remaining amount is typed, then measures spending", async ({
  page,
}, info) => {
  test.skip(current < "2026-11", "The funded mark applies from November 2026.");
  await login(page, "/budgets");
  await command(page, "expenses", { type: "initialize", start: current });
  await command(page, "expenses", {
    type: "createJar",
    id: randomUUID(),
    newMethodId: randomUUID(),
    kind: "monthly",
    start: current,
    opening: "0",
    name: "Ăn uống",
    description: "",
    method: "Tiền mặt",
    group: "",
    amount: "3000000",
  });
  await page.reload();
  const mobile = page.viewportSize()!.width <= 639;
  const jar = page
    .locator(mobile ? ".expense-jar-card" : ".expense-desktop-table tbody tr")
    .first();
  await page
    .getByRole("button", { name: /^Bỏ tiền vào .+ · Ăn uống$/ })
    .filter({ visible: true })
    .click();
  await expect(jar).toContainText("Chưa ghi khoản chi nào");
  await expect(jar).toContainText("3.000.000 ₫");
  await expect(jar).not.toContainText("Đã dùng 100%");
  await expect(page.locator(".expense-metrics")).toContainText(
    "Còn trong mọi hũ3.000.000 ₫",
  );
  await expect(page.locator("main")).toContainText(
    "1 hũ chưa ghi khoản chi nào.",
  );
  await capture(page, info, "01-pending");
  await page.screenshot({
    path: info.outputPath("01-pending-full.png"),
    fullPage: true,
  });

  await button(page, "Vừa chi từ Ăn uống").filter({ visible: true }).click();
  const dialog = page.getByRole("dialog");
  await button(page, "Tôi chỉ biết số còn lại").click();
  await dialog.getByLabel("Hiện còn bao nhiêu trong hũ?").fill("1800000");
  await capture(page, info, "02-balance");
  await saveForm(page);
  await expect(jar).toContainText("Đã dùng 40% mức tháng");
  await expect(jar).toContainText("1.800.000 ₫");
  await expect(page.locator("main")).not.toContainText(
    "chưa ghi khoản chi nào",
  );
});

test("the preview of a savings withdrawal keeps words whole on a phone", async ({
  page,
}, info) => {
  await login(page, "/savings");
  const id = randomUUID();
  await command(page, "savings", {
    type: "createCategory",
    id,
    name: "Tiền mặt ở nhà",
    description: "",
    kind: "cash",
    unit: null,
    start: current,
  });
  // This month's cash saves directly; a withdrawal is still compared first.
  await command(page, "savings", {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      kind: "deposit",
      categoryId: id,
      date: `${current}-01`,
      amount: "30000000",
    },
  });
  await page.reload();
  await page.setViewportSize({ width: 360, height: 780 });
  await page
    .getByRole("button", { name: "Ghi giao dịch", exact: true })
    .first()
    .click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("Loại giao dịch", { exact: true })
    .selectOption("withdraw");
  await dialog
    .getByLabel(/^Số tiền/)
    .first()
    .fill("25000000");
  await dialog.getByRole("button", { name: /^Xem trước/ }).click();
  const cells = dialog.locator(".dialog-data-table td");
  await expect(cells.first()).toBeVisible();
  await cells.first().scrollIntoViewIfNeeded();
  await capture(page, info, "savings-preview");
  const widths = await cells.evaluateAll((nodes) =>
    nodes.map(
      (node) =>
        node.getBoundingClientRect().width /
        node.parentElement!.getBoundingClientRect().width,
    ),
  );
  for (const width of widths) expect(width).toBeGreaterThan(0.85);
});
