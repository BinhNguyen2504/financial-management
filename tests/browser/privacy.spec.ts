import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { completeTestEmailLogin } from "./helpers/test-email-login";

const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
async function violations(page: Page) {
  await page.evaluate(axe);
  return page.evaluate(async () => {
    const result = await (
      window as unknown as {
        axe: {
          run(): Promise<{ violations: { id: string; nodes: unknown[] }[] }>;
        };
      }
    ).axe.run();
    return result.violations.map((v) => `${v.id}: ${v.nodes.length}`);
  });
}
const fits = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test("anyone can read where data is kept, who can see it and how to delete it", async ({
  page,
}, info) => {
  await page.goto("/");
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Dữ liệu của bạn", exact: true })
    .click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Dữ liệu của bạn" }),
  ).toBeVisible();
  for (const name of [
    "Ứng dụng lưu gì",
    "Dữ liệu nằm ở đâu",
    "Ai xem được",
    "Cách xóa",
  ])
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  // It must not promise more privacy than there is.
  await expect(page.getByRole("main")).toContainText(
    "về kỹ thuật có thể xem dữ liệu của bạn",
  );
  await expect(page.getByRole("link", { name: "Mở Cài đặt" })).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  for (const width of info.project.name === "mobile" ? [390, 320] : [1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await fits(page), `sideways at ${width}`).toBeLessThanOrEqual(0);
  }
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    expect(await violations(page), colorScheme).toEqual([]);
  }

  await page.goto("/login");
  await page
    .getByRole("link", { name: "Dữ liệu lưu ở đâu, ai xem được?" })
    .click();
  await expect(page).toHaveURL(/\/privacy$/);
});

test("a signed-in reader reaches it from Settings, in English too", async ({
  page,
}) => {
  await page.goto("/login?next=/settings");
  await completeTestEmailLogin(page, `${randomUUID()}@example.test`);
  await page.waitForURL((url) => url.pathname === "/settings");
  await page.getByRole("radio", { name: "English", exact: true }).check();
  await page.getByRole("link", { name: "Read about your data" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Your data" }),
  ).toBeVisible();
  // Nothing on the page is left in Vietnamese but the operator's name.
  const text = (await page.getByRole("article").innerText()).replaceAll(
    "Bình Nguyễn",
    "",
  );
  expect(text).not.toMatch(
    /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịọỏốồổỗộớờởỡợụủứừửữự]/i,
  );
  await page.getByRole("link", { name: "Open Settings" }).click();
  await expect(page).toHaveURL(/\/settings#reset-data$/);
  await expect(page.locator("#reset-data")).toBeInViewport();
});
