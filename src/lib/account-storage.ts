/** What this browser keeps for one person: their notes, page views, dismissals. */
export function clearAccountStorage(accountId: string) {
  for (const open of [() => localStorage, () => sessionStorage]) {
    try {
      const storage = open();
      for (const key of Object.keys(storage))
        if (key.startsWith("fm-") && key.includes(`:${accountId}`))
          storage.removeItem(key);
    } catch {
      // Blocked storage has nothing of ours to remove.
    }
  }
}

const DELETED_KEY = "fm-account-deleted";

/** The page after a deletion says so once, in this tab only. */
export function rememberAccountDeleted() {
  try {
    sessionStorage.setItem(DELETED_KEY, "1");
  } catch {
    // The person still lands on the public page, signed out.
  }
}
export function accountDeletedHere(): boolean {
  try {
    return sessionStorage.getItem(DELETED_KEY) === "1";
  } catch {
    return false;
  }
}
export function forgetAccountDeleted() {
  try {
    sessionStorage.removeItem(DELETED_KEY);
  } catch {
    // Nothing was stored.
  }
}
