import { expect, it } from "vitest";
import { coveredBy, harmless } from "../scripts/ci-browser-scope.mjs";

it("only treats notes, Claude files and unit tests as harmless", () => {
  for (const file of [
    "docs/HANDOFF.md",
    "README.md",
    ".claude/hooks/session-sync.mjs",
    "tests/jar-level.test.ts",
  ])
    expect(harmless(file), file).toBe(true);
  for (const file of [
    "src/app/page.tsx",
    "tests/browser/zen.spec.ts",
    "tests/browser/helpers/jar-list.ts",
    "scripts/lib/review-data.mjs",
    "supabase/migrations/1_a.sql",
    "package-lock.json",
    ".github/workflows/ci.yml",
    "src/docs/a.md",
  ])
    expect(harmless(file), file).toBe(false);
});
it("skips only when a passed ancestor differs by harmless files", () => {
  const changes: Record<string, string[] | null> = {
    same: [],
    notes: ["docs/a.md"],
    // Code pushed and never passed, then a commit with notes only.
    code: ["src/a.ts", "docs/a.md"],
    elsewhere: null,
  };
  const since = (sha: string) => changes[sha] ?? null;
  expect(coveredBy(["same"], since)).toBe("same");
  expect(coveredBy(["elsewhere", "code", "notes"], since)).toBe("notes");
  expect(coveredBy(["elsewhere", "code"], since)).toBeNull();
  expect(coveredBy([], since)).toBeNull();
});
