"use client";
import { useI18n } from "@/i18n/provider";

import "@/components/dialog-content.css";
import "@/components/dialog-frame.css";
import { holdBack, setTopDialog } from "@/components/dialog-history";
import { focusInvalidNumber } from "@/components/localized-input";
import { focusPointerControl } from "@/components/pointer-focus";
import { ToastViewport } from "@/components/toast";
import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

// Each open dialog with how to ask it to close, in the order they were opened.
const openDialogs = new Map<HTMLDialogElement, { current: () => void }>();
let previousOverflow = "";
// When the last open dialog went away; one that opens at once takes its place.
let emptiedAt = -Infinity;
setTopDialog(() => [...openDialogs.values()].at(-1)?.current);

function updateDialogStack() {
  const stack = [...openDialogs.keys()];
  stack.forEach((element, index) => {
    const covered = index < stack.length - 1;
    element.inert = covered;
    if (covered) element.setAttribute("aria-hidden", "true");
    else element.removeAttribute("aria-hidden");
  });
  window.dispatchEvent(new Event("fm-dialog-stack-change"));
}

export function Modal({
  title,
  children,
  onClose,
  busy = false,
  size = "form",
  description,
  footer,
  notice,
  stableTabs = false,
  initialFocusRef,
  startInField = size === "form",
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
  size?: "form" | "detail" | "confirm" | "review" | "help";
  description?: ReactNode;
  footer?: ReactNode;
  /** The outcome of the last save, right above the buttons. */
  notice?: ReactNode;
  stableTabs?: boolean;
  initialFocusRef?: { readonly current: HTMLElement | null };
  /** Start in the first field on a computer, or at the title on touch. */
  startInField?: boolean;
}) {
  const { t: tr } = useI18n("expenses");

  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Where focus starts depends on what the dialog was opened as.
  const openedInField = useRef(startInField);
  const outsidePointer = useRef(false);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closingRef = useRef(false);
  function finishClose() {
    if (!closingRef.current) return;
    closingRef.current = false;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    onClose();
  }
  function requestClose() {
    if (busy || closingRef.current) return;
    if (
      size !== "help" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      onClose();
      return;
    }
    if (dialog.current) {
      const style = getComputedStyle(dialog.current);
      dialog.current.style.setProperty(
        "--help-exit-transform",
        style.transform,
      );
      dialog.current.style.setProperty("--help-exit-opacity", style.opacity);
    }
    closingRef.current = true;
    setClosing(true);
    // Keep the native modal, focus trap and scroll lock until exit completes.
    // The fallback also releases it if animations are disabled or interrupted.
    closeTimer.current = setTimeout(finishClose, 300);
  }
  const askToClose = useRef(requestClose);
  useEffect(() => {
    askToClose.current = requestClose;
  });
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const trigger =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    if (openDialogs.size === 0) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    // Changing what "Ghi" records swaps the form; it should not slide in again.
    if (openDialogs.size === 0 && performance.now() - emptiedAt < 100)
      element.dataset.swapped = "";
    openDialogs.set(element, askToClose);
    element.showModal();
    holdBack();
    updateDialogStack();
    if (initialFocusRef?.current)
      initialFocusRef.current.focus({ preventScroll: true });
    else if (openedInField.current) {
      // Opening a form should not land on "×". With a mouse and keyboard the
      // first field is ready to type in; on touch the title is read first so
      // the keyboard does not cover the form.
      const field = window.matchMedia("(pointer: fine) and (min-width: 701px)")
        .matches
        ? [
            ...element.querySelectorAll<HTMLElement>(
              ".dialog-body :is(input:not([type=hidden]):not([type=radio]):not([type=checkbox]), select, textarea):not(:disabled):not([readonly])",
            ),
          ].find((control) => control.getClientRects().length > 0)
        : undefined;
      (
        field ?? element.querySelector<HTMLElement>(`#${CSS.escape(titleId)}`)
      )?.focus({ preventScroll: true });
    }
    const viewport = window.visualViewport;
    const fitViewport = () => {
      // Pinch zoom must remain browser-controlled; keyboard resizing has scale 1.
      if (viewport && viewport.scale !== 1) return;
      element.style.setProperty(
        "--dialog-visible-height",
        `${viewport?.height ?? window.innerHeight}px`,
      );
      element.style.setProperty(
        "--dialog-visible-top",
        `${viewport?.offsetTop ?? 0}px`,
      );
    };
    fitViewport();
    viewport?.addEventListener("resize", fitViewport);
    viewport?.addEventListener("scroll", fitViewport);
    window.addEventListener("resize", fitViewport);
    return () => {
      viewport?.removeEventListener("resize", fitViewport);
      viewport?.removeEventListener("scroll", fitViewport);
      window.removeEventListener("resize", fitViewport);
      if (closeTimer.current) clearTimeout(closeTimer.current);
      element.close();
      openDialogs.delete(element);
      updateDialogStack();
      if (openDialogs.size === 0) {
        emptiedAt = performance.now();
        document.body.style.overflow = previousOverflow;
      } else holdBack();
      // React may remove the dialog before its passive cleanup; restore focus explicitly.
      const returnTarget = trigger?.isConnected
        ? trigger.getClientRects().length
          ? trigger
          : trigger
              .closest("[data-focus-return]")
              ?.querySelector<HTMLElement>("[data-focus-return-target]")
        : null;
      if (
        returnTarget &&
        returnTarget !== document.body &&
        !returnTarget.classList.contains("skip-link")
      )
        returnTarget.focus({ preventScroll: true });
      else {
        const parent = [...openDialogs.keys()].at(-1);
        if (parent)
          parent
            .querySelector<HTMLElement>("button:not([disabled])")
            ?.focus({ preventScroll: true });
        // A parent and its confirmation may unmount together. Keep the opener
        // already restored by the parent rather than overriding it with main.
        else if (
          !document.activeElement ||
          document.activeElement === document.body
        )
          document.querySelector<HTMLElement>("main")?.focus();
      }
    };
  }, [initialFocusRef, titleId]);
  return (
    <dialog
      ref={dialog}
      onSubmitCapture={(event) => {
        if (focusInvalidNumber(event.target as HTMLFormElement)) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      className={`expense-dialog dialog-shell dialog-${size}${stableTabs ? " dialog-stable-tabs" : ""}`}
      aria-labelledby={titleId}
      aria-describedby={description ? `${titleId}-description` : undefined}
      data-closing={closing || undefined}
      onAnimationEnd={(event) => {
        if (
          event.target === event.currentTarget &&
          event.animationName === "help-slide-out"
        )
          finishClose();
      }}
      onKeyDown={(event) => {
        if (size !== "help" || event.key !== "Tab") return;
        const controls = [
          ...event.currentTarget.querySelectorAll<HTMLElement>(
            "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]",
          ),
        ].filter(
          (element) =>
            element.tabIndex >= 0 && element.getClientRects().length > 0,
        );
        const first = controls[0],
          last = controls.at(-1);
        const active = document.activeElement;
        // TOC navigation focuses headings (tabIndex=-1) after the buttons.
        // Native dialog tabbing can otherwise leave the page for browser chrome.
        const beforeFirst =
          active &&
          first &&
          Boolean(
            first.compareDocumentPosition(active) &
            Node.DOCUMENT_POSITION_PRECEDING,
          );
        const afterLast =
          active &&
          last &&
          Boolean(
            last.compareDocumentPosition(active) &
            Node.DOCUMENT_POSITION_FOLLOWING,
          );
        const target =
          event.shiftKey && (active === first || beforeFirst)
            ? last
            : !event.shiftKey && (active === last || afterLast)
              ? first
              : null;
        if (target) {
          event.preventDefault();
          target.focus();
        }
      }}
      onPointerDown={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        outsidePointer.current =
          event.target === event.currentTarget &&
          (event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom);
      }}
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const outside =
          event.target === event.currentTarget &&
          (event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom);
        if (outsidePointer.current && outside) requestClose();
        outsidePointer.current = false;
      }}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        requestClose();
      }}
    >
      <div className="expense-dialog-heading">
        <div>
          <h2 id={titleId} tabIndex={-1}>
            {title}
          </h2>
          {description && (
            <p id={`${titleId}-description`} className="dialog-description">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          className="expense-icon-button"
          aria-label={tr("Đóng")}
          data-tooltip={tr("Đóng")}
          data-tooltip-escape="pass"
          disabled={busy}
          onMouseDown={focusPointerControl}
          onClick={requestClose}
        >
          <X size={20} />
        </button>
      </div>
      <ToastViewport dialogRef={dialog} />
      <div className="dialog-body">{children}</div>
      {footer && (
        <div className="dialog-footer">
          {notice}
          <div
            className="dialog-footer-actions"
            onMouseDownCapture={focusPointerControl}
          >
            {footer}
          </div>
        </div>
      )}
    </dialog>
  );
}
