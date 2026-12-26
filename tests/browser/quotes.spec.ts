import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { quotes } from "../../src/features/quotes/catalog";
import { dailyQuote } from "../../src/features/quotes/daily";
import { visualThemeKeys } from "../../src/components/visual-theme";
import { completeTestEmailLogin } from "./helpers/test-email-login";

async function login(page: Page) {
  // Timely notes have their own test; the others must pass on any date.
  await page.addInitScript((date) => {
    try {
      localStorage.setItem("fm-daily-note-passed", `${date}:month`);
    } catch {
      /* Storage may be blocked on purpose. */
    }
  }, today());
  await page.goto("/login?next=/overview");
  await completeTestEmailLogin(page, `${randomUUID()}@example.test`);
  await expect(
    page.locator('.overview-widget-grid[data-ready="true"]'),
  ).toBeVisible();
  await quoteId(page);
}
async function quoteId(page: Page) {
  const card = page.locator("main .daily-note[data-quote-id]");
  await expect(card).toHaveCount(1);
  await expect(card).toBeVisible();
  return (await card.getAttribute("data-quote-id"))!;
}
async function navigate(page: Page, path: string) {
  // Planned modules are not in the menu; Settings links to them.
  const planned = path === "/transactions" || path === "/accounts";
  if (planned) await navigate(page, "/settings");
  const menu = page.getByLabel("Menu chức năng", { exact: true });
  if (!planned && (await menu.isVisible())) await menu.click();
  if (planned) await page.locator(`.settings-coming a[href="${path}"]`).click();
  else
    await page
      .locator(
        `.navigation a[href="${path}"]:visible, .mobile-nav a[href="${path}"]:visible`,
      )
      .first()
      .click();
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  await expect(page.locator("main h1")).toBeVisible();
  if (!planned)
    await expect(
      page.locator(`.navigation a[aria-current="page"]`).first(),
    ).toHaveAttribute("href", path);
}
async function saveWidgets(page: Page, widgets: string[]) {
  const previous = await (
    await page.request.get("/api/v1/overview/layout")
  ).json();
  const response = await page.request.put("/api/v1/overview/layout", {
    headers: { origin: process.env.TEST_BASE_URL! },
    data: {
      schemaVersion: 1,
      widgets,
      jarIds: [],
      expectedRevision: previous.revision,
    },
  });
  expect(response.ok(), await response.text()).toBe(true);
}

/** The offset that brings a chosen note up today, whatever day the test runs. */
async function show(page: Page, id: string) {
  await page.evaluate(
    (skips) => localStorage.setItem("fm-daily-note-skips", skips),
    String(
      quotes.findIndex((_, skips) => dailyQuote(today(), skips).id === id),
    ),
  );
  await page.reload();
  expect(await quoteId(page)).toBe(id);
}
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format();

test("one note a day stays through navigation, reload and language; other pages have none", async ({
  page,
}) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await login(page);
  const id = await quoteId(page);
  const quote = quotes.find((quote) => quote.id === id)!;
  for (const path of [
    "/income",
    "/budgets",
    "/savings",
    "/investments",
    "/funds",
    "/goals",
    "/reports",
    "/transactions",
    "/settings",
  ]) {
    await navigate(page, path);
    await expect(page.locator("main .daily-note")).toHaveCount(0);
  }
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.goto("/overview");
  expect(await quoteId(page)).toBe(id);
  await expect(page.locator(".daily-note-message")).toHaveText(quote.en);
  await page.reload();
  expect(await quoteId(page)).toBe(id);
  await page.waitForLoadState("networkidle");
  await page.goto("/");
  // The public preview keeps one fixed note, and only on its Overview.
  const sample = page.locator(".preview-quote .daily-note");
  await expect(sample).toHaveAttribute("data-quote-id", "illustrative-quote");
  await expect(sample.getByRole("button")).toHaveCount(0);
  await page.getByRole("tab", { name: "Income", exact: true }).click();
  await expect(page.locator(".daily-note")).toHaveCount(0);
  await page.waitForLoadState("networkidle");
  await page.context().clearCookies();
  await page.goto("/login");
  await expect(page.getByLabel("Email", { exact: true })).toBeVisible();
  await expect(page.locator(".daily-note")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the note turns at midnight in Vietnam", async ({ page }) => {
  await login(page);
  await page.clock.install({ time: new Date("2026-02-16T16:59:10Z") });
  await page.goto("/overview");
  expect(await quoteId(page)).toBe(dailyQuote("2026-02-16").id);
  await page.clock.runFor(60_000);
  await expect(page.locator("main .daily-note")).toHaveAttribute(
    "data-quote-id",
    dailyQuote("2026-02-17").id,
  );
});

test("Another note moves on and is remembered; the switch in Settings hides and returns it", async ({
  page,
}) => {
  await login(page);
  const first = await quoteId(page);
  const next = page.getByRole("button", { name: "Câu khác", exact: true });
  expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await next.click();
  const second = await quoteId(page);
  expect(second).not.toBe(first);
  await expect(next).toBeFocused();
  await page.reload();
  expect(await quoteId(page)).toBe(second);
  // Turned off, it is gone from both of its places.
  await navigate(page, "/settings");
  const toggle = page.getByRole("switch", { name: /Lời nhắn mỗi ngày/ });
  await expect(toggle).toBeChecked();
  await toggle.press("Space");
  await expect(toggle).not.toBeChecked();
  await navigate(page, "/overview");
  await expect(
    page.locator('.overview-widget-grid[data-ready="true"]'),
  ).toBeVisible();
  await expect(page.locator(".daily-note")).toHaveCount(0);
  await saveWidgets(page, ["income", "peace"]);
  await page.reload();
  await expect(page.locator('[data-widget="income"]')).toBeVisible();
  await expect(page.locator('.daily-note, [data-widget="peace"]')).toHaveCount(
    0,
  );
  await navigate(page, "/settings");
  await toggle.check();
  await navigate(page, "/overview");
  expect(await quoteId(page)).toBe(second);
});

test("own and saved notes are kept per account, come up again and can be undone", async ({
  page,
}) => {
  await login(page);
  const card = page.locator("main .daily-note");
  const first = await quoteId(page);
  const save = card.getByRole("button", { name: "Lưu", exact: true });
  await expect(save).toHaveAttribute("aria-pressed", "false");
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  const open = card.getByRole("button", { name: "Của bạn", exact: true });
  await open.click();
  const dialog = page.getByRole("dialog");
  const field = dialog.getByLabel("Viết một câu cho mình");
  // Closing half way keeps the words.
  await field.fill("Để dành cho chuyến đi với mẹ");
  await dialog
    .getByRole("button", { name: "Đóng", exact: true })
    .last()
    .click();
  await expect(dialog).toHaveCount(0);
  await open.click();
  await expect(field).toHaveValue("Để dành cho chuyến đi với mẹ");
  await dialog.getByRole("button", { name: "Thêm câu", exact: true }).click();
  await expect(field).toHaveValue("");
  await expect(dialog.getByRole("listitem")).toHaveCount(2);
  await dialog
    .getByRole("button", { name: /^Bỏ câu: Để dành cho chuyến đi/ })
    .click();
  await expect(dialog.getByRole("listitem")).toHaveCount(1);
  await expect(
    dialog.getByRole("button", { name: "Hoàn tác", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog.getByRole("listitem")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await page.reload();
  // Both kept notes turn up within two rounds of three.
  const seen = new Set<string>();
  for (let i = 0; i < 6; i++) {
    const id = await quoteId(page);
    seen.add(id);
    if (id.startsWith("own-")) {
      await expect(card.locator("figcaption")).toHaveText("Câu của bạn");
      await expect(card.locator("blockquote")).toHaveText(
        "Để dành cho chuyến đi với mẹ",
      );
      await expect(save).toHaveCount(0);
    }
    await card.getByRole("button", { name: "Câu khác", exact: true }).click();
  }
  expect(seen).toContain(first);
  expect([...seen].some((id) => id.startsWith("own-"))).toBe(true);
  const keys = await page.evaluate(() =>
    Object.keys(localStorage).filter((key) => key.startsWith("fm-notes:")),
  );
  expect(keys).toHaveLength(1);
  expect(keys[0].length).toBeGreaterThan("fm-notes:".length);
});

test("a new month speaks first, and moving on brings the note of the day", async ({
  page,
}) => {
  await login(page);
  await page.clock.install({ time: new Date("2026-03-01T03:00:00Z") });
  await page.goto("/overview");
  const card = page.locator("main .daily-note");
  await expect(card).toHaveAttribute("data-quote-id", /^month-/);
  await expect(card.locator("figcaption")).toHaveText("Đầu tháng");
  await card.getByRole("button", { name: "Câu khác", exact: true }).click();
  await expect(card).toHaveAttribute(
    "data-quote-id",
    dailyQuote("2026-03-01").id,
  );
  expect(
    await page.evaluate(() => localStorage.getItem("fm-daily-note-passed")),
  ).toBe("2026-03-01:month");
});

test("the note sits under Needs attention unless the user places its card, and never writes the layout", async ({
  page,
}) => {
  await login(page);
  // With no jar yet the first steps stand alone and the note closes the page.
  await expect(page.locator(".overview-workspace > .daily-note")).toBeVisible();
  await saveWidgets(page, ["income", "attention", "peace"]);
  const writes: string[] = [];
  page.on("request", (request) => {
    if (
      request.method() === "PUT" &&
      request.url().endsWith("/overview/layout")
    )
      writes.push(request.url());
  });
  await page.reload();
  const id = await quoteId(page);
  await expect(
    page.locator('[data-widget="peace"] .daily-note'),
  ).toHaveAttribute("data-quote-id", id);
  await expect(
    page.locator('[data-widget="peace"] .daily-note-label'),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Tùy chỉnh Tổng quan", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.locator('[data-widget-option="peace"] input').uncheck();
  await dialog
    .getByRole("button", { name: "Xem thử bố cục", exact: true })
    .click();
  await expect(
    page.locator('.overview-with-note > [data-widget="attention"]'),
  ).toBeVisible();
  await expect(
    page.locator(".overview-with-note > .daily-note"),
  ).toHaveAttribute("data-quote-id", id);
  await page
    .locator(".overview-preview-note")
    .getByRole("button", { name: "Hủy", exact: true })
    .click();
  expect(await quoteId(page)).toBe(id);
  await expect(page.locator('[data-widget="peace"] .daily-note')).toBeVisible();
  expect(writes).toEqual([]);
  await saveWidgets(page, []);
  await page.reload();
  expect(await quoteId(page)).toBe(id);
  await expect(page.locator("[data-widget]")).toHaveCount(0);
  await expect(page.locator(".overview-workspace > .daily-note")).toBeVisible();
});

test("slow or failing Overview layout never duplicates a quote; retry keeps the selected text", async ({
  page,
}) => {
  await login(page);
  await saveWidgets(page, ["peace"]);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/\/api\/v1\/overview(?:\?.*)?$/, async (route) => {
    await gate;
    await route.fulfill({
      status: 503,
      json: { error: "Chưa tải được bố cục. Hãy thử lại." },
    });
  });
  try {
    await page.reload();
    await expect(
      page.getByText("Đang tải Tổng quan…", { exact: true }),
    ).toBeVisible();
    await expect(page.locator(".daily-note")).toHaveCount(0);
  } finally {
    release();
  }
  const id = await quoteId(page);
  await expect(page.locator(".overview-workspace > .daily-note")).toBeVisible();
  await page.unroute(/\/api\/v1\/overview(?:\?.*)?$/);
  await page.getByRole("button", { name: "Thử tải lại", exact: true }).click();
  await expect(
    page.locator('[data-widget="peace"] .daily-note'),
  ).toHaveAttribute("data-quote-id", id);
  expect(await quoteId(page)).toBe(id);
});

test("blocked storage still shows the day's note and lets the user move on", async ({
  page,
}) => {
  await login(page);
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Storage blocked for test");
      },
    }),
  );
  await page.reload();
  const first = await quoteId(page);
  await page.getByRole("button", { name: "Câu khác", exact: true }).click();
  expect(await quoteId(page)).not.toBe(first);
});

test("quote typography, full text and contrast fit five themes, both languages and narrow or enlarged viewports", async ({
  page,
}, info) => {
  test.setTimeout(180000);
  await login(page);
  const longest = [...quotes].sort((a, b) => b.vi.length - a.vi.length)[0];
  await show(page, longest.id);
  // Load the real italic face with the complete catalog, including Vietnamese tone marks.
  const font = await page.locator("main .daily-note blockquote").evaluate(
    async (element, text) => {
      const family = getComputedStyle(element).fontFamily.split(",")[0];
      const loaded = await document.fonts.load(
        `italic 400 20px ${family}`,
        text,
      );
      return {
        family,
        faces: loaded.map((face) => ({
          status: face.status,
          style: face.style,
          family: face.family,
        })),
      };
    },
    quotes.map((quote) => `${quote.vi} ${quote.en}`).join(" "),
  );
  expect(font.family).toMatch(/Noto[_ ]Serif/i);
  expect(font.faces.length).toBeGreaterThanOrEqual(2);
  for (const face of font.faces) {
    expect(face.status).toBe("loaded");
    expect(face.style).toBe("italic");
    expect(face.family).toMatch(/Noto[_ ]Serif/i);
  }
  for (const locale of ["vi", "en"] as const) {
    // The server renders from the cookie, which outranks localStorage.
    await page.evaluate((locale) => {
      localStorage.setItem("fm-locale", locale);
      document.cookie = `fm-locale=${locale}; Path=/`;
    }, locale);
    await page.reload();
    await quoteId(page);
    for (const theme of visualThemeKeys)
      for (const mode of ["light", "dark"]) {
        await page.evaluate(
          ({ theme, mode }) => {
            document.documentElement.dataset.visualTheme = theme;
            document.documentElement.dataset.theme = mode;
          },
          { theme, mode },
        );
        for (const width of [320, 375, 390, 768, 1440]) {
          await page.setViewportSize({ width, height: 1000 });
          const card = page.locator("main .daily-note");
          await expect(card.locator("blockquote")).toHaveText(longest[locale]);
          const metrics = await card.evaluate((card) => {
            const block = card.querySelector("blockquote")!;
            const label = card.querySelector("figcaption")!;
            const style = getComputedStyle(block);
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d")!;
            const luminance = (color: string) => {
              ctx.fillStyle = color;
              ctx.fillRect(0, 0, 1, 1);
              const rgb = [...ctx.getImageData(0, 0, 1, 1).data]
                .slice(0, 3)
                .map((channel) => {
                  const v = channel / 255;
                  return v <= 0.04045
                    ? v / 12.92
                    : ((v + 0.055) / 1.055) ** 2.4;
                });
              return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
            };
            const background = luminance(
              getComputedStyle(card).backgroundColor,
            );
            const contrast = (element: Element) => {
              const ink = luminance(getComputedStyle(element).color);
              return (
                (Math.max(ink, background) + 0.05) /
                (Math.min(ink, background) + 0.05)
              );
            };
            return {
              fit: document.documentElement.scrollWidth <= innerWidth,
              full:
                block.scrollHeight <= block.clientHeight + 1 &&
                block.scrollWidth <= block.clientWidth + 1,
              font: style.fontFamily,
              italic: style.fontStyle,
              size: parseFloat(style.fontSize),
              textContrast: contrast(block),
              labelContrast: contrast(label),
            };
          });
          expect(metrics.fit, `${theme}/${mode}/${width}`).toBe(true);
          expect(metrics.full).toBe(true);
          expect(metrics.font).toMatch(/Noto[_ ]Serif/i);
          expect(metrics.italic).toBe("italic");
          expect(metrics.size).toBeGreaterThanOrEqual(18);
          expect(metrics.textContrast).toBeGreaterThanOrEqual(4.5);
          expect(metrics.labelContrast).toBeGreaterThanOrEqual(4.5);
          if (
            theme === "forest" &&
            mode === "light" &&
            locale === "vi" &&
            [390, 768, 1440].includes(width)
          ) {
            await page.screenshot({
              path: info.outputPath(`quote-app-${width}.png`),
              fullPage: false,
            });
            await card.screenshot({
              path: info.outputPath(`quote-detail-${width}.png`),
            });
          }
        }
      }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 900 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "125%";
  });
  await expect(page.locator(".daily-note-mark")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(await quoteId(page)).toBe(longest.id);
  await expect(page.locator(".daily-note")).not.toHaveAttribute("aria-live");
});
