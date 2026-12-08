export interface BillItem {
  date: string; // ISO date string
  details: string;
  amount: number;
  transactionType: string;
  notes: string;
}

export interface AttachmentMeta {
  originalName: string;
  mimeType: string;
  size: number;
}

export interface BillRecord {
  id: string;
  billNo: string;
  date: string; // ISO
  details: string;
  amount: number;
  project: string;
  head: string;
  transactionType: string;
  notes: string;
  hasAttachment: boolean;
  attachmentName?: string;
  attachmentMime?: string;
  items: BillItem[];
  createdAt: string;
  updatedAt: string;
}

export interface AttachmentDoc extends AttachmentMeta {
  dataBase64: string;
  fileName: string;
}

export interface BillDocument {
  billNo: string;
  date: Date;
  details: string;
  amount: number;
  project: string;
  head: string;
  transactionType: string;
  notes: string;
  attachment?: AttachmentDoc | null;
  items: Array<{
    date: Date;
    details: string;
    amount: number;
    transactionType: string;
    notes: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface BillListItem extends Omit<BillRecord, "items"> {
  itemCount: number;
}

export interface BillFilters {
  q?: string;
  project?: string;
  head?: string;
  transactionType?: string;
  from?: string; // yyyy-mm-dd
  to?: string; // yyyy-mm-dd
}
