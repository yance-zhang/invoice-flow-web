export function PageTitle({ title, count }: { title: string; count?: number }) {
  return (
    <div className="flex min-h-10 items-center gap-4">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{title}</h1>
        {count !== undefined && <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800">{count}</span>}
      </div>
    </div>
  );
}
