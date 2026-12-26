/** Who may delete their own account, and what counts as proof that it is them. */

/** How long an email code confirms the person for this one action. */
export const CODE_VALID_SECONDS = 10 * 60;
/** Clocks of the sign-in service and this server may differ a little. */
const CLOCK_SKEW_SECONDS = 60;

/**
 * `ACCOUNT_DELETION`: empty keeps the feature off, a list of emails opens it for
 * those people only, `all` opens it for everyone.
 */
export function deletionOpenFor(
  setting: string | undefined,
  email: string | undefined,
): boolean {
  const value = setting?.trim().toLowerCase();
  if (!value) return false;
  if (value === "all") return true;
  const address = email?.trim().toLowerCase();
  return (
    !!address &&
    value
      .split(",")
      .map((item) => item.trim())
      .includes(address)
  );
}

/** True only for the public text: named test accounts do not count. */
export function deletionOpenToAll(setting: string | undefined): boolean {
  return setting?.trim().toLowerCase() === "all";
}

/**
 * Reads the `amr` claim of a verified token. Refreshing a session keeps the
 * original time, so only a code entered recently passes. A claim without times
 * proves nothing and is refused.
 */
export function confirmedByRecentCode(amr: unknown, now: number): boolean {
  if (!Array.isArray(amr)) return false;
  return amr.some((entry: unknown) => {
    if (!entry || typeof entry !== "object") return false;
    const { method, timestamp } = entry as Record<string, unknown>;
    if (method !== "otp" || typeof timestamp !== "number") return false;
    const age = now - timestamp;
    return age >= -CLOCK_SKEW_SECONDS && age <= CODE_VALID_SECONDS;
  });
}
