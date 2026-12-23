"use client";

import { useEffect, useRef } from "react";

/**
 * Modal — a dialog over the page. Closes on Escape, on the overlay
 * click, or on the close button. Renders nothing when closed.
 *
 * Accessible by design: focus moves into the dialog when it opens
 * and returns to whatever opened it when it closes, Tab stays
 * inside the dialog while it is open, and the dialog is labelled
 * for screen readers. Long content scrolls inside the dialog
 * instead of growing past the viewport.
 * @param {object} props
 * @param {boolean} props.open
 * @param {() => void} props.onClose
 * @param {string} props.title
 * @param {"md"|"lg"} [props.size] md is the standard dialog,
 *   lg is the wide dialog for tables and multi-step flows.
 *   Defaults to "md".
 * @param {import("react").ReactNode} props.children
 * @returns {import("react").ReactElement|null}
 */
export default function Modal({ open, onClose, title, size = "md", children }) {
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    // Remember what opened the dialog so focus can go back there.
    triggerRef.current = document.activeElement;
    const dialog = dialogRef.current;
    if (dialog) dialog.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      // Focus trap: Tab cycles within the dialog.
      const focusable = dialog.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      // Focus goes back to the trigger, when it is still there.
      const trigger = triggerRef.current;
      if (trigger && typeof trigger.focus === "function" && document.contains(trigger)) {
        trigger.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const widthClass = size === "lg" ? "max-w-2xl" : "max-w-lg";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="presentation"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-ink/50" aria-hidden="true" />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-modal-scroll="true"
        className={`relative max-h-[90vh] w-full overflow-y-auto rounded-lg border border-line bg-white p-6 shadow-lg outline-none ${widthClass}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-md px-2 py-1 text-xl leading-none text-muted hover:bg-surface hover:text-ink"
          >
            ×
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
