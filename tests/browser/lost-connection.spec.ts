import { randomUUID } from "node:crypto";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { vietnamClock } from "../../src/domain/shared/clock";
import { completeTestEmailLogin } from "./helpers/test-email-login";

const month = vietnamClock().today.slice(0, 7);

async function login(page: Page, next: string) {
  await page.goto(`/login?next=${next}`);
  await completeTestEmailLogin(page, `${randomUUID()}@example.test`);
  await expect(page).toHaveURL(new RegExp(`${next}$`));
}
const book = async (page: Page, module: string) =>
  (
    await (
      await page.request.get(
        `/api/v1/${module}${module === "income" ? `?year=${month.slice(0, 4)}` : ""}`,
      )
    ).json()
  ).book;
async function command(page: Page, module: string, action: object) {
  const response = await page.request.post(`/api/v1/${module}/commands`, {
    headers: { origin: process.env.TEST_BASE_URL! },
    data: {
      id: randomUUID(),
      expectedVersion: (await book(page, module))?.version ?? 0,
      action,
    },
  });
  expect(response.ok(), await response.text()).toBe(true);
}
async function jar(page: Page) {
  await login(page, "/budgets");
  await command(page, "expenses", { type: "initialize", start: month });
  const id = randomUUID();
  await command(page, "expenses", {
    type: "createJar",
    id,
    newMethodId: randomUUID(),
    kind: "monthly",
    start: month,
    opening: "0",
    description: "",
    group: "",
    method: "Tiền mặt",
    name: "Ăn uống",
    amount: "3000000",
  });
  await command(page, "expenses", {
    type: "setJarFunded",
    jarId: id,
    month,
    funded: true,
  });
  await page.reload();
}
const spent = async (page: Page) =>
  (await book(page, "expenses")).audit.filter(
    (entry: { action: string }) => entry.action === "quickSpend",
  ).length;
async function openSpend(page: Page) {
  await page
    .getByRole("button", { name: "Vừa chi từ Ăn uống", exact: true })
    .filter({ visible: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("45000");
  return dialog;
}
/** Seen without scrolling, right above the buttons it is about. */
async function noticeInView(dialog: Locator, text: string) {
  const notice = dialog.locator(".dialog-notice");
  await expect(notice).toContainText(text);
  await expect(notice).toBeInViewport({ ratio: 1 });
  await expect(notice).toHaveAttribute("role", "alert");
}
const strip = (page: Page) => page.locator(".unconfirmed-save");

const forms: {
  name: string;
  path: string;
  module: string;
  open: (page: Page) => Promise<void>;
  fill: (dialog: Locator) => Promise<void>;
}[] = [
  {
    name: "income",
    path: "/income",
    module: "income",
    open: (page) =>
      page
        .getByRole("button", { name: "Thêm khoản thu khác", exact: true })
        .click(),
    fill: async (dialog) => {
      await dialog.getByLabel("Tên", { exact: true }).fill("Thưởng");
      await dialog.getByLabel("Số tiền thực nhận (VND)").fill("123000");
    },
  },
  {
    name: "savings",
    path: "/savings",
    module: "savings",
    open: (page) =>
      page
        .getByRole("button", { name: /Thêm khoản tiết kiệm/ })
        .first()
        .click(),
    fill: (dialog) =>
      dialog.getByLabel("Tên khoản tiết kiệm").fill("Tiền để dành"),
  },
  {
    name: "goals",
    path: "/goals",
    module: "goals",
    open: (page) =>
      page.getByRole("button", { name: "Tạo mục tiêu", exact: true }).click(),
    fill: async (dialog) => {
      await dialog.getByLabel("Tên mục tiêu", { exact: true }).fill("Mua xe");
      await dialog
        .getByLabel("Số tiền đích (VND)", { exact: true })
        .fill("100000000");
    },
  },
];
for (const form of forms)
  test(`${form.name}: offline keeps the form open to edit or close, and saves once back online`, async ({
    page,
    context,
  }) => {
    await login(page, form.path);
    await form.open(page);
    const dialog = page.getByRole("dialog");
    await form.fill(dialog);
    const save = dialog.getByRole("button", { name: "Lưu", exact: true });
    await context.setOffline(true);
    await save.click();
    await noticeInView(dialog, "Chưa có mạng nên chưa lưu được");
    await expect(dialog.locator("input:enabled").first()).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Hủy", exact: true }),
    ).toBeEnabled();
    await context.setOffline(false);
    await expect(dialog.locator(".dialog-notice")).toHaveCount(0);
    expect(await book(page, form.module)).toBeNull();
    await save.click();
    await expect(dialog).toHaveCount(0);
    expect((await book(page, form.module)).version).toBe(1);
    await expect(strip(page)).toHaveCount(0);
  });

test("an amount that cannot be read shows no worked-out balance", async ({
  page,
}) => {
  await jar(page);
  const dialog = await openSpend(page);
  const left = dialog.locator(".quick-spend-result dd").first();
  await expect(left).toContainText("2.955.000");
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("45abc");
  await expect(left).toContainText("3.000.000");
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("45000");
  await expect(left).toContainText("2.955.000");
});

test("a purchase made offline can be put away without a trace", async ({
  page,
  context,
}, info) => {
  await jar(page);
  const dialog = await openSpend(page);
  await context.setOffline(true);
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await noticeInView(dialog, "Chưa có mạng nên chưa lưu được");
  await page.screenshot({ path: info.outputPath("offline.png") });
  await dialog.getByRole("button", { name: "Hủy", exact: true }).click();
  await page.getByRole("button", { name: "Bỏ thay đổi", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(strip(page)).toHaveCount(0);
  await context.setOffline(false);
  expect(await spent(page)).toBe(0);
});

test("a lost answer can be closed and checked later without a second purchase", async ({
  page,
}, info) => {
  await jar(page);
  const dialog = await openSpend(page);
  // Stored, but the answer never arrives.
  await page.route(
    "**/api/v1/expenses/commands*",
    async (route) => {
      await route.fetch();
      await route.abort("failed");
    },
    { times: 1 },
  );
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await noticeInView(dialog, "Chưa xác nhận kết quả lưu");
  await expect(dialog.getByLabel("Bạn vừa chi bao nhiêu?")).toBeDisabled();
  await dialog
    .getByRole("button", { name: "Kiểm tra sau", exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  await expect(strip(page)).toContainText("1 khoản chưa chắc đã lưu");
  await page.screenshot({ path: info.outputPath("strip.png") });
  // It follows the person to another page.
  await page
    .getByRole("link", { name: "Tổng quan", exact: true })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/overview$/);
  await strip(page).getByRole("button", { name: "Kiểm tra lại" }).click();
  await expect(strip(page)).toHaveCount(0);
  await expect(page.locator(".app-toast").last()).toContainText(
    /Đã lưu: Ăn uống · 45\.000\s₫/,
  );
  expect(await spent(page)).toBe(1);
});

test("a save that never arrived is reported, not repeated over newer data", async ({
  page,
}) => {
  await jar(page);
  const dialog = await openSpend(page);
  await page.route(
    "**/api/v1/expenses/commands*",
    (route) => route.abort("failed"),
    { times: 2 },
  );
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await noticeInView(dialog, "Chưa xác nhận kết quả lưu");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  const check = strip(page).getByRole("button", { name: "Kiểm tra lại" });
  await check.click();
  await expect(page.locator(".app-toast").last()).toContainText(
    "Vẫn chưa kết nối được",
  );
  await expect(strip(page)).toBeVisible();
  // Something else is saved meanwhile, so the old command no longer fits.
  await command(page, "expenses", {
    type: "upsertLabel",
    id: randomUUID(),
    kind: "group",
    name: "Gia đình",
  });
  await check.click();
  await expect(page.locator(".app-toast").last()).toContainText(
    /Chưa lưu: Ăn uống · 45\.000\s₫/,
  );
  await expect(strip(page)).toHaveCount(0);
  expect(await spent(page)).toBe(0);
});

test("two purchases waiting for an answer are each reported by name", async ({
  page,
}) => {
  await jar(page);
  await page.route(
    "**/api/v1/expenses/commands*",
    (route) => route.abort("failed"),
    { times: 2 },
  );
  for (const amount of ["45000", "20000"]) {
    const dialog = await openSpend(page);
    await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill(amount);
    await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
    await noticeInView(dialog, "Chưa xác nhận kết quả lưu");
    await dialog.getByRole("button", { name: "Kiểm tra sau" }).click();
  }
  await expect(strip(page)).toContainText("2 khoản chưa chắc đã lưu");
  await strip(page).getByRole("button", { name: "Kiểm tra lại" }).click();
  const answer = page.locator(".app-toast").last();
  await expect(answer).toContainText(/Đã lưu: Ăn uống · 45\.000\s₫\./);
  await expect(answer).toContainText(/Chưa lưu: Ăn uống · 20\.000\s₫\./);
  expect(await spent(page)).toBe(1);
});

test("a recheck after part of the account was reset never says to record again", async ({
  page,
}) => {
  await jar(page);
  const dialog = await openSpend(page);
  await page.route(
    "**/api/v1/expenses/commands*",
    async (route) => {
      await route.fetch();
      await route.abort("failed");
    },
    { times: 1 },
  );
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await dialog.getByRole("button", { name: "Kiểm tra sau" }).click();
  await page.route("**/api/v1/expenses/commands*", (route) =>
    route.fulfill({
      status: 409,
      json: { error: "Dữ liệu đã đổi.", code: "DATA_GENERATION_CHANGED" },
    }),
  );
  await strip(page).getByRole("button", { name: "Kiểm tra lại" }).click();
  await expect(page.locator(".app-toast").last()).toContainText(
    "Hãy xem trong sổ trước khi ghi lại",
  );
  expect(await spent(page)).toBe(1);
});

test("a coming month shows its plan without a sum that cannot add up", async ({
  page,
}) => {
  await jar(page);
  await expect(page.locator(".figure-reason")).toHaveCount(1);
  await page.getByRole("button", { name: "Tháng sau", exact: true }).click();
  await expect(page.locator(".expense-metrics")).toContainText("Số dư dự kiến");
  await expect(page.locator(".figure-reason")).toHaveCount(0);
  // Nothing else on the page says it, so the plan keeps its own figure.
  await expect(page.locator(".expense-metrics")).toContainText(
    "Dự kiến bỏ vào",
  );
});
