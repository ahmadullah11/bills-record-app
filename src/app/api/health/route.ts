import { getDb } from "@/lib/mongo";

export const dynamic = "force-dynamic";

export async function GET() {
  let mongo: "connected" | "error" = "connected";
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
  } catch {
    mongo = "error";
  }
  return Response.json({
    ok: true,
    mongo,
    app: process.env.NEXT_PUBLIC_APP_NAME || "Gulfam Bills & Expense Tracker",
    time: new Date().toISOString(),
  });
}
