"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FilePlus2,
  Search,
  LogOut,
  Menu,
  X,
  UserRound,
} from "lucide-react";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/bills/new", label: "Add Bill", icon: FilePlus2 },
  { href: "/search", label: "Search", icon: Search },
];

function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="46" height="46" rx="11" fill="#d9a441" stroke="#081a2b" strokeOpacity="0.25" />
      <path
        d="M10 33.5L19.5 15l6.2 10.4L29.5 20l8.5 13.5H10z"
        fill="#081a2b"
        stroke="#081a2b"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="36.5" cy="12.5" r="2.6" fill="#081a2b" />
    </svg>
  );
}

export default function Navbar({ username }: { username: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="no-print sticky top-0 z-40 border-b border-navy-950/60 bg-navy-900/95 backdrop-blur supports-[backdrop-filter]:bg-navy-900/90">
      {/* gold hairline */}
      <div className="h-[3px] w-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600" />
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6">
        {/* Brand */}
        <Link href="/dashboard" className="flex min-w-0 items-center gap-3">
          <LogoMark size={38} />
          <span className="min-w-0 leading-tight">
            <span className="block font-display text-[19px] font-semibold tracking-[0.18em] text-gold-200">
              GULFAM
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.32em] text-slate-300/90">
              Bills &amp; Expense Ledger
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Primary">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`group relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  active ? "text-gold-300" : "text-slate-200 hover:text-white"
                }`}
              >
                <Icon size={16} strokeWidth={2.2} className={active ? "text-gold-400" : "text-slate-400 group-hover:text-gold-300"} />
                {label}
                <span
                  className={`absolute inset-x-3 -bottom-[13px] h-[3px] rounded-t-full transition-all ${
                    active ? "bg-gold-400 opacity-100" : "opacity-0"
                  }`}
                />
              </Link>
            );
          })}

          <span className="mx-2 h-6 w-px bg-white/10" aria-hidden="true" />

          <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1.5 pl-2 pr-3 text-xs font-medium text-slate-200">
            <UserRound size={14} className="text-gold-300" />
            <span className="max-w-[120px] truncate">{username}</span>
          </span>
          <button
            onClick={logout}
            disabled={loggingOut}
            title="Sign out"
            className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-gold-400/40 hover:text-gold-300 disabled:opacity-60"
          >
            <LogOut size={14} />
            {loggingOut ? "…" : "Sign out"}
          </button>
        </nav>

        {/* Mobile toggle */}
        <button
          className="ml-auto rounded-lg border border-white/10 p-2 text-slate-200 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile panel */}
      {open && (
        <div className="border-t border-white/10 bg-navy-900 px-4 pb-4 pt-2 md:hidden">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold ${
                isActive(href) ? "bg-white/5 text-gold-300" : "text-slate-200"
              }`}
            >
              <Icon size={17} /> {label}
            </Link>
          ))}
          <button
            onClick={logout}
            className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-slate-200"
          >
            <LogOut size={17} /> Sign out ({username})
          </button>
        </div>
      )}
    </header>
  );
}
