import { spawn } from "node:child_process";
import { rm } from "node:fs/promises";

// Shared by the isolated test runners, so each one ends without leaving a
// server, a build or a database behind.

/**
 * Aborts on Ctrl+C, a stop request or a closed terminal. The process itself
 * stays alive, so the runner still reaches its `finally` cleanup.
 */
export function interruptSignal() {
  const controller = new AbortController();
  for (const name of ["SIGINT", "SIGTERM", "SIGHUP"])
    process.on(name, () =>
      controller.abort(new Error(`Test run stopped by ${name}`)),
    );
  return controller.signal;
}

/** Runs Node and resolves with its exit code, only once it has really exited. */
export function runNode(args, options, signal, onStart) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, options);
    const stop = () => child.kill("SIGTERM");
    child.once("error", reject);
    child.once("exit", (code) => {
      signal.removeEventListener("abort", stop);
      resolve(code ?? 1);
    });
    if (signal.aborted) stop();
    else signal.addEventListener("abort", stop, { once: true });
    onStart?.(child);
  });
}

/** Stops a detached server with its process group, by force after the grace period. */
export async function stopServer(child, graceMs = 10_000) {
  if (!child?.pid) return;
  const kill = (name) => {
    try {
      process.kill(-child.pid, name);
    } catch {
      /* Already stopped. */
    }
  };
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = new Promise((resolve) => child.once("exit", resolve));
  kill("SIGTERM");
  const force = setTimeout(() => kill("SIGKILL"), graceMs);
  await exited;
  clearTimeout(force);
}

/**
 * Removes a directory this run created with mkdtemp. Links inside it, such as
 * node_modules, are removed without touching their target. A failure here is
 * reported but never changes the test result.
 */
export async function removeRunDirectory(directory) {
  if (process.env.TEST_KEEP_TEMP === "1") {
    console.log(`Kept for debugging (TEST_KEEP_TEMP=1): ${directory}`);
    return;
  }
  try {
    await rm(directory, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 200,
    });
  } catch (error) {
    console.warn(`Could not remove ${directory}: ${error.message}`);
  }
}
