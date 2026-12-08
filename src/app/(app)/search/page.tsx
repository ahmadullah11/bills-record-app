"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Search,
  X,
  Download,
  Printer,
  ReceiptText,
  Banknote,
  Loader2,
  TriangleAlert,
  SlidersHorizontal,
} from "lucide-react";
import BillTable from "@/components/BillTable";
import { HEADS, PROJECTS, TRANSACTION_TYPES } from "@/lib/constants";
import { formatRs, formatDate } from "@/lib/format";
import type { BillListItem } from "@/lib/types";

interface SearchResult {
  count: number;
  totalAmount: number;
  bills: BillListItem[];
}

const selectCls =
  "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/40";

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [head, setHead] = useState("");
  const [project, setProject] = useState("");
  const [transactionType, setTransactionType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const hasFilters = Boolean(q || head || project || transactionType || from || to);

  const runSearch = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (head) params.set("head", head);
    if (project.trim()) params.set("project", project.trim());
    if (transactionType) params.set("transactionType", transactionType);
    if (from) params.set("from", from);
    if (to) params.set("to", to);

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/bills?${params.toString()}`, { signal: controller.signal });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Search failed");
      setResult({ count: data.count, totalAmount: data.totalAmount, bills: data.bills });
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError(e instanceof Error ? e.message : "Search failed");
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, [q, head, project, transactionType, from, to]);

  useEffect(() => {
    const t = setTimeout(runSearch, 280);
    return () => clearTimeout(t);
  }, [runSearch]);

  function clearAll() {
    setQ("");
    setHead("");
    setProject("");
    setTransactionType("");
    setFrom("");
    setTo("");
  }

  function exportCsv() {
    if (!result?.bills.length) return;
    const esc = (v: string | number) => {
      const s = String(v ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = ["S.No", "Bill No.", "Date", "Details", "Amount", "Project", "Head", "Transaction Type", "Notes"];
    const rows = result.bills.map((b, i) => [
      i + 1,
      b.billNo,
      formatDate(b.date),
      b.details,
      b.amount,
      b.project,
      b.head,
      b.transactionType,
      b.notes,
    ]);
    const csv = [header, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gulfam-bills-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      {/* Slim hero */}
      <section className="no-print relative overflow-hidden border-b border-navy-950 bg-navy-900">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-gold-400/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-[1440px] px-4 pb-14 pt-8 sm:px-6">
          <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-gold-300/90">
            <span className="inline-block size-1.5 rounded-full bg-gold-400" />
            Find any entry — bill no · detail · notes · project · head
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-[#f7f3e8] sm:text-5xl">
            Search the <span className="italic text-gold-300">Ledger</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
            Filter every bill in the books — by text, head, project, transaction type or date range —
            then print the sheet or export the slice as CSV.
          </p>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-7 max-w-[1440px] px-4 pb-10 sm:px-6">
        {/* ============ Filter card ============ */}
        <div className="no-print rounded-2xl border border-line bg-white p-5 shadow-[0_14px_40px_rgba(8,26,43,0.16)]">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <SlidersHorizontal size={15} className="text-gold-600" />
            <h2 className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-slate-500">
              Filters
            </h2>
            {loading && <Loader2 size={14} className="animate-spin text-slate-400" />}
            {hasFilters && (
              <button
                onClick={clearAll}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-600 transition hover:border-red-300 hover:text-red-600"
              >
                <X size={12} /> Clear all
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-12">
            <div className="relative col-span-2 md:col-span-4">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Bill No, detail, notes, project, head…"
                aria-label="Search bills"
                className="w-full rounded-lg border border-line bg-white py-2.5 pl-10 pr-3 text-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
              />
            </div>
            <select value={head} onChange={(e) => setHead(e.target.value)} className={`col-span-1 ${selectCls} md:col-span-2`} aria-label="Head">
              <option value="">All Heads</option>
              {HEADS.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
            <input
              list="search-project-options"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              placeholder="All Projects"
              aria-label="Project"
              className={`col-span-1 ${selectCls} md:col-span-3`}
            />
            <datalist id="search-project-options">
              {PROJECTS.map((p) => <option key={p} value={p} />)}
            </datalist>
            <select value={transactionType} onChange={(e) => setTransactionType(e.target.value)} className={`col-span-2 ${selectCls} md:col-span-3`} aria-label="Transaction type">
              <option value="">All Transaction Types</option>
              {TRANSACTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>

            <label className="col-span-1 flex items-center gap-2 md:col-span-3">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">From</span>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`${selectCls} font-mono`} aria-label="From date" />
            </label>
            <label className="col-span-1 flex items-center gap-2 md:col-span-3">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">To</span>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`${selectCls} font-mono`} aria-label="To date" />
            </label>

            {/* Result chips */}
            <div className="col-span-2 flex flex-wrap items-center gap-2 pt-1 md:col-span-6 md:justify-end">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-200/30 px-4 py-1.5 text-[11px] font-bold text-gold-600">
                <ReceiptText size={13} /> {result ? result.count : "—"} matching bills
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-4 py-1.5 text-[11px] font-bold text-gold-200">
                <Banknote size={13} /> Σ {result ? formatRs(result.totalAmount) : "—"}
              </span>
            </div>
          </div>
        </div>

        {/* ============ Results ============ */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_14px_40px_rgba(8,26,43,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <h2 className="font-display text-lg font-semibold text-navy-900">Results</h2>
            <div className="no-print flex items-center gap-2">
              <button
                onClick={exportCsv}
                disabled={!result?.bills.length}
                className="inline-flex items-center gap-2 rounded-lg border border-navy-800/30 px-4 py-2 text-[10.5px] font-bold uppercase tracking-wider text-navy-800 transition hover:border-gold-500 hover:text-gold-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Download size={14} /> Export CSV
              </button>
              <button
                onClick={() => window.print()}
                disabled={!result?.bills.length}
                className="inline-flex items-center gap-2 rounded-lg border border-navy-800/30 px-4 py-2 text-[10.5px] font-bold uppercase tracking-wider text-navy-800 transition hover:border-gold-500 hover:text-gold-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Printer size={14} /> Print
              </button>
            </div>
          </div>

          {error ? (
            <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <TriangleAlert size={30} className="text-red-500" />
              <p className="font-semibold text-red-600">{error}</p>
              <button
                onClick={runSearch}
                className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gold-200"
              >
                Try again
              </button>
            </div>
          ) : loading && !result ? (
            <div className="space-y-2 p-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-11 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : (
            <div className="print-table">
              <BillTable bills={result?.bills ?? []} compact />
            </div>
          )}
        </div>
        <p className="no-print mt-3 text-center font-mono text-[9px] uppercase tracking-[0.3em] text-slate-400">
          Gulfam Bills &amp; Expense Ledger — every entry reconcilable to its source document
        </p>
      </div>
    </>
  );
}
