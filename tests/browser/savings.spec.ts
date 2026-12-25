import { workspaceAction } from "./helpers/workspace-actions";
import { selectMonthYear } from "./helpers/month-year";
import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { savingsClock } from "../../src/domain/savings/engine";
import type { SavingsView } from "../../src/domain/savings/types";
import { enterTestLoginCode } from "./helpers/test-email-login";

test("savings history keeps its full scope, keyboard disclosure and long reasons readable", async ({
  page,
}, info) => {
  await login(page);
  await page.getByRole("tab", { name: "Giao dịch", exact: true }).click();
  const history = page.locator(".savings-history");
  const toggle = history.locator("summary");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(history).toHaveAttribute("open", "");
  await expect(history).toContainText("Chưa có thay đổi.");

  const categoryId = randomUUID();
  const transactionId = randomUUID();
  const reason = "Đối chiếu lại giao dịch.\n" + "abcdefghij".repeat(24);
  for (const action of [
    {
      type: "createCategory",
      id: categoryId,
      name: "Ví lịch sử",
      kind: "cash",
      start: month,
    },
    {
      type: "postTransaction",
      transaction: {
        id: transactionId,
        categoryId,
        kind: "deposit",
        date: day,
        amount: "98000000",
      },
    },
    { type: "reviseTransaction", transactionId, replacement: null, reason },
  ]) {
    const response = await command(page, action);
    expect(response.ok(), await response.text()).toBe(true);
  }
  await (await workspaceAction(page, "Tải lại")).click();
  await expect(history.locator("li")).toHaveCount(3);
  await expect(history.locator("li").first()).toContainText("Hủy giao dịch");
  await expect(history.locator("li").first()).toContainText("Lần ghi #3");
  await expect(history.locator("li").last()).toContainText(
    "Thêm khoản tiết kiệm",
  );
  await expect(history.locator(".savings-history-reason")).toHaveText(
    `Lý do thay đổi${reason}`,
  );
  const transactionFilter = page.getByLabel("Loại giao dịch lọc", {
    exact: true,
  });
  if (!(await transactionFilter.isVisible())) {
    await page.locator(".filter-options-trigger").click();
  }
  await page
    .getByLabel("Loại giao dịch lọc", { exact: true })
    .selectOption("buyGold");
  await expect(history.locator("li")).toHaveCount(3);
  await expect(history).toContainText("Toàn bộ sổ Tiết kiệm · Mới nhất trước");

  const widths =
    info.project.name === "desktop"
      ? [1440, 768, 390, 320]
      : [page.viewportSize()!.width];
  for (const mode of ["light", "dark"]) {
    await page.evaluate((mode) => {
      document.documentElement.dataset.theme = mode;
      document.documentElement.dataset.visualTheme = "water";
    }, mode);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await history.scrollIntoViewIfNeeded();
      expect(
        await history.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      ).toBe(true);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);
      await history.screenshot({
        path: info.outputPath(`history-${mode}-${width}.png`),
      });
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await toggle.focus();
  await page.keyboard.press("Space");
  await expect(history).not.toHaveAttribute("open", "");
  await page.keyboard.press("Enter");
  await expect(history).toHaveAttribute("open", "");
  await page.evaluate(() => localStorage.setItem("fm-locale", "en"));
  await page
    .context()
    .addCookies([
      { name: "fm-locale", value: "en", url: process.env.TEST_BASE_URL! },
    ]);
  await page.reload();
  await page.getByRole("tab", { name: "Transactions", exact: true }).click();
  await toggle.click();
  await expect(history).toContainText("All savings history · Newest first");
  await expect(history.locator("li").first()).toContainText("Void transaction");
  await expect(history).toContainText("Recorded in Vietnam time");
});

test("savings ledgers keep fields, filters, privacy and actions usable across widths", async ({
  page,
}, info) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await login(page);
  const cash = randomUUID(),
    other = randomUUID(),
    archived = randomUUID();
  const longName =
    "Tiền tích lũy cho kế hoạch gia đình và những khoản dự phòng dài hạn";
  const note =
    "Đối chiếu khoản góp tháng này.\n" +
    "Ghi chú dài không có dấu cách: " +
    "abcdefghij".repeat(12);
  for (const [id, name] of [
    [cash, longName],
    [other, "Ví nhận chuyển nội bộ"],
    [archived, "Khoản tiết kiệm đã lưu trữ"],
  ]) {
    const response = await command(page, {
      type: "createCategory",
      id,
      name,
      kind: "cash",
      start: month,
      description: note,
    });
    expect(response.ok(), await response.text()).toBe(true);
  }
  expect(
    (
      await command(page, {
        type: "archiveCategory",
        categoryId: archived,
        month,
      })
    ).ok(),
  ).toBe(true);
  const first = randomUUID();
  for (const transaction of [
    {
      id: first,
      kind: "deposit",
      categoryId: cash,
      date: day,
      amount: "9007199254740993",
      note,
    },
    {
      id: randomUUID(),
      kind: "withdraw",
      categoryId: cash,
      date: day,
      amount: "1000000",
    },
    {
      id: randomUUID(),
      kind: "transfer",
      categoryId: cash,
      cashCategoryId: other,
      date: day,
      amount: "500000",
    },
  ]) {
    const response = await command(page, {
      type: "postTransaction",
      transaction,
    });
    expect(response.ok(), await response.text()).toBe(true);
  }
  await selectMonthYear(page, "Tháng đang xem", month);
  await (await workspaceAction(page, "Tải lại")).click();
  // The mobile action popover stays open after reload; dismiss it before tabs.
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Giao dịch", exact: true }).click();
  const monthlyTable = page.getByRole("table", {
    name: `Giao dịch tháng ${month}`,
    exact: true,
  });
  await expect(monthlyTable.getByRole("row")).toHaveCount(4);
  await expect(monthlyTable).toContainText("9.007.199.254.740.993");
  await expect(monthlyTable).toContainText(
    "Ví liên quan: Ví nhận chuyển nội bộ",
  );
  if (
    !(await page
      .getByLabel("Lọc giao dịch theo khoản tiết kiệm", { exact: true })
      .isVisible())
  )
    await page.locator(".filter-options-trigger").click();
  await page
    .getByLabel("Lọc giao dịch theo khoản tiết kiệm", { exact: true })
    .selectOption(other);
  await expect(monthlyTable.getByRole("row")).toHaveCount(2);
  await expect(page.locator(".savings-ledger-count")).toHaveText(
    "1 giao dịch · Mới nhất trước",
  );
  await page
    .getByLabel("Loại giao dịch lọc", { exact: true })
    .selectOption("withdraw");
  await expect(monthlyTable).toContainText(
    "Chưa có giao dịch trong bộ lọc này.",
  );
  await page
    .getByLabel("Lọc giao dịch theo khoản tiết kiệm", { exact: true })
    .selectOption("");
  await page.getByLabel("Loại giao dịch lọc", { exact: true }).selectOption("");
  await monthlyTable
    .getByRole("button", { name: `Sửa giao dịch ${first}`, exact: true })
    .click();
  await expect(
    page.getByRole("dialog").getByLabel("Số tiền (VND)", { exact: true }),
  ).toHaveValue("9007199254740993");
  await page.getByRole("button", { name: "Đóng", exact: true }).click();
  await page.locator(".privacy-toggle").click();
  await expect(monthlyTable).not.toContainText("9.007.199.254.740.993");
  await expect(monthlyTable).toContainText("••••••");
  await page.locator(".privacy-toggle").click();

  const widths =
    info.project.name === "desktop"
      ? [
          { width: 1440, height: 1000 },
          { width: 768, height: 1024 },
          { width: 320, height: 740 },
          { width: 844, height: 390 },
        ]
      : [page.viewportSize()!];
  for (const size of widths) {
    await page.setViewportSize(size);
    for (const [tab, title] of [
      ["Giao dịch", `Giao dịch tháng ${month}`],
      ["Khoản tiết kiệm", "Khoản tiết kiệm"],
      ["Báo cáo", "Giao dịch nguồn trong kỳ"],
    ]) {
      await page.getByRole("tab", { name: tab, exact: true }).click();
      if (tab === "Báo cáo") {
        if (!(await page.getByLabel("Từ ngày", { exact: true }).isVisible()))
          await page.locator(".filter-options-trigger").click();
        await page.getByLabel("Từ ngày", { exact: true }).fill(day);
        await page.getByLabel("Đến ngày", { exact: true }).fill(day);
      }
      const table = page.getByRole("table", { name: title, exact: true });
      await expect(table.getByRole("row")).toHaveCount(4);
      await table.scrollIntoViewIfNeeded();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);
      const overflow = await table.locator("tbody").evaluate((body) => {
        const frame = body
          .closest(".column-table-scroll")!
          .getBoundingClientRect();
        return [...body.querySelectorAll("td, th, button")].some((cell) => {
          const rect = cell.getBoundingClientRect();
          return rect.right > frame.right + 1 || rect.left < frame.left - 1;
        });
      });
      expect(overflow, `${title} at ${size.width}`).toBe(false);
      await table
        .locator("..")
        .locator("..")
        .screenshot({
          path: info.outputPath(`ledger-${tab}-${size.width}.png`),
        });
      if (tab === "Khoản tiết kiệm") {
        for (const action of await table.locator("tbody .icon-action").all()) {
          await expect(action.locator("svg")).toHaveCount(1);
          const size = (await action.boundingBox())!;
          expect(size.width).toBeGreaterThanOrEqual(44);
          expect(size.height).toBeGreaterThanOrEqual(44);
          await expect(action).toHaveAttribute(
            "data-tooltip",
            /Sửa|Lưu trữ|Khôi phục/,
          );
        }
        const row = table
          .getByRole("row")
          .filter({ hasText: "Khoản tiết kiệm đã lưu trữ" });
        await expect(row).toContainText("Đã lưu trữ");
        await expect(
          row.getByRole("button", {
            name: "Khôi phục Khoản tiết kiệm đã lưu trữ",
            exact: true,
          }),
        ).toBeVisible();
      }
    }
  }
  await page.getByRole("tab", { name: "Khoản tiết kiệm", exact: true }).click();
  for (const action of [
    "Khôi phục Khoản tiết kiệm đã lưu trữ",
    `Lưu trữ ${longName}`,
  ]) {
    const button = page.getByRole("button", { name: action, exact: true });
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.locator(".expense-dialog[open]:not([inert])"),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  }
  await page.getByRole("tab", { name: "Giao dịch", exact: true }).click();
  const picker = page
    .locator(".savings-ledger")
    .getByRole("button", { name: /cột/i });
  await picker.click();
  await page
    .getByRole("checkbox", { name: "Hiện cột Ngày", exact: true })
    .uncheck();
  await page.keyboard.press("Escape");
  await expect(
    monthlyTable.getByRole("columnheader", { name: "Ngày", exact: true }),
  ).toHaveCount(0);
  await expect(
    monthlyTable.getByRole("button", {
      name: `Sửa giao dịch ${first}`,
      exact: true,
    }),
  ).toBeVisible();
  await page.reload();
  await selectMonthYear(page, "Tháng đang xem", month);
  await page.getByRole("tab", { name: "Giao dịch", exact: true }).click();
  await expect(monthlyTable.getByRole("row")).toHaveCount(4);
  await expect(
    monthlyTable.getByRole("columnheader", { name: "Ngày", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("tab", { name: "Khoản tiết kiệm", exact: true }).click();
  await page.evaluate(() => localStorage.setItem("fm-locale", "en"));
  await page
    .context()
    .addCookies([
      { name: "fm-locale", value: "en", url: process.env.TEST_BASE_URL! },
    ]);
  await page.reload();
  await page.getByRole("tab", { name: "Category", exact: true }).click();
  await expect(
    page.getByRole("table", { name: "Category", exact: true }),
  ).toContainText("Archived");
  expect(errors).toEqual([]);
});
const today = savingsClock().today,
  year = Number(today.slice(0, 4)) - 1,
  month = `${year}-12`,
  day = `${month}-01`;
test("login waits for hydration under delayed JavaScript before accepting input", async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/\/_next\/static\/.*\.js(?:\?.*)?$/, async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto("/login?next=/savings", { waitUntil: "commit" });
    await expect(page.getByLabel("Email", { exact: true })).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Gửi mã đăng nhập", exact: true }),
    ).toBeDisabled();
    await expect(page).toHaveURL(/\/login\?next=\/savings$/);
  } finally {
    release();
  }
  await expect(page.getByLabel("Email", { exact: true })).toBeEnabled();
  await page
    .getByLabel("Email", { exact: true })
    .fill(`${randomUUID()}@example.test`);
  await page
    .getByRole("button", { name: "Gửi mã đăng nhập", exact: true })
    .click();
  await expect(page.getByLabel("Mã xác nhận", { exact: true })).toBeVisible();
});
async function login(page: Page) {
  await page.goto("/login?next=/savings");
  await page
    .getByLabel("Email", { exact: true })
    .fill(`${randomUUID()}@example.test`);
  await page
    .getByRole("button", { name: "Gửi mã đăng nhập", exact: true })
    .click();
  await enterTestLoginCode(page);
  await expect(page).toHaveURL(/\/savings$/);
  await expect(
    page.getByRole("button", { name: "Thêm khoản tiết kiệm", exact: true }),
  ).toBeVisible();
}
async function view(page: Page): Promise<SavingsView> {
  const r = await page.request.get("/api/v1/savings");
  expect(r.ok()).toBe(true);
  return r.json();
}
async function command(page: Page, action: unknown, version?: number) {
  const v = version ?? (await view(page)).book?.version ?? 0;
  return page.request.post("/api/v1/savings/commands", {
    headers: { origin: process.env.TEST_BASE_URL! },
    data: { id: randomUUID(), expectedVersion: v, action },
  });
}
async function save(page: Page) {
  // New categories and this month's cash save directly; the rest is compared.
  const direct = page
    .getByRole("dialog")
    .getByRole("button", { name: "Lưu", exact: true });
  await expect(
    direct.or(
      page
        .getByRole("dialog")
        .getByRole("button", { name: "Xem trước thay đổi", exact: true }),
    ),
  ).toBeVisible();
  if (await direct.isVisible()) await direct.click();
  else {
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Xem trước thay đổi", exact: true })
      .click();
    await expect(
      page.getByRole("region", { name: "Xem trước thay đổi", exact: true }),
    ).toBeVisible();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Xác nhận lưu", exact: true })
      .click();
  }
  await expect(page.getByRole("dialog")).toBeHidden();
}
async function category(page: Page, name: string, kind = "cash") {
  // On phones adding another one sits in the closed "Thao tác khác" menu.
  const more = page.getByRole("button", { name: "Thao tác khác", exact: true });
  const add = page.getByRole("button", {
    name: "Thêm khoản tiết kiệm",
    exact: true,
  });
  await expect(add.or(more).first()).toBeVisible();
  if (!(await add.isVisible())) await more.click();
  await page
    .getByRole("button", { name: "Thêm khoản tiết kiệm", exact: true })
    .click();
  await page.getByLabel("Tên khoản tiết kiệm", { exact: true }).fill(name);
  await selectMonthYear(page, "Tháng bắt đầu", month);
  await page.getByLabel("Loại tài sản", { exact: true }).selectOption(kind);
  if (kind === "gold")
    await page.getByLabel("Đơn vị vàng", { exact: true }).selectOption("chỉ");
  await save(page);
}
async function openTx(page: Page, kind: string, categoryName?: string) {
  await page
    .getByRole("button", { name: "Ghi giao dịch", exact: true })
    .click();
  if (categoryName)
    await page
      .getByRole("dialog")
      .getByLabel("Khoản tiết kiệm", { exact: true })
      .selectOption({ label: categoryName });
  await page.getByLabel("Loại giao dịch", { exact: true }).selectOption(kind);
  await page.getByLabel("Ngày giao dịch", { exact: true }).fill(day);
}

test("gold price labels follow the category unit in Vietnamese and English", async ({
  page,
}) => {
  await login(page);
  const categories = [
    { id: randomUUID(), name: "Vàng theo chỉ", unit: "chỉ" },
    { id: randomUUID(), name: "Vàng theo lượng", unit: "lượng/cây" },
  ];
  for (const c of categories) {
    const r = await command(page, {
      type: "createCategory",
      ...c,
      kind: "gold",
      start: month,
    });
    expect(r.ok(), await r.text()).toBe(true);
  }
  for (const locale of ["vi", "en"]) {
    await page.goto("/");
    await page.locator(".public-language select").selectOption(locale);
    await page.goto("/savings");
    await page
      .getByRole("button", {
        name: locale === "vi" ? "Ghi giao dịch" : "Record transaction",
        exact: true,
      })
      .click();
    const dialog = page.locator(".expense-dialog[open]:not([inert])");
    for (const c of categories) {
      await dialog
        .getByLabel(locale === "vi" ? "Khoản tiết kiệm" : "Category", {
          exact: true,
        })
        .selectOption(c.id);
      await dialog
        .getByLabel(locale === "vi" ? "Loại giao dịch" : "Transaction type", {
          exact: true,
        })
        .selectOption("openingGold");
      const unit =
        locale === "vi" ? c.unit : c.unit === "chỉ" ? "chi" : "luong/tael";
      const label =
        locale === "vi"
          ? `Giá bán lại dự kiến (VND/${unit})`
          : `Estimated resale price (VND/${unit})`;
      await expect(dialog.getByLabel(label, { exact: true })).toBeVisible();
      await expect(dialog.locator("#savings-help-unitPrice")).toContainText(
        `1 ${unit}`,
      );
    }
  }
});
test("transaction dialog picks the category first and explains each type", async ({
  page,
}) => {
  // Positions are compared below, so the form must not still be sliding in.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await login(page);
  await category(page, "Ví chọn trước");
  await category(page, "Sổ chọn sau", "deposit");
  await category(page, "Vàng chọn sau", "gold");
  await page
    .getByRole("button", { name: "Ghi giao dịch", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  const categorySelect = dialog.getByLabel("Khoản tiết kiệm", { exact: true });
  const kind = dialog.getByLabel("Loại giao dịch", { exact: true });
  const hint = dialog.locator("#savings-help-transactionKind");
  const kinds = () =>
    kind
      .locator("option")
      .evaluateAll((options) =>
        options.map((o) => (o as HTMLOptionElement).value),
      );

  await categorySelect.selectOption({ label: "Ví chọn trước" });
  const categoryBox = (await categorySelect.boundingBox())!;
  const kindBox = (await kind.boundingBox())!;
  expect(categoryBox.y + categoryBox.height).toBeLessThanOrEqual(kindBox.y);
  expect((await hint.boundingBox())!.y).toBeGreaterThanOrEqual(
    kindBox.y + kindBox.height,
  );
  expect(await kinds()).toEqual([
    "openingCash",
    "deposit",
    "withdraw",
    "transfer",
    "fee",
  ]);
  // Nothing recorded yet, so the first entry is what the category holds now.
  await expect(kind).toHaveValue("openingCash");
  await kind.selectOption("deposit");
  await expect(hint).toHaveText("Đưa tiền từ bên ngoài Tiết kiệm vào ví này.");
  await expect(kind).toHaveAttribute(
    "aria-describedby",
    "savings-help-transactionKind",
  );
  await kind.selectOption("fee");
  await expect(hint).toHaveText("Khoản phí bị trừ thẳng vào ví này.");

  await categorySelect.selectOption({ label: "Sổ chọn sau" });
  expect(await kinds()).toEqual([
    "openingDeposit",
    "openDeposit",
    "withdrawDeposit",
    "interest",
    "rollover",
  ]);
  await expect(kind).toHaveValue("openingDeposit");

  await categorySelect.selectOption({ label: "Vàng chọn sau" });
  expect(await kinds()).toEqual(["openingGold", "buyGold", "sellGold"]);
  await expect(kind).toHaveValue("openingGold");
  await kind.selectOption("buyGold");
  await expect(hint).toContainText("Mua thêm vàng");
  await expect(categorySelect.locator("option")).toHaveCount(4);

  // Each required mark shares the last line of its label text.
  const markOffsets = await dialog
    .locator("label:has(> .required-mark)")
    .evaluateAll((labels) =>
      labels.map((label) => {
        const range = document.createRange();
        range.selectNode(label.firstChild!);
        const text = [...range.getClientRects()].at(-1)!;
        const mark = label
          .querySelector(".required-mark")!
          .getBoundingClientRect();
        return Math.abs(mark.top - text.top);
      }),
    );
  expect(markOffsets.length).toBeGreaterThan(3);
  expect(Math.max(...markOffsets)).toBeLessThan(6);
});
test("savings schema validation keeps oversized amounts out of technical toasts", async ({
  page,
}) => {
  await login(page);
  await category(page, "Ví kiểm tra số tiền");
  await openTx(page, "deposit");
  const dialog = page.getByRole("dialog");
  const amount = dialog.getByLabel("Số tiền (VND)", { exact: true });
  await amount.fill("1234567890123456789012345");
  await dialog
    .getByRole("button", { name: "Xem trước thay đổi", exact: true })
    .click();
  await expect(amount).toHaveAttribute("aria-invalid", "true");
  await expect(amount).toBeFocused();
  // Input problems stay beside the fields and in the summary, never in a
  // floating message.
  await expect(dialog.locator('[data-toast-kind="error"]')).toHaveCount(0);
  await expect(dialog).toContainText("Kiểm tra các trường được đánh dấu.");
  await expect(dialog).not.toContainText(
    /invalid_format|"pattern"|"origin"|"path"/,
  );
  await expect(amount).toHaveValue("1234567890123456789012345");
});

test("savings chart tooltips show hovered data, preserve keyboard focus and mask money", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await login(page);
  let cash = "";
  for (const [i, amount] of [
    "6000000",
    "2000000",
    "1000000",
    "500000",
    "300000",
    "200000",
  ].entries()) {
    const id = randomUUID();
    if (!i) cash = id;
    expect(
      (
        await command(page, {
          type: "createCategory",
          id,
          name: `Ví ${i + 1}`,
          kind: "cash",
          start: month,
        })
      ).ok(),
    ).toBe(true);
    expect(
      (
        await command(page, {
          type: "postTransaction",
          transaction: {
            id: randomUUID(),
            kind: "openingCash",
            categoryId: id,
            date: day,
            amount,
          },
        })
      ).ok(),
    ).toBe(true);
  }
  for (const [kind, amount] of [
    ["deposit", "2000000"],
    ["withdraw", "1000000"],
  ]) {
    expect(
      (
        await command(page, {
          type: "postTransaction",
          transaction: {
            id: randomUUID(),
            kind,
            categoryId: cash,
            date: day,
            amount,
          },
        })
      ).ok(),
    ).toBe(true);
  }
  await page.reload();
  await selectMonthYear(page, "Tháng đang xem", month);
  const point = page
    .locator(".savings-chart-mark")
    .filter({ has: page.locator(".savings-point") })
    .last();
  const tooltip = page.getByRole("tooltip");
  await expect(point).toHaveAttribute(
    "aria-label",
    // Months read as words ("Tháng 12/2025"), never as "2025-12".
    new RegExp(
      `Tháng ${Number(month.slice(5))}/${month.slice(0, 4)}.*11.000.000`,
    ),
  );
  if (info.project.use.hasTouch) await point.tap();
  else await point.click();
  await expect(tooltip).toContainText("Tài sản cuối tháng");
  await expect(tooltip).toContainText("11.000.000 ₫");
  await page.locator(".savings-chart-grid").screenshot({
    path: `artifacts/savings-point-tooltip-${info.project.name}.png`,
  });
  expect(await point.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe(
    "none",
  );
  expect(await point.boundingBox().then((box) => box!.height)).toBeLessThan(50);
  await page.keyboard.press("Escape");
  await expect(tooltip).toHaveCount(0);

  // Real keyboard entry retains a small focus ring around the point.
  await page.getByLabel("Biểu đồ", { exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(page.locator(".savings-chart-mark").first()).toBeFocused();
  await expect(tooltip).toBeVisible();
  expect(
    await page
      .locator(".savings-chart-mark")
      .first()
      .locator(".savings-point-focus")
      .evaluate((el) => getComputedStyle(el).opacity),
  ).toBe("1");
  await page.keyboard.press("Escape");

  await page.getByLabel("Biểu đồ", { exact: true }).selectOption("flow");
  const inflow = page
    .locator(".savings-chart-mark")
    .filter({ has: page.locator(".savings-point") })
    .last();
  const outflow = page
    .locator(".savings-chart-mark")
    .filter({ has: page.locator(".savings-outflow") })
    .last();
  if (info.project.use.hasTouch) await inflow.tap();
  else await inflow.hover();
  await expect(tooltip).toContainText("Nạp bên ngoài");
  await expect(tooltip).toContainText("2.000.000 ₫");
  await outflow.click();
  await expect(tooltip).toContainText("Rút bên ngoài");
  await expect(tooltip).toContainText("1.000.000 ₫");
  await page.getByLabel("Biểu đồ", { exact: true }).selectOption("assets");
  await expect(tooltip).toHaveCount(0);

  // Hover actual painted arcs; checking every slice also catches SVG hit-test overlap.
  const ring = page.locator(".savings-composition svg");
  await ring.scrollIntoViewIfNeeded();
  const box = (await ring.boundingBox())!;
  const slices = page.locator(".savings-chart-slice");
  let startPercent = 0;
  for (let i = 0; i < (await slices.count()); i++) {
    const slice = slices.nth(i);
    const percent = Number(
      (await slice.getAttribute("stroke-dasharray"))!.split(" ")[0],
    );
    const angle = ((startPercent + percent / 2) * Math.PI) / 50 - Math.PI / 2;
    await page.mouse.move(
      box.x + (box.width * (110 + 80 * Math.cos(angle))) / 220,
      box.y + (box.height * (110 + 80 * Math.sin(angle))) / 220,
    );
    await expect(tooltip).toContainText(
      (await slice.getAttribute("aria-label"))!.split(":")[0],
    );
    startPercent += percent;
  }
  await expect(tooltip).toContainText("Khác");
  await expect(tooltip).toContainText("500.000 ₫");
  await page.locator(".savings-chart-grid").screenshot({
    path: `artifacts/savings-allocation-tooltip-${info.project.name}.png`,
  });
  await page.keyboard.press("Escape");
  // Escape also works after a mouse hover when focus remains elsewhere.
  await expect(tooltip).toHaveCount(0);

  const legend = page.locator(".savings-chart-legend-item").first();
  await legend.click();
  await expect(tooltip).toContainText("Ví 1");
  await expect(tooltip).toContainText("7.000.000 ₫");
  await page.getByRole("button", { name: "Ẩn số tiền", exact: true }).click();
  await legend.click();
  await expect(tooltip).toContainText("•••••• ₫");
  await expect(tooltip).not.toContainText("7.000.000");
  await expect(slices.first()).not.toHaveAttribute("aria-label", /7\.000\.000/);
  await expect(tooltip).toContainText("%");
  await page.getByLabel("Phân bố theo", { exact: true }).selectOption("kind");
  await expect(tooltip).toHaveCount(0);
  await page.locator(".savings-chart-legend-item").first().click();
  await expect(tooltip).toContainText("Tiền / ví");
  await expect(tooltip).toContainText("100%");

  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.screenshot({
    path: `artifacts/savings-chart-tooltip-${info.project.name}.png`,
    fullPage: true,
  });
  // A full-page Chromium screenshot can resize the viewport and dismiss the tooltip.
  await page.locator(".savings-chart-legend-item").first().click();
  await expect(tooltip).toContainText("100%");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const tooltipBox = (await tooltip.boundingBox())!;
  expect(tooltipBox.x).toBeGreaterThanOrEqual(0);
  expect(tooltipBox.x + tooltipBox.width).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  );
  for (const width of [320, 844]) {
    await page.setViewportSize({ width, height: width === 320 ? 740 : 390 });
    const item = page.locator(".savings-chart-legend-item").first();
    if (info.project.use.hasTouch) await item.tap();
    else await item.click();
    await expect(tooltip).toContainText("100%");
    const bounds = (await tooltip.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (width === 320)
      await page.screenshot({
        path: `artifacts/savings-chart-320-${info.project.name}.png`,
        fullPage: true,
      });
  }

  // Full Reports uses the same interactions, including a future-month placeholder.
  await page.getByRole("tab", { name: "Báo cáo", exact: true }).click();
  await page.getByLabel("Từ ngày", { exact: true }).fill(day);
  await page.getByLabel("Đến ngày", { exact: true }).fill(`${year + 2}-01-31`);
  const future = page.locator(".savings-chart-mark").last();
  await future.focus();
  await expect(tooltip).toContainText("Chưa phát sinh");
  await expect(tooltip).not.toContainText("0 ₫");
  expect(errors).toEqual([]);
});
test("savings UI CRUD, gold sale, reports, exports and responsive privacy", async ({
  page,
}, info) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await login(page);
  await category(page, "Ví tích lũy");
  await category(page, "Vàng giữ lâu", "gold");
  await selectMonthYear(page, "Tháng đang xem", month);
  await expect(page.locator(".savings-toolbar .status-badge")).toContainText(
    "Chưa chốt",
  );
  await openTx(page, "openingGold", "Vàng giữ lâu");
  await expect(page.getByLabel("Giá vốn mở đầu (VND)")).toHaveAttribute(
    "aria-describedby",
    /savings-help-amount/,
  );
  await expect(page.locator("#savings-help-amount")).toContainText("7 chỉ");
  await expect(
    page.getByLabel("Giá bán lại dự kiến (VND/chỉ)"),
  ).toHaveAttribute("aria-describedby", /savings-help-unitPrice/);
  await expect(page.locator("#savings-help-unitPrice")).toContainText(
    "bán 1 chỉ",
  );
  await page.getByLabel("Giá vốn mở đầu (VND)").fill("100000000");
  await page.getByLabel("Số lượng (chỉ)").fill("1");
  await page.getByLabel("Giá bán lại dự kiến (VND/chỉ)").fill("100000000");
  await save(page);
  await page
    .getByRole("button", { name: "Chi tiết Vàng giữ lâu", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("100.000.000 ₫");
  await page.getByRole("button", { name: "Đóng", exact: true }).click();
  await openTx(page, "sellGold", "Vàng giữ lâu");
  await page.getByLabel("Giá bán (VND/chỉ)").fill("130000000");
  await page.getByLabel("Phí (VND)", { exact: true }).fill("1000000");
  const v = await view(page);
  const cash = v.book!.categories.find((c) => c.kind === "cash")!;
  await page.getByLabel("Ví nhận tiền", { exact: true }).selectOption(cash.id);
  await page.getByLabel("Tổng lượng muốn bán (để gợi ý)").fill("0,5");
  await page
    .getByRole("button", { name: "Gợi ý theo đợt cũ nhất", exact: true })
    .click();
  await expect(page.getByLabel(/Lượng bán đợt/)).toHaveValue("0,5");
  await page
    .getByRole("button", { name: "Xem trước thay đổi", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Xem trước thay đổi", exact: true }),
  ).toContainText("14.000.000 ₫");
  await page.getByRole("button", { name: "Xác nhận lưu", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  expect((await view(page)).state.effects.at(-1)?.net).toBe("64000000");
  await page.getByRole("tab", { name: "Báo cáo", exact: true }).click();
  await page.getByLabel("Từ ngày", { exact: true }).fill(day);
  await page.getByLabel("Đến ngày", { exact: true }).fill(`${year + 1}-01-31`);
  await expect(
    page.getByRole("region", {
      name: "Tài sản theo khoản tiết kiệm",
      exact: true,
    }),
  ).toContainText("114.000.000 ₫");
  await page.getByLabel("Biểu đồ", { exact: true }).selectOption("flow");
  await page.getByLabel("Phân bố theo", { exact: true }).selectOption("kind");
  const csvPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Xuất bảng dữ liệu", exact: true })
    .click();
  const csv = await readFile((await (await csvPromise).path())!, "utf8");
  expect(csv).toContain("64000000");
  expect(csv).toContain("50000000");
  await expect(
    page.getByRole("button", { name: "Sao lưu JSON", exact: true }),
  ).toHaveCount(0);
  const backup = await (
    await page.request.get("/api/v1/savings/backup")
  ).json();
  expect(backup.book.revisions).toHaveLength(2);
  await (await workspaceAction(page, "Cập nhật giá vàng")).click();
  await page.getByLabel("Ngày giá", { exact: true }).fill(day);
  await page
    .getByLabel("Giá bán lại dự kiến (VND/chỉ)", { exact: true })
    .fill("130000000");
  await save(page);
  expect(
    (await view(page)).state.positions.find((p) => p.kind === "gold")?.value,
  ).toBe("65000000");
  await page.getByRole("button", { name: "Ẩn số tiền", exact: true }).click();
  await expect(page.locator(".savings-table").first()).not.toContainText("0.5");
  await expect(page.locator(".savings-table").first()).not.toContainText(
    "64.000.000",
  );
  await expect(page.locator(".savings-metrics")).toContainText("••••••");
  await page
    .getByRole("button", { name: "Ghi giao dịch", exact: true })
    .click();
  await expect(
    page.getByLabel("Số tiền (VND)", { exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Hiện tiền trong cửa sổ này", exact: true })
    .click();
  await expect(page.getByLabel("Số tiền (VND)", { exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Đóng", exact: true }).click();
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
  await page.screenshot({
    path: `artifacts/savings-${info.project.name}.png`,
    fullPage: true,
  });
});
test("deposits, atomic rollover, monthly locks, archive and historical reporting", async ({
  page,
}) => {
  test.setTimeout(120000);
  await login(page);
  await category(page, "Tiền mặt");
  await category(page, "Sổ ngân hàng", "deposit");
  const v = await view(page),
    cash = v.book!.categories.find((c) => c.kind === "cash")!,
    bank = v.book!.categories.find((c) => c.kind === "deposit")!,
    contract = randomUUID();
  expect(
    (
      await command(page, {
        type: "postTransaction",
        transaction: {
          id: contract,
          kind: "openingDeposit",
          categoryId: bank.id,
          date: day,
          name: "Sổ một",
          maturity: `${year + 1}-01-01`,
          amount: "100000000",
        },
      })
    ).ok(),
  ).toBe(true);
  expect(
    (
      await command(page, {
        type: "postTransaction",
        transaction: {
          id: randomUUID(),
          kind: "rollover",
          categoryId: bank.id,
          date: `${year + 1}-01-01`,
          contractId: contract,
          name: "Sổ hai",
          maturity: today,
          interest: "1000000",
          reinvestInterest: "500000",
          cashCategoryId: cash.id,
        },
      })
    ).ok(),
  ).toBe(true);
  expect((await command(page, { type: "closeMonth", month })).ok()).toBe(true);
  const locked = await command(page, {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      kind: "deposit",
      categoryId: cash.id,
      date: day,
      amount: "1",
    },
  });
  expect(locked.status()).toBe(409);
  await selectMonthYear(page, "Tháng đang xem", month);
  await (await workspaceAction(page, "Tải lại")).click();
  // On phones the options menu closes after "Tải lại"; open it again.
  const reopen = await workspaceAction(page, "Mở lại tháng");
  await expect(reopen).toBeVisible();
  await reopen.click();
  await page.getByLabel("Lý do thay đổi").fill("Đối soát lại");
  await save(page);
  await page.getByRole("tab", { name: "Khoản tiết kiệm", exact: true }).click();
  await page
    .getByRole("button", { name: "Lưu trữ Sổ ngân hàng", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Xem trước thay đổi", exact: true })
    .click();
  await expect(
    page.getByRole("dialog").locator(".expense-error"),
  ).toContainText("hết tài sản");
  await page.getByRole("button", { name: "Đóng", exact: true }).click();
  const report = await page.request.get(
    `/api/v1/savings/reports?from=${day}&to=${today}`,
  );
  expect(report.ok()).toBe(true);
  expect((await report.json()).after.total).toBe("101000000");
});
test("savings API auth, invalid input, origin, private responses and draft recovery", async ({
  page,
}) => {
  test.setTimeout(120000);
  expect((await page.request.get("/api/v1/savings")).status()).toBe(401);
  await login(page);
  await category(page, "Ví kiểm thử");
  const v = await view(page),
    id = v.book!.categories[0].id;
  const invalid = await command(page, {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      kind: "deposit",
      categoryId: id,
      date: "2027-02-30",
      amount: "1",
    },
  });
  expect(invalid.status()).toBe(422);
  const wrong = await page.request.post("/api/v1/savings/commands", {
    headers: { origin: "https://other.example" },
    data: {},
  });
  expect(wrong.status()).toBe(403);
  expect(
    (await page.request.get("/api/v1/savings")).headers()["cache-control"],
  ).toBe("private, no-store");
  await openTx(page, "deposit");
  await page.getByLabel("Số tiền (VND)", { exact: true }).fill("12345");
  // A deposit dated in an earlier month is still compared before saving.
  await page.route("**/api/v1/savings/preview", (r) => r.abort());
  await page
    .getByRole("button", { name: "Xem trước thay đổi", exact: true })
    .click();
  await expect(
    page.getByRole("dialog").locator(".expense-error"),
  ).toContainText("Mất kết nối");
  await expect(page.getByLabel("Số tiền (VND)", { exact: true })).toHaveValue(
    "12345",
  );
  await page.unroute("**/api/v1/savings/preview");
  expect(
    (
      await command(page, {
        type: "postTransaction",
        transaction: {
          id: randomUUID(),
          kind: "deposit",
          categoryId: id,
          date: day,
          amount: "1",
        },
      })
    ).ok(),
  ).toBe(true);
  await page
    .getByRole("button", { name: "Xem trước thay đổi", exact: true })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Tải dữ liệu mới, giữ nội dung nhập",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "Tải dữ liệu mới, giữ nội dung nhập",
      exact: true,
    })
    .click();
  await expect(page.getByLabel("Số tiền (VND)", { exact: true })).toHaveValue(
    "12345",
  );
  await save(page);
  expect((await view(page)).state.total).toBe("12346");
});

test("lost commit response retries once; empty categories archive and restore with effective names", async ({
  page,
}) => {
  test.setTimeout(120000);
  await login(page);
  await category(page, "Ví gốc");
  await openTx(page, "deposit");
  await page.getByLabel("Số tiền (VND)", { exact: true }).fill("100");
  await page
    .getByRole("button", { name: "Xem trước thay đổi", exact: true })
    .click();
  let lost = false;
  await page.route("**/api/v1/savings/commands*", async (route) => {
    const response = await route.fetch();
    if (!lost) {
      lost = true;
      await route.abort("failed");
    } else await route.fulfill({ response });
  });
  await page.getByRole("button", { name: "Xác nhận lưu", exact: true }).click();
  await expect(
    page.getByRole("dialog").locator(".dialog-notice"),
  ).toContainText("Chưa xác nhận kết quả lưu");
  await page.getByRole("button", { name: "Xác nhận lưu", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.unroute("**/api/v1/savings/commands*");
  let v = await view(page);
  expect(v.state.total).toBe("100");
  expect(v.book!.revisions).toHaveLength(1);
  expect(
    (
      await command(page, {
        type: "postTransaction",
        transaction: {
          id: randomUUID(),
          kind: "withdraw",
          categoryId: v.book!.categories[0].id,
          date: day,
          amount: "100",
        },
      })
    ).ok(),
  ).toBe(true);
  await (await workspaceAction(page, "Tải lại")).click();
  await page.getByRole("tab", { name: "Khoản tiết kiệm", exact: true }).click();
  await page
    .getByRole("button", { name: "Lưu trữ Ví gốc", exact: true })
    .click();
  await selectMonthYear(page, "Tháng hiệu lực", today.slice(0, 7));
  await save(page);
  await expect(
    page.getByRole("button", { name: "Khôi phục Ví gốc", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Khôi phục Ví gốc", exact: true })
    .click();
  await save(page);
  await page
    .getByRole("button", { name: "Sửa khoản tiết kiệm Ví gốc", exact: true })
    .click();
  await page
    .getByLabel("Tên khoản tiết kiệm", { exact: true })
    .fill("Ví đổi tên");
  await save(page);
  await expect(
    page.getByRole("heading", { name: "Ví đổi tên", exact: true }),
  ).toBeVisible();
  v = await view(page);
  expect(v.book!.revisions).toHaveLength(2);
  const history = await page.request.get(`/api/v1/savings?month=${month}`);
  expect((await history.json()).state.positions[0].name).toBe("Ví gốc");
});
