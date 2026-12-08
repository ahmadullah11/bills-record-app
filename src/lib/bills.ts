import { ObjectId } from "mongodb";
import { getBillsCollection } from "./mongo";
import type { BillDocument, BillFilters, BillListItem, BillRecord } from "./types";
import { monthKey } from "./format";

/* eslint-disable @typescript-eslint/no-explicit-any */

type RawDoc = BillDocument & { _id: ObjectId };

function serializeList(doc: RawDoc): BillListItem {
  return {
    id: String(doc._id),
    billNo: doc.billNo ?? "—",
    date: doc.date ? new Date(doc.date).toISOString() : new Date(0).toISOString(),
    details: doc.details ?? "",
    amount: Number(doc.amount) || 0,
    project: doc.project ?? "",
    head: doc.head ?? "",
    transactionType: doc.transactionType ?? "Cash",
    notes: doc.notes ?? "",
    hasAttachment: Boolean(doc.attachment?.dataBase64),
    attachmentName: doc.attachment?.originalName,
    attachmentMime: doc.attachment?.mimeType,
    itemCount: Array.isArray(doc.items) ? doc.items.length : 0,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date(0).toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date(0).toISOString(),
  };
}

function serializeFull(doc: RawDoc): BillRecord {
  const base = serializeList(doc);
  const { itemCount: _itemCount, ...rest } = base;
  return {
    ...rest,
    items: (Array.isArray(doc.items) ? doc.items : []).map((it) => ({
      date: it.date ? new Date(it.date).toISOString() : base.date,
      details: it.details ?? "",
      amount: Number(it.amount) || 0,
      transactionType: it.transactionType ?? "Cash",
      notes: it.notes ?? "",
    })),
  };
}

function buildFilter(filters: BillFilters): Record<string, any> {
  const and: any[] = [];

  const q = (filters.q || "").trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    and.push({
      $or: [
        { billNo: rx },
        { details: rx },
        { project: rx },
        { head: rx },
        { notes: rx },
        { "items.details": rx },
      ],
    });
  }
  if (filters.project?.trim()) and.push({ project: filters.project.trim() });
  if (filters.head?.trim()) and.push({ head: filters.head.trim() });
  if (filters.transactionType?.trim()) and.push({ transactionType: filters.transactionType.trim() });

  const dateClause: any = {};
  if (filters.from?.trim()) {
    const d = new Date(`${filters.from.trim()}T00:00:00.000Z`);
    if (!Number.isNaN(d.getTime())) dateClause.$gte = d;
  }
  if (filters.to?.trim()) {
    const d = new Date(`${filters.to.trim()}T23:59:59.999Z`);
    if (!Number.isNaN(d.getTime())) dateClause.$lte = d;
  }
  if (Object.keys(dateClause).length) and.push({ date: dateClause });

  return and.length ? { $and: and } : {};
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listBills(filters: BillFilters = {}, limit = 500): Promise<BillListItem[]> {
  const col = await getBillsCollection();
  const filter = buildFilter(filters);
  const docs = await col
    .find(filter, { projection: { "attachment.dataBase64": 0 } })
    .sort({ date: -1, createdAt: -1 })
    .limit(Math.min(Math.max(limit, 1), 1000))
    .toArray();
  return (docs as RawDoc[]).map(serializeList);
}

export async function getBillById(id: string): Promise<BillRecord | null> {
  if (!ObjectId.isValid(id)) return null;
  const col = await getBillsCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  return doc ? serializeFull(doc as unknown as RawDoc) : null;
}

export interface BillInput {
  billNo: string;
  date: string; // yyyy-mm-dd
  details: string;
  project: string;
  head: string;
  transactionType: string;
  notes: string;
  items: Array<{ date: string; details: string; amount: number; transactionType: string; notes: string }>;
  attachment?: BillDocument["attachment"]; // undefined = unchanged (edit), null = remove
}

function parseUTCDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || "").trim())) return null;
  const d = new Date(`${value.trim()}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function validateAndBuild(input: BillInput): { doc?: Omit<BillDocument, "createdAt" | "updatedAt">; error?: string } {
  const details = (input.details || "").trim();
  if (details.length < 3) return { error: "Details must be at least 3 characters." };

  const billDate = parseUTCDate(input.date);
  if (!billDate) return { error: "A valid bill date is required." };

  if (!input.project?.trim()) return { error: "Project is required." };
  if (!input.head?.trim()) return { error: "Head is required." };
  if (!input.transactionType?.trim()) return { error: "Transaction type is required." };

  const rawItems = Array.isArray(input.items) ? input.items : [];
  if (rawItems.length === 0) return { error: "Add at least one sub-detail line item." };

  const items: BillDocument["items"] = [];
  for (const [idx, item] of rawItems.entries()) {
    const idetails = (item.details || "").trim();
    const iamount = Number(item.amount);
    if (!idetails) return { error: `Line ${idx + 1}: details are required.` };
    if (!Number.isFinite(iamount) || iamount < 0) return { error: `Line ${idx + 1}: amount must be a positive number.` };
    const idate = item.date?.trim() ? parseUTCDate(item.date) : billDate;
    if (!idate) return { error: `Line ${idx + 1}: invalid date.` };
    items.push({
      date: idate,
      details: idetails,
      amount: Math.round(iamount * 100) / 100,
      transactionType: (item.transactionType || input.transactionType).trim(),
      notes: (item.notes || "").trim(),
    });
  }

  const amount = items.reduce((sum, it) => sum + it.amount, 0);
  const billNo = (input.billNo || "").trim();

  return {
    doc: {
      billNo: billNo || "AUTO",
      date: billDate,
      details,
      project: input.project.trim(),
      head: input.head.trim(),
      transactionType: input.transactionType.trim(),
      notes: (input.notes || "").trim(),
      items,
      amount: Math.round(amount * 100) / 100,
      ...(input.attachment !== undefined ? { attachment: input.attachment } : {}),
    },
  };
}

async function nextBillNo(): Promise<string> {
  const col = await getBillsCollection();
  const docs = await col.find({}, { projection: { billNo: 1 } }).limit(1000).toArray();
  let max = 0;
  for (const d of docs) {
    const n = parseInt(String(d.billNo).replace(/\D/g, ""), 10);
    if (Number.isFinite(n) && n > max) max = n;
  }
  return String(max + 1).padStart(2, "0");
}

export async function peekNextBillNo(): Promise<string> {
  try {
    return await nextBillNo();
  } catch {
    return "01";
  }
}

export async function createBill(input: BillInput): Promise<{ bill?: BillRecord; error?: string }> {
  const { doc, error } = validateAndBuild(input);
  if (!doc) return { error };
  if (!doc.billNo || doc.billNo === "AUTO") doc.billNo = await nextBillNo();

  const col = await getBillsCollection();
  const now = new Date();
  const res = await col.insertOne({
    ...doc,
    billNo: doc.billNo,
    attachment: doc.attachment ?? null,
    createdAt: now,
    updatedAt: now,
  } as BillDocument);
  const created = await col.findOne({ _id: res.insertedId });
  return { bill: created ? serializeFull(created as unknown as RawDoc) : undefined };
}

export async function updateBill(id: string, input: BillInput): Promise<{ bill?: BillRecord; error?: string }> {
  if (!ObjectId.isValid(id)) return { error: "Invalid bill id." };
  const built = validateAndBuild(input);
  if (!built.doc) return { error: built.error };

  const col = await getBillsCollection();
  const existing = await col.findOne({ _id: new ObjectId(id) });
  if (!existing) return { error: "Bill not found." };

  const update: Record<string, any> = {
    billNo: built.doc.billNo === "AUTO" ? existing.billNo : built.doc.billNo,
    date: built.doc.date,
    details: built.doc.details,
    project: built.doc.project,
    head: built.doc.head,
    transactionType: built.doc.transactionType,
    notes: built.doc.notes,
    items: built.doc.items,
    amount: built.doc.amount,
    updatedAt: new Date(),
  };
  if (input.attachment !== undefined) update.attachment = input.attachment; // null removes, object replaces

  await col.updateOne({ _id: existing._id }, { $set: update });
  const updated = await col.findOne({ _id: existing._id });
  return { bill: updated ? serializeFull(updated as unknown as RawDoc) : undefined };
}

export async function deleteBill(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!ObjectId.isValid(id)) return { ok: false, error: "Invalid bill id." };
  const col = await getBillsCollection();
  const res = await col.deleteOne({ _id: new ObjectId(id) });
  if (res.deletedCount === 0) return { ok: false, error: "Bill not found." };
  return { ok: true };
}

export async function getAttachment(id: string) {
  if (!ObjectId.isValid(id)) return null;
  const col = await getBillsCollection();
  const doc = await col.findOne(
    { _id: new ObjectId(id) },
    { projection: { attachment: 1, billNo: 1, details: 1 } }
  );
  if (!doc?.attachment?.dataBase64) return null;
  return doc.attachment;
}

export interface DashboardSummary {
  totalBills: number;
  totalAmount: number;
  avgAmount: number;
  latestMonthTotal: number;
  latestMonthLabel: string;
  cashTotal: number;
  bankTotal: number;
  headBreakdown: Array<{ head: string; amount: number; count: number }>;
  monthlyTrend: Array<{ month: string; amount: number; bills: number }>;
  typeBreakdown: Array<{ type: string; amount: number }>;
  recentBills: BillListItem[];
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const col = await getBillsCollection();
  const docs = (await col
    .find({}, { projection: { "attachment.dataBase64": 0 } })
    .sort({ date: -1, createdAt: -1 })
    .toArray()) as unknown as RawDoc[];

  const bills = docs.map(serializeList);
  const totalBills = bills.length;
  const totalAmount = bills.reduce((s, b) => s + b.amount, 0);
  const avgAmount = totalBills ? totalAmount / totalBills : 0;

  // Latest month present in the ledger (keeps KPIs meaningful for seeded books)
  let latestMonthTotal = 0;
  let latestMonthKey = "";
  if (docs.length) {
    latestMonthKey = monthKey(new Date(docs[0].date));
    for (const d of docs) {
      if (monthKey(new Date(d.date)) === latestMonthKey) latestMonthTotal += Number(d.amount) || 0;
    }
  }
  const [ly, lm] = latestMonthKey.split("-").map(Number);
  const MONTHS_FULL = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const latestMonthLabel = ly && lm ? `${MONTHS_FULL[lm - 1]} ${ly}` : "—";

  const cashTotal = bills
    .filter((b) => b.transactionType === "Cash")
    .reduce((s, b) => s + b.amount, 0);
  const bankTotal = totalAmount - cashTotal;

  const headMap = new Map<string, { amount: number; count: number }>();
  const typeMap = new Map<string, number>();
  const monthMap = new Map<string, { amount: number; bills: number }>();
  for (const d of docs) {
    const h = d.head || "Miscellaneous";
    const hd = headMap.get(h) || { amount: 0, count: 0 };
    hd.amount += Number(d.amount) || 0;
    hd.count += 1;
    headMap.set(h, hd);

    const t = d.transactionType || "Cash";
    typeMap.set(t, (typeMap.get(t) || 0) + (Number(d.amount) || 0));

    const mk = monthKey(new Date(d.date));
    const mm = monthMap.get(mk) || { amount: 0, bills: 0 };
    mm.amount += Number(d.amount) || 0;
    mm.bills += 1;
    monthMap.set(mk, mm);
  }

  const headBreakdown = [...headMap.entries()]
    .map(([head, v]) => ({ head, amount: v.amount, count: v.count }))
    .sort((a, b) => b.amount - a.amount);

  const monthlyTrend = [...monthMap.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .slice(-8)
    .map(([month, v]) => ({ month, amount: v.amount, bills: v.bills }));

  const typeBreakdown = [...typeMap.entries()]
    .map(([type, amount]) => ({ type, amount }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalBills,
    totalAmount,
    avgAmount,
    latestMonthTotal,
    latestMonthLabel,
    cashTotal,
    bankTotal,
    headBreakdown,
    monthlyTrend,
    typeBreakdown,
    recentBills: bills.slice(0, 12),
  };
}
