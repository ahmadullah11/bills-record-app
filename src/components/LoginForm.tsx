"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  UserRound,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  TriangleAlert,
  KeyRound,
} from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Invalid credentials.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error — please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <p className="font-mono text-[9.5px] uppercase tracking-[0.35em] text-gold-600">
        Restricted — Desk Credentials
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.08] text-navy-900">
        Sign in to the<br />
        <span className="italic text-gold-600">Gulfam Ledger.</span>
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        Use your desk credentials to open the books. Your session stays valid for 12 hours.
      </p>

      <form onSubmit={onSubmit} className="mt-7 space-y-4">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            <TriangleAlert size={17} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <div>
          <label htmlFor="username" className="mb-1.5 block font-mono text-[9.5px] font-semibold uppercase tracking-[0.25em] text-slate-500">
            Username
          </label>
          <div className="relative">
            <UserRound size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="username"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full rounded-xl border border-line bg-white py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-400/40"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block font-mono text-[9.5px] font-semibold uppercase tracking-[0.25em] text-slate-500">
            Password
          </label>
          <div className="relative">
            <Lock size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-line bg-white py-3.5 pl-11 pr-12 text-sm font-medium outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-400/40"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:text-navy-800"
            >
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-200 shadow-[0_14px_35px_rgba(8,26,43,0.35)] transition hover:bg-navy-800 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <KeyRound size={17} />
          )}
          {loading ? "Opening the books…" : "Open the Ledger"}
          {!loading && <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />}
        </button>
      </form>

      {/* Demo credentials */}
      <div className="mt-6 rounded-2xl border border-dashed border-gold-500/50 bg-gold-200/20 p-4">
        <p className="font-mono text-[8.5px] uppercase tracking-[0.3em] text-gold-600">Demo Desk</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <code className="rounded-lg bg-navy-900 px-3 py-2 font-mono text-xs font-semibold text-gold-200">
            admin / admin123
          </code>
          <button
            type="button"
            onClick={() => {
              setUsername("admin");
              setPassword("admin123");
              setError(null);
            }}
            className="rounded-lg border border-gold-500/60 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-gold-600 transition hover:bg-gold-300/30"
          >
            Autofill
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-[10.5px] font-medium text-slate-400">
        Trouble signing in? Contact the mine office — credentials are issued per desk.
      </p>
    </div>
  );
}
