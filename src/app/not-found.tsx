import Link from "next/link";
import { FileSearch, LayoutDashboard } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-paper px-6">
      <div className="text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-gold-600">404 — Entry not found</p>
        <h1 className="mt-4 font-display text-5xl font-semibold text-navy-900">This page isn&apos;t in the ledger.</h1>
        <p className="mt-3 text-slate-600">The bill or page you are looking for does not exist or was deleted.</p>
        <Link
          href="/dashboard"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-semibold text-gold-200 transition hover:bg-navy-800"
        >
          <LayoutDashboard size={16} /> Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
