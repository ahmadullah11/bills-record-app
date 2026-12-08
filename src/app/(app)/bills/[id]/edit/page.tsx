import { notFound } from "next/navigation";
import BillForm from "@/components/BillForm";
import { getBillById } from "@/lib/bills";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit Bill" };

export default async function EditBillPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bill = await getBillById(id);
  if (!bill) notFound();
  return <BillForm mode="edit" initial={bill} />;
}
