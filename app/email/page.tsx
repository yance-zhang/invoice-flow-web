"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, File, ScanLine } from "lucide-react";
import { AppHeader } from "../components/app-header";
import { PageTitle } from "../components/page-title";
import { StatusBadge } from "../components/status-badge";
import { EmptyState, ErrorState, LoadingState } from "../components/states";
import { fetchJson, formatBytes, formatDate, type EmailRecord } from "../lib/api";

function EmailDetailContent() {
  const searchParams = useSearchParams();
  const emailId = searchParams.get("email") ?? "";
  const [result, setResult] = useState<{ emailId: string; email: EmailRecord | null; error: string }>({ emailId: "", email: null, error: "" });

  useEffect(() => {
    let active = true;
    if (!emailId) return () => { active = false; };
    fetchJson<{ email: EmailRecord }>(`/api/emails/${encodeURIComponent(emailId)}`)
      .then((result) => {
        if (active) setResult({ emailId, email: result.email, error: "" });
      })
      .catch((reason: Error) => {
        if (active) setResult({ emailId, email: null, error: reason.message });
      })

    return () => { active = false; };
  }, [emailId]);

  const isCurrentResult = result.emailId === emailId;
  const email = isCurrentResult ? result.email : null;
  const loading = Boolean(emailId) && !isCurrentResult;
  const error = !emailId ? "Missing email query parameter" : isCurrentResult ? result.error : "";

  return (
    <div className="min-h-screen bg-[#f4f9fd]">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <PageTitle title="Email detail" />
          <Link href="/" className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 hover:bg-slate-50"><ArrowLeft className="h-4 w-4" />Email records</Link>
        </div>

        {loading ? <section className="mt-6 rounded-2xl border border-slate-200 bg-white"><LoadingState /></section> : error ? (
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white"><ErrorState message={error} /></section>
        ) : !email ? (
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white"><EmptyState icon={<File className="h-5 w-5" />} title="Email not found" /></section>
        ) : (
          <>
            <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Subject</p>
                  <h2 className="mt-1 break-words text-lg font-semibold text-slate-900">{email.subject || "(No subject)"}</h2>
                </div>
                <StatusBadge status={email.processing_status} />
              </div>
              <dl className="grid gap-4 px-5 py-4 sm:grid-cols-2 lg:grid-cols-3">
                <div><dt className="text-xs font-medium text-slate-400">Sender</dt><dd className="mt-1 break-all text-sm text-slate-700">{email.sender_email || "—"}</dd></div>
                <div><dt className="text-xs font-medium text-slate-400">Received</dt><dd className="mt-1 text-sm text-slate-700">{formatDate(email.received_at)}</dd></div>
                <div><dt className="text-xs font-medium text-slate-400">Message ID</dt><dd className="mt-1 break-all text-sm text-slate-700">{email.provider_message_id || "—"}</dd></div>
                {email.error_message && <div className="sm:col-span-2 lg:col-span-3"><dt className="text-xs font-medium text-slate-400">Processing error</dt><dd className="mt-1 break-words text-sm text-rose-600">{email.error_message}</dd></div>}
              </dl>
            </section>

            <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50">
              <div className="border-b border-slate-100 px-5 py-4"><h2 className="text-sm font-semibold text-slate-800">Message body</h2></div>
              <pre className="min-h-28 whitespace-pre-wrap break-words p-5 font-sans text-sm leading-6 text-slate-700">{email.text_body?.trim() || "No body content saved"}</pre>
            </section>

            <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-semibold text-slate-800">Attachments</h2>
                <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800">{email.attachments?.length ?? 0}</span>
              </div>
              {email.attachments?.length ? (
                <ul className="divide-y divide-slate-100">
                  {email.attachments.map((attachment) => (
                    <li key={attachment.id}>
                      <Link href={`/ocr?email=${encodeURIComponent(email.id)}&attachment=${encodeURIComponent(attachment.id)}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-sky-50/60">
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><File className="h-4 w-4" /></span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-slate-800">{attachment.file_name}</span>
                            <span className="mt-1 block text-xs text-slate-400">{attachment.mime_type || "Unknown type"} · {formatBytes(attachment.file_size)}</span>
                          </span>
                        </span>
                        <span className="flex items-center gap-3"><StatusBadge status={attachment.ocr_result?.status ?? attachment.processing_status} /><ScanLine className="h-4 w-4 text-slate-400" /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : <EmptyState icon={<File className="h-5 w-5" />} title="No attachments" />}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default function EmailDetailPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#f4f9fd]"><AppHeader /><main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><LoadingState /></main></div>}><EmailDetailContent /></Suspense>;
}
