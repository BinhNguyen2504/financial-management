import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { completeTestEmailLogin } from "./helpers/test-email-login";

const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const pages = [
  "/overview",
  "/income",
  "/budgets",
  "/savings",
  "/investments",
  "/funds",
  "/goals",
  "/reports",
  "/settings",
  "/profile",
];

test("every page is free of accessibility violations, sideways scrolling, small targets and script errors", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/login?next=/overview");
  await completeTestEmailLogin(page, `${randomUUID()}@example.test`);
  // The sign-in address also ends in the page it returns to.
  await expect(page).toHaveURL((url) => url.pathname === "/overview");
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    for (const path of pages) {
      await page.goto(path);
      await expect(page.locator("main h1").first()).toBeVisible();
      await page.waitForLoadState("networkidle");
      await page.evaluate(axe);
      const found = await page.evaluate(async () => {
        const { violations } = await (
          window as unknown as {
            axe: {
              run(
                root: Document,
                options: object,
              ): Promise<{
                violations: { id: string; nodes: { html: string }[] }[];
              }>;
            };
          }
        ).axe.run(document, {
          runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        });
        const small = [
          ...document.querySelectorAll<HTMLElement>(
            "main button, main a.button, .bottom-navigation a",
          ),
        ]
          .filter((e) => e.checkVisibility() && !e.closest(".sr-only"))
          .filter((e) => e.getBoundingClientRect().height < 43.5)
          .map((e) => e.outerHTML.slice(0, 120));
        return {
          violations: violations.flatMap((v) =>
            v.nodes
              // Its name holds the visible name; axe also counts the avatar's
              // initial, which is decoration hidden from assistive technology.
              .filter(
                (n) =>
                  v.id !== "label-content-name-mismatch" ||
                  !n.html.includes('class="user-trigger"'),
              )
              .map((n) => `${v.id}: ${n.html.slice(0, 160)}`),
          ),
          small,
          sideways: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect.soft(found.violations, `${path} ${scheme}`).toEqual([]);
      expect.soft(found.small, `${path} ${scheme}`).toEqual([]);
      expect.soft(found.sideways, `${path} ${scheme}`).toBeLessThanOrEqual(0);
    }
  }
  expect(errors).toEqual([]);
});
