"use client";

import { useEffect, useMemo, useState } from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Download, Plus, RotateCcw, Save, ScanLine, Trash2, ZoomIn, ZoomOut } from "lucide-react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { AppHeader } from "../components/app-header";
import { PageTitle } from "../components/page-title";
import { StatusBadge } from "../components/status-badge";
import { EmptyState, ErrorState, LoadingState } from "../components/states";
import { fetchJson, formatDate, type EmailRecord, type OcrResult } from "../lib/api";

function normalizeStorageSignedUrl(value: string | null | undefined) {
  if (!value) return null;
  return value.replace(/^((?:https?:\/\/[^/]+)?)(\/object\/)/i, "$1/storage/v1$2");
}

type AccountingFields = Record<string, unknown>;
type EditableFields = {
  vendor: string;
  documentNumber: string;
  date: string;
  currency: string;
  subtotal: number;
  tax: number;
  total: number;
  category: string;
  lineItems: Array<{ description: string; amount: number }>;
};

const categories = [
  "Office Supplies",
  "Software & Cloud",
  "Travel & Transport",
  "Meals & Entertainment",
  "Professional Services",
  "Utilities & Rent",
  "Other Expense",
];

function asText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function asAmount(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function getAccountingFields(ocrResult: EmailRecord["attachments"][number]["ocr_result"]): AccountingFields | null {
  const stored = ocrResult?.extracted_fields;
  if (stored && typeof stored === "object" && Object.keys(stored).length > 0) return stored;
  if (!ocrResult?.raw_text) return null;
  try {
    const parsed: unknown = JSON.parse(ocrResult.raw_text);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as AccountingFields : null;
  } catch {
    return null;
  }
}

function toEditableFields(fields: AccountingFields): EditableFields {
  const amount = (value: unknown) => asAmount(value) ?? 0;
  const lineItems = Array.isArray(fields.lineItems)
    ? fields.lineItems.flatMap((item) => {
        if (!item || typeof item !== "object" || Array.isArray(item)) return [];
        const row = item as Record<string, unknown>;
        return [{ description: asText(row.description), amount: amount(row.amount) }];
      })
    : [];
  const category = asText(fields.category);

  return {
    vendor: asText(fields.vendor ?? fields.vendorName),
    documentNumber: asText(fields.documentNumber),
    date: asText(fields.date ?? fields.invoiceDate),
    currency: asText(fields.currency) || "CAD",
    subtotal: amount(fields.subtotal),
    tax: amount(fields.tax ?? fields.taxAmount),
    total: amount(fields.total ?? fields.totalAmount),
    category: categories.includes(category) ? category : "Other Expense",
    lineItems,
  };
}

function AccountingResult({
  attachmentId,
  fields,
}: {
  attachmentId: string;
  fields: AccountingFields;
}) {
  const [data, setData] = useState(() => toEditableFields(fields));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const inputClass = "h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-700 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100";

  function update<K extends keyof EditableFields>(key: K, value: EditableFields[K]) {
    setMessage("");
    setData((current) => ({ ...current, [key]: value }));
  }

  async function saveFields() {
    setSaving(true);
    setMessage("");
    try {
      const result = await fetchJson<{ ocr_result: { extracted_fields: AccountingFields } }>(
        `/api/attachments/${attachmentId}/ocr-result`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ extracted_fields: data }),
        },
      );
      if (result.ocr_result?.extracted_fields) {
        setData(toEditableFields(result.ocr_result.extracted_fields));
      }
      setMessage("Saved");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Could not save changes");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="h-[508px] space-y-4 overflow-auto p-4" onSubmit={(event) => { event.preventDefault(); void saveFields(); }}>
      <div className="grid grid-cols-2 gap-3">
        <label className="col-span-2 grid gap-1.5 text-xs font-medium text-slate-500">Vendor name
          <input className={inputClass} value={data.vendor} onChange={(event) => update("vendor", event.target.value)} />
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-slate-500">Invoice or receipt number
          <input className={inputClass} value={data.documentNumber} onChange={(event) => update("documentNumber", event.target.value)} />
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-slate-500">Invoice date
          <input className={inputClass} type="date" value={data.date} onChange={(event) => update("date", event.target.value)} />
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-slate-500">Currency
          <input className={inputClass} maxLength={3} value={data.currency} onChange={(event) => update("currency", event.target.value.toUpperCase())} />
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-slate-500">Expense category
          <select className={inputClass} value={data.category} onChange={(event) => update("category", event.target.value)}>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-slate-500">Subtotal
          <input className={inputClass} type="number" step="0.01" value={data.subtotal} onChange={(event) => update("subtotal", Number(event.target.value))} />
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-slate-500">Tax amount
          <input className={inputClass} type="number" step="0.01" value={data.tax} onChange={(event) => update("tax", Number(event.target.value))} />
        </label>
        <label className="col-span-2 grid gap-1.5 text-xs font-medium text-slate-500">Total including tax
          <input className={`${inputClass} font-semibold text-slate-900`} type="number" step="0.01" value={data.total} onChange={(event) => update("total", Number(event.target.value))} />
        </label>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Line items</h3>
          <button type="button" onClick={() => update("lineItems", [...data.lineItems, { description: "", amount: 0 }])} className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-sky-700 hover:bg-sky-50"><Plus className="h-3.5 w-3.5" />Add item</button>
        </div>
        {data.lineItems.map((item, index) => (
          <div className="grid grid-cols-[minmax(0,1fr)_7rem_2rem] gap-2" key={index}>
            <input aria-label={`Line item ${index + 1} description`} className={inputClass} value={item.description} onChange={(event) => {
              const lineItems = [...data.lineItems];
              lineItems[index] = { ...item, description: event.target.value };
              update("lineItems", lineItems);
            }} />
            <input aria-label={`Line item ${index + 1} amount`} className={inputClass} type="number" step="0.01" value={item.amount} onChange={(event) => {
              const lineItems = [...data.lineItems];
              lineItems[index] = { ...item, amount: Number(event.target.value) };
              update("lineItems", lineItems);
            }} />
            <button type="button" aria-label={`Remove line item ${index + 1}`} onClick={() => update("lineItems", data.lineItems.filter((_, itemIndex) => itemIndex !== index))} className="flex h-9 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <p aria-live="polite" className={`text-xs ${message === "Saved" ? "text-emerald-600" : "text-rose-600"}`}>{message}</p>
        <button type="submit" disabled={saving} className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg bg-sky-600 px-3 text-sm font-medium text-white transition hover:bg-sky-700 disabled:cursor-wait disabled:opacity-60"><Save className="h-4 w-4" />{saving ? "Saving…" : "Save changes"}</button>
      </div>
    </form>
  );
}

function OcrPageContent() {
  const searchParams = useSearchParams();
  const emailId = searchParams.get("email") ?? "";
  const attachmentId = searchParams.get("attachment") ?? "";
  const [result, setResult] = useState<{ emailId: string; detail: EmailRecord | null; error: string }>({ emailId: "", detail: null, error: "" });
  const [retrying, setRetrying] = useState(false);
  const [retryRequestError, setRetryRequestError] = useState("");

  useEffect(() => {
    let active = true;
    if (!emailId) return () => { active = false; };
    fetchJson<{ email: EmailRecord }>(`/api/emails/${encodeURIComponent(emailId)}`)
      .then((result) => {
        if (active) setResult({ emailId, detail: result.email, error: "" });
      })
      .catch((reason: Error) => {
        if (active) setResult({ emailId, detail: null, error: reason.message });
      })
    return () => {
      active = false;
    };
  }, [emailId]);

  const isCurrentResult = result.emailId === emailId;
  const detail = isCurrentResult ? result.detail : null;
  const loading = Boolean(emailId) && !isCurrentResult;
  const error = !emailId ? "Missing email query parameter" : isCurrentResult ? result.error : "";

  const selectedAttachment = useMemo(() => {
    const attachments = detail?.attachments ?? [];
    return attachments.find((attachment) => attachment.id === attachmentId) ?? attachments[0] ?? null;
  }, [detail, attachmentId]);
  const sourceIsPdf = Boolean(selectedAttachment && (
    selectedAttachment.mime_type?.toLowerCase().includes("pdf")
    || selectedAttachment.file_name.toLowerCase().endsWith(".pdf")
  ));
  const sourceUrl = normalizeStorageSignedUrl(selectedAttachment?.signed_url);
  const accountingFields = getAccountingFields(selectedAttachment?.ocr_result);
  const ocrFailed = selectedAttachment?.ocr_result?.status === "failed"
    || (selectedAttachment?.ocr_result?.status !== "completed" && selectedAttachment?.processing_status === "failed");

  async function retryOcr() {
    if (!selectedAttachment) return;
    setRetrying(true);
    setRetryRequestError("");
    try {
      const retryResult = await fetchJson<{ ocr_result: OcrResult; processing_status: string }>(
        `/api/attachments/${encodeURIComponent(selectedAttachment.id)}/ocr-retry`,
        { method: "POST" },
      );
      setResult((current) => {
        if (current.emailId !== emailId || !current.detail) return current;
        return {
          ...current,
          detail: {
            ...current.detail,
            attachments: current.detail.attachments.map((attachment) => attachment.id === selectedAttachment.id
              ? { ...attachment, processing_status: retryResult.processing_status, ocr_result: retryResult.ocr_result }
              : attachment),
          },
        };
      });
    } catch (reason) {
      setRetryRequestError(reason instanceof Error ? reason.message : "Could not retry OCR");
    } finally {
      setRetrying(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f9fd]">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageTitle title="OCR comparison" />
        {loading ? <div className="mt-6 rounded-2xl border border-slate-200 bg-white"><LoadingState /></div> : error ? <div className="mt-6 rounded-2xl border border-slate-200 bg-white"><ErrorState message={error} /></div> : !detail ? (
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white"><EmptyState icon={<ScanLine className="h-5 w-5" />} title="Email not found" /></section>
        ) : !selectedAttachment ? (
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white"><EmptyState icon={<ScanLine className="h-5 w-5" />} title="No attachments for this email" /></section>
        ) : (
          <>
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm shadow-slate-200/50 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">{detail.subject || "(No subject)"}</p>
                  <p className="mt-1 text-xs text-slate-400">{detail.sender_email} · {formatDate(detail.received_at)}</p>
                </div>
                <Link href={`/email?email=${encodeURIComponent(detail.id)}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-sky-700 hover:bg-sky-50"><ArrowLeft className="h-4 w-4" />Email detail</Link>
              </div>
            </div>

            {
              <section className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{selectedAttachment.file_name}</p>
                    <p className="mt-1 text-xs text-slate-400">{detail?.sender_email} · {formatDate(detail?.received_at ?? "")}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={selectedAttachment.ocr_result?.status ?? selectedAttachment.processing_status} />
                    {sourceUrl && <a href={sourceUrl} download={selectedAttachment.file_name} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"><Download className="h-4 w-4" /><span className="hidden sm:inline">Download</span></a>}
                  </div>
                </div>
                <div className="grid min-h-[560px] lg:grid-cols-2">
                  <TransformWrapper key={selectedAttachment.id} initialScale={1} minScale={0.5} maxScale={5} centerOnInit>
                    {({ zoomIn, zoomOut, resetTransform }) => (
                      <div className="border-b border-slate-100 lg:border-b-0 lg:border-r">
                        <div className="flex h-12 items-center justify-between border-b border-slate-100 px-4">
                          <span className="text-sm font-medium text-slate-600">Original file</span>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => zoomOut()} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-sky-700" aria-label="Zoom out"><ZoomOut className="h-4 w-4" /></button>
                            <button type="button" onClick={() => zoomIn()} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-sky-700" aria-label="Zoom in"><ZoomIn className="h-4 w-4" /></button>
                            <button type="button" onClick={() => resetTransform()} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-sky-700" aria-label="Reset view"><RotateCcw className="h-4 w-4" /></button>
                          </div>
                        </div>
                        <div className="h-[508px] overflow-hidden bg-slate-100">
                          {sourceUrl ? (
                            <TransformComponent wrapperClass="!h-[508px] !w-full" contentClass="flex h-full w-full items-center justify-center">
                              {sourceIsPdf ? (
                                <iframe src={sourceUrl} title={selectedAttachment.file_name} className="pointer-events-none h-[508px] w-[460px] max-w-none select-none bg-white" />
                              ) : (
                                <Image src={sourceUrl} alt={selectedAttachment.file_name} width={1200} height={1600} unoptimized draggable={false} className="max-h-[508px] max-w-[460px] select-none object-contain" />
                              )}
                            </TransformComponent>
                          ) : <div className="flex h-full items-center justify-center text-sm text-slate-400">Preview unavailable</div>}
                        </div>
                      </div>
                    )}
                  </TransformWrapper>
                  <div>
                    <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-2">
                      <span className="text-sm font-medium text-slate-600">OCR result</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">{selectedAttachment.ocr_result?.engine || "—"}</span>
                        {ocrFailed && <button type="button" onClick={() => void retryOcr()} disabled={retrying} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-sky-600 px-2.5 text-xs font-medium text-white transition hover:bg-sky-700 disabled:cursor-wait disabled:opacity-60"><RotateCcw className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`} />{retrying ? "Retrying…" : "Retry AI OCR"}</button>}
                      </div>
                    </div>
                    {ocrFailed && <div role="alert" className="border-b border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700"><p className="font-medium">OCR failed</p><p className="mt-1 break-words">{retryRequestError || selectedAttachment.ocr_result?.error_message || "No failure reason was provided"}</p></div>}
                    {accountingFields && !ocrFailed ? <AccountingResult key={`${selectedAttachment.id}-${selectedAttachment.ocr_result?.id ?? "ocr"}`} attachmentId={selectedAttachment.id} fields={accountingFields} /> : (
                      <pre className="h-[508px] overflow-auto whitespace-pre-wrap break-words p-5 font-mono text-[13px] leading-6 text-slate-700">{ocrFailed ? "Retry the AI OCR to generate invoice fields." : selectedAttachment.ocr_result?.raw_text || "No text detected"}</pre>
                    )}
                  </div>
                </div>
              </section>
            }
          </>
        )}
      </main>
    </div>
  );
}

export default function OcrPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#f4f9fd]"><AppHeader /><main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><LoadingState /></main></div>}><OcrPageContent /></Suspense>;
}
