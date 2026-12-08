import BillForm from "@/components/BillForm";
import { peekNextBillNo } from "@/lib/bills";

export const dynamic = "force-dynamic";
export const metadata = { title: "Add Bill" };

export default async function NewBillPage() {
  const suggestedBillNo = await peekNextBillNo();
  return <BillForm mode="create" suggestedBillNo={suggestedBillNo} />;
}
