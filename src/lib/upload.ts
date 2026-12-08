import type { NextRequest } from "next/server";
import type { BillInput } from "./bills";
import type { AttachmentDoc } from "./types";

export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

export interface ParsedBillForm {
  input: BillInput;
  error?: string;
}

export async function parseBillForm(req: NextRequest, { isEdit }: { isEdit: boolean }): Promise<ParsedBillForm> {
  const form = await req.formData();

  let items: BillInput["items"] = [];
  try {
    const raw = String(form.get("items") ?? "[]");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("items must be an array");
    items = parsed.map((it) => ({
      date: String(it?.date ?? ""),
      details: String(it?.details ?? ""),
      amount: Number(it?.amount ?? 0),
      transactionType: String(it?.transactionType ?? ""),
      notes: String(it?.notes ?? ""),
    }));
  } catch {
    return { input: emptyInput(), error: "Line items payload is invalid JSON." };
  }

  const input: BillInput = {
    billNo: String(form.get("billNo") ?? "").trim(),
    date: String(form.get("date") ?? "").trim(),
    details: String(form.get("details") ?? "").trim(),
    project: String(form.get("project") ?? "").trim(),
    head: String(form.get("head") ?? "").trim(),
    transactionType: String(form.get("transactionType") ?? "Cash").trim(),
    notes: String(form.get("notes") ?? "").trim(),
    items,
  };

  // Attachment handling
  const file = form.get("attachment");
  const removeAttachment = String(form.get("removeAttachment") ?? "") === "1";

  if (file && typeof file === "object" && "arrayBuffer" in file && (file as File).size > 0) {
    const f = file as File;
    if (f.size > MAX_ATTACHMENT_BYTES) {
      return { input, error: `Attachment is ${(f.size / (1024 * 1024)).toFixed(1)} MB — maximum is 5 MB.` };
    }
    const mime = f.type || "application/octet-stream";
    const isPdf = mime === "application/pdf" || /\.pdf$/i.test(f.name);
    const isImage = mime.startsWith("image/");
    if (!isPdf && !isImage && !ALLOWED_MIME.has(mime)) {
      return { input, error: "Only PDF or image attachments (PNG, JPG, WEBP, GIF) are allowed." };
    }
    const buf = Buffer.from(await f.arrayBuffer());
    const attachment: AttachmentDoc = {
      originalName: f.name || "attachment",
      fileName: `bill-${Date.now()}-${(f.name || "file").replace(/[^a-zA-Z0-9._-]/g, "_")}`,
      mimeType: isPdf ? "application/pdf" : mime,
      size: f.size,
      dataBase64: buf.toString("base64"),
    };
    input.attachment = attachment;
  } else if (isEdit && removeAttachment) {
    input.attachment = null; // explicit removal
  }
  // otherwise: undefined => leave unchanged on edit / no attachment on create

  return { input };
}

function emptyInput(): BillInput {
  return {
    billNo: "",
    date: "",
    details: "",
    project: "",
    head: "",
    transactionType: "Cash",
    notes: "",
    items: [],
  };
}
