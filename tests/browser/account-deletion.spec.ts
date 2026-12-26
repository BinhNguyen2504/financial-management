import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { vietnamClock } from "../../src/domain/expenses/engine";
import { completeTestEmailLogin } from "./helpers/test-email-login";

const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
let auth = "";
async function login(page: Page, email = `${randomUUID()}@example.test`) {
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.pathname === "/auth/v1/otp") auth = url.origin;
  });
  await page.goto("/login?next=%2Fsettings");
  await completeTestEmailLogin(page, email);
  await expect(page.locator("#backup-file")).toBeEnabled();
  return email;
}
async function income(page: Page) {
  const view = await (await page.request.get("/api/v1/income")).json();
  const response = await page.request.post("/api/v1/income/commands", {
    headers: {
      origin: process.env.TEST_BASE_URL!,
      "X-Data-Generation": String(view.dataGeneration),
    },
    data: {
      id: randomUUID(),
      expectedVersion: view.book?.version ?? 0,
      action: {
        type: "upsertOneOff",
        id: randomUUID(),
        month: vietnamClock().today.slice(0, 7),
        name: "Khoản thử",
        description: "",
        amount: "100000",
      },
    },
  });
  expect(response.ok(), await response.text()).toBe(true);
}
const otp = (page: Page, data: object) =>
  page.request.post(`${auth}/__test__/otp-state`, { data });
const button = (page: Page, name: string) =>
  page.getByRole("dialog").getByRole("button", { name, exact: true });
async function open(page: Page) {
  await page
    .locator("#delete-account")
    .getByRole("button", { name: "Xóa tài khoản", exact: true })
    .click();
  await expect(button(page, "Giữ tài khoản")).toBeFocused();
}
async function sendCode(page: Page, email: string) {
  // The login code was sent less than a minute ago.
  await otp(page, { email, allowResend: true });
  await button(page, "Gửi mã xác nhận").click();
  await expect(page.getByLabel("Mã xác nhận", { exact: true })).toBeFocused();
}
async function confirm(page: Page, email: string) {
  await open(page);
  await sendCode(page, email);
  await page.getByLabel("Mã xác nhận", { exact: true }).fill("12345678");
  await expect(button(page, "Xóa vĩnh viễn")).toBeEnabled();
}
const alive = async (page: Page) =>
  (await page.request.get("/api/v1/data/status")).status();
const deleted = (page: Page) =>
  page.getByText("Đã xóa tài khoản. Cảm ơn bạn", { exact: false });

test("a person deletes the account, and the backup works in a new one", async ({
  page,
}) => {
  const email = await login(page);
  await income(page);
  const id = (await (await page.request.get("/api/v1/data/status")).json())
    .ownerId as string;
  await page.evaluate((owner) => {
    localStorage.setItem(`fm-notes:${owner}`, "[]");
    localStorage.setItem("fm-notes:someone-else", "[]");
    sessionStorage.setItem(`fm-view:${owner}:budgets`, "{}");
  }, id);
  await open(page);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(email);
  await expect(button(page, "Xóa vĩnh viễn")).toHaveCount(0);
  const scan = async () => {
    // Colours are only final once the sheet has finished sliding in.
    await page.evaluate(() =>
      Promise.allSettled(document.getAnimations().map((run) => run.finished)),
    );
    await page.evaluate(axe);
    expect(
      await page.evaluate(async () => {
        const { axe } = window as unknown as {
          axe: {
            run: (
              scope: string,
            ) => Promise<{ violations: { id: string; nodes: unknown[] }[] }>;
          };
        };
        return (await axe.run("dialog")).violations.map(
          ({ id, nodes }) => `${id} ${JSON.stringify(nodes).slice(0, 300)}`,
        );
      }),
    ).toEqual([]);
  };
  await scan();
  const download = page.waitForEvent("download");
  await button(page, "Tải bản sao lưu").click();
  const file = (await (await download).path())!;
  expect(
    JSON.parse(await readFile(file, "utf8")).tables.income_books,
  ).toHaveLength(1);

  await sendCode(page, email);
  await expect(button(page, "Xóa vĩnh viễn")).toBeDisabled();
  await scan();
  await page.getByLabel("Mã xác nhận", { exact: true }).fill("11111111");
  await expect(dialog.locator("#login-error-token")).toContainText(
    "Mã không đúng",
  );
  await expect(button(page, "Xóa vĩnh viễn")).toBeDisabled();
  await page.getByLabel("Mã xác nhận", { exact: true }).fill("12345678");
  await expect(dialog).toContainText("Tài khoản của bạn vẫn còn");
  await scan();
  // The right code alone deletes nothing.
  expect(await alive(page)).toBe(200);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  await button(page, "Xóa vĩnh viễn").click();
  await expect(deleted(page)).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("link", { name: "Bắt đầu sử dụng" }).first(),
  ).toBeVisible();
  expect(await alive(page)).toBe(401);
  expect(
    await page.evaluate(() => [
      ...Object.keys(localStorage),
      ...Object.keys(sessionStorage),
    ]),
  ).toEqual(expect.arrayContaining(["fm-notes:someone-else"]));
  expect(
    await page.evaluate(
      (owner) =>
        [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter(
          (key) => key.includes(owner),
        ),
      id,
    ),
  ).toEqual([]);
  await page
    .locator(".deleted-notice")
    .getByRole("button", { name: "Đóng" })
    .click();
  await page.reload();
  await expect(deleted(page)).toHaveCount(0);

  await login(page, email);
  const again = await (await page.request.get("/api/v1/data/status")).json();
  expect(again.ownerId).not.toBe(id);
  expect(again.empty).toBe(true);
  await page.locator("#backup-file").setInputFiles(file);
  await page
    .getByRole("button", { name: "Xác nhận nhập bản sao lưu", exact: true })
    .click();
  await expect
    .poll(
      async () =>
        (await (await page.request.get("/api/v1/data/status")).json()).empty,
    )
    .toBe(false);
});

test("changing one's mind at any step keeps the account", async ({ page }) => {
  const email = await login(page);
  await open(page);
  await button(page, "Giữ tài khoản").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await open(page);
  await sendCode(page, email);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // Opening again starts over, and the wait before another email keeps counting.
  await open(page);
  const wait = page
    .getByRole("dialog")
    .getByRole("button", { name: /^Gửi lại sau/ });
  await expect(wait).toBeDisabled();
  const label = await wait.textContent();
  await expect(wait).not.toHaveText(label!);
  await page.reload();
  await confirm(page, email);
  await button(page, "Giữ tài khoản").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // The old code no longer unlocks the red button.
  await open(page);
  await expect(button(page, "Xóa vĩnh viễn")).toHaveCount(0);
  expect(await alive(page)).toBe(200);
});

test("an old code asks for a new one and deletes nothing", async ({ page }) => {
  const email = await login(page);
  await open(page);
  await sendCode(page, email);
  await otp(page, { email, age: 660 });
  await page.getByLabel("Mã xác nhận", { exact: true }).fill("12345678");
  await button(page, "Xóa vĩnh viễn").click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "đã quá 10 phút",
  );
  await expect(page.getByLabel("Mã xác nhận", { exact: true })).toHaveValue("");
  expect(await alive(page)).toBe(200);
});

test("a lost answer is checked with the server before anything is claimed", async ({
  page,
}) => {
  const email = await login(page);
  // First the request never arrives, then only its answer is lost.
  let arrives = false;
  await page.route("**/api/v1/account/delete", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    if (arrives) await route.fetch();
    await route.abort("connectionreset");
  });
  await confirm(page, email);
  await button(page, "Xóa vĩnh viễn").click();
  const alert = page.getByRole("dialog").getByRole("alert");
  await expect(alert).toContainText("Chưa biết đã xóa xong chưa");
  await expect(button(page, "Xóa vĩnh viễn")).toHaveCount(0);

  await page.route("**/auth/v1/user", (route) => route.abort());
  await button(page, "Kiểm tra lại").click();
  await expect(alert).toContainText("Chưa kiểm tra được");
  await page.unroute("**/auth/v1/user");
  // The dialog can be left, and still asks for the check when it is opened again.
  await button(page, "Đóng").last().click();
  await page
    .locator("#delete-account")
    .getByRole("button", { name: "Xóa tài khoản", exact: true })
    .click();
  await button(page, "Kiểm tra lại").click();
  await expect(alert).toContainText("Tài khoản vẫn còn");
  expect(await alive(page)).toBe(200);

  arrives = true;
  await button(page, "Xóa vĩnh viễn").click();
  await expect(alert).toContainText("Chưa biết đã xóa xong chưa");
  await button(page, "Kiểm tra lại").click();
  await expect(deleted(page)).toBeVisible();
  expect(await alive(page)).toBe(401);
});

test("other tabs leave, and other people keep their data", async ({
  page,
  context,
  browser,
}) => {
  const email = await login(page);
  const tab = await context.newPage();
  await tab.goto("/income");
  await expect(tab.getByRole("heading", { level: 1 })).toBeVisible();
  const elsewhere = await browser.newContext();
  const neighbour = await elsewhere.newPage();
  await login(neighbour);
  await income(neighbour);
  const before = await (
    await neighbour.request.get("/api/v1/data/backup")
  ).json();
  await confirm(page, email);
  await button(page, "Xóa vĩnh viễn").click();
  await expect(deleted(page)).toBeVisible();
  await expect(tab).toHaveURL(/\/login/);
  const after = await (
    await neighbour.request.get("/api/v1/data/backup")
  ).json();
  expect(after.tables).toEqual(before.tables);
  await elsewhere.close();
});

test("while it is switched off, Settings does not mention it", async ({
  page,
}) => {
  await page.route("**/api/v1/data/status", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      json: { ...(await response.json()), accountDeletion: false },
    });
  });
  await login(page);
  await expect(page.locator("#reset-data")).toBeVisible();
  await expect(page.locator("#delete-account")).toHaveCount(0);
  await expect(page.getByText("Xóa tài khoản")).toHaveCount(0);
});
