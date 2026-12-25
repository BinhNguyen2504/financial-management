import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { vietnamClock } from "../../src/domain/shared/clock";
import type { ExpenseView } from "../../src/domain/expenses/types";
import { completeTestEmailLogin } from "./helpers/test-email-login";

const today = vietnamClock().today;
const month = today.slice(0, 7);
test.skip(month < "2026-11", "The funded mark applies from November 2026.");

const read = async (page: Page): Promise<ExpenseView> =>
  (await page.request.get("/api/v1/expenses")).json();
const rowOf = async (page: Page, name: string) =>
  (await read(page)).rows.find((r) => r.month === month && r.name === name)!;
async function command(page: Page, module: string, action: object) {
  const view = await (await page.request.get(`/api/v1/${module}`)).json();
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
async function start(page: Page, names = ["Ăn uống", "Đi lại", "Tiền nhà"]) {
  await page.goto("/login?next=/overview");
  await completeTestEmailLogin(page, `${randomUUID()}@example.test`);
  await page.waitForURL((url) => url.pathname === "/overview");
  await command(page, "expenses", { type: "initialize", start: month });
  await command(page, "expenses", {
    type: "upsertLabel",
    id: randomUUID(),
    kind: "method",
    name: "Tiền mặt",
  });
  for (const name of names)
    await command(page, "expenses", {
      type: "createJar",
      id: randomUUID(),
      kind: "monthly",
      start: month,
      opening: "0",
      description: "",
      group: "",
      method: "Tiền mặt",
      name,
      amount: "3000000",
    });
}
const spend = async (page: Page, name: string, amount: string, note?: string) =>
  command(page, "expenses", {
    type: "quickSpend",
    jarId: (await rowOf(page, name)).jarId,
    month,
    amount,
    ...(note ? { note } : {}),
  });
const dialog = (page: Page) => page.getByRole("dialog");
const amount = (page: Page) =>
  dialog(page).getByLabel("Bạn vừa chi bao nhiêu?");
const save = (page: Page) =>
  dialog(page).getByRole("button", { name: "Lưu", exact: true });
async function openList(page: Page) {
  await page
    .getByRole("group", { name: "Nội dung chi tiêu" })
    .getByRole("button", { name: "Khoản chi" })
    .click();
  return page.getByRole("region", { name: "Khoản chi", exact: true });
}

test("a purchase from the usual jar takes the amount and one tap", async ({
  page,
}, info) => {
  await start(page);
  await spend(page, "Đi lại", "20000");
  await page.goto("/overview");
  if (info.project.name === "mobile")
    await page
      .locator(".bottom-nav")
      .getByRole("link", { name: "Ghi" })
      .click();
  else await page.goto("/budgets?add=record");
  // The jar used last is already chosen, and every jar is in view.
  await expect(
    dialog(page).getByRole("radio", { name: /Đi lại/ }),
  ).toBeChecked();
  await amount(page).fill("45k");
  await expect(dialog(page)).toContainText("45.000 ₫");
  await save(page).click();
  await expect(dialog(page)).toHaveCount(0);
  expect(await rowOf(page, "Đi lại")).toMatchObject({ spent: "65000" });
});

test("Ghi opens over the page being read, which stays and shows the new figures", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "The bar is for phones.");
  await start(page);
  for (const name of ["Ăn uống", "Đi lại"])
    await command(page, "expenses", {
      type: "setJarFunded",
      jarId: (await rowOf(page, name)).jarId,
      month,
      funded: true,
    });
  await spend(page, "Đi lại", "20000");
  await page.goto("/overview");
  const left = page.locator(".overview-hero dd").first();
  const record = page.locator(".bottom-nav").getByRole("link", { name: "Ghi" });
  await expect(left).toBeVisible();
  const before = await left.textContent();
  await record.click();
  // The bar hides while a field has focus; the form must not go with it.
  await amount(page).focus();
  await page.keyboard.type("45k", { delay: 30 });
  await expect(amount(page)).toBeFocused();
  await expect(amount(page)).toHaveValue("45k");
  await expect(page).toHaveURL(/\/overview$/);
  await dialog(page).getByRole("button", { name: "Lưu và ghi tiếp" }).click();
  await expect(amount(page)).toHaveValue("");
  await amount(page).fill("5k");
  await save(page).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/overview$/);
  expect(await rowOf(page, "Đi lại")).toMatchObject({ spent: "70000" });
  await expect(left).not.toHaveText(before!);
  const after = await left.textContent();
  // The form is gone, but its undo still reaches the page underneath.
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(left).not.toHaveText(after!);
  expect(await rowOf(page, "Đi lại")).toMatchObject({ spent: "65000" });

  // Back closes the form, not the page.
  await page.goto("/savings");
  await record.click();
  await expect(amount(page)).toBeVisible();
  await page.goBack();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/savings$/);
});

test("Ghi records income and savings over the page being read", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "The bar is for phones.");
  await start(page);
  for (const name of ["Lương", "Thưởng"])
    await command(page, "income", {
      type: "createCategory",
      id: randomUUID(),
      start: month,
      name,
      description: "",
      receiveDay: 1,
    });
  for (const [name, kind, unit] of [
    ["Ví tiết kiệm", "cash", null],
    ["Vàng cất tủ", "gold", "chỉ"],
  ])
    await command(page, "savings", {
      type: "createCategory",
      id: randomUUID(),
      name,
      kind,
      unit,
      description: "",
      start: month,
    });
  const incomeOf = async (name: string) =>
    (await (await page.request.get("/api/v1/income")).json()).rows.find(
      (row: { name: string; month: string }) =>
        row.name === name && row.month === month,
    ).amount;
  await page.goto("/savings");
  await expect(page.locator(".savings-summary")).toBeVisible();
  const record = page.locator(".bottom-nav").getByRole("link", { name: "Ghi" });
  const kind = (name: string) =>
    dialog(page)
      .getByRole("navigation", { name: "Bạn muốn ghi gì?" })
      .getByRole("button", { name });
  const source = (name: string) =>
    dialog(page)
      .getByRole("group", { name: "Khoản nào vừa về?" })
      .getByRole("button", { name });
  const received = dialog(page).getByLabel("Số tiền thực nhận (VND)");

  // Two sources are waiting, so the form asks which one before any number.
  await record.click();
  await kind("Vừa nhận tiền").click();
  await expect(source("Lương")).toBeVisible();
  await expect(received).toHaveCount(0);
  await source("Lương").click();
  await received.fill("12000000");
  // Another source is another entry: nothing typed is lost without asking.
  await source("Thưởng").click();
  await page.getByRole("button", { name: "Tiếp tục nhập" }).click();
  await expect(source("Lương")).toHaveAttribute("aria-pressed", "true");
  await expect(received).toHaveValue("12000000");
  // A change made elsewhere is a conflict that keeps what was typed.
  await command(page, "income", {
    type: "upsertOneOff",
    id: randomUUID(),
    month,
    name: "Bán đồ cũ",
    description: "",
    amount: "100000",
  });
  await save(page).click();
  await dialog(page)
    .getByRole("button", { name: "Tải dữ liệu mới, giữ nội dung nhập" })
    .click();
  await expect(save(page)).toBeEnabled();
  await save(page).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/savings$/);
  expect(await incomeOf("Lương")).toBe("12000000");

  // One is left: it is chosen already.
  await record.click();
  await kind("Vừa nhận tiền").click();
  await expect(source("Thưởng")).toHaveAttribute("aria-pressed", "true");
  await expect(source("Lương")).toHaveCount(0);
  await expect(received).toBeVisible();

  // A failed read is told in the form, which can still change kind.
  await page.route("**/api/v1/savings", (route) => route.abort());
  await kind("Để dành").click();
  await expect(dialog(page).getByRole("alert")).toBeVisible();
  await expect(kind("Vừa chi")).toBeEnabled();
  await page.unroute("**/api/v1/savings");
  await dialog(page).getByRole("button", { name: "Thử lại" }).click();
  // Only adding money: no gold and no choice of entry kind.
  const put = dialog(page).getByLabel(/^Số tiền/);
  await expect(put).toBeVisible();
  await expect(dialog(page).locator("option", { hasText: "Vàng" })).toHaveCount(
    0,
  );
  await expect(dialog(page).getByLabel("Loại giao dịch")).toHaveCount(0);
  await put.fill("2500000");
  await save(page).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/savings$/);
  // Savings itself reads its figures again.
  await expect(page.locator(".savings-summary")).toContainText("2.500.000");

  // Back closes the form, whichever kind it shows, and not the page.
  await record.click();
  await kind("Để dành").click();
  await expect(put).toBeVisible();
  await page.goBack();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/savings$/);
});

test("Ghi says when it cannot open, and never opens over a page reached meanwhile", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "The bar is for phones.");
  await start(page);
  await page.goto("/savings");
  await expect(page.locator("main h1")).toBeVisible();
  const bar = page.locator(".bottom-nav");
  const record = bar.getByRole("link", { name: "Ghi" });
  await page.route("**/api/v1/expenses", (route) => route.abort());
  await record.click();
  const retry = page.getByRole("button", { name: "Thử lại", exact: true });
  await expect(retry).toBeVisible();
  await expect(page).toHaveURL(/\/savings$/);
  await page.unroute("**/api/v1/expenses");
  await retry.click();
  await expect(amount(page)).toBeVisible();
  await dialog(page).getByRole("button", { name: "Hủy", exact: true }).click();

  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/v1/expenses", async (route) => {
    await held;
    await route.continue();
  });
  await record.click();
  await expect(record).toHaveAttribute("aria-busy", "true");
  await page.locator(".topbar .mobile-menu > summary").click();
  await page
    .locator(".mobile-menu .navigation")
    .getByRole("link", { name: "Cài đặt" })
    .click();
  await page.waitForURL((url) => url.pathname === "/settings");
  release();
  await expect(record).not.toHaveAttribute("aria-busy", "true");
  await expect(dialog(page)).toHaveCount(0);
});

test("amounts can be typed the way they are said, and a half-typed unit is not an error yet", async ({
  page,
}) => {
  await start(page);
  await page.goto("/budgets?add=spend");
  await dialog(page)
    .getByRole("radio", { name: /Ăn uống/ })
    .check();
  await amount(page).fill("1t");
  await expect(amount(page)).not.toHaveAttribute("aria-invalid", "true");
  await amount(page).fill("1tr2");
  await expect(dialog(page).locator(".quick-spend-result")).toContainText(
    "1.800.000",
  );
  await amount(page).fill("1x");
  await expect(amount(page)).toHaveAttribute("aria-invalid", "true");
  await amount(page).fill("1t");
  await dialog(page)
    .getByRole("textbox", { name: /Ghi chú/ })
    .focus();
  await expect(amount(page)).toHaveAttribute("aria-invalid", "true");
  await amount(page).fill("45");
  await dialog(page)
    .getByRole("button", { name: "Thêm 000 vào số đang nhập" })
    .click();
  await expect(amount(page)).toHaveValue("45000");
  // An amount that cannot be read is never saved as the one before it.
  await amount(page).fill("45t");
  await dialog(page)
    .getByRole("button", { name: /^\+20\.000/ })
    .click();
  await expect(amount(page)).toHaveValue("45t");
  await dialog(page).getByRole("button", { name: "Lưu và ghi tiếp" }).click();
  await amount(page).press("Enter");
  await expect(amount(page)).toHaveAttribute("aria-invalid", "true");
  await expect(dialog(page)).toBeVisible();
  expect(await rowOf(page, "Ăn uống")).toMatchObject({ spent: "0" });
});

test("several purchases go in without closing the form, and undo corrects the open form", async ({
  page,
}) => {
  await start(page);
  await page.goto("/budgets?add=spend");
  await dialog(page)
    .getByRole("radio", { name: /Ăn uống/ })
    .check();
  await amount(page).fill("100000");
  await dialog(page)
    .getByRole("textbox", { name: /Ghi chú/ })
    .fill("Đi chợ");
  await dialog(page).getByRole("button", { name: "Lưu và ghi tiếp" }).click();
  await expect(amount(page)).toHaveValue("");
  await expect(
    dialog(page).getByRole("textbox", { name: /Ghi chú/ }),
  ).toHaveValue("");
  await expect(dialog(page).locator(".quick-spend-result")).toContainText(
    "2.900.000",
  );
  await page
    .locator(".app-toast")
    .last()
    .getByRole("button", { name: "Hoàn tác" })
    .click();
  await expect(dialog(page).locator(".quick-spend-result")).toContainText(
    "3.000.000",
  );
  await amount(page).fill("50000");
  await save(page).click();
  await expect(dialog(page)).toHaveCount(0);
  expect(await rowOf(page, "Ăn uống")).toMatchObject({ spent: "50000" });
  const list = await openList(page);
  await expect(list.locator("li")).toHaveCount(1);
  await expect(list).not.toContainText("Đi chợ");
});

test("the list shows notes and days, finds a purchase and takes a wrong one back", async ({
  page,
}, info) => {
  await start(page);
  await spend(page, "Ăn uống", "45000", "Cơm trưa");
  await spend(page, "Đi lại", "20000", "Gửi xe");
  await spend(page, "Ăn uống", "450000", "Gõ nhầm");
  await page.goto("/budgets");
  const list = await openList(page);
  await expect(list.locator("li")).toHaveCount(3);
  await expect(list).toContainText("3 khoản · 515.000 ₫");
  await expect(list.getByRole("heading", { level: 3 })).toContainText(
    "Hôm nay",
  );
  await page.screenshot({ path: info.outputPath("list.png"), fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
  const search = list.getByRole("searchbox", { name: "Tìm khoản chi" });
  await search.fill("gui xe");
  await expect(list.locator("li")).toHaveCount(1);
  // A digit inside words is not an amount; "20k" on its own is.
  await search.fill("cơm 4");
  await expect(list.locator("li")).toHaveCount(0);
  await search.fill("20k");
  await expect(list.locator("li")).toHaveCount(1);
  await search.fill("không có");
  await expect(list).toContainText("Không tìm thấy khoản chi nào khớp.");
  await search.fill("");
  await list
    .getByRole("button", { name: "Xóa khoản 450.000 ₫ từ Ăn uống" })
    .click();
  await expect(dialog(page)).toContainText("Gõ nhầm");
  await dialog(page).getByRole("button", { name: "Xóa khoản chi" }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(list.locator("li")).toHaveCount(2);
  expect(await rowOf(page, "Ăn uống")).toMatchObject({
    spent: "45000",
    closing: "2955000",
  });
});

test("a balance typed afterwards keeps the purchase but not its delete button", async ({
  page,
}) => {
  await start(page);
  await spend(page, "Ăn uống", "45000", "Cơm trưa");
  const row = await rowOf(page, "Ăn uống");
  await command(page, "expenses", {
    type: "editMonth",
    jarId: row.jarId,
    month,
    target: null,
    funding: null,
    extra: "0",
    closing: "2000000",
  });
  await page.goto("/budgets");
  const list = await openList(page);
  await expect(list).toContainText("Cơm trưa");
  await expect(list.getByRole("button", { name: /^Xóa khoản/ })).toHaveCount(0);
  await expect(list).toContainText("Khoản không có nút xóa chỉ để xem lại");
  await expect(list).toContainText("955.000 ₫ đã chi không có từng khoản");
});

test("a jar's own purchases can be deleted from its details", async ({
  page,
}) => {
  await start(page);
  await spend(page, "Ăn uống", "45000", "Cơm trưa");
  await page.goto("/budgets");
  await page
    .locator(".expense-jar-open:visible, .expense-name-button:visible", {
      hasText: "Ăn uống",
    })
    .first()
    .click();
  await dialog(page)
    .getByRole("tab", { name: /Khoản chi/ })
    .click();
  await dialog(page)
    .getByRole("button", { name: "Xóa khoản 45.000 ₫ từ Ăn uống" })
    .filter({ visible: true })
    .click();
  await page
    .getByRole("button", { name: "Xóa khoản chi", exact: true })
    .click();
  await expect(page.getByRole("dialog", { name: /Xóa khoản chi/ })).toHaveCount(
    0,
  );
  expect(await rowOf(page, "Ăn uống")).toMatchObject({ spent: "0" });
});

test("fixed jars are left out of what each day may cost", async ({
  page,
}, info) => {
  await start(page);
  for (const name of ["Ăn uống", "Đi lại", "Tiền nhà"])
    await command(page, "expenses", {
      type: "setJarFunded",
      jarId: (await rowOf(page, name)).jarId,
      month,
      funded: true,
    });
  await page.goto("/overview");
  const card = page.locator('[data-widget="expenses"]');
  const days =
    new Date(
      Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0),
    ).getUTCDate() -
    Number(today.slice(8)) +
    1;
  const share = (left: number) =>
    `${(Math.floor(left / days / 1000) * 1000).toLocaleString("vi-VN")} ₫`;
  const daily = card
    .locator("dl > *", { hasText: "Còn được tiêu mỗi ngày" })
    .first();
  await expect(card).toContainText("có thể cao hơn thực tế");
  await expect(daily).toContainText(share(9_000_000));
  // Offered at once under "Cần chú ý", and again beside the sum it changes.
  const offer = page
    .locator('[data-widget="attention"]')
    .getByRole("link", { name: /^Chọn hũ cố định/ });
  await expect(offer).toHaveAttribute("href", "/budgets?add=fixed");
  await card.getByText("Vì sao ra số này?").click();
  await card.getByRole("link", { name: "Chọn hũ cố định" }).click();
  await dialog(page)
    .getByRole("checkbox", { name: /Tiền nhà/ })
    .check();
  await save(page).click();
  await expect(dialog(page)).toHaveCount(0);
  await page.goto("/overview");
  await expect(card).toContainText("không gồm 1 hũ cố định");
  await expect(offer).toHaveCount(0);
  await expect(daily).toContainText(share(6_000_000));
  await page.screenshot({ path: info.outputPath("overview.png") });
});

test("Ghi without a jar still records income, and leads to the first jar", async ({
  page,
}) => {
  await page.goto("/login?next=/overview");
  await completeTestEmailLogin(page, `${randomUUID()}@example.test`);
  await page.waitForURL((url) => url.pathname === "/overview");
  await page.goto("/budgets?add=record");
  await dialog(page)
    .getByRole("button", { name: /^Vừa nhận tiền/ })
    .click();
  await dialog(page).getByLabel("Tên", { exact: true }).fill("Bán đồ cũ");
  await dialog(page).getByLabel("Số tiền thực nhận (VND)").fill("300000");
  await save(page).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/budgets$/);
  await page.goto("/budgets?add=record");
  await dialog(page)
    .getByRole("button", { name: /^Vừa chi/ })
    .click();
  await expect(dialog(page)).toContainText("Tháng bắt đầu");
  await expect(page).toHaveURL(/\/budgets$/);
});

test("switching to income asks before losing a typed amount, and stays on the page", async ({
  page,
}) => {
  await start(page);
  await page.goto("/budgets?add=record");
  await amount(page).fill("45000");
  await dialog(page).getByRole("button", { name: "Vừa nhận tiền" }).click();
  await page
    .getByRole("dialog", { name: "Bỏ thay đổi?" })
    .getByRole("button", { name: "Bỏ thay đổi", exact: true })
    .click();
  await expect(
    dialog(page).getByLabel("Số tiền thực nhận (VND)"),
  ).toBeVisible();
  await dialog(page).getByRole("button", { name: "Vừa chi" }).click();
  await expect(amount(page)).toHaveValue("");
  await dialog(page).getByRole("button", { name: "Hủy", exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/budgets$/);
});

test("transaction forms show the amount without scrolling on a short phone", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Phones only.");
  await start(page);
  await page.setViewportSize({ width: 390, height: 664 });
  await command(page, "savings", {
    type: "createCategory",
    id: randomUUID(),
    name: "Để dành",
    kind: "cash",
    unit: null,
    description: "",
    start: month,
  });
  await page.goto("/savings?add=deposit");
  const field = dialog(page).getByLabel(/^Số tiền/);
  const footer = page.locator("dialog[open] .dialog-footer");
  const box = (await field.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(
    (await footer.boundingBox())!.y,
  );
  // The same holds for the kinds chosen inside Ghi.
  await page.goto("/budgets?add=record");
  for (const [name, label] of [
    ["Vừa nhận tiền", /^Số tiền thực nhận/],
    ["Để dành", /^Số tiền/],
  ] as const) {
    await dialog(page).getByRole("button", { name }).click();
    // "Vừa chi" also asks for an amount: measure only once the kind changed.
    await expect(dialog(page).getByRole("heading", { name })).toBeVisible();
    await expect(dialog(page).getByLabel(label)).toBeVisible();
    const typed = (await dialog(page).getByLabel(label).boundingBox())!;
    expect(typed.y + typed.height, name).toBeLessThanOrEqual(
      (await footer.boundingBox())!.y,
    );
  }
  // A date control wider than the phone, like the one iOS draws, may not make
  // the form scroll sideways. "Để dành" is still open and asks for the day.
  await page.addStyleTag({
    content: 'input[type="date"]::-webkit-datetime-edit { min-width: 600px }',
  });
  await expect(dialog(page).getByLabel(/^Ngày giao dịch/)).toBeVisible();
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 664 });
    expect(
      await page
        .locator("dialog[open] .dialog-body")
        .evaluate((body) => body.scrollWidth - body.clientWidth),
      `sideways scroll at ${width}`,
    ).toBeLessThanOrEqual(0);
  }
  await page.goto("/budgets?add=record");
  await expect(save(page)).toBeVisible();
  for (const width of [390, 360]) {
    await page.setViewportSize({ width, height: 664 });
    const tops = await footer
      .getByRole("button")
      .evaluateAll((all) => all.map((b) => b.getBoundingClientRect().top));
    expect(new Set(tops.map(Math.round)).size, `one row at ${width}`).toBe(1);
    // A label wider than its button would be cut off.
    expect(
      await footer
        .getByRole("button")
        .evaluateAll((all) => all.every((b) => b.scrollWidth <= b.clientWidth)),
    ).toBe(true);
  }
  const jar = (await dialog(page)
    .locator(".quick-jar-choices label")
    .first()
    .boundingBox())!;
  expect(jar.y + jar.height).toBeLessThanOrEqual(
    (await footer.boundingBox())!.y,
  );
});

test("changing what to record keeps the sheet in place", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Only phones slide the form in.");
  await start(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    addEventListener("animationstart", (event) =>
      seen.push(event.animationName),
    );
  });
  const slides = () =>
    page.evaluate(
      () =>
        (window as unknown as { seen: string[] }).seen.filter(
          (name) => name === "sheet-in",
        ).length,
    );
  await page.goto("/budgets?add=record");
  await expect(amount(page)).toBeVisible();
  await expect.poll(slides).toBe(1);
  for (const kind of ["Vừa nhận tiền", "Để dành", "Vừa chi"]) {
    await dialog(page).getByRole("button", { name: kind }).click();
    await expect(
      dialog(page).locator('.record-kinds [aria-current="true"]'),
    ).toHaveText(kind);
    await expect(save(page)).toBeVisible();
  }
  expect(await slides()).toBe(1);
  // Opened again later, it slides in as before.
  await dialog(page).getByRole("button", { name: "Hủy", exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  await page.waitForTimeout(150);
  await page.locator(".bottom-nav").getByRole("link", { name: "Ghi" }).click();
  await expect.poll(slides).toBe(2);
});

test("the new screens have no accessibility violations in light and dark", async ({
  page,
}, info) => {
  await start(page);
  await spend(page, "Ăn uống", "45000", "Cơm trưa");
  await command(page, "income", {
    type: "createCategory",
    id: randomUUID(),
    start: month,
    name: "Lương",
    description: "",
    receiveDay: 1,
  });
  const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    for (const [name, path] of [
      ["spend", "/budgets?add=record"],
      ["income", "/budgets?add=record"],
      ["deposit", "/budgets?add=record"],
      ["fixed", "/budgets?add=fixed"],
      ["list", "/budgets"],
    ]) {
      await page.goto(path);
      if (name === "list") await openList(page);
      else await expect(dialog(page)).toBeVisible();
      const kind = { income: "Vừa nhận tiền", deposit: "Để dành" }[name];
      if (kind) {
        await dialog(page).getByRole("button", { name: kind }).click();
        // The form before it has the same button, so wait for the change first.
        await expect(
          dialog(page).locator('.record-kinds [aria-current="true"]'),
        ).toHaveText(kind);
        await expect(save(page)).toBeVisible();
      }
      await page.evaluate(axe);
      const found = await page.evaluate(async () => {
        const { violations } = await (
          window as unknown as {
            axe: {
              run: (
                root: Document,
                options: object,
              ) => Promise<{
                violations: { id: string; nodes: { html: string }[] }[];
              }>;
            };
          }
        ).axe.run(document, {
          runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        });
        return violations.flatMap((v) =>
          v.nodes
            // The avatar's initial; see ui-quality.spec.ts.
            .filter((n) => !n.html.includes('class="user-trigger"'))
            .map((n) => `${v.id}: ${n.html.slice(0, 160)}`),
        );
      });
      expect(found, `${name} ${scheme}`).toEqual([]);
      await page.screenshot({ path: info.outputPath(`${name}-${scheme}.png`) });
    }
  }
});

test("a number typed for one question never answers the other", async ({
  page,
}) => {
  await start(page);
  await command(page, "expenses", {
    type: "setJarFunded",
    jarId: (await rowOf(page, "Ăn uống")).jarId,
    month,
    funded: true,
  });
  await page.goto("/budgets?add=spend");
  await dialog(page)
    .getByRole("radio", { name: /Ăn uống/ })
    .check();
  await dialog(page)
    .getByRole("button", { name: "Tôi chỉ biết số còn lại" })
    .click();
  await dialog(page).getByLabel("Hiện còn bao nhiêu trong hũ?").fill("45000");
  // This jar holds no money yet, so only a purchase can be recorded.
  await dialog(page)
    .getByRole("radio", { name: /Đi lại/ })
    .check();
  await expect(amount(page)).toHaveValue("");
  await amount(page).fill("30000");
  await dialog(page).getByRole("button", { name: "Lưu và ghi tiếp" }).click();
  await expect(amount(page)).toHaveValue("");
  await amount(page).fill("20000");
  await dialog(page)
    .getByRole("radio", { name: /Ăn uống/ })
    .check();
  await expect(amount(page)).toHaveValue("20000");
  await save(page).click();
  await expect(dialog(page)).toHaveCount(0);
  expect(await rowOf(page, "Ăn uống")).toMatchObject({ spent: "20000" });
  expect(await rowOf(page, "Đi lại")).toMatchObject({ spent: "30000" });
});

test("edit and delete stay apart for a thumb", async ({ page }, info) => {
  await start(page);
  const id = randomUUID();
  await command(page, "expenses", {
    type: "createJar",
    id,
    kind: "accumulation",
    start: month,
    opening: "5000000",
    description: "",
    group: "",
    method: "Tiền mặt",
    name: "Du lịch",
    amount: "500000",
  });
  await command(page, "expenses", {
    type: "upsertSpend",
    id: randomUUID(),
    jarId: id,
    date: today,
    amount: "700000",
    note: "Vé xe về quê",
  });
  await page.goto("/budgets");
  const list = await openList(page);
  const edit = (await list
    .getByRole("button", { name: /^Sửa khoản/ })
    .boundingBox())!;
  const remove = (await list
    .getByRole("button", { name: /^Xóa khoản/ })
    .boundingBox())!;
  expect(remove.x - (edit.x + edit.width)).toBeGreaterThanOrEqual(8);
  if (info.project.name === "mobile")
    for (const box of [edit, remove])
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
});
