export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    ocr_completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    processing: "bg-sky-50 text-sky-700 ring-sky-600/10",
    received: "bg-slate-100 text-slate-600 ring-slate-500/10",
    uploaded: "bg-slate-100 text-slate-600 ring-slate-500/10",
    ocr_pending: "bg-sky-50 text-sky-700 ring-sky-600/10",
    failed: "bg-rose-50 text-rose-700 ring-rose-600/10",
    unsupported: "bg-slate-100 text-slate-600 ring-slate-500/10",
  };
  const label = status.replaceAll("_", " ");
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${styles[status] ?? "bg-slate-100 text-slate-600 ring-slate-500/10"}`}>{label}</span>;
}
