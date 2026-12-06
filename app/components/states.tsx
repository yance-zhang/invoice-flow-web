import type { ReactNode } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";

export function LoadingState() {
  return <div className="flex h-48 items-center justify-center"><LoaderCircle className="h-5 w-5 animate-spin text-sky-600" /></div>;
}

export function EmptyState({ icon, title }: { icon: ReactNode; title: string }) {
  return (
    <div className="flex h-52 flex-col items-center justify-center gap-3 text-slate-400">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">{icon}</span>
      <p className="text-sm font-medium text-slate-500">{title}</p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-2 px-5 text-center">
      <AlertCircle className="h-5 w-5 text-rose-500" />
      <p className="text-sm font-medium text-slate-700">Could not load data</p>
      <p className="max-w-md text-xs text-slate-500">{message}</p>
    </div>
  );
}
