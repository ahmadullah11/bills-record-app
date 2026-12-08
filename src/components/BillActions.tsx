"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Printer, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "./ConfirmDialog";
import { formatRs } from "@/lib/format";

interface Props {
  id: string;
  billNo: string;
  details: string;
  amount: number;
  itemCount: number;
}

export default function BillActions({ id, billNo, details, amount, itemCount }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/bills/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Delete failed");
      toast.success(`Bill No. ${billNo} deleted from the ledger.`);
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
      setDeleting(false);
    }
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <button
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 rounded-xl border border-navy-800/30 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-navy-800 transition hover:border-gold-500 hover:text-gold-600"
      >
        <Printer size={15} /> Print
      </button>
      <Link
        href={`/bills/${id}/edit`}
        className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-gold-200 transition hover:bg-navy-800"
      >
        <Pencil size={15} /> Edit Bill
      </Link>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-red-600 transition hover:bg-red-100"
      >
        {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />} Delete
      </button>

      <ConfirmDialog
        open={open}
        title={`Delete Bill No. ${billNo}?`}
        message={`“${details}” (${formatRs(amount)}) and its ${itemCount} sub-detail line(s) will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete bill"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => (deleting ? null : setOpen(false))}
      />
    </div>
  );
}
