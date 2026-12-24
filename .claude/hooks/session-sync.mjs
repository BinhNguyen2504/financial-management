#!/usr/bin/env node
// Keeps this copy in step with GitHub, for work that moves between the owner's
// Mac and Claude cloud. Called with:
//   start   session opened: update, then print where the work stands
//   prompt  every message: update, and speak only when something is off
//   stop    Claude is about to finish: ask once to commit and push what is left
// It updates only by fast-forward, only on main and only with nothing
// uncommitted, so it can never overwrite work. It never commits or pushes.
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] ?? "start";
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
/** Messages often follow each other quickly; GitHub is asked every 2 minutes. */
function fetchedRecently() {
  const file = git("rev-parse", "--git-path", "FETCH_HEAD");
  try {
    return Date.now() - statSync(resolve(root, file)).mtimeMs < 120_000;
  } catch {
    return false;
  }
}
const count = (range) => Number(git("rev-list", "--count", ...range) ?? 0);

function update() {
  const lines = [];
  if (
    !(mode === "prompt" && fetchedRecently()) &&
    git("fetch", "--quiet", "--prune", "origin") === null
  )
    lines.push("Could not reach GitHub, so this copy may be out of date.");
  const branch = git("branch", "--show-current") || "(detached)";
  const behind = count(["HEAD..origin/main"]);
  if (behind) {
    const clean = git("status", "--porcelain", "--untracked-files=no") === "";
    const before = git("rev-parse", "--short", "HEAD");
    if (
      branch === "main" &&
      clean &&
      git("merge", "--ff-only", "--quiet", "origin/main") !== null
    ) {
      lines.push(
        `Updated main with ${behind} commits from GitHub (${before} to ${git("rev-parse", "--short", "HEAD")}).`,
      );
      if (git("diff", "--name-only", before, "HEAD", "--", "package-lock.json"))
        lines.push("package-lock.json changed: run npm ci before any check.");
    } else
      lines.push(
        `Branch ${branch} is ${behind} commits behind origin/main and was not updated by itself. Bring it up to date before editing; never reset or force.`,
      );
  }
  return { branch, lines };
}

function start() {
  const { branch, lines } = update();
  lines.unshift(
    `Branch ${branch} at ${git("rev-parse", "--short", "HEAD")}; origin/main at ${git("rev-parse", "--short", "origin/main")}.`,
  );
  const left = unsaved();
  if (left) lines.push(left);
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
      "Branches not in main yet (read their notes with git show <branch>:docs/HANDOFF.md):",
      open,
    );
  const onMain = git("show", "origin/main:docs/HANDOFF.md");
  const file = resolve(root, "docs/HANDOFF.md");
  const here = existsSync(file) ? readFileSync(file, "utf8").trim() : null;
  if (here) lines.push("", "docs/HANDOFF.md in this copy:", "", here);
  if (onMain && onMain !== here)
    lines.push("", "docs/HANDOFF.md on main differs:", "", onMain);
  return lines;
}

/** What GitHub does not have yet, in words, or null. */
function unsaved() {
  const files = (git("status", "--porcelain") ?? "").split("\n").filter(Boolean);
  const commits = count(["HEAD", "--not", "--remotes"]);
  const parts = [];
  if (files.length)
    parts.push(
      `${files.length} changed files are not committed (${files
        .slice(0, 5)
        .map((line) => line.trim().split(/\s+/).slice(1).join(" "))
        .join(", ")}${files.length > 5 ? ", …" : ""})`,
    );
  if (commits) parts.push(`${commits} commits are not on GitHub`);
  return parts.length ? `${parts.join("; ")}.` : null;
}

try {
  if (mode === "stop") {
    const input = JSON.parse(readFileSync(0, "utf8") || "{}");
    const left = input.stop_hook_active ? null : unsaved();
    if (left)
      console.log(
        JSON.stringify({
          decision: "block",
          reason: `${left} The owner continues from another machine, which only sees GitHub. If this session made these changes, follow "Working from two places" in CLAUDE.md: update docs/HANDOFF.md, commit and push. If they are not from this session, leave them alone and tell the owner. If work is still running in the background, say what is not pushed yet.`,
        }),
      );
  } else {
    const lines = mode === "prompt" ? update().lines : start();
    if (lines.length) console.log(lines.join("\n"));
  }
} catch {
  // Being out of date is not a reason to stop a session.
}
process.exit(0);
