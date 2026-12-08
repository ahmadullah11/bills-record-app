"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  Check,
  Loader2,
  Plus,
  Trash2,
  UploadCloud,
  Paperclip,
  FileText,
  X,
  BadgeCheck,
  ReceiptText,
} from "lucide-react";
import { toast } from "sonner";
import { PROJECTS, HEADS, TRANSACTION_TYPES } from "@/lib/constants";
import { formatRs, formatDateInput, formatFileSize } from "@/lib/format";
import type { BillRecord } from "@/lib/types";

interface ItemRow {
  uid: string;
  date: string;
  details: string;
  amount: string;
  transactionType: string;
  notes: string;
}

let uidCounter = 0;
const nextUid = () => `row-${++uidCounter}-${Date.now()}`;

function blankRow(date: string, txn: string): ItemRow {
  return { uid: nextUid(), date, details: "", amount: "", transactionType: txn, notes: "" };
}

interface Props {
  mode: "create" | "edit";
  initial?: BillRecord;
  suggestedBillNo?: string;
}

const GRID_COLS =
  "md:grid-cols-[2.1rem_4.6rem_8.8rem_minmax(0,1.25fr)_8rem_9.5rem_minmax(0,1fr)_2.2rem]";

export default function BillForm({ mode, initial, suggestedBillNo }: Props) {
  const router = useRouter();
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [billNo, setBillNo] = useState(initial?.billNo ?? suggestedBillNo ?? "");
  const [date, setDate] = useState(initial ? formatDateInput(initial.date) : today);
  const [project, setProject] = useState(initial?.project ?? "Project Gulfam");
  const [head, setHead] = useState(initial?.head ?? HEADS[0]);
  const [transactionType, setTransactionType] = useState(initial?.transactionType ?? "Cash");
  const [details, setDetails] = useState(initial?.details ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  const [items, setItems] = useState<ItemRow[]>(() =>
    initial?.items?.length
      ? initial.items.map((it) => ({
          uid: nextUid(),
          date: formatDateInput(it.date),
          details: it.details,
          amount: String(it.amount),
          transactionType: it.transactionType || "Cash",
          notes: it.notes || "",
        }))
      : [blankRow(today, "Cash"), blankRow(today, "Cash"), blankRow(today, "Cash")]
  );

  const [file, setFile] = useState<File | null>(null);
  const [removeAttachment, setRemoveAttachment] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const total = useMemo(
    () => items.reduce((sum, it) => sum + (Number.parseFloat(it.amount) || 0), 0),
    [items]
  );

  const pid = billNo.trim() || suggestedBillNo || "··";

  function updateItem(uid: string, patch: Partial<ItemRow>) {
    setItems((rows) => rows.map((r) => (r.uid === uid ? { ...r, ...patch } : r)));
  }
  function addItem() {
    setItems((rows) => [...rows, blankRow(date || today, transactionType)]);
  }
  function removeItem(uid: string) {
    setItems((rows) => (rows.length === 1 ? rows : rows.filter((r) => r.uid !== uid)));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    if (!details.trim() || details.trim().length < 3) {
      toast.error("Bill details must be at least 3 characters.");
      return;
    }
    const validItems = items.filter((it) => it.details.trim());
    if (validItems.length === 0) {
      toast.error("Add at least one sub-detail line with details.");
      return;
    }
    if (total <= 0) {
      toast.error("Bill amount must be greater than zero.");
      return;
    }

    const fd = new FormData();
    fd.set("billNo", billNo.trim());
    fd.set("date", date);
    fd.set("details", details.trim());
    fd.set("project", project.trim());
    fd.set("head", head);
    fd.set("transactionType", transactionType);
    fd.set("notes", notes.trim());
    fd.set(
      "items",
      JSON.stringify(
        validItems.map((it) => ({
          date: it.date || date,
          details: it.details.trim(),
          amount: Number.parseFloat(it.amount) || 0,
          transactionType: it.transactionType || transactionType,
          notes: it.notes.trim(),
        }))
      )
    );
    if (file) fd.set("attachment", file);
    if (removeAttachment) fd.set("removeAttachment", "1");

    setSaving(true);
    try {
      const url = mode === "create" ? "/api/bills" : `/api/bills/${initial?.id}`;
      const res = await fetch(url, { method: mode === "create" ? "POST" : "PUT", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Could not save the bill.");
      toast.success(mode === "create" ? `Bill No. ${data?.bill?.billNo ?? billNo} saved.` : "Bill updated.");
      const target = data?.id || data?.bill?.id || initial?.id;
      router.push(target ? `/bills/${target}` : "/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the bill.");
      setSaving(false);
    }
  }

  const inputCls =
    "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink placeholder:text-slate-400 transition focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/40";
  const labelCls =
    "mb-1.5 block font-mono text-[9.5px] font-semibold uppercase tracking-[0.22em] text-slate-500";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Breadcrumb + heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href={mode === "edit" && initial ? `/bills/${initial.id}` : "/dashboard"}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-navy-800"
          >
            <ChevronLeft size={14} /> Back to the ledger
          </Link>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.3em] text-gold-600">
            {mode === "create" ? "New entry — master + sub-details" : `Edit entry — Bill No. ${initial?.billNo}`}
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-semibold text-navy-900">
            {mode === "create" ? "Add a Bill to the Ledger" : "Edit Bill & Sub-Details"}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-600">
            The head is one line — <span className="font-semibold text-navy-800">“Visit to Rawalpindi … Rs 5,000”</span>.
            Its sub-details carry the proof: Tickets, Taxi, Bottles, Food. The head amount always equals the sum of the lines.
          </p>
        </div>
        <div className="hidden shrink-0 rounded-2xl border border-gold-500/40 bg-gold-200/30 px-5 py-3 text-right sm:block">
          <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-gold-600">Bill Amount (auto)</p>
          <p className="font-display text-3xl font-semibold text-navy-900">{formatRs(total)}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-6">
        {/* ========== Section 1 — Bill head ========== */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
          <fieldset className="rounded-2xl border border-line bg-white p-6 shadow-sm xl:col-span-3">
            <legend className="sr-only">Bill head</legend>
            <div className="flex items-center gap-2.5 border-b border-line pb-4">
              <span className="grid size-8 place-items-center rounded-lg bg-navy-900 font-mono text-xs font-bold text-gold-300">
                01
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-navy-900">Bill Head</h2>
                <p className="text-[10.5px] font-medium text-slate-500">The single entry — this becomes one row in the master ledger</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
              <div>
                <label htmlFor="billNo" className={labelCls}>Bill No.</label>
                <input
                  id="billNo"
                  value={billNo}
                  onChange={(e) => setBillNo(e.target.value)}
                  placeholder="01"
                  className={`${inputCls} font-mono font-semibold tracking-widest`}
                />
                <p className="mt-1 text-[9px] font-medium text-slate-400">blank = auto-number</p>
              </div>
              <div>
                <label htmlFor="date" className={labelCls}>Date</label>
                <input
                  id="date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div className="col-span-2 md:col-span-2">
                <label htmlFor="project" className={labelCls}>Project</label>
                <input
                  id="project"
                  list="project-options"
                  value={project}
                  onChange={(e) => setProject(e.target.value)}
                  placeholder="Project Gulfam"
                  className={inputCls}
                />
                <datalist id="project-options">
                  {PROJECTS.map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
              </div>

              <div className="col-span-1">
                <label htmlFor="head" className={labelCls}>Head</label>
                <select id="head" value={head} onChange={(e) => setHead(e.target.value)} className={inputCls}>
                  {HEADS.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-1">
                <label htmlFor="txn" className={labelCls}>Transaction Type</label>
                <select
                  id="txn"
                  value={transactionType}
                  onChange={(e) => setTransactionType(e.target.value)}
                  className={inputCls}
                >
                  {TRANSACTION_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label htmlFor="notes" className={labelCls}>Notes</label>
                <input
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Site visit machinery inspection…"
                  className={inputCls}
                />
              </div>

              <div className="col-span-2 md:col-span-4">
                <label htmlFor="details" className={labelCls}>Details / Particulars *</label>
                <textarea
                  id="details"
                  required
                  rows={2}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Visit to Rawalpindi"
                  className={`${inputCls} resize-y font-medium`}
                />
              </div>
            </div>
          </fieldset>

          {/* ========== Attachment card ========== */}
          <fieldset className="flex flex-col rounded-2xl border border-line bg-white p-6 shadow-sm xl:col-span-2">
            <legend className="sr-only">Attachment</legend>
            <div className="flex items-center gap-2.5 border-b border-line pb-4">
              <span className="grid size-8 place-items-center rounded-lg bg-navy-900 text-gold-300">
                <Paperclip size={16} />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-navy-900">Attachment</h2>
                <p className="text-[10.5px] font-medium text-slate-500">Bill PDF or photo — stored with the bill (max 5 MB)</p>
              </div>
            </div>

            <div className="mt-4 flex flex-1 flex-col">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,image/png,image/jpeg,image/webp,image/gif,application/pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setFile(f);
                  if (f) setRemoveAttachment(false);
                }}
              />

              {file ? (
                <div className="rounded-xl border border-gold-500/50 bg-gold-200/20 p-4">
                  <div className="flex items-start gap-3">
                    <FileText size={28} className="mt-0.5 shrink-0 text-gold-600" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">{file.name}</p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        {formatFileSize(file.size)} · ready to upload
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white hover:text-red-500"
                      aria-label="Clear selected file"
                    >
                      <X size={17} />
                    </button>
                  </div>
                </div>
              ) : initial?.hasAttachment && !removeAttachment ? (
                <div className="rounded-xl border border-line bg-paper/60 p-4">
                  <div className="flex items-start gap-3">
                    <FileText size={28} className="mt-0.5 shrink-0 text-navy-700" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">{initial.attachmentName}</p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        current file on this bill
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <a
                          href={`/api/bills/${initial.id}/attachment`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-md border border-navy-800/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-navy-800 transition hover:border-gold-500 hover:text-gold-600"
                        >
                          View
                        </a>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="rounded-md border border-navy-800/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-navy-800 transition hover:border-gold-500 hover:text-gold-600"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={() => setRemoveAttachment(true)}
                          className="rounded-md border border-red-200 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-red-600 transition hover:bg-red-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : initial?.hasAttachment && removeAttachment ? (
                <div className="rounded-xl border border-red-300 bg-red-50 p-4">
                  <p className="text-sm font-semibold text-red-700">Attachment will be removed on save.</p>
                  <button
                    type="button"
                    onClick={() => setRemoveAttachment(false)}
                    className="mt-2 text-xs font-bold uppercase tracking-wider text-red-600 underline underline-offset-2"
                  >
                    Undo — keep the file
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-paper/40 px-6 py-8 text-center transition hover:border-gold-500 hover:bg-gold-200/10"
                >
                  <UploadCloud size={34} className="text-slate-400" strokeWidth={1.6} />
                  <span className="text-sm font-semibold text-navy-800">
                    Drop the bill PDF here, or <span className="text-gold-600 underline underline-offset-2">browse</span>
                  </span>
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-slate-400">
                    PDF · PNG · JPG · WEBP · GIF — max 5 MB
                  </span>
                </button>
              )}

              <div className="mt-4 rounded-xl bg-navy-900 p-4 text-gold-200">
                <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-gold-300/80">Ledger rule</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-300">
                  Every bill in Gulfam is <span className="font-semibold text-gold-200">self-proving</span>: the scanned
                  invoice stays attached to the head, and the sub-details below must add up to the head amount — always.
                </p>
              </div>
            </div>
          </fieldset>
        </div>

        {/* ========== Section 2 — Sub-details ========== */}
        <section className="mt-5 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-6 py-4">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-gold-400 font-mono text-xs font-bold text-navy-950">
                02
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-navy-900">
                  Sub-Details of Bill No. <span className="font-mono text-gold-600">{pid}</span>
                </h2>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-slate-500">
                  S.No · P.Id · Date · Details · Amount · Transaction Type · Notes
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1.5 rounded-lg border border-navy-800/30 px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-navy-800 transition hover:border-gold-500 hover:text-gold-600"
            >
              <Plus size={14} strokeWidth={2.6} /> Add line
            </button>
          </div>

          {/* Column headings */}
          <div className={`hidden gap-2 border-b border-line bg-navy-900 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.22em] text-gold-200 md:grid ${GRID_COLS}`}>
            <span className="self-center text-center">S.No</span>
            <span className="self-center text-center">P.Id</span>
            <span className="self-center">Date</span>
            <span className="self-center">Details</span>
            <span className="self-center text-right">Amount</span>
            <span className="self-center">Transaction Type</span>
            <span className="self-center">Notes</span>
            <span />
          </div>

          {/* Rows */}
          <div className="divide-y divide-line/70">
            {items.map((row, idx) => (
              <div
                key={row.uid}
                className={`grid grid-cols-2 gap-2 px-4 py-2.5 transition-colors hover:bg-gold-200/10 ${GRID_COLS}`}
              >
                <span className="col-span-2 flex items-center justify-center md:col-span-1">
                  <span className="grid size-7 place-items-center rounded-full border border-navy-800/25 bg-navy-900/5 font-mono text-[11px] font-semibold text-navy-800">
                    {idx + 1}
                  </span>
                </span>
                <span className="col-span-2 flex items-center justify-center md:col-span-1">
                  <span className="rounded-md border border-navy-800/20 bg-navy-900 px-2 py-1 font-mono text-[10px] font-semibold text-gold-200">
                    {pid}
                  </span>
                </span>
                <input
                  type="date"
                  value={row.date}
                  onChange={(e) => updateItem(row.uid, { date: e.target.value })}
                  className="col-span-1 rounded-lg border border-line bg-paper/60 px-2 py-2 font-mono text-[11px] focus:border-gold-500 focus:outline-none"
                  aria-label={`Line ${idx + 1} date`}
                />
                <input
                  value={row.details}
                  onChange={(e) => updateItem(row.uid, { details: e.target.value })}
                  placeholder="Tickets / Taxi / Bottles / Food…"
                  className="col-span-2 rounded-lg border border-line bg-paper/60 px-2.5 py-2 text-[12.5px] font-medium focus:border-gold-500 focus:outline-none md:col-span-1"
                  aria-label={`Line ${idx + 1} details`}
                />
                <div className="relative col-span-1">
                  <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] font-semibold text-slate-400">
                    Rs
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={row.amount}
                    onChange={(e) => updateItem(row.uid, { amount: e.target.value })}
                    placeholder="0"
                    className="w-full rounded-lg border border-line bg-paper/60 py-2 pl-7 pr-2 text-right font-mono text-[12.5px] font-semibold focus:border-gold-500 focus:outline-none"
                    aria-label={`Line ${idx + 1} amount`}
                  />
                </div>
                <select
                  value={row.transactionType}
                  onChange={(e) => updateItem(row.uid, { transactionType: e.target.value })}
                  className="col-span-1 rounded-lg border border-line bg-paper/60 px-2 py-2 text-[11.5px] focus:border-gold-500 focus:outline-none"
                  aria-label={`Line ${idx + 1} transaction type`}
                >
                  {TRANSACTION_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <input
                  value={row.notes}
                  onChange={(e) => updateItem(row.uid, { notes: e.target.value })}
                  placeholder="Notes…"
                  className="col-span-2 rounded-lg border border-line bg-paper/60 px-2.5 py-2 text-[11.5px] text-slate-600 focus:border-gold-500 focus:outline-none md:col-span-1"
                  aria-label={`Line ${idx + 1} notes`}
                />
                <button
                  type="button"
                  onClick={() => removeItem(row.uid)}
                  disabled={items.length === 1}
                  className="col-span-2 flex items-center justify-center rounded-lg py-2 text-red-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-30 md:col-span-1"
                  aria-label={`Remove line ${idx + 1}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* Totals + actions */}
          <div className="flex flex-col gap-4 border-t-2 border-navy-900 bg-gold-200/25 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-800">
              <BadgeCheck size={16} className="text-emerald-600" />
              Auto-balanced — bill head amount equals the Σ of {items.filter((i) => i.details.trim()).length} line(s)
            </div>
            <div className="flex items-center gap-5">
              <div className="text-right">
                <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-gold-600">Bill Amount</p>
                <p className="font-display text-2xl font-semibold text-navy-900">{formatRs(total)}</p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-gold-200 shadow-lg transition hover:bg-navy-800 disabled:opacity-60"
              >
                {saving ? <Loader2 size={17} className="animate-spin" /> : <Check size={17} strokeWidth={3} />}
                {saving ? "Saving…" : mode === "create" ? "Save Bill" : "Save Changes"}
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
