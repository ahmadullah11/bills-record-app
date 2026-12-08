import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronLeft,
  FileText,
  Download,
  CalendarDays,
  Briefcase,
  Tags,
  Wallet,
  BadgeCheck,
  TriangleAlert,
  StickyNote,
  Layers,
  Image as ImageIcon,
} from "lucide-react";
import { getBillById } from "@/lib/bills";
import { HEAD_COLORS } from "@/lib/constants";
import { formatDate, formatRs, formatFileSize } from "@/lib/format";
import BillActions from "@/components/BillActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bill & Sub-Details" };

export default async function BillDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bill = await getBillById(id);
  if (!bill) notFound();

  const itemSum = bill.items.reduce((s, it) => s + it.amount, 0);
  const balanced = Math.abs(itemSum - bill.amount) < 0.01;
  const attachmentUrl = `/api/bills/${bill.id}/attachment`;
  const isImage = bill.attachmentMime?.startsWith("image/");
  const isPdf = bill.attachmentMime === "application/pdf";

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      {/* Breadcrumb + actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="no-print inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-navy-800"
        >
          <ChevronLeft size={15} /> Master Ledger · All Bills
        </Link>
        <BillActions id={bill.id} billNo={bill.billNo} details={bill.details} amount={bill.amount} itemCount={bill.items.length} />
      </div>

      {/* ============ Bill head sheet ============ */}
      <article className="print-sheet mt-4 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_18px_50px_rgba(8,26,43,0.18)]">
        <header className="ledger-dots relative flex flex-col gap-6 overflow-hidden bg-navy-900 px-6 py-6 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gold-400/10 blur-3xl"
          />
          <div className="relative">
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-gold-300/90">
              Bill No. — Single Head
            </p>
            <p className="mt-1 font-display text-6xl font-semibold leading-none text-gold-300">
              {bill.billNo}
            </p>
            <h1 className="mt-4 font-display text-2xl font-semibold leading-snug text-[#f7f3e8] sm:text-3xl">
              {bill.details}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10.5px] font-semibold text-slate-200">
                <Briefcase size={11} className="text-gold-400" /> {bill.project}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10.5px] font-semibold text-slate-200">
                <span className="size-2 rounded-full" style={{ background: HEAD_COLORS[bill.head] || "#c98f2e" }} />
                {bill.head}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/40 bg-gold-400/10 px-3 py-1 text-[10.5px] font-semibold text-gold-200">
                <Wallet size={11} /> {bill.transactionType}
              </span>
            </div>
          </div>
          <div className="relative shrink-0 text-left lg:text-right">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.35em] text-gold-300/80">Amount</p>
            <p className="mt-1 font-display text-5xl font-semibold leading-none text-gold-300">
              {formatRs(bill.amount)}
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.25em] text-slate-400">
              <Layers size={11} /> Σ {bill.items.length} sub-detail line{bill.items.length === 1 ? "" : "s"}
            </p>
          </div>
        </header>

        {/* Meta grid */}
        <div className="grid grid-cols-2 divide-x divide-line border-b border-line md:grid-cols-4">
          <div className="px-5 py-4">
            <p className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.25em] text-slate-400">
              <CalendarDays size={11} /> Date
            </p>
            <p className="mt-1 font-mono text-base font-semibold text-navy-900">{formatDate(bill.date)}</p>
          </div>
          <div className="px-5 py-4">
            <p className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.25em] text-slate-400">
              <Briefcase size={11} /> Project
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-navy-900" title={bill.project}>{bill.project}</p>
          </div>
          <div className="px-5 py-4">
            <p className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.25em] text-slate-400">
              <Tags size={11} /> Head
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-navy-900" title={bill.head}>{bill.head}</p>
          </div>
          <div className="px-5 py-4">
            <p className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.25em] text-slate-400">
              <Wallet size={11} /> Recorded On
            </p>
            <p className="mt-1 font-mono text-xs font-semibold text-navy-900">{formatDate(bill.createdAt)}</p>
          </div>
        </div>

        {bill.notes && (
          <div className="flex items-start gap-2 border-b border-line bg-paper/50 px-6 py-3 text-sm text-slate-600">
            <StickyNote size={15} className="mt-0.5 shrink-0 text-gold-600" />
            <span><span className="font-semibold text-navy-800">Notes — </span>{bill.notes}</span>
          </div>
        )}

        {/* ============ Attachment ============ */}
        {bill.hasAttachment && (
          <div className="border-b border-line px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-navy-900/5 text-navy-800 ring-1 ring-line">
                  {isImage ? <ImageIcon size={20} /> : <FileText size={20} />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-900" title={bill.attachmentName}>{bill.attachmentName}</p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">Attachment on this bill</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-navy-800/30 px-3.5 py-2 text-[10.5px] font-bold uppercase tracking-wider text-navy-800 transition hover:border-gold-500 hover:text-gold-600"
                >
                  <FileText size={13} /> View File
                </a>
                <a
                  href={attachmentUrl}
                  download={bill.attachmentName}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-[10.5px] font-bold uppercase tracking-wider text-gold-200 transition hover:bg-navy-800"
                >
                  <Download size={13} /> Download
                </a>
              </div>
            </div>
            {isImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={attachmentUrl}
                alt={`Attachment for bill ${bill.billNo}`}
                className="mt-4 max-h-[430px] w-full rounded-xl border border-line object-contain bg-paper"
              />
            )}
            {isPdf && (
              <iframe
                src={attachmentUrl}
                title={`Attachment for bill ${bill.billNo}`}
                className="mt-4 h-[440px] w-full rounded-xl border border-line bg-paper"
              />
            )}
          </div>
        )}
      </article>

      {/* ============ Sub-details sheet ============ */}
      <section className="print-sheet mt-5 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_14px_40px_rgba(8,26,43,0.1)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-navy-900">
              Sub-Details of Bill No. <span className="font-mono text-gold-600">{bill.billNo}</span>
            </h2>
            <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.22em] text-slate-500">
              P.Id links every line to this bill head
            </p>
          </div>
          <span className="rounded-full border border-navy-800/25 bg-navy-900 px-4 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold-200">
            {bill.items.length} line{bill.items.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="thin-scroll overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-[13px]">
            <thead>
              <tr className="bg-navy-900 text-left text-[10px] uppercase tracking-[0.16em] text-gold-200">
                <th className="px-4 py-3">S.No</th>
                <th className="px-4 py-3">P.Id</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Transaction Type</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item, i) => (
                <tr
                  key={i}
                  className={`border-b border-line/70 align-middle transition-colors hover:bg-gold-200/15 ${
                    i % 2 === 1 ? "bg-paper/60" : "bg-white"
                  }`}
                >
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{i + 1}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-md border border-navy-800/20 bg-navy-900 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-gold-200">
                      {bill.billNo}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">{formatDate(item.date)}</td>
                  <td className="px-4 py-3 font-semibold text-navy-900">{item.details}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[12.5px] font-semibold text-navy-900">
                    {formatRs(item.amount)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.transactionType}</td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-slate-500" title={item.notes}>
                    {item.notes || <span className="text-slate-300">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-navy-900 text-gold-200">
                <td colSpan={4} className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em]">
                  Σ Sub-Details — Bill No. {bill.billNo}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-base font-bold">
                  {formatRs(itemSum)}
                </td>
                <td colSpan={2} className="px-4 py-3.5 text-right font-mono text-[9px] uppercase tracking-[0.25em] text-gold-300/70">
                  Gulfam Books
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Verification strip */}
        <div
          className={`flex items-center gap-2.5 border-t border-line px-6 py-3 text-[12px] font-semibold ${
            balanced ? "bg-emerald-50/70 text-emerald-800" : "bg-amber-50 text-amber-800"
          }`}
        >
          {balanced ? (
            <>
              <BadgeCheck size={17} className="shrink-0 text-emerald-600" />
              Balanced — Σ sub-details ({formatRs(itemSum)}) equals the bill head amount ({formatRs(bill.amount)}).
            </>
          ) : (
            <>
              <TriangleAlert size={17} className="shrink-0 text-amber-600" />
              Mismatch — Σ sub-details is {formatRs(itemSum)} but the bill head says {formatRs(bill.amount)}. Edit the bill to re-balance.
            </>
          )}
        </div>
      </section>

      <p className="hidden print:mt-6 print:block print:text-center print:font-mono print:text-[9px] print:uppercase print:tracking-[0.3em] print:text-slate-500">
        Gulfam Bills &amp; Expense Ledger · Bill No. {bill.billNo} · Printed {formatDate(new Date())}
      </p>
    </div>
  );
}
