import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getAttachment } from "@/lib/bills";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const attachment = await getAttachment(id);
  if (!attachment) {
    return NextResponse.json({ ok: false, error: "No attachment on this bill." }, { status: 404 });
  }

  const buffer = Buffer.from(attachment.dataBase64, "base64");
  const encoded = encodeURIComponent(attachment.originalName || "attachment");
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": attachment.mimeType || "application/octet-stream",
      "Content-Length": String(buffer.length),
      "Content-Disposition": `inline; filename*=UTF-8\'\'${encoded}`,
      "Cache-Control": "private, no-store",
    },
  });
}
