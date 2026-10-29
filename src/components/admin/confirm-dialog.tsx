"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AdminButton } from "./ui";

/** Accessible confirmation built on the native <dialog> element (focus is trapped by the browser). */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Delete",
  loading,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body?: ReactNode;
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="m-auto w-[min(92vw,28rem)] rounded-2xl border-2 border-ink bg-white p-0 text-ink shadow-[var(--shadow-sticker-lg)] backdrop:bg-ink/50"
      aria-labelledby="confirm-title"
    >
      <div className="p-6">
        <h2 id="confirm-title" className="font-display text-2xl font-bold">
          {title}
        </h2>
        {body && <div className="mt-2 text-muted">{body}</div>}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AdminButton variant="secondary" onClick={onCancel} autoFocus>
            Cancel
          </AdminButton>
          <AdminButton variant="danger" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </AdminButton>
        </div>
      </div>
    </dialog>
  );
}
