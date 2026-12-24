// Decides on GitHub whether the browser suite has to run. It compares this
// commit with earlier commits whose whole run passed, not with the previous
// push: a push that only edits notes must not hide untested code before it.
// Any doubt means the suite runs.
import { spawnSync } from "node:child_process";
import { appendFileSync } from "node:fs";

/** Files that cannot change what the browser tests see. */
export const harmless = (file) =>
  /^(docs|marketing|\.claude|\.agents|\.codex)\//.test(file) ||
  /^[^/]+\.md$/.test(file) ||
  /^tests\/[^/]+\.test\.ts$/.test(file) ||
  file === ".gitignore";

/**
 * The passed commit that already covers this one, or null.
 * `changedSince` returns the changed files, or null when the commit is not an
 * ancestor of this one.
 */
export function coveredBy(passed, changedSince) {
  for (const sha of passed) {
    const files = changedSince(sha);
    if (files?.every(harmless)) return sha;
  }
  return null;
}

const git = (...args) => spawnSync("git", args, { encoding: "utf8" });
function changedSince(sha) {
  if (git("merge-base", "--is-ancestor", sha, "HEAD").status !== 0) return null;
  // Without rename detection a file moved out of src still counts as changed.
  const diff = git("diff", "--name-only", "--no-renames", sha, "HEAD");
  return diff.status === 0 ? diff.stdout.split("\n").filter(Boolean) : null;
}

if (process.env.GITHUB_OUTPUT) {
  let covered = null;
  try {
    const response = await fetch(
      `${process.env.GITHUB_API_URL}/repos/${process.env.GITHUB_REPOSITORY}/actions/workflows/ci.yml/runs?status=success&event=push&per_page=50`,
      { headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } },
    );
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    const { workflow_runs } = await response.json();
    covered = coveredBy(
      workflow_runs.map((run) => run.head_sha),
      changedSince,
    );
  } catch (error) {
    console.log(`Could not read earlier runs: ${error.message}`);
  }
  console.log(
    covered
      ? `Browser tests skipped: ${covered} passed and only notes changed since.`
      : "Browser tests needed.",
  );
  appendFileSync(process.env.GITHUB_OUTPUT, `needed=${!covered}\n`);
}
