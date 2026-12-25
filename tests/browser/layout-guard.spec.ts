import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { openReviewAccount } from "./helpers/review-account";
import { showAllJars } from "./helpers/jar-list";

const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const pages = [
  "/overview",
  "/income",
  "/budgets",
  "/budgets#list",
  "/savings",
  "/investments",
  "/funds",
  "/goals",
  "/reports",
  "/settings",
];

/** The sample account has no goals. Returns their names in priority order. */
const sampleGoals = [
  { name: "Quỹ học đã đủ", target: "5000000", saved: "5000000" },
  { name: "Mua xe", target: "98765432100", saved: "12345678900" },
  { name: "Du lịch", target: "20000000", saved: "3000000" },
];
async function addGoals(page: Page, goals = sampleGoals) {
  const command = async (action: object) => {
    const view = await (await page.request.get("/api/v1/goals")).json();
    const response = await page.request.post("/api/v1/goals/commands", {
      headers: {
        origin: process.env.TEST_BASE_URL!,
        "X-Data-Generation": String(view.dataGeneration ?? 0),
      },
      data: {
        id: randomUUID(),
        expectedVersion: view.book?.version ?? 0,
        expectedSources: view.sources.versions,
        action,
      },
    });
    expect(response.ok(), await response.text()).toBe(true);
  };
  for (const { name, target, saved } of goals) {
    const id = randomUUID();
    await command({
      type: "saveGoal",
      goal: {
        id,
        name,
        note: "",
        purpose: "spending",
        mode: "ledger",
        basis: "capital",
        target,
        deadline: "2099-12-31",
        monthly: "0",
        links: [],
      },
    });
    await command({
      type: "postTransaction",
      transaction: {
        id: randomUUID(),
        goalId: id,
        kind: "deposit",
        toGoalId: null,
        amount: saved,
        occurredAt: new Date(Date.now() - 60_000).toISOString(),
        note: "",
      },
    });
  }
  return goals.map((goal) => goal.name);
}

test("with a full account, buttons keep apart and nothing is cut off or pushes the page sideways", async ({
  page,
}, info) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openReviewAccount(page);
  await addGoals(page);
  const widths = info.project.name === "mobile" ? [390, 360] : [1440];
  for (const width of widths) {
    await page.setViewportSize({ width, height: width > 700 ? 1000 : 700 });
    for (const path of pages) {
      const [url, list] = path.split("#");
      await page.goto(url!);
      await expect(page.locator("main h1").first()).toBeVisible();
      await page.waitForLoadState("networkidle");
      if (url === "/budgets") {
        // The page reopens on the tab used last.
        await page
          .getByRole("group", { name: "Nội dung chi tiêu" })
          .getByRole("button", {
            name: list ? "Khoản chi" : "Theo tháng",
          })
          .click();
        if (!list) await showAllJars(page);
      }
      const found = await page.evaluate(() => {
        const visible = (e: Element) =>
          e.checkVisibility() &&
          !e.closest(".sr-only") &&
          // Kept for screen readers only, such as the Overview title on phones.
          getComputedStyle(e).clipPath !== "inset(50%)";
        const name = (e: Element) =>
          `${e.getAttribute("aria-label") ?? e.textContent?.trim()}`.slice(
            0,
            40,
          );
        const buttons = [
          ...document.querySelectorAll<HTMLElement>("main :is(button, a)"),
        ].filter(
          (e) => visible(e) && getComputedStyle(e).borderTopWidth !== "0px",
        );
        // Joined groups (tabs, segments) share a border on purpose.
        const close = buttons.flatMap((e) => {
          const next = e.nextElementSibling;
          if (!next || !buttons.includes(next as HTMLElement)) return [];
          const a = e.getBoundingClientRect(),
            b = next.getBoundingClientRect();
          const gap =
            Math.abs(a.top - b.top) < 4 ? b.left - a.right : b.top - a.bottom;
          return gap < 6 ? [`${gap}px: ${name(e)} / ${name(next)}`] : [];
        });
        // Money that does not fit its box is the costliest thing to cut off.
        const cut = [
          ...document.querySelectorAll<HTMLElement>(
            "main :is(button, h1, h2, h3, dt, dd, .metric p, .main-figures *, .page-hero-notes p, .page-row *)",
          ),
        ]
          .filter(visible)
          .filter(
            (e) =>
              e.scrollWidth > e.clientWidth + 1 &&
              getComputedStyle(e).display !== "inline" &&
              getComputedStyle(e).overflowX !== "visible",
          )
          .map(name);
        return {
          close,
          cut,
          sideways: Math.max(
            0,
            document.documentElement.scrollWidth - innerWidth,
          ),
        };
      });
      expect
        .soft(found, `${path} ${width}`)
        .toEqual({ close: [], cut: [], sideways: 0 });
    }
  }
});

test("a jar's bar and its share stay on one line inside the row", async ({
  page,
}) => {
  await openReviewAccount(page);
  await page.goto("/budgets");
  await showAllJars(page);
  const bars = page.locator(".jar-progress:visible");
  expect(await bars.count()).toBeGreaterThan(3);
  const wrong = await bars.evaluateAll((items) =>
    items.flatMap((item) => {
      const track = item.querySelector(".jar-track")!.getBoundingClientRect();
      const share = item
        .querySelector(":scope > span:last-child")!
        .getBoundingClientRect();
      const row = item.closest("li, tr")!.getBoundingClientRect();
      const fine =
        track.height <= 10 &&
        share.left >= track.right &&
        share.top < track.bottom &&
        share.bottom <= row.bottom;
      return fine ? [] : [item.textContent];
    }),
  );
  expect(wrong).toEqual([]);
});

test("the main number of a page stays readable in every theme, light and dark", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await openReviewAccount(page);
  await addGoals(page);
  for (const [path, main] of [
    ["/overview", ".jar-vessel:visible"],
    ["/budgets", ".jar-vessel:visible"],
    ["/income", ".page-hero"],
    ["/savings", ".page-hero"],
    ["/investments", ".page-hero"],
    ["/funds", ".page-hero"],
    ["/goals", ".page-hero"],
  ] as const) {
    await page.goto(path);
    await expect(page.locator(main).first()).toBeVisible();
    await page.evaluate(axe);
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      for (const theme of ["forest", "water", "gold", "fire", "earth"]) {
        const found = await page.evaluate(async (value) => {
          document.documentElement.setAttribute("data-visual-theme", value);
          const { violations } = await (
            window as unknown as {
              axe: {
                run(
                  root: string,
                  options: object,
                ): Promise<{ violations: { nodes: { html: string }[] }[] }>;
              };
            }
          ).axe.run("main", { runOnly: ["color-contrast"] });
          return violations.flatMap((v) =>
            v.nodes.map((n) => n.html.slice(0, 140)),
          );
        }, theme);
        expect.soft(found, `${path} ${scheme} ${theme}`).toEqual([]);
      }
    }
  }
});

test("on phones one row of buttons and the main number are in view without scrolling", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Phones only.");
  await openReviewAccount(page);
  for (const [path, inMenu] of [
    ["/savings", "Thêm khoản tiết kiệm"],
    ["/investments", "Thêm khoản đầu tư"],
    ["/funds", "Điều chỉnh mục tiêu"],
  ]) {
    await page.goto(path);
    const more = page.getByRole("button", { name: "Thao tác khác" });
    const figures = page.locator(".main-figures, .page-hero");
    await expect(figures).toBeVisible();
    for (const width of [390, 360]) {
      await page.setViewportSize({ width, height: 664 });
      const record = page
        .getByRole("button", { name: "Ghi giao dịch", exact: true })
        .first();
      const row = (await record.boundingBox())!;
      const bar = (await page.locator(".bottom-nav").boundingBox())!;
      // Recording is in reach before any scrolling.
      expect(row.y + row.height, `${path} ${width}`).toBeLessThan(bar.y);
      expect((await more.boundingBox())!.y, `${path} ${width}`).toBe(row.y);
      const option = page.getByRole("button", { name: inMenu, exact: true });
      await expect(option).toBeHidden();
      // The whole main number is in view without scrolling.
      const hero = (await figures.locator("> *").first().boundingBox())!;
      expect(hero.y + hero.height, `${path} ${width}`).toBeLessThan(bar.y);
      await more.click();
      await expect(option).toBeVisible();
      // The open menu is whole, above the bottom bar, which nothing covers.
      // It scrolls there smoothly, so wait for the scrolling to end.
      await expect
        .poll(
          async () => {
            const menu = (await page
              .locator(".action-options-body:visible")
              .boundingBox())!;
            return menu.y + menu.height;
          },
          { message: `${path} ${width}` },
        )
        .toBeLessThanOrEqual(bar.y);
      expect(
        await page.evaluate(() => {
          const nav = document.querySelector(".bottom-nav")!;
          const box = nav.getBoundingClientRect();
          return [0.1, 0.3, 0.5, 0.7].every((x) =>
            nav.contains(
              document.elementFromPoint(box.x + box.width * x, box.y + 20),
            ),
          );
        }),
        `${path} ${width}`,
      ).toBe(true);
      await page.keyboard.press("Escape");
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
    }
  }
});

test("Goals leads with the first goal in order that still needs money, never a sum", async ({
  page,
}) => {
  await openReviewAccount(page);
  const [, car] = await addGoals(page);
  await page.goto("/goals");
  const main = page.getByRole("region", { name: "Mục tiêu ưu tiên nhất" });
  await expect(main).toContainText(`Ưu tiên nhất · ${car}`);
  await expect(main.locator(".page-hero-main dd")).toHaveText(
    "12.345.678.900 ₫",
  );
  await expect(main).toContainText("86.419.753.200");
  await page.getByRole("button", { name: "Ẩn số tiền", exact: true }).click();
  await expect(main).not.toContainText("12.345");
});

test("a jar empties as its money is spent, and shows no level while amounts are hidden", async ({
  page,
}) => {
  await openReviewAccount(page);
  await page.goto("/budgets?add=spend");
  const dialog = page.locator("dialog[open]");
  const level = async () =>
    Number(await dialog.locator(".jar-vessel").getAttribute("data-level"));
  // Several sample jars were last used on the same day, so the one chosen for
  // you varies between runs. In the largest, this purchase is under 1%.
  await dialog
    .locator(".quick-jar-choices label")
    .filter({ hasText: "Du lịch" })
    .click();
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("0");
  const before = await level();
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("300000");
  await expect.poll(level).toBeLessThan(before);
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await showAllJars(page);
  const jars = page.locator(".jar-vessel:visible");
  expect(await jars.locator(".jar-vessel-fill").count()).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Ẩn số tiền", exact: true }).click();
  await expect(jars.locator(".jar-vessel-fill")).toHaveCount(0);
  expect(await jars.first().getAttribute("data-level")).toBeNull();
  await page.goto("/overview");
  await expect(page.locator(".overview-hero .jar-vessel")).toBeAttached();
  await expect(page.locator(".jar-vessel-fill")).toHaveCount(0);
  await expect(page.locator(".overview-hero[data-long]")).toHaveCount(0);
});

test("a 24-digit amount never widens a page of money", async ({ page }) => {
  await openReviewAccount(page);
  const amount = "9".repeat(24);
  const command = async (module: string, action: object) => {
    const view = await (await page.request.get(`/api/v1/${module}`)).json();
    const response = await page.request.post(`/api/v1/${module}/commands`, {
      headers: {
        origin: process.env.TEST_BASE_URL!,
        "X-Data-Generation": String(view.dataGeneration ?? 0),
      },
      data: {
        id: randomUUID(),
        expectedVersion: view.book?.version ?? 0,
        action,
      },
    });
    expect(response.ok(), await response.text()).toBe(true);
  };
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
  const month = today.slice(0, 7);
  const { book } = await (await page.request.get("/api/v1/income")).json();
  await command("income", {
    type: "setMonthly",
    categoryId: book.categories[0].id,
    month,
    amount,
    note: "",
  });
  const saving = randomUUID();
  await command("savings", {
    type: "createCategory",
    id: saving,
    name: "Số rất lớn",
    kind: "cash",
    start: month,
  });
  const wallet = randomUUID();
  await command("investments", {
    type: "createCategory",
    id: randomUUID(),
    walletId: wallet,
    kind: "investment",
    name: "Số rất lớn",
    start: today,
  });
  for (const [module, categoryId] of [
    ["savings", saving],
    ["investments", wallet],
  ])
    await command(module, {
      type: "postTransaction",
      transaction: {
        id: randomUUID(),
        categoryId,
        kind: "deposit",
        date: today,
        amount,
      },
    });
  const funds = await (await page.request.get("/api/v1/funds")).json();
  await command("funds", {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      kind: "deposit",
      fundId: "emergency",
      locationId: funds.book.locations.find(
        (l: { active: boolean; savings?: unknown }) => l.active && !l.savings,
      ).id,
      // The fund already holds money, and its total may not pass 24 digits.
      amount: "8".repeat(24),
      occurredAt: new Date().toISOString(),
      note: "",
    },
  });
  // A single goal has no summary above it, so add others.
  await addGoals(page, [
    { name: "Số rất lớn", target: amount, saved: "1" },
    ...sampleGoals,
  ]);
  for (const [path, money] of [
    ["/income", ".page-hero"],
    ["/savings", ".page-hero"],
    ["/investments", ".page-hero"],
    ["/reports", ".page-hero"],
    ["/funds", ".fund-health"],
    ["/goals", ".page-summary"],
  ]) {
    await page.goto(path);
    await expect(page.locator(money)).toContainText(/\d(\.\d{3}){7}/);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      // Not innerWidth: a phone grows it to fit whatever is too wide.
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth), {
          message: `${path} ${width}`,
        })
        .toBeLessThanOrEqual(width + 1);
    }
  }
});

test("Reports opens any of the last six months, and hides their bars with the amounts", async ({
  page,
}) => {
  await openReviewAccount(page);
  await page.goto("/reports");
  const recent = page.getByRole("region", {
    name: "Thu và chi 6 tháng gần đây",
  });
  const months = recent.getByRole("button");
  await expect(months).toHaveCount(6);
  await expect(months.last()).toHaveAttribute("aria-current", "true");
  expect(
    await recent.locator('[data-flow="income"][style]').count(),
  ).toBeGreaterThan(0);
  // The name says the same as the bars, for people who cannot see them.
  const name = (await months.nth(4).getAttribute("aria-label"))!;
  expect(name).toMatch(/^Tháng \d+\/\d{4}: thu .+, chi .+/i);
  await months.nth(4).click();
  await expect(page.locator(".reports-filters .period-trigger")).toContainText(
    name.split(":")[0],
  );
  await expect(months.last()).toHaveAttribute("aria-label", name);
  await page.getByRole("button", { name: "Ẩn số tiền", exact: true }).click();
  await expect(recent.locator("[data-flow][style]")).toHaveCount(0);
  await expect(recent).not.toContainText(/\d{1,3}\.\d{3}/);
  expect(await months.last().getAttribute("aria-label")).not.toMatch(
    /\d\.\d{3}/,
  );
});
