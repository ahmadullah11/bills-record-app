import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createBill, listBills, peekNextBillNo } from "@/lib/bills";
import { parseBillForm } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const sp = req.nextUrl.searchParams;
  const bills = await listBills({
    q: sp.get("q") || undefined,
    project: sp.get("project") || undefined,
    head: sp.get("head") || undefined,
    transactionType: sp.get("transactionType") || undefined,
    from: sp.get("from") || undefined,
    to: sp.get("to") || undefined,
  });
  const totalAmount = bills.reduce((s, b) => s + b.amount, 0);
  return NextResponse.json({ ok: true, count: bills.length, totalAmount, bills });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const parsed = await parseBillForm(req, { isEdit: false });
  if (parsed.error) return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });

  const { bill, error } = await createBill(parsed.input);
  if (error) return NextResponse.json({ ok: false, error }, { status: 400 });
  return NextResponse.json({ ok: true, id: bill?.id, bill }, { status: 201 });
}
