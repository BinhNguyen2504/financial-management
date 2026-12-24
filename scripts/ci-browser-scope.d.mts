export function harmless(file: string): boolean;
export function coveredBy(
  passed: string[],
  changedSince: (sha: string) => string[] | null,
): string | null;
