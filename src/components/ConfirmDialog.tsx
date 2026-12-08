"use client";

import { useEffect } from "react";
import { TriangleAlert, Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  loading = false,
  onConfirm,
  onClose,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, loading, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button
        aria-label="Close dialog"
        onClick={() => !loading && onClose()}
        className="absolute inset-0 cursor-default bg-navy-950/60 backdrop-blur-sm"
      />
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-line bg-white shadow-2xl">
        <div className="flex items-start gap-4 p-6">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-200">
            <TriangleAlert size={22} />
          </span>
          <span className="min-w-0">
            <h2 className="font-display text-xl font-semibold text-navy-900">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{message}</p>
          </span>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-line bg-paper/60 px-6 py-4">
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Keep bill
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-70"
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
