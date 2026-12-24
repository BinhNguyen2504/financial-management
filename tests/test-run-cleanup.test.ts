import { spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  removeRunDirectory,
  runNode,
  stopServer,
} from "../scripts/lib/test-run.mjs";

const roots: string[] = [];
function temporary() {
  const root = mkdtempSync(join(tmpdir(), "fm-test-run-"));
  roots.push(root);
  return root;
}
function alive(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  for (const root of roots.splice(0))
    rmSync(root, { recursive: true, force: true });
});

describe("test runner cleanup", () => {
  it("removes the run directory but not what its node_modules link points to", async () => {
    const root = temporary();
    const shared = join(root, "node_modules");
    const app = join(root, "browser-app-abc123");
    mkdirSync(shared);
    writeFileSync(join(shared, "package.txt"), "keep");
    mkdirSync(join(app, ".next"), { recursive: true });
    symlinkSync(shared, join(app, "node_modules"), "dir");

    await removeRunDirectory(app);

    expect(existsSync(app)).toBe(false);
    expect(readFileSync(join(shared, "package.txt"), "utf8")).toBe("keep");
  });

  it("keeps the directory for debugging when TEST_KEEP_TEMP=1", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    vi.stubEnv("TEST_KEEP_TEMP", "1");
    const app = temporary();

    await removeRunDirectory(app);

    expect(existsSync(app)).toBe(true);
    expect(log).toHaveBeenCalledWith(expect.stringContaining(app));
  });

  it("reports the exit code and waits for an interrupted child to finish", async () => {
    const controller = new AbortController();
    expect(
      await runNode(["-e", "process.exit(3)"], {}, controller.signal),
    ).toBe(3);

    const marker = join(temporary(), "closed.txt");
    const script = `process.on("SIGTERM",()=>setTimeout(()=>{require("node:fs").writeFileSync(${JSON.stringify(marker)},"yes");process.exit(0)},150));setInterval(()=>{},1000);console.log("ready")`;
    const running = runNode(
      ["-e", script],
      { stdio: ["ignore", "pipe", "inherit"] },
      controller.signal,
      (child) => child.stdout?.once("data", () => controller.abort()),
    );
    await running;
    expect(readFileSync(marker, "utf8")).toBe("yes");
  });

  it("stops a detached server, including one that ignores SIGTERM or already exited", async () => {
    const stubborn = spawn(
      process.execPath,
      [
        "-e",
        `process.on("SIGTERM",()=>{});setInterval(()=>{},1000);console.log("ready")`,
      ],
      { detached: true, stdio: ["ignore", "pipe", "ignore"] },
    );
    await new Promise((resolve) => stubborn.stdout.once("data", resolve));
    await stopServer(stubborn, 200);
    expect(alive(stubborn.pid!)).toBe(false);
    await stopServer(stubborn, 200);
    await stopServer(undefined);
  });

  it("turns Ctrl+C into a normal finish so cleanup code runs", async () => {
    const root = temporary();
    const app = join(root, "run");
    mkdirSync(app);
    const library = pathToFileURL(
      join(process.cwd(), "scripts/lib/test-run.mjs"),
    ).href;
    const script = join(root, "runner.mjs");
    writeFileSync(
      script,
      `import { interruptSignal, removeRunDirectory, runNode } from ${JSON.stringify(library)};
const signal = interruptSignal();
try {
  await runNode(["-e", "console.log('ready');setInterval(()=>{},1000)"], { stdio: "inherit" }, signal);
  signal.throwIfAborted();
} finally {
  await removeRunDirectory(${JSON.stringify(app)});
}
`,
    );
    for (const name of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
      mkdirSync(app, { recursive: true });
      const runner = spawn(process.execPath, [script], {
        stdio: ["ignore", "pipe", "ignore"],
        env: { ...process.env, TEST_KEEP_TEMP: "" },
      });
      await new Promise((resolve) => runner.stdout.once("data", resolve));
      const exited = new Promise((resolve) => runner.once("exit", resolve));
      runner.kill(name);
      expect(await exited).toBe(1);
      expect(existsSync(app)).toBe(false);
    }
  });
});
