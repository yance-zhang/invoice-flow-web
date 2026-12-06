export type AttachmentRecord = {
  id: string;
  file_name: string;
  file_hash: string;
  mime_type: string | null;
  file_size: number;
  processing_status: string;
  storage_bucket?: string;
  storage_path?: string;
  signed_url?: string | null;
  source_field?: string | null;
  ocr_result?: OcrResult | null;
  email_id?: string | null;
  email_subject?: string | null;
  sender_email?: string | null;
  received_at?: string | null;
  created_at?: string;
  email_count?: number;
  emails?: Array<Pick<EmailRecord, "id" | "sender_email" | "subject" | "received_at" | "processing_status">>;
};

export type OcrResult = {
  id: string;
  status: string;
  engine: string | null;
  raw_text: string;
  extracted_fields?: Record<string, unknown> | null;
  attempt_number: number;
  processed_at: string;
  error_message: string | null;
};

export type EmailRecord = {
  id: string;
  provider_message_id?: string | null;
  sender_email: string;
  subject: string | null;
  text_body?: string | null;
  html_body?: string | null;
  received_at: string;
  processing_status: string;
  error_message?: string | null;
  created_at?: string;
  attachments: AttachmentRecord[];
};

export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload as T;
}

export function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function formatBytes(value: number) {
  if (!value) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
  return `${(value / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
}
