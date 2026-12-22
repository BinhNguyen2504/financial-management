/**
 * Keeps an open form when the session ends. The shell registers how to sign in
 * again; the request that was refused is then sent once more. A 401 is answered
 * before anything is written, so repeating it cannot save twice.
 */
type Recover = () => Promise<boolean>;

let recover: Recover | null = null;
let pending: Promise<boolean> | null = null;

export function setSessionRecovery(next: Recover) {
  recover = next;
  return () => {
    if (recover === next) recover = null;
  };
}

/**
 * Resolves to whether the same person is signed in again. Without an open
 * dialog there is nothing to lose, so the caller handles the ended session.
 */
export function recoverSession(): Promise<boolean> {
  if (!recover || !document.querySelector("dialog[open]"))
    return Promise.resolve(false);
  pending ??= recover().finally(() => {
    pending = null;
  });
  return pending;
}

const channelName = "fm-signed-out";

/** Signing out on purpose must close every tab, even one with an open form. */
export function announceSignOut() {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(channelName);
  channel.postMessage(null);
  channel.close();
}
export function onSignOutElsewhere(listener: () => void) {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const channel = new BroadcastChannel(channelName);
  channel.onmessage = listener;
  return () => channel.close();
}
