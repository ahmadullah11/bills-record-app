import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getSession } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import { ShieldCheck, Pickaxe } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar username={session.username} />
      <main className="flex-1">{children}</main>
      <footer className="no-print border-t border-navy-950/50 bg-navy-900">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-3 px-4 py-4 text-[11px] text-slate-400 sm:flex-row sm:px-6">
          <p className="flex items-center gap-2">
            <Pickaxe size={13} className="text-gold-400" />
            <span>
              <span className="font-semibold text-gold-200">Gulfam Bills &amp; Expense Ledger</span>
              {" "}· B2B books of account · Project Gulfam · M01-A Mine
            </span>
          </p>
          <p className="flex items-center gap-2 font-mono uppercase tracking-wider">
            <ShieldCheck size={13} className="text-gold-400" />
            Next.js · MongoDB Atlas · JWT session
          </p>
        </div>
      </footer>
    </div>
  );
}
