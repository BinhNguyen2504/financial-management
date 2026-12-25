/** The device was offline, so the request was never sent. */
export const OFFLINE = "OFFLINE";

export const isOffline = () =>
  typeof navigator !== "undefined" && navigator.onLine === false;

const detail = (error: unknown) =>
  (error instanceof Error ? error : {}) as { code?: string; status?: number };

/** Nothing left the device: not a lost answer, and nothing to check later. */
export function notSent(error: unknown) {
  const { code, status } = detail(error);
  return code === OFFLINE && !status;
}

/** The server answered that it did not store the command. */
export function wasRefused(error: unknown) {
  const { code, status = 0 } = detail(error);
  return (
    status >= 400 &&
    status < 500 &&
    ![401, 408, 429].includes(status) &&
    code !== "INVALID_RESPONSE"
  );
}
