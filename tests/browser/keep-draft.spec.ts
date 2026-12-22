import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { vietnamClock } from "../../src/domain/shared/clock";
import type { ExpenseView } from "../../src/domain/expenses/types";
import { completeTestEmailLogin } from "./helpers/test-email-login";

const month = vietnamClock().today.slice(0, 7);
const jar = "Ăn uống";

/** Signs in with one funded jar and returns how to end the session. */
async function start(page: Page) {
  const email = `${randomUUID()}@example.test`;
  let auth = "";
  page.on("request", (request) => {
    if (request.url().endsWith("/auth/v1/otp"))
      auth = new URL(request.url()).origin;
  });
  await page.goto("/login?next=/budgets");
  await completeTestEmailLogin(page, email);
  // The sign-in address also ends in the page it returns to.
  await expect(page).toHaveURL((url) => url.pathname === "/budgets");
  let version = 0;
  const jarId = randomUUID();
  for (const action of [
    { type: "initialize", start: month },
    { type: "upsertLabel", id: randomUUID(), kind: "method", name: "Tiền mặt" },
    {
      type: "createJar",
      id: jarId,
      kind: "monthly",
      start: month,
      opening: "0",
      description: "",
      group: "",
      method: "Tiền mặt",
      name: jar,
      amount: "3000000",
    },
    { type: "setJarFunded", jarId, month, funded: true },
  ]) {
    const response = await page.request.post("/api/v1/expenses/commands", {
      headers: { origin: process.env.TEST_BASE_URL! },
      data: { id: randomUUID(), expectedVersion: version++, action },
    });
    expect(response.ok(), await response.text()).toBe(true);
  }
  await page.goto("/overview");
  await page.goto("/budgets");
  return {
    email,
    endSession: async () => {
      const response = await page.request.post(`${auth}/__test__/auth-state`, {
        data: { email, revoke: true },
      });
      expect(response.ok()).toBe(true);
    },
    allowCode: () =>
      page.request.post(`${auth}/__test__/otp-state`, {
        data: { email, allowResend: true },
      }),
  };
}
const row = async (page: Page) =>
  (
    (await (await page.request.get("/api/v1/expenses")).json()) as ExpenseView
  ).rows.find((r) => r.name === jar && r.month === month)!;
const amount = (page: Page) => page.getByLabel("Bạn vừa chi bao nhiêu?");
async function openSpend(page: Page) {
  await page
    .getByRole("button", { name: `Vừa chi từ ${jar}`, exact: true })
    .filter({ visible: true })
    .click();
  await expect(amount(page)).toBeVisible();
}

test("Back closes a dialog, asks before losing a draft and leaves the page only once it is closed", async ({
  page,
}) => {
  await start(page);
  await openSpend(page);
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/budgets$/);

  await openSpend(page);
  await amount(page).fill("45000");
  await page.goBack();
  const question = page.getByRole("dialog", { name: "Bỏ thay đổi?" });
  await expect(question).toBeVisible();
  // Back again answers the question with "no".
  await page.waitForTimeout(400);
  await page.goBack();
  await expect(question).toHaveCount(0);
  await expect(amount(page)).toHaveValue(/45\.?000/);
  await page.waitForTimeout(400);
  await page.goBack();
  await question
    .getByRole("button", { name: "Bỏ thay đổi", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/budgets$/);

  // A dialog closed with its own button does not cost an extra Back.
  await openSpend(page);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Hủy", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/overview$/);
});

test("Back never skips a page visited after a dialog was closed", async ({
  page,
}) => {
  await start(page);
  await openSpend(page);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Hủy", exact: true })
    .click();
  const go = async (path: string) => {
    const link = page.locator(`a[href="${path}"]`).filter({ visible: true });
    if (!(await link.count()))
      await page.locator(".mobile-menu > summary").click();
    await link.first().click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator("main h1").first()).toBeVisible();
  };
  await go("/income");
  await go("/savings");
  await page.goBack();
  await page.waitForTimeout(300);
  await expect(page).toHaveURL(/\/income$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/budgets$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/overview$/);
});

test("an expired session keeps the form, hides figures and saves once after signing in again", async ({
  page,
}, info) => {
  const session = await start(page);
  await openSpend(page);
  await amount(page).fill("45000");
  await session.endSession();
  await session.allowCode();
  const commands: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/expenses/commands"))
      commands.push(request.postDataJSON().id);
  });
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Lưu", exact: true })
    .click();
  const again = page.getByRole("dialog", { name: "Đăng nhập lại để lưu tiếp" });
  await expect(again).toBeVisible();
  await expect(again).toContainText(session.email);
  await expect(amount(page)).toBeHidden();
  await expect(page.locator("main h1")).toBeHidden();
  await page.screenshot({ path: info.outputPath("sign-in-again.png") });
  await again
    .getByRole("button", { name: "Gửi mã đăng nhập", exact: true })
    .click();
  await again.getByLabel("Mã xác nhận", { exact: true }).fill("12345678");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/budgets$/);
  await expect(page.locator("main h1")).toBeVisible();
  // The refused request and its repeat carry the same command.
  expect(commands).toHaveLength(2);
  expect(new Set(commands).size).toBe(1);
  expect(await row(page)).toMatchObject({ spent: "45000", closing: "2955000" });
});

test("giving up on an expired session asks first, then leaves for sign-in", async ({
  page,
}) => {
  const session = await start(page);
  await openSpend(page);
  await amount(page).fill("45000");
  await session.endSession();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Lưu", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Bỏ nội dung đang nhập", exact: true })
    .click();
  await page.getByRole("button", { name: "Bỏ thay đổi", exact: true }).click();
  await expect(page).toHaveURL(/\/login\?/);
});

test("someone else signing in from another tab never receives the open form", async ({
  page,
  context,
}) => {
  const session = await start(page);
  await openSpend(page);
  await amount(page).fill("45000");
  await session.endSession();
  let commands = 0;
  page.on("request", (request) => {
    if (request.url().includes("/expenses/commands")) commands++;
  });
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Lưu", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Đăng nhập lại để lưu tiếp" }),
  ).toBeVisible();
  const other = await context.newPage();
  await other.goto("/login?next=/budgets");
  await completeTestEmailLogin(other, `${randomUUID()}@example.test`);
  await expect(other).toHaveURL((url) => url.pathname === "/budgets");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText(jar, { exact: true })).toHaveCount(0);
  expect(commands).toBe(1);
  const book = await (await other.request.get("/api/v1/expenses")).json();
  expect(book.book).toBeNull();
});

test("signing out in another tab closes an open form at once", async ({
  page,
  context,
}) => {
  await start(page);
  await openSpend(page);
  await amount(page).fill("45000");
  const other = await context.newPage();
  await other.goto("/profile");
  await other.locator(".user-menu button, .user-menu summary").first().click();
  await other.getByRole("button", { name: /Đăng xuất/ }).click();
  await expect(amount(page)).toHaveCount(0);
  await expect(
    page.getByRole("dialog", { name: "Đăng nhập lại để lưu tiếp" }),
  ).toHaveCount(0);
});

test("overspending warns next to the amount and the history keeps the figure", async ({
  page,
}, info) => {
  await start(page);
  await openSpend(page);
  // A computer can type at once; touch keeps the keyboard closed.
  if (info.project.name === "desktop") await expect(amount(page)).toBeFocused();
  await amount(page).fill("4500000");
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator(".is-caution")).toContainText(
    "Phần thiếu 1.500.000",
  );
  await expect(
    dialog.getByRole("button", { name: "Lưu", exact: true }),
  ).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("over.png") });
  await dialog
    .getByRole("button", { name: "Vẫn ghi, vượt 1.500.000 ₫", exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  await page
    .getByRole("button", { name: jar, exact: true })
    .filter({ visible: true })
    .click();
  await dialog.getByRole("tab", { name: /^Lịch sử thay đổi/ }).click();
  const entry = dialog.locator(".expense-history-entry", {
    hasText: "Ghi khoản vừa chi",
  });
  await expect(entry.filter({ visible: true }).first()).toContainText(
    "4.500.000",
  );
  await page.screenshot({ path: info.outputPath("history.png") });
});
