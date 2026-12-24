import type { ChildProcess, SpawnOptions } from "node:child_process";
export function interruptSignal(): AbortSignal;
export function runNode(
  args: string[],
  options: SpawnOptions,
  signal: AbortSignal,
  onStart?: (child: ChildProcess) => void,
): Promise<number>;
export function stopServer(
  child: ChildProcess | undefined,
  graceMs?: number,
): Promise<void>;
export function removeRunDirectory(directory: string): Promise<void>;
