import { test, expect, type Page, type TestInfo } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { vietnamClock } from "../../src/domain/shared/clock";
import type { ExpenseView } from "../../src/domain/expenses/types";
import type { FundView } from "../../src/domain/funds/types";
import { completeTestEmailLogin } from "./helpers/test-email-login";

const current = vietnamClock().today.slice(0, 7);
test.skip(current < "2026-11", "The funded mark applies from November 2026.");

async function login(page: Page, next: string) {
  await page.goto(`/login?next=${next}`);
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
const expenses = async (page: Page): Promise<ExpenseView> =>
  (await page.request.get("/api/v1/expenses")).json();
const rowOf = async (page: Page, name: string) =>
  (await expenses(page)).rows.find(
    (r) => r.month === current && r.name === name,
  )!;
const toast = (page: Page) => page.locator(".app-toast").last();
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
async function seeded(page: Page, next = "/budgets") {
  await login(page, "/budgets");
  await command(page, "expenses", { type: "initialize", start: current });
  await command(page, "expenses", {
    type: "upsertLabel",
    id: randomUUID(),
    kind: "method",
    name: "Tiền mặt",
  });
  for (const [name, amount, kind] of [
    ["Ăn uống", "3000000", "monthly"],
    ["Mua sắm", "1000000", "monthly"],
    ["Đi lại", "800000", "monthly"],
    ["Du lịch", "500000", "accumulation"],
  ])
    await command(page, "expenses", {
      type: "createJar",
      id: randomUUID(),
      kind,
      start: current,
      opening: "0",
      description: "",
      group: "",
      method: "Tiền mặt",
      name,
      amount,
    });
  await page.goto(next);
}

test("all jars are funded at once, then one amount records spending and can be undone", async ({
  page,
}, info) => {
  await seeded(page);
  await capture(page, info, "01-unfunded");
  await page
    .getByRole("button", { name: /^Bỏ tiền vào tất cả · 5\.300\.000/ })
    .click();
  await expect(toast(page)).toContainText("Đã bỏ tiền vào 4 hũ.");
  await expect(page.locator(".expense-fund-all")).toHaveCount(0);
  expect((await rowOf(page, "Ăn uống")).funding).toBe("3000000");
  await page
    .getByRole("button", { name: "Hoàn tác", exact: true })
    .last()
    .click();
  await expect(page.locator(".expense-fund-all")).toBeVisible();
  await expect
    .poll(async () => (await rowOf(page, "Ăn uống")).funding)
    .toBe("0");
  await page.getByRole("button", { name: /^Bỏ tiền vào tất cả/ }).click();
  await expect(page.locator(".expense-fund-all")).toHaveCount(0);
  await capture(page, info, "02-funded");

  const spend = page.getByRole("button", {
    name: "Vừa chi từ Ăn uống",
    exact: true,
  });
  await spend.filter({ visible: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("45000");
  await dialog.getByRole("button", { name: /^\+20\.000/ }).click();
  await expect(dialog.locator(".quick-spend-result")).toContainText(
    "2.935.000",
  );
  await capture(page, info, "03-spend");
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(toast(page)).toContainText(/Đã ghi [\d.]+\s₫ vào Ăn uống\./);
  expect(await rowOf(page, "Ăn uống")).toMatchObject({
    closing: "2935000",
    spent: "65000",
  });
  await toast(page).getByRole("button", { name: "Hoàn tác" }).click();
  await expect
    .poll(
      async () =>
        (await expenses(page)).book!.inputs.find((i) => i.closing !== null)
          ?.closing ?? null,
    )
    .toBeNull();

  // Knowing only what is left is the second way in.
  await spend.filter({ visible: true }).click();
  await dialog.getByRole("button", { name: "Tôi chỉ biết số còn lại" }).click();
  await dialog.getByLabel("Hiện còn bao nhiêu trong hũ?").fill("500000");
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect(await rowOf(page, "Ăn uống")).toMatchObject({
    closing: "500000",
    spent: "2500000",
  });

  // Overspending is explained before it is saved, and names the jar afterwards.
  await page
    .getByRole("button", { name: "Vừa chi từ Mua sắm", exact: true })
    .filter({ visible: true })
    .click();
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("1400000");
  await expect(dialog).toContainText("Phần thiếu 400.000");
  await dialog
    .getByRole("button", { name: "Vẫn ghi, vượt 400.000 ₫", exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  expect(await rowOf(page, "Mua sắm")).toMatchObject({
    over: "400000",
    spent: "1400000",
  });
  await capture(page, info, "04-after-spending");
  await page.goto("/overview");
  const attention = page.locator('[data-widget="attention"]');
  await expect(attention).toContainText("Mua sắm vượt 400.000");
  await expect(attention).toContainText("Ăn uống chỉ còn 500.000");
  const first = page.locator("[data-widget]").first();
  await expect(first).toHaveAttribute("data-widget", "expenses");
  await expect(first.locator(".overview-value-main")).toContainText(
    "Còn tiêu được",
  );
  await expect(first.locator(".overview-value-main dd")).toContainText(
    "1.300.000",
  );
  await capture(page, info, "05-overview");
  await page.screenshot({
    path: info.outputPath("05-overview-full.png"),
    fullPage: true,
  });
});

test("an accumulation jar records a dated use through the same form", async ({
  page,
}) => {
  await seeded(page, "/budgets?add=spend");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Vừa chi");
  await expect(page).toHaveURL(/\/budgets$/);
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("1000");
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toContainText("Chọn hũ đã chi.");
  await dialog.getByRole("radio", { name: /Du lịch/ }).check();
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("600000");
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toContainText("Hũ tích lũy chỉ còn 500.000");
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("200000");
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  const view = await expenses(page);
  expect(view.book!.spends).toMatchObject([{ amount: "200000" }]);
  expect(await rowOf(page, "Du lịch")).toMatchObject({ closing: "300000" });
});

test("without a jar the safety fund points to the step that is missing", async ({
  page,
}) => {
  await login(page, "/funds");
  await page.getByRole("button", { name: /Bắt đầu xây quỹ/ }).click();
  await expect(
    page.getByRole("dialog").getByRole("link", { name: "Tạo hũ trước" }),
  ).toHaveAttribute("href", "/budgets");
});

test("the safety fund computes its amount from the chosen months", async ({
  page,
}, info) => {
  await seeded(page, "/funds");
  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: /Bắt đầu xây quỹ/ }).click();
  await dialog.getByRole("button", { name: "Tiếp tục", exact: true }).click();
  await expect(dialog.getByRole("alert").first()).toContainText(
    "Chọn ít nhất một hũ",
  );
  await dialog.getByRole("checkbox", { name: /Ăn uống/ }).check();
  await capture(page, info, "06-fund-living");
  await dialog.getByRole("button", { name: "Tiếp tục", exact: true }).click();
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toContainText("Chọn số tháng");
  await dialog.getByRole("radio", { name: "6 tháng", exact: true }).check();
  await expect(dialog.locator(".fund-months-result")).toContainText(
    "18.000.000",
  );
  await capture(page, info, "07-fund-months");
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  const view: FundView = await (await page.request.get("/api/v1/funds")).json();
  expect(view.state.target).toBe("18000000");
  expect(view.book!.configurations[0].multipliers).toEqual({
    emergency: "6",
    rainy_day: "0",
    sinking: "0",
  });
  await capture(page, info, "08-funds");
  // A fund added later asks for its months and then for the order.
  const later = page.locator('[data-fund="rainy_day"]');
  await expect(later).toContainText("Chưa đặt mục tiêu");
  await later.getByRole("button", { name: "Đặt mục tiêu" }).click();
  await dialog.getByRole("button", { name: "Tiếp tục", exact: true }).click();
  await dialog.getByRole("checkbox", { name: /Quỹ phát sinh/ }).check();
  await dialog.getByLabel("Số tháng của Quỹ phát sinh").fill("0,5");
  await dialog.getByRole("button", { name: "Tiếp tục", exact: true }).click();
  await expect(dialog.locator(".fund-priorities li")).toHaveCount(2);
  await dialog.getByRole("button", { name: "Xem trước thay đổi" }).click();
  await dialog.getByRole("button", { name: "Xác nhận lưu" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(later).toContainText("1.500.000");
});

test("phones get a bottom bar, with the menu in its last place", async ({
  page,
}, info) => {
  await seeded(page);
  const bar = page.getByRole("navigation", { name: "Điều hướng nhanh" });
  if (info.project.name !== "mobile") {
    await expect(page.locator(".bottom-nav")).toBeHidden();
    return;
  }
  await expect(bar.locator("a, button")).toHaveCount(4);
  await expect(bar.getByRole("link", { name: "Chi tiêu" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const viewport = page.viewportSize()!;
  const menu = page.locator(".mobile-menu > summary");
  const bounds = (await menu.boundingBox())!;
  expect(bounds.y + bounds.height).toBeGreaterThan(viewport.height - 12);
  expect(bounds.x + bounds.width).toBeGreaterThan(viewport.width - 4);
  for (const target of await page
    .locator(".bottom-nav > *, .mobile-menu > summary")
    .all()) {
    const box = (await target.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
  await menu.click();
  await expect(page.locator(".mobile-menu .navigation")).toBeVisible();
  await capture(page, info, "09-menu");
  await menu.click();

  // The end of the page is never under the bar.
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const last = (await page.locator("footer").last().boundingBox())!;
  const top = (await page.locator(".bottom-nav").boundingBox())!.y;
  expect(last.y + last.height).toBeLessThanOrEqual(top + 1);

  // One tap opens the spending form; the other kinds are at its top.
  const record = bar.getByRole("link", { name: "Ghi" });
  await record.click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("group", { name: "Chi từ hũ nào?" }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/budgets$/);
  await capture(page, info, "10-record");
  // The keyboard needs the room the bar takes.
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").focus();
  await expect(page.locator(".bottom-nav")).toBeHidden();
  await dialog.getByRole("button", { name: "Hủy", exact: true }).click();

  await bar.getByRole("button", { name: "Tích lũy" }).click();
  await expect(dialog.getByRole("link")).toHaveText([
    /Tiết kiệm/,
    /Đầu tư/,
    /Quỹ an toàn/,
    /Mục tiêu/,
  ]);
  await dialog.getByRole("link", { name: /Quỹ an toàn/ }).click();
  await expect(page).toHaveURL(/\/funds$/);
  await expect(dialog).toHaveCount(0);

  await record.click();
  await dialog.getByRole("button", { name: "Vừa nhận tiền" }).click();
  await expect(dialog).toContainText("khoản thu");
  await dialog.getByRole("button", { name: "Để dành" }).click();
  await expect(dialog).toContainText("khoản tiết kiệm");
  await expect(page).toHaveURL(/\/funds$/);
});

test("the main number comes first and the quote closes the page", async ({
  page,
}, info) => {
  await seeded(page);
  const metric = page.locator(".expense-metrics .metric").first();
  await expect(metric).toContainText("Còn tiêu được");
  const heading = (await page.locator("h1").boundingBox())!;
  const number = (await metric.boundingBox())!;
  const note = (await page.locator("main > .daily-note").boundingBox())!;
  expect(note.y).toBeGreaterThan(number.y);
  if (info.project.name === "mobile") {
    expect(number.y).toBeLessThanOrEqual(300);
    const rows = page.locator(".expense-jar-open:visible");
    await expect(rows).toHaveCount(4);
    await rows.first().click();
    await expect(page.getByRole("dialog")).toContainText(
      "Sửa kế hoạch tháng này",
    );
    await capture(page, info, "11-detail");
  } else expect(heading.y).toBeLessThan(number.y);
  for (const [path, name] of [
    ["/income", "12-income"],
    ["/savings", "13-savings"],
    ["/goals", "14-goals"],
  ]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    await capture(page, info, name);
  }
});

test("creating savings and adding money save at once, taking money out still compares", async ({
  page,
}) => {
  await login(page, "/savings");
  const dialog = page.getByRole("dialog");
  await page
    .getByRole("button", { name: /Thêm khoản tiết kiệm/ })
    .first()
    .click();
  await dialog.getByLabel("Tên khoản tiết kiệm").fill("Tiền để dành");
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await page.goto("/savings?add=deposit");
  await dialog.getByLabel(/^Số tiền/).fill("2000000");
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("main")).toContainText("2.000.000");
});

test("Budgets and Overview show the same amount to spend and explain it line by line", async ({
  page,
}, info) => {
  await seeded(page);
  await page.getByRole("button", { name: /^Bỏ tiền vào tất cả/ }).click();
  await expect(page.locator(".expense-fund-all")).toHaveCount(0);
  const metric = page.locator(".expense-metrics .metric").first();
  await expect(metric.locator("h2")).toHaveText("Còn tiêu được");
  await expect(metric).toContainText("4.800.000");
  // Money set aside is a number of its own, never part of what can be spent.
  const reserve = page.locator(".expense-metrics .metric").nth(1);
  await expect(reserve.locator("h2")).toHaveText("Đang để dành");
  await expect(reserve).toContainText("500.000");
  // Nobody has to open the explanation to read what went into the jars.
  const put = page
    .locator(".expense-metrics .metric")
    .filter({ hasText: "Đã bỏ vào" });
  await expect(put).toContainText("4.800.000");
  await expect(put).toContainText("Hũ tích lũy: 500.000 ₫");
  if (info.project.name === "desktop") {
    // Six figures on a small laptop: no amount may break onto a second line.
    await page.setViewportSize({ width: 1200, height: 900 });
    const lines = await page
      .locator(".expense-metrics .metric > p")
      .evaluateAll((amounts) =>
        amounts.map((amount) => {
          const range = document.createRange();
          range.selectNodeContents(amount);
          const style = getComputedStyle(amount);
          return range.getBoundingClientRect().height <
            parseFloat(style.lineHeight) * 1.6
            ? 1
            : 2;
        }),
      );
    expect(lines).toEqual([1, 1, 1, 1, 1, 1]);
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
  const reason = page.locator(".figure-reason");
  await reason.getByText("Vì sao ra số này?").click();
  await expect(reason.locator(".figure-reason-total")).toContainText(
    "4.800.000",
  );
  await expect(reason).toContainText("500.000 ₫ đang để dành");
  // The page shows the result before every jar is saved; leaving now loses some.
  await expect(page.getByText(/^Đã bỏ tiền vào \d+ hũ\.$/)).toBeVisible();
  await page.goto("/overview");
  const first = page.locator(
    '[data-widget="expenses"] .overview-value-main dd',
  );
  await expect(first).toContainText("4.800.000");
  const card = page.locator('[data-widget="expenses"]');
  await expect(card).toContainText("Tiền đã có trong hũ");
  await expect(card).toContainText("Tạm tính: 3 hũ chưa ghi khoản chi");
  // Phones customise after the cards; wide screens keep it in the heading.
  const customize = page.getByRole("button", {
    name: "Tùy chỉnh Tổng quan",
    exact: true,
  });
  await expect(customize).toHaveCount(1);
  const inHeading = await customize.evaluate(
    (button) => !!button.closest(".overview-heading"),
  );
  expect(inHeading).toBe(info.project.name !== "mobile");
  await customize.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(customize).toBeFocused();
  // A strip with tabs out of view fades the edge they hide behind.
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/savings");
  const strip = page.locator(".scroll-tabs").first();
  await expect(strip).toHaveAttribute("data-more-end", "");
  await expect(strip).not.toHaveAttribute("data-more-start", "");
  await strip.evaluate((element) => (element.scrollLeft = element.scrollWidth));
  await expect(strip).toHaveAttribute("data-more-start", "");
  await expect(strip).not.toHaveAttribute("data-more-end", "");
});
