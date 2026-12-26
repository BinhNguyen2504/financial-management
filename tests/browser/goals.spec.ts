import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { vietnamClock } from "../../src/domain/shared/clock";
import type { GoalView } from "../../src/domain/goals/engine";
import { visualThemeKeys } from "../../src/components/visual-theme";
import { openFilters } from "./helpers/filters";
import { enterTestLoginCode } from "./helpers/test-email-login";
const clock = vietnamClock();
async function login(page: Page) {
  await page.goto("/login?next=/goals");
  await page
    .getByLabel("Email", { exact: true })
    .fill(`${randomUUID()}@example.test`);
  await page
    .getByRole("button", { name: "Gửi mã đăng nhập", exact: true })
    .click();
  await enterTestLoginCode(page);
  await expect(page).toHaveURL(/\/goals$/);
  await expect(
    page
      .locator(".goal-empty")
      .getByRole("button", { name: "Tạo mục tiêu", exact: true }),
  ).toBeVisible();
}
async function view(page: Page): Promise<GoalView> {
  const r = await page.request.get("/api/v1/goals");
  expect(r.ok(), await r.text()).toBe(true);
  return r.json();
}
async function command(page: Page, action: unknown) {
  const v = await view(page),
    r = await page.request.post("/api/v1/goals/commands", {
      headers: {
        origin: process.env.TEST_BASE_URL!,
        "X-Data-Generation": String(v.dataGeneration ?? 0),
      },
      data: {
        id: randomUUID(),
        expectedVersion: v.book?.version ?? 0,
        expectedSources: v.sources.versions,
        action,
      },
    });
  expect(r.ok(), await r.text()).toBe(true);
  return r.json();
}
async function save(page: Page) {
  const titleId = await page
    .getByRole("dialog")
    .last()
    .getAttribute("aria-labelledby");
  const d = page.locator(
    "dialog[aria-labelledby=" + JSON.stringify(titleId) + "]",
  );
  // A new goal or a new order saves directly; other changes are compared first.
  const direct = d.getByRole("button", { name: "Lưu", exact: true });
  await expect(
    direct.or(
      d.getByRole("button", { name: "Xem trước thay đổi", exact: true }),
    ),
  ).toBeVisible();
  if (await direct.isVisible()) await direct.click();
  else {
    await d
      .getByRole("button", { name: "Xem trước thay đổi", exact: true })
      .click();
    await expect(
      d.getByRole("region", { name: "Xem trước thay đổi", exact: true }),
    ).toBeVisible();
    await d.getByRole("button", { name: "Xác nhận lưu", exact: true }).click();
  }
  await expect(d).toBeHidden();
}
async function create(page: Page, name = "Mua xe") {
  await page.getByRole("button", { name: "Tạo mục tiêu", exact: true }).click();
  const d = page.getByRole("dialog").last();
  await d.getByLabel("Tên mục tiêu", { exact: true }).fill(name);
  await d.getByLabel("Số tiền đích (VND)", { exact: true }).fill("100000000");
  return d;
}
async function savings(page: Page, action: unknown) {
  const v = await (await page.request.get("/api/v1/savings")).json(),
    r = await page.request.post("/api/v1/savings/commands", {
      headers: { origin: process.env.TEST_BASE_URL! },
      data: { id: randomUUID(), expectedVersion: v.book?.version ?? 0, action },
    });
  expect(r.ok(), await r.text()).toBe(true);
}
test("offers one investment portfolio with assets plus all owned cash and saves that total", async ({
  page,
}) => {
  await login(page);
  const asset = randomUUID(),
    wallet = randomUUID();
  async function investment(action: unknown) {
    const v = await (await page.request.get("/api/v1/investments")).json();
    const r = await page.request.post("/api/v1/investments/commands", {
      headers: { origin: process.env.TEST_BASE_URL! },
      data: { id: randomUUID(), expectedVersion: v.book?.version ?? 0, action },
    });
    expect(r.ok(), await r.text()).toBe(true);
  }
  await investment({
    type: "createCategory",
    id: asset,
    walletId: wallet,
    kind: "investment",
    name: "Quỹ cổ phiếu",
    start: clock.today,
  });
  await investment({
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      kind: "openingCash",
      categoryId: wallet,
      date: clock.today,
      amount: "10000000",
    },
  });
  await investment({
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      kind: "buy",
      categoryId: asset,
      cashCategoryId: wallet,
      date: clock.today,
      amount: "7000000",
      value: "8000000",
    },
  });
  await page.reload();
  const d = await create(page);
  await d
    .getByRole("combobox", { name: "Cách ghi nhận", exact: true })
    .selectOption("linked");
  const source = d.locator(".goal-source");
  await expect(source).toHaveCount(1);
  await expect(source).toContainText("Quỹ cổ phiếu");
  await expect(source).toContainText("11.000.000");
  await d.getByRole("checkbox", { name: /Quỹ cổ phiếu/ }).check();
  await d.getByLabel("Tỷ lệ (%)", { exact: true }).fill("40");
  await page.screenshot({
    path: `artifacts/goal-portfolio-source-${test.info().project.name}.png`,
    fullPage: true,
  });
  await d.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(d).toBeHidden();
  let v = await view(page);
  expect(v.states[0].current).toBe("4400000");
  expect(v.book!.goals[0].links).toEqual([
    { kind: "investments", sourceId: asset, scope: "portfolio", share: 4000 },
  ]);
  await investment({
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      kind: "sell",
      categoryId: asset,
      cashCategoryId: wallet,
      date: clock.today,
      amount: "8000000",
      cost: "7000000",
      value: "0",
    },
  });
  v = await view(page);
  expect(v.states[0].current).toBe("4400000");
  await page.reload();
  await page
    .getByRole("button", { name: "Xem mục tiêu Mua xe", exact: true })
    .click();
  await page.getByRole("tab", { name: "Nguồn liên kết", exact: true }).click();
  await expect(page.locator(".goal-sources-detail .goal-source")).toHaveCount(
    1,
  );
  await page.screenshot({
    path: `artifacts/goal-portfolio-${test.info().project.name}.png`,
    fullPage: true,
  });
});
test("creates a ledger only on save and records exact contributions", async ({
  page,
}) => {
  await login(page);
  const d = await create(page);
  expect((await view(page)).book).toBeNull();
  await d.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(d).toBeHidden();
  expect((await view(page)).book).not.toBeNull();
  await page
    .getByRole("button", { name: "Xem mục tiêu Mua xe", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Ghi giao dịch", exact: true })
    .click();
  const editor = page.getByRole("dialog").last();
  await editor.getByLabel("Số tiền (VND)", { exact: true }).fill("40000000");
  await save(page);
  expect((await view(page)).states[0].balance).toBe("40000000");
  await expect(page.getByRole("dialog").first()).toContainText("40.000.000");
  await page
    .getByRole("dialog")
    .first()
    .getByRole("button", { name: "Đóng", exact: true })
    .last()
    .click();
  await expect(page.locator(".goal-card")).toContainText("40%");
});
test("links a source with a share and retains draft when the source changes before saving", async ({
  page,
}) => {
  await login(page);
  const source = randomUUID();
  await savings(page, {
    type: "createCategory",
    id: source,
    start: clock.today.slice(0, 7),
    kind: "cash",
    name: "Tiền mua xe",
    unit: null,
  });
  await savings(page, {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      kind: "deposit",
      categoryId: source,
      date: clock.today,
      amount: "100000000",
    },
  });
  await page.reload();
  const d = await create(page);
  await d
    .getByRole("combobox", { name: "Cách ghi nhận", exact: true })
    .selectOption("linked");
  await d.getByRole("checkbox", { name: /Tiền mua xe/ }).check();
  await d.getByLabel("Tỷ lệ (%)", { exact: true }).fill("40");
  await savings(page, {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      kind: "deposit",
      categoryId: source,
      date: clock.today,
      amount: "100",
    },
  });
  await d.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(d.getByRole("alert")).toContainText("Nguồn tiền đã thay đổi");
  await d.getByRole("button", { name: "Tải dữ liệu mới", exact: true }).click();
  await expect(d.getByLabel("Tên mục tiêu", { exact: true })).toHaveValue(
    "Mua xe",
  );
  await save(page);
  expect((await view(page)).states[0].current).toBe("40000040");
});
test("retains a completion milestone while withdrawing the separate balance, then archives", async ({
  page,
}) => {
  await login(page);
  const d = await create(page);
  await d.getByLabel("Số tiền đích (VND)", { exact: true }).fill("100");
  await save(page);
  const g = (await view(page)).book!.goals[0];
  await command(page, {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      goalId: g.id,
      kind: "deposit",
      amount: "100",
      toGoalId: null,
      occurredAt: new Date().toISOString(),
      note: "",
    },
  });
  await page.reload();
  await page
    .getByRole("button", { name: "Xem mục tiêu Mua xe", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Xác nhận hoàn thành", exact: true })
    .click();
  await save(page);
  await expect(
    page
      .getByRole("dialog")
      .first()
      .getByRole("button", { name: "Lưu trữ", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Ghi giao dịch", exact: true })
    .click();
  const editor = page.getByRole("dialog").last();
  await editor
    .getByRole("combobox", { name: "Loại giao dịch", exact: true })
    .selectOption("withdraw");
  await editor.getByLabel("Số tiền (VND)", { exact: true }).fill("100");
  await editor
    .getByLabel("Ghi chú / lý do", { exact: true })
    .fill("Đã dùng cho mục tiêu");
  await save(page);
  expect((await view(page)).states[0]).toMatchObject({
    current: "100",
    balance: "0",
  });
  await page.getByRole("button", { name: "Lưu trữ", exact: true }).click();
  await save(page);
  expect((await view(page)).book!.goals[0].status).toBe("archived");
});
test("handles a lost save response by retrying the same command once", async ({
  page,
}) => {
  await login(page);
  const d = await create(page);
  let dropped = false;
  await page.route("**/api/v1/goals/commands*", async (route) => {
    if (!dropped) {
      dropped = true;
      await route.fetch();
      await route.abort("failed");
    } else await route.continue();
  });
  await d.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(d.getByRole("alert")).toBeVisible();
  await d.getByRole("button", { name: "Xác nhận lưu", exact: true }).click();
  await expect(d).toBeHidden();
  expect((await view(page)).book!.version).toBe(1);
});
test("keeps narrow forms accessible, confirms discarded drafts, and renders English and privacy", async ({
  page,
}) => {
  await login(page);
  await page.setViewportSize({ width: 320, height: 740 });
  const d = await create(
    page,
    "Du lịch gia đình có tên dài để kiểm tra bố cục",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await d.getByRole("button", { name: "Đóng", exact: true }).click();
  await expect(page.getByRole("dialog").last()).toHaveAccessibleName(
    "Bỏ thay đổi?",
  );
  await page
    .getByRole("button", { name: "Tiếp tục nhập", exact: true })
    .click();
  await save(page);
  await page.getByRole("button", { name: "Ẩn số tiền", exact: true }).click();
  await expect(page.locator(".goal-card")).toContainText("••••••");
  await page
    .context()
    .addCookies([
      { name: "fm-locale", value: "en", url: process.env.TEST_BASE_URL! },
    ]);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Create goal", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".goal-card")).toContainText("No deadline");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `artifacts/goals-${test.info().project.name}-320.png`,
    fullPage: true,
  });
});

test("transfers, corrects and cancels without losing the parent transaction tab", async ({
  page,
}) => {
  await login(page);
  for (const name of ["Mua xe", "Du lịch"]) {
    const d = await create(page, name);
    await save(page);
    await expect(d).toBeHidden();
  }
  const a = (await view(page)).book!.goals.find((g) => g.name === "Mua xe")!,
    b = (await view(page)).book!.goals.find((g) => g.name === "Du lịch")!;
  await command(page, {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      goalId: a.id,
      kind: "opening",
      toGoalId: null,
      amount: "10000000",
      occurredAt: new Date().toISOString(),
      note: "Tiền ban đầu",
    },
  });
  await page.reload();
  await page
    .getByRole("button", { name: "Xem mục tiêu Mua xe", exact: true })
    .click();
  const parent = page.getByRole("dialog", { name: "Mua xe", exact: true });
  await parent.getByRole("tab", { name: "Giao dịch", exact: true }).click();
  await parent
    .getByRole("button", { name: "Ghi giao dịch", exact: true })
    .click();
  let editor = page.getByRole("dialog").last();
  await editor
    .getByRole("combobox", { name: "Loại giao dịch", exact: true })
    .selectOption("transfer");
  await editor
    .getByRole("combobox", { name: "Mục tiêu nhận", exact: true })
    .selectOption(b.id);
  await editor.getByLabel("Số tiền (VND)", { exact: true }).fill("2000000");
  await editor
    .getByLabel("Ghi chú / lý do", { exact: true })
    .fill("Chia cho chuyến đi");
  await save(page);
  await expect(
    parent.getByRole("tab", { name: "Giao dịch", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  expect((await view(page)).states.find((g) => g.id === b.id)?.balance).toBe(
    "2000000",
  );
  await parent
    .getByRole("button", { name: "Sửa giao dịch", exact: true })
    .first()
    .click();
  editor = page.getByRole("dialog").last();
  await editor.getByLabel("Số tiền (VND)", { exact: true }).fill("1000000");
  await editor
    .getByLabel("Lý do sửa hoặc hủy", { exact: true })
    .fill("Điều chỉnh khoản chuyển");
  await save(page);
  expect((await view(page)).states.find((g) => g.id === b.id)?.balance).toBe(
    "1000000",
  );
  await parent
    .getByRole("button", { name: "Hủy giao dịch", exact: true })
    .first()
    .click();
  editor = page.getByRole("dialog").last();
  await editor
    .getByLabel("Lý do sửa hoặc hủy", { exact: true })
    .fill("Không chuyển nữa");
  await save(page);
  expect((await view(page)).states.find((g) => g.id === a.id)?.balance).toBe(
    "10000000",
  );
  expect((await view(page)).states.find((g) => g.id === b.id)?.balance).toBe(
    "0",
  );
  await parent.getByRole("tab", { name: "Lịch sử", exact: true }).click();
  await expect(parent).toContainText("Hủy giao dịch");
});

test("reorders goals and keeps all themes readable within the viewport", async ({
  page,
}) => {
  await login(page);
  await create(page, "Mua xe");
  await save(page);
  await create(page, "Du lịch gia đình");
  await save(page);
  await page
    .getByRole("button", { name: "Sắp xếp ưu tiên", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Ưu tiên Du lịch gia đình lên", exact: true })
    .click();
  await save(page);
  await expect(page.locator(".goal-card h2").first()).toHaveText(
    "Du lịch gia đình",
  );
  const funded = (await view(page)).book!.goals.find(
    (g) => g.name === "Mua xe",
  )!;
  await command(page, {
    type: "saveGoal",
    goal: {
      id: funded.id,
      name: funded.name,
      note: "",
      purpose: "spending",
      mode: "ledger",
      basis: "value",
      target: "100000000",
      deadline: "2027-12-31",
      monthly: "5000000",
      links: [],
    },
  });
  await command(page, {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      goalId: funded.id,
      kind: "deposit",
      toGoalId: null,
      amount: "40000000",
      occurredAt: new Date().toISOString(),
      note: "Chuẩn bị mua xe",
    },
  });
  for (const theme of visualThemeKeys)
    for (const mode of ["light", "dark"]) {
      await page.evaluate(
        ({ theme, mode }) => {
          localStorage.setItem("fm-visual-theme", theme);
          localStorage.setItem("fm-theme", mode);
        },
        { theme, mode },
      );
      await page.reload();
      await expect(page.locator(".goal-card")).toHaveCount(2);
      for (const width of [1440, 768, 320]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        await page.screenshot({
          path:
            "artifacts/goals-" +
            test.info().project.name +
            "-" +
            theme +
            "-" +
            mode +
            "-" +
            width +
            ".png",
          fullPage: true,
        });
      }
    }
});

test("stages multiple priorities, preserves filtered-out goals, and discards without a write", async ({
  page,
}) => {
  await login(page);
  for (const name of ["Mua xe", "Du lịch", "Học thêm"]) {
    await create(page, name);
    await save(page);
  }
  const before = (await view(page)).book!;
  const names = before.goals.sort((a, b) => a.rank - b.rank).map((g) => g.name);
  await openFilters(page);
  await page
    .getByRole("searchbox", { name: "Tìm mục tiêu", exact: true })
    .fill("Mua xe");
  await expect(page.locator(".goal-card")).toHaveCount(1);
  const open = page.getByRole("button", {
    name: "Sắp xếp ưu tiên",
    exact: true,
  });
  await page.setViewportSize({ width: 320, height: 900 });
  await open.click();
  const editor = page.getByRole("dialog", {
    name: "Đổi thứ tự ưu tiên",
    exact: true,
  });
  await expect(editor.locator(".goal-priority-list > li")).toHaveCount(3);
  expect((await editor.boundingBox())!.height).toBeLessThan(800);
  // A new order moves no money, so it saves directly once it differs.
  const preview = editor.getByRole("button", { name: "Lưu", exact: true });
  await expect(preview).toBeDisabled();
  await editor
    .getByRole("button", { name: "Ưu tiên Mua xe lên", exact: true })
    .isDisabled()
    .then((value) => expect(value).toBe(true));
  await editor
    .getByRole("button", { name: "Ưu tiên Học thêm xuống", exact: true })
    .isDisabled()
    .then((value) => expect(value).toBe(true));
  let writes = 0;
  page.on("request", (request) => {
    if (
      request.method() === "POST" &&
      request.url().includes("/api/v1/goals/commands")
    )
      writes++;
  });
  const up = editor.getByRole("button", {
    name: "Ưu tiên Học thêm lên",
    exact: true,
  });
  await up.click();
  await expect(up).toBeFocused();
  await up.click();
  await expect(editor.locator(".goal-priority-list strong")).toHaveText([
    "Học thêm",
    "Mua xe",
    "Du lịch",
  ]);
  await expect(
    editor.getByRole("button", { name: "Ưu tiên Học thêm xuống", exact: true }),
  ).toBeFocused();
  expect((await view(page)).book!.version).toBe(before.version);
  await editor.getByRole("button", { name: "Đóng", exact: true }).click();
  await expect(page.getByRole("dialog").last()).toHaveAccessibleName(
    "Bỏ thay đổi?",
  );
  await page.getByRole("button", { name: "Bỏ thay đổi", exact: true }).click();
  expect(writes).toBe(0);
  await expect(open).toBeFocused();
  await open.click();
  await expect(editor.locator(".goal-priority-list strong")).toHaveText(names);
  await editor
    .getByRole("button", { name: "Ưu tiên Du lịch lên", exact: true })
    .click();
  await editor
    .getByRole("button", { name: "Ưu tiên Du lịch xuống", exact: true })
    .click();
  await expect(preview).toBeDisabled();
  await up.click();
  await up.click();
  await expect(preview).toBeEnabled();
  expect(writes).toBe(0);
  expect((await view(page)).book!.version).toBe(before.version);
  await expect(editor.locator(".goal-priority-list strong")).toHaveText([
    "Học thêm",
    "Mua xe",
    "Du lịch",
  ]);
  await save(page);
  expect(writes).toBe(1);
  const after = (await view(page)).book!;
  expect(
    after.goals.sort((a, b) => a.rank - b.rank).map((g) => g.name),
  ).toEqual(["Học thêm", "Mua xe", "Du lịch"]);
  expect(new Set(after.goals.map((g) => g.id)).size).toBe(3);
  await openFilters(page);
  await expect(
    page.getByRole("searchbox", { name: "Tìm mục tiêu", exact: true }),
  ).toHaveValue("Mua xe");
  await page.reload();
  await expect(page.locator(".goal-card")).toHaveCount(1);
  await openFilters(page);
  await page
    .getByRole("button", { name: "Đặt lại bộ lọc", exact: true })
    .click();
  await expect(page.locator(".goal-card h2")).toHaveText([
    "Học thêm",
    "Mua xe",
    "Du lịch",
  ]);
});
test("the mountain drawing climbs with the first goal, on phones and larger screens", async ({
  page,
}, info) => {
  await login(page);
  const phone = info.project.name === "mobile";
  // Before any goal the trail is only dotted; one copy of it shows at a time.
  const drawings = page.locator('[data-scene="goal"]:visible');
  await expect(drawings).toHaveCount(1);
  await expect(drawings.locator("[data-climber]")).toHaveCount(0);
  const post = (goalId: string, amount: string) =>
    command(page, {
      type: "postTransaction",
      transaction: {
        id: randomUUID(),
        goalId,
        kind: "deposit",
        toGoalId: null,
        amount,
        occurredAt: new Date(Date.now() - 60000).toISOString(),
        note: "",
      },
    });
  const ids = [randomUUID(), randomUUID()];
  for (const [i, id] of ids.entries())
    await command(page, {
      type: "saveGoal",
      goal: {
        id,
        name: `Mục tiêu ${i + 1}`,
        note: "",
        purpose: "spending",
        mode: "ledger",
        basis: "capital",
        target: "100000000",
        deadline: null,
        monthly: "0",
        links: [],
      },
    });
  const climber = page
    .locator(phone ? ".page-hero-picture" : ".heading-art")
    .locator("[data-climber]");
  const height = async () => Number(await climber.getAttribute("cy"));
  await post(ids[0], "20000000");
  await page.reload();
  await expect(climber).toBeVisible();
  await expect(drawings).toHaveCount(1);
  const before = await height();
  await post(ids[0], "50000000");
  await page.reload();
  await expect(climber).toBeVisible();
  expect(await height()).toBeLessThan(before);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
