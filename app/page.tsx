"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, FileText, Search } from "lucide-react";
import { AppHeader } from "./components/app-header";
import { PageTitle } from "./components/page-title";
import { Pagination } from "./components/pagination";
import { StatusBadge } from "./components/status-badge";
import { EmptyState, ErrorState, LoadingState } from "./components/states";
import { fetchJson, formatDate, type EmailRecord } from "./lib/api";

const PAGE_SIZE = 10;

export default function EmailsPage() {
  const [emails, setEmails] = useState<EmailRecord[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String((page - 1) * PAGE_SIZE) });
      if (query.trim()) params.set("search", query.trim());
      if (status !== "all") params.set("status", status);
      setLoading(true);
      setError("");
      fetchJson<{ emails: EmailRecord[]; has_next: boolean }>(`/api/emails?${params}`)
        .then((result) => {
          if (active) {
            setEmails(result.emails ?? []);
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
  }, [page, query, status]);

  return (
    <div className="min-h-screen bg-[#f4f9fd]">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageTitle title="Email records" />
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => { setPage(1); setQuery(event.target.value); }}
                placeholder="Search emails"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
              />
            </label>
            <select
              value={status}
              onChange={(event) => { setPage(1); setStatus(event.target.value); }}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="completed">Completed</option>
              <option value="processing">Processing</option>
              <option value="failed">Failed</option>
              <option value="received">Received</option>
            </select>
          </div>
          {loading ? <LoadingState /> : error ? <ErrorState message={error} /> : emails.length === 0 ? (
            <EmptyState icon={<FileText className="h-5 w-5" />} title={query || status !== "all" ? "No matching emails" : page > 1 ? "No emails on this page" : "No emails yet"} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Sender</th>
                    <th className="px-5 py-3">Subject</th>
                    <th className="px-5 py-3">Received</th>
                    <th className="px-5 py-3">Files</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3"><span className="sr-only">Open</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {emails.map((email) => (
                    <tr key={email.id} className="group transition hover:bg-sky-50/50">
                      <td className="max-w-56 truncate px-5 py-4 font-medium text-slate-800">{email.sender_email || "—"}</td>
                      <td className="max-w-72 truncate px-5 py-4 text-slate-600">{email.subject || "(No subject)"}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">{formatDate(email.received_at)}</td>
                      <td className="px-5 py-4 text-slate-500">{email.attachments?.length ?? 0}</td>
                      <td className="px-5 py-4"><StatusBadge status={email.processing_status} /></td>
                      <td className="px-5 py-4 text-right">
                        <Link href={`/email?email=${encodeURIComponent(email.id)}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-sky-700" aria-label="Open email detail">
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && !error && <Pagination page={page} pageSize={PAGE_SIZE} itemCount={emails.length} hasNext={hasNext} onPageChange={setPage} />}
        </section>
      </main>
    </div>
  );
}
