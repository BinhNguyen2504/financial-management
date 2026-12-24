// Captures the real app, state by state, from the isolated local preview.
// Start it first from the repository root: npm run data:preview
import { chromium } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import {
  api,
  assertLocal,
  previous,
  seedMonth,
  seedStart,
} from "./demo-data.mjs";

const info = JSON.parse(
  await readFile(
    new URL("../../artifacts/review-preview.json", import.meta.url),
    "utf8",
  ),
);
const origin = new URL(info.url).origin;
assertLocal(origin);
const out = new URL("./video/assets/shots/", import.meta.url).pathname;
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 2.5,
  colorScheme: "light",
  locale: "vi-VN",
  timezoneId: "Asia/Ho_Chi_Minh",
  reducedMotion: "reduce",
});
context.setDefaultTimeout(15_000);
const page = await context.newPage();
const shots = {},
  rects = {};

// All coordinates are page pixels, so the film can place every state on one plane.
const settle = async () => {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
};
async function region(name, y, h, x = 0, w = 1280) {
  await page.screenshot({
    path: `${out}${name}.png`,
    fullPage: true,
    clip: { x, y, width: w, height: h },
  });
  shots[name] = { x, y, w, h };
}
async function rect(name, locator) {
  const box = await locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height };
  });
  rects[name] = Object.fromEntries(
    Object.entries(box).map(([k, v]) => [k, Math.round(v * 100) / 100]),
  );
  return rects[name];
}
async function element(name, locator) {
  const r = await rect(name, locator);
  await locator.screenshot({ path: `${out}${name}.png` });
  shots[name] = r;
}
/** The exact box of one amount inside a longer text. */
async function amountRect(name, locator, text) {
  const box = await locator.evaluate((el, wanted) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode());) {
      const at = node.data.indexOf(wanted);
      if (at < 0) continue;
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + wanted.length);
      const r = range.getBoundingClientRect();
      return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height };
    }
    throw new Error(`Không thấy ${wanted}`);
  }, text);
  rects[name] = box;
}
const top = () => page.evaluate(() => scrollTo(0, 0));
const visible = (locator) => locator.filter({ visible: true }).first();

// A new address each time: an empty account, never the seeded review account.
await page.goto(`${origin}/login?next=/budgets`);
await page
  .getByLabel("Email", { exact: true })
  .fill(`${randomUUID()}@example.test`);
await page
  .getByRole("button", { name: "Gửi mã đăng nhập", exact: true })
  .click();
await page.getByLabel("Mã xác nhận", { exact: true }).fill("12345678");
await page.waitForURL(/\/budgets$/);
const client = api(page, origin);
await seedStart(client);

// Scene 3: one press funds all five jars; the app shows them funded at once.
await page.goto(`${origin}/budgets`);
await settle();
const table = visible(page.locator("table"));
const all = page.getByRole("button", { name: /^Bỏ tiền vào tất cả/ });
const main = { y: 0, h: 0 };
main.h = Math.ceil((await rect("table", table)).y + rects.table.h + 90);
await rect("fundAll", all);
await region("jars-0", 0, main.h);
await all.click();
await all.waitFor({ state: "detached" });
const toast = page.locator(".app-toast").last();
await toast.waitFor();
await element("toast-funded", toast);
await page.waitForTimeout(400);
await top();
await toast
  .getByRole("button", { name: /Đóng/ })
  .click()
  .catch(() => {});
await settle();
await top();
await rect("tableFunded", table);
await region("jars-done", 0, main.h);

// Scene 4: "Vừa chi" on the food jar, one digit at a time.
const spend = visible(
  page.getByRole("button", { name: "Vừa chi từ Ăn uống", exact: true }),
);
await rect("spendButton", spend);
await rect("foodRow", page.locator("tr", { hasText: "Ăn uống" }).first());
await spend.click();
const dialog = page.getByRole("dialog");
const amount = dialog.getByLabel("Bạn vừa chi bao nhiêu?");
await amount.focus();
await page.waitForTimeout(250);
await element("spend-0", dialog);
let typed = "";
for (const digit of "45000") {
  typed += digit;
  await amount.press(digit);
  await page.waitForTimeout(100);
  await element(`spend-${typed.length}`, dialog);
}
await rect("spendInput", amount);
await rect("spendResult", dialog.locator(".quick-spend-result"));
await rect(
  "spendSave",
  dialog.getByRole("button", { name: "Lưu", exact: true }),
);
await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
await dialog.waitFor({ state: "hidden" });
await toast.waitFor();
await element("toast-spent", toast);
await toast
  .getByRole("button", { name: /Đóng/ })
  .click()
  .catch(() => {});
await settle();
await top();
await amountRect(
  "foodLeft",
  page.locator("tr", { hasText: "Ăn uống" }).first(),
  "3.955.000",
);
await region("jars-spent", 0, main.h);

await seedMonth(client);

// Scene 5
await page.goto(`${origin}/overview`);
await settle();
await rect("spendCard", page.locator('[data-widget="expenses"]'));
await amountRect(
  "monthLeft",
  page.locator('[data-widget="expenses"]'),
  "3.650.000",
);
const attention = page.locator("[data-widget]", { hasText: "Cần chú ý" });
await rect("attentionCard", attention);
await rect("attentionLine", attention.getByText(/Mua sắm chỉ còn/).first());
await region(
  "overview",
  0,
  Math.ceil(rects.attentionCard.y + rects.attentionCard.h + 260),
);

// Scene 6
await page.goto(`${origin}/funds`);
await settle();
const months = page
  .getByText("Quỹ khẩn cấp đủ trang trải", { exact: true })
  .locator("xpath=..");
await rect("fundMonths", months);
await rect("fundSummary", months.locator("xpath=.."));
await rect(
  "fundCard",
  page.locator("article", { hasText: "Quỹ khẩn cấp" }).first(),
);
await region("funds", 0, Math.ceil(rects.fundCard.y + rects.fundCard.h + 24));

// Scene 7
await page.setViewportSize({ width: 1280, height: 900 }); // the whole menu fits beside the card
await page.goto(`${origin}/goals`);
await settle();
const goal = page.locator(".goal-card").first();
await rect("goalCard", goal);
const bar = goal
  .locator("progress, [role=progressbar], .goal-progress-track")
  .first();
if (await bar.count()) await rect("goalBar", bar);
await region("goals", 0, Math.ceil(rects.goalCard.y + rects.goalCard.h + 20));

// Scene 8
const [year, month] = previous.split("-");
await page.goto(
  `${origin}/reports?period=month&year=${year}&month=${Number(month)}`,
);
await settle();
await rect("conclusion", page.locator(".reports-conclusion"));
for (const [i, value] of ["28.500.000", "10.500.000", "18.000.000"].entries())
  await amountRect(
    `conclusion-${i}`,
    page.locator(".reports-conclusion"),
    value,
  );
await region("reports", 0, Math.ceil(rects.conclusion.y + 420));

const text = await page.locator(".reports-conclusion").innerText();
await browser.close();
await writeFile(
  new URL("./video/shots.json", import.meta.url),
  JSON.stringify({ shots, rects, conclusion: text }, null, 2) + "\n",
);
console.log(text, "\n", JSON.stringify(rects));
