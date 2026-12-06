"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  page,
  pageSize,
  itemCount,
  hasNext,
  onPageChange,
}: {
  page: number;
  pageSize: number;
  itemCount: number;
  hasNext: boolean;
  onPageChange: (page: number) => void;
}) {
  const start = itemCount ? (page - 1) * pageSize + 1 : 0;
  const end = (page - 1) * pageSize + itemCount;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 sm:px-5">
      <p className="text-xs text-slate-500">{itemCount ? `Showing ${start}–${end}` : `Page ${page}`}</p>
      <div className="flex items-center gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
          <ChevronLeft className="h-4 w-4" />Previous
        </button>
        <span aria-current="page" className="min-w-7 text-center text-xs font-medium text-slate-600">{page}</span>
        <button type="button" disabled={!hasNext} onClick={() => onPageChange(page + 1)} className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
          Next<ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
