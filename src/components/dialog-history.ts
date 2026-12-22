/**
 * Browser Back closes the open dialog instead of leaving the page. Opening a
 * dialog adds one history entry for the same page; Back removes it and asks the
 * top dialog to close, so a draft still gets its "Bỏ thay đổi?" question.
 *
 * Closing a dialog any other way leaves that entry in place. Going back
 * programmatically would race with a link or action that navigates while the
 * dialog closes. The entry is reused by the next dialog, and passed over
 * when Back goes from it to the page it belongs to.
 */
const entry = "fmDialog"; // on the added entry
const page = "fmDialogPage"; // on the entry it was added to; same value

function mark(key: string): string | null {
  const state: unknown = window.history.state;
  const value =
    state && typeof state === "object"
      ? (state as Record<string, unknown>)[key]
      : null;
  return typeof value === "string" ? value : null;
}

let lastEntry: string | null = null;
let topDialog: () => (() => void) | undefined = () => undefined;
let listening = false;

function onPopState() {
  const left = lastEntry;
  lastEntry = mark(entry);
  const close = topDialog();
  if (close) {
    if (lastEntry) return;
    close();
    // A dialog that is saving, or that asks first, is still open: Back must
    // keep working for it.
    window.setTimeout(() => {
      if (topDialog()) holdBack();
    }, 350);
  } else if (left && mark(page) === left) {
    // Only this exact step is empty; Back between other pages is never doubled.
    window.history.back();
  }
}

/** Makes the next Back close a dialog. Safe to call for every opened dialog. */
export function holdBack() {
  if (!listening) {
    listening = true;
    window.addEventListener("popstate", onPopState);
  }
  lastEntry = mark(entry);
  if (lastEntry) return;
  lastEntry = `${Date.now()}-${Math.random()}`;
  // Next keeps its router state in the same object, so carry it over.
  const { state } = window.history;
  window.history.replaceState({ ...state, [page]: lastEntry }, "");
  window.history.pushState({ ...state, [entry]: lastEntry }, "");
}

export function setTopDialog(find: typeof topDialog) {
  topDialog = find;
}
