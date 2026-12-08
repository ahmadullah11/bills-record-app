import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { deleteBill, getBillById, peekNextBillNo, updateBill } from "@/lib/bills";
import { parseBillForm } from "@/lib/upload";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const sp = req.nextUrl.searchParams;

  // ?meta=next-bill-no → just return the suggested number (used by the form)
  if (sp.get("meta") === "next-bill-no") {
    return NextResponse.json({ ok: true, nextBillNo: await peekNextBillNo() });
  }

  const bill = await getBillById(id);
  if (!bill) return NextResponse.json({ ok: false, error: "Bill not found." }, { status: 404 });
  return NextResponse.json({ ok: true, bill });
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const parsed = await parseBillForm(req, { isEdit: true });
  if (parsed.error) return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });

  const { bill, error } = await updateBill(id, parsed.input);
  if (error) {
    const status = error === "Bill not found." ? 404 : 400;
    return NextResponse.json({ ok: false, error }, { status });
  }
  return NextResponse.json({ ok: true, bill });
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const { ok, error } = await deleteBill(id);
  if (!ok) {
    const status = error === "Bill not found." ? 404 : 400;
    return NextResponse.json({ ok: false, error: error || "Delete failed." }, { status });
  }
  return NextResponse.json({ ok: true });
}
