"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  Pencil,
  Trash2,
  FileText,
  FileSearch,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import type { BillListItem } from "@/lib/types";
import { HEAD_COLORS } from "@/lib/constants";
import { formatDate, formatRs } from "@/lib/format";
import ConfirmDialog from "./ConfirmDialog";

const TYPE_STYLES: Record<string, string> = {
  Cash: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Bank: "bg-sky-50 text-sky-800 ring-sky-200",
  Cheque: "bg-violet-50 text-violet-800 ring-violet-200",
  "Online Transfer": "bg-cyan-50 text-cyan-800 ring-cyan-200",
  Credit: "bg-rose-50 text-rose-800 ring-rose-200",
};

interface Props {
  bills: BillListItem[];
  compact?: boolean;
}

export default function BillTable({ bills, compact = false }: Props) {
  const router = useRouter();
  const [target, setTarget] = useState<BillListItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const total = bills.reduce((s, b) => s + b.amount, 0);

  async function confirmDelete() {
    if (!target) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/bills/${target.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Delete failed");
      toast.success(`Bill No. ${target.billNo} deleted.`);
      setTarget(null);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  if (bills.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-navy-900/5 text-navy-700 ring-1 ring-line">
          <FileSearch size={26} />
        </span>
        <p className="font-display text-lg font-semibold text-navy-900">No bills match these filters</p>
        <p className="max-w-sm text-sm text-slate-500">
          Try widening the date range, clearing the search text, or adding a new bill.
        </p>
        <Link
          href="/bills/new"
          className="mt-1 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-gold-200 transition hover:bg-navy-800"
        >
          Add New Bill
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="thin-scroll overflow-x-auto">
        <table className="w-full min-w-[1080px] border-collapse text-[13px]">
          <thead>
            <tr className="bg-navy-900 text-left text-[10.5px] uppercase tracking-[0.14em] text-gold-200">
              <th className="px-3 py-3 font-semibold">S.No</th>
              <th className="px-3 py-3 font-semibold">Bill No.</th>
              <th className="px-3 py-3 font-semibold">Date</th>
              <th className="px-3 py-3 font-semibold">Details</th>
              <th className="px-3 py-3 text-right font-semibold">Amount</th>
              <th className="px-3 py-3 font-semibold">Project</th>
              <th className="px-3 py-3 font-semibold">Head</th>
              <th className="px-3 py-3 font-semibold">Transaction Type</th>
              <th className="px-3 py-3 font-semibold">Attachment</th>
              <th className="px-3 py-3 font-semibold">Notes</th>
              <th className="px-3 py-3 text-center font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill, i) => (
              <tr
                key={bill.id}
                className={`row-in border-b border-line/80 align-middle transition-colors hover:bg-gold-200/20 ${
                  i % 2 === 1 ? "bg-paper/60" : "bg-white"
                }`}
                style={{ animationDelay: `${Math.min(i * 35, 400)}ms` }}
              >
                <td className="px-3 py-2.5 font-mono text-xs text-slate-500">{i + 1}</td>
                <td className="px-3 py-2.5">
                  <span className="inline-flex min-w-9 items-center justify-center rounded-md border border-navy-800/20 bg-navy-900 px-2 py-0.5 font-mono text-xs font-semibold text-gold-200">
                    {bill.billNo}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs text-slate-600">
                  {formatDate(bill.date)}
                </td>
                <td className="max-w-[260px] px-3 py-2.5">
                  <Link
                    href={`/bills/${bill.id}`}
                    className="font-semibold text-navy-800 underline-offset-4 transition hover:text-gold-600 hover:underline"
                    title="Open bill & sub-details"
                  >
                    {bill.details}
                  </Link>
                  <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    {bill.itemCount} sub-detail line{bill.itemCount === 1 ? "" : "s"}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-[12.5px] font-semibold text-navy-900">
                  {formatRs(bill.amount)}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{bill.project}</td>
                <td className="whitespace-nowrap px-3 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <span
                      className="size-2 rounded-full"
                      style={{ background: HEAD_COLORS[bill.head] || "#94a3b8" }}
                      aria-hidden="true"
                    />
                    {bill.head}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ring-1 ${
                      TYPE_STYLES[bill.transactionType] || "bg-slate-100 text-slate-700 ring-slate-200"
                    }`}
                  >
                    {bill.transactionType}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5">
                  {bill.hasAttachment ? (
                    <a
                      href={`/api/bills/${bill.id}/attachment`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-navy-700 underline underline-offset-2 transition hover:text-gold-600"
                    >
                      <FileText size={13} /> View File
                    </a>
                  ) : (
                    <span className="text-slate-300">—</span>
                  )}
                </td>
                <td className="max-w-[180px] truncate px-3 py-2.5 text-slate-600" title={bill.notes}>
                  {bill.notes || <span className="text-slate-300">—</span>}
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center justify-center gap-1">
                    <Link
                      href={`/bills/${bill.id}`}
                      title="View bill & sub-details"
                      className="rounded-lg p-2 text-navy-700 transition hover:bg-navy-100"
                    >
                      <Eye size={16} />
                    </Link>
                    <Link
                      href={`/bills/${bill.id}/edit`}
                      title="Edit bill"
                      className="rounded-lg p-2 text-navy-700 transition hover:bg-navy-100"
                    >
                      <Pencil size={16} />
                    </Link>
                    <button
                      onClick={() => setTarget(bill)}
                      title="Delete bill"
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-navy-900 text-gold-200">
              <td colSpan={4} className="px-3 py-3 text-[10.5px] font-semibold uppercase tracking-[0.18em]">
                Total — {bills.length} bill{bills.length === 1 ? "" : "s"}
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-sm font-bold">
                {formatRs(total)}
              </td>
              <td colSpan={compact ? 6 : 6} className="px-3 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-gold-300/70">
                Gulfam Books · Verified
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(target)}
        title={`Delete Bill No. ${target?.billNo ?? ""}?`}
        message={`“${target?.details ?? ""}” (${target ? formatRs(target.amount) : ""}) and all of its ${
          target?.itemCount ?? 0
        } sub-detail line(s) will be permanently removed from the ledger. This cannot be undone.`}
        confirmLabel="Delete bill"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => (deleting ? null : setTarget(null))}
      />
    </>
  );
}
