#!/usr/bin/env node
// SessionStart hook: tells Claude how this copy compares with GitHub and where
// the work stands (docs/HANDOFF.md). It only fetches; it never pulls, commits or
// pushes, so it cannot overwrite unsaved work. In a cloud session it also
// installs the packages. Never blocks the session.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
const git = (...args) => {
  const result = spawnSync("git", args, {
    cwd: root,
    encoding: "utf8",
    timeout: 15_000,
    env: {
      ...process.env,
      GIT_TERMINAL_PROMPT: "0",
      GIT_SSH_COMMAND: "ssh -o BatchMode=yes -o ConnectTimeout=8",
    },
  });
  return result.status === 0 ? result.stdout.trim() : null;
};
try {
  const lines = [];
  const fetched = git("fetch", "--quiet", "origin") !== null;
  if (!fetched)
    lines.push("Could not reach GitHub: the comparison below may be old.");
  const branch = git("branch", "--show-current") || "(detached)";
  const [behind, ahead] = (
    git("rev-list", "--left-right", "--count", "origin/main...HEAD") ?? "? ?"
  ).split(/\s+/);
  lines.push(
    `Branch ${branch}: ${behind} commits behind origin/main, ${ahead} ahead.`,
  );
  const unpushed = git("rev-list", "--count", "HEAD", "--not", "--remotes");
  if (unpushed && unpushed !== "0")
    lines.push(`${unpushed} commits here are not on GitHub yet.`);
  const changed = git("status", "--porcelain", "--untracked-files=no");
  if (changed)
    lines.push(`${changed.split("\n").length} tracked files are not committed.`);
  if (
    process.env.CLAUDE_CODE_REMOTE === "true" &&
    !existsSync(resolve(root, "node_modules"))
  ) {
    const install = spawnSync("npm", ["ci", "--no-audit", "--no-fund"], {
      cwd: root,
      stdio: "ignore",
      timeout: 240_000,
    });
    lines.push(
      install.status === 0
        ? "Packages installed."
        : "npm ci failed: run it before any check.",
    );
  }
  // Unfinished work waits on a branch, with its own version of the notes.
  const open = git(
    "for-each-ref",
    "--no-merged=origin/main",
    "--sort=-committerdate",
    "--count=8",
    "--format=%(refname:short) (%(committerdate:short)): %(subject)",
    "refs/remotes/origin",
  );
  if (open)
    lines.push(
      "",
      "Branches not in main yet (read theirs with git show <branch>:docs/HANDOFF.md):",
      open,
    );
  const onMain = git("show", "origin/main:docs/HANDOFF.md");
  const file = resolve(root, "docs/HANDOFF.md");
  const here = existsSync(file) ? readFileSync(file, "utf8").trim() : null;
  if (here) lines.push("", "docs/HANDOFF.md in this copy:", "", here);
  if (onMain && onMain !== here)
    lines.push("", "docs/HANDOFF.md on main differs:", "", onMain);
  console.log(lines.join("\n"));
} catch {
  // Being out of date is not a reason to stop a session.
}
process.exit(0);
