"use client";

import Link from "next/link";
import { TriangleAlert, RefreshCcw, LayoutDashboard } from "lucide-react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-[60vh] place-items-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-xl">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-red-50 text-red-500 ring-1 ring-red-200">
          <TriangleAlert size={26} />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-navy-900">The ledger hiccuped</h1>
        <p className="mt-2 text-sm text-slate-600">{error.message || "Something went wrong while reading the books."}</p>
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gold-200 transition hover:bg-navy-800"
          >
            <RefreshCcw size={14} /> Try again
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-600 transition hover:bg-paper"
          >
            <LayoutDashboard size={14} /> Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
