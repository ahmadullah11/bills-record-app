import Link from "next/link";
import {
  Plus,
  Search,
  ReceiptText,
  Banknote,
  Calculator,
  CalendarDays,
  BarChart3,
  TrendingUp,
  Wallet,
  Landmark,
  ChevronRight,
  MousePointerClick,
  ArrowRight,
} from "lucide-react";
import { getDashboardSummary } from "@/lib/bills";
import { formatRs } from "@/lib/format";
import BillTable from "@/components/BillTable";
import { HeadBreakdownChart, MonthlyTrendChart } from "@/components/Charts";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const summary = await getDashboardSummary();
  const {
    totalBills,
    totalAmount,
    avgAmount,
    latestMonthTotal,
    latestMonthLabel,
    cashTotal,
    bankTotal,
    headBreakdown,
    monthlyTrend,
    recentBills,
  } = summary;

  const cashPct = totalAmount > 0 ? Math.round((cashTotal / totalAmount) * 100) : 0;

  return (
    <>
      {/* ============ Hero band ============ */}
      <section className="ledger-dots relative overflow-hidden border-b border-navy-950 bg-navy-900">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 size-[480px] rounded-full bg-gold-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 bottom-0 size-[380px] rounded-full bg-navy-600/30 blur-3xl"
        />
        <div className="relative mx-auto max-w-[1440px] px-4 pb-20 pt-9 sm:px-6">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.32em] text-gold-300/90">
            <span className="inline-block size-1.5 rounded-full bg-gold-400" />
            Project Gulfam — Books of Accounts
            <span className="ml-auto hidden text-slate-400 sm:inline">FY 2025–26 · M01-A Mine</span>
          </div>

          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl font-semibold leading-[1.05] text-[#f7f3e8] sm:text-5xl">
                Project Gulfam —{" "}
                <span className="italic text-gold-300">Bills Record</span>
              </h1>
              <p className="mt-4 flex max-w-xl items-start gap-2 text-sm leading-relaxed text-slate-300">
                <MousePointerClick size={16} className="mt-0.5 shrink-0 text-gold-400" />
                <span>
                  One bill is one head — <span className="text-gold-200">Bill No. 01 · “Visit to Rawalpindi” · Rs 5,000</span>.
                  Click any row to open its sub-details: Tickets 1,800 · Taxi 2,000 · Bottles 465 · Food 735 — line by line, P.Id by P.Id.
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/bills/new"
                className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-5 py-3 text-sm font-bold text-navy-950 shadow-[0_10px_25px_rgba(217,164,65,0.35)] transition hover:bg-gold-300"
              >
                <Plus size={17} strokeWidth={2.6} /> Add New Bill
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-xl border border-gold-400/40 bg-white/5 px-5 py-3 text-sm font-semibold text-gold-200 transition hover:border-gold-300 hover:text-gold-100"
              >
                <Search size={16} /> Search Bills
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============ KPI cards (overlap hero) ============ */}
      <div className="relative z-10 mx-auto -mt-12 max-w-[1440px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Total bills */}
          <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_14px_40px_rgba(8,26,43,0.14)]">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                Total Bills
              </p>
              <span className="rounded-lg bg-navy-900/5 p-2 text-navy-800 ring-1 ring-line">
                <ReceiptText size={18} />
              </span>
            </div>
            <p className="mt-2 font-display text-4xl font-semibold text-navy-900">{totalBills}</p>
            <p className="mt-1 text-[11px] font-medium text-slate-500">master entries in the combined ledger</p>
          </div>

          {/* Total amount */}
          <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_14px_40px_rgba(8,26,43,0.14)]">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                Total Amount
              </p>
              <span className="rounded-lg bg-gold-400/15 p-2 text-gold-600 ring-1 ring-gold-400/40">
                <Banknote size={18} />
              </span>
            </div>
            <p className="mt-2 font-display text-[28px] leading-8 font-semibold text-navy-900">{formatRs(totalAmount)}</p>
            <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
              <div className="bg-emerald-500" style={{ width: `${cashPct}%` }} />
              <div className="bg-sky-600" style={{ width: `${100 - cashPct}%` }} />
            </div>
            <p className="mt-1.5 flex items-center justify-between text-[10px] font-medium text-slate-500">
              <span className="flex items-center gap-1"><Wallet size={11} className="text-emerald-600" /> Cash {formatRs(cashTotal)}</span>
              <span className="flex items-center gap-1"><Landmark size={11} className="text-sky-700" /> Bank {formatRs(bankTotal)}</span>
            </p>
          </div>

          {/* Avg / bill */}
          <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_14px_40px_rgba(8,26,43,0.14)]">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                Avg · Per Bill
              </p>
              <span className="rounded-lg bg-navy-900/5 p-2 text-navy-800 ring-1 ring-line">
                <Calculator size={18} />
              </span>
            </div>
            <p className="mt-2 font-display text-[28px] leading-8 font-semibold text-navy-900">{formatRs(Math.round(avgAmount))}</p>
            <p className="mt-1 text-[11px] font-medium text-slate-500">average head amount across all bills</p>
          </div>

          {/* Latest month */}
          <div className="rounded-2xl border border-navy-800 bg-navy-900 p-5 text-gold-200 shadow-[0_14px_40px_rgba(8,26,43,0.3)]">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300/80">
                {latestMonthLabel} Spend
              </p>
              <span className="rounded-lg bg-white/5 p-2 text-gold-300 ring-1 ring-white/10">
                <CalendarDays size={18} />
              </span>
            </div>
            <p className="mt-2 font-display text-[28px] leading-8 font-semibold text-gold-200">{formatRs(latestMonthTotal)}</p>
            <p className="mt-1 text-[11px] font-medium text-slate-400">most recent month on the books</p>
          </div>
        </div>

        {/* ============ Charts ============ */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-5">
          <div className="rounded-2xl border border-line bg-white p-5 lg:col-span-3">
            <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg bg-gold-400/15 p-2 text-gold-600 ring-1 ring-gold-400/40">
                  <BarChart3 size={17} />
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold text-navy-900">Spend by Head</h2>
                  <p className="text-[10.5px] font-medium text-slate-500">Where the money went — labour, material, salary, transport…</p>
                </div>
              </div>
            </div>
            <div className="pt-3">
              {headBreakdown.length > 0 ? (
                <HeadBreakdownChart data={headBreakdown} />
              ) : (
                <p className="py-14 text-center text-sm text-slate-400">No heads recorded yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5 lg:col-span-2">
            <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg bg-navy-900/5 p-2 text-navy-800 ring-1 ring-line">
                  <TrendingUp size={17} />
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold text-navy-900">Monthly Spend Trend</h2>
                  <p className="text-[10.5px] font-medium text-slate-500">Bills &amp; rupees per month — all heads combined</p>
                </div>
              </div>
            </div>
            <div className="pt-3">
              {monthlyTrend.length > 0 ? (
                <MonthlyTrendChart data={monthlyTrend} />
              ) : (
                <p className="py-14 text-center text-sm text-slate-400">No monthly data yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* ============ Master ledger table ============ */}
        <div className="mb-8 mt-5 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_14px_40px_rgba(8,26,43,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-5 py-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-navy-900">Master Ledger — All Bills</h2>
              <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-slate-500">
                S.No · Bill No. · Details · Amount · Project · Head · Transaction Type · Attachment · Notes
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-xl border border-navy-800/30 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-navy-800 transition hover:border-gold-500 hover:text-gold-600"
              >
                <Search size={14} /> Search Bills
              </Link>
              <Link
                href="/bills/new"
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-gold-200 transition hover:bg-navy-800"
              >
                <Plus size={14} strokeWidth={2.8} /> Add New Bill
              </Link>
            </div>
          </div>

          <BillTable bills={recentBills} compact />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-paper/60 px-5 py-3">
            <p className="text-[11px] font-medium text-slate-500">
              Showing the <span className="font-semibold text-navy-800">{recentBills.length}</span> latest bills of{" "}
              <span className="font-semibold text-navy-800">{totalBills}</span> in the ledger.
            </p>
            <Link
              href="/search"
              className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.18em] text-navy-800 transition hover:text-gold-600"
            >
              Full search, filter &amp; CSV export <ChevronRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
