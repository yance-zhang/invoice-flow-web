"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { File, Search } from "lucide-react";
import { AppHeader } from "../components/app-header";
import { PageTitle } from "../components/page-title";
import { Pagination } from "../components/pagination";
import { StatusBadge } from "../components/status-badge";
import { EmptyState, ErrorState, LoadingState } from "../components/states";
import { fetchJson, formatBytes, formatDate, type AttachmentRecord } from "../lib/api";

type AttachmentRow = AttachmentRecord & {
  email_id: string | null;
};

const PAGE_SIZE = 10;

export default function AttachmentsPage() {
  const [attachments, setAttachments] = useState<AttachmentRow[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String((page - 1) * PAGE_SIZE) });
      if (query.trim()) params.set("search", query.trim());
      setLoading(true);
      setError("");
      fetchJson<{ attachments: AttachmentRow[]; has_next: boolean }>(`/api/attachments?${params}`)
        .then((result) => {
          if (active) {
            setAttachments(result.attachments ?? []);
            setHasNext(result.has_next ?? false);
          }
        })
        .catch((reason: Error) => {
          if (active) setError(reason.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [page, query]);

  return (
    <div className="min-h-screen bg-[#f4f9fd]">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageTitle title="Attachments" />
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50">
          <div className="border-b border-slate-100 p-4">
            <label className="relative block w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={query} onChange={(event) => { setPage(1); setQuery(event.target.value); }} placeholder="Search attachments" className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100" />
            </label>
          </div>
          {loading ? <LoadingState /> : error ? <ErrorState message={error} /> : attachments.length === 0 ? (
            <EmptyState icon={<File className="h-5 w-5" />} title={query ? "No matching files" : page > 1 ? "No files on this page" : "No attachments yet"} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <tr><th className="px-5 py-3">File</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Size</th><th className="px-5 py-3">Received</th><th className="px-5 py-3">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attachments.map((attachment) => (
                    <tr key={attachment.id} className="transition hover:bg-sky-50/50">
                      <td className="px-5 py-4">
                        {attachment.email_id ? <Link href={`/ocr?email=${attachment.email_id}&attachment=${attachment.id}`} className="flex items-center gap-3 font-medium text-slate-800 hover:text-sky-700">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><File className="h-4 w-4" /></span>
                          <span className="max-w-56 truncate">{attachment.file_name}</span>
                        </Link> : <div className="flex items-center gap-3 font-medium text-slate-500">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100"><File className="h-4 w-4" /></span>
                          <span className="max-w-56 truncate">{attachment.file_name}</span>
                        </div>}
                      </td>
                      <td className="max-w-64 truncate px-5 py-4 text-slate-600">{attachment.email_subject || attachment.sender_email || "No email"}{(attachment.email_count ?? 0) > 1 && <span className="ml-2 text-xs text-slate-400">+{attachment.email_count! - 1}</span>}</td>
                      <td className="px-5 py-4 text-slate-500">{attachment.mime_type?.split("/").pop()?.toUpperCase() || "FILE"}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">{formatBytes(attachment.file_size)}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">{formatDate(attachment.received_at || attachment.created_at || "")}</td>
                      <td className="px-5 py-4"><StatusBadge status={attachment.processing_status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && !error && <Pagination page={page} pageSize={PAGE_SIZE} itemCount={attachments.length} hasNext={hasNext} onPageChange={setPage} />}
        </section>
      </main>
    </div>
  );
}
