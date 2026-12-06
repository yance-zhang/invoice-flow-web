"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileCheck2, FileStack, Inbox, ScanLine } from "lucide-react";

const navigation = [
  { href: "/", label: "Emails", icon: Inbox },
  { href: "/attachments", label: "Attachments", icon: FileStack },
];

export function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-slate-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
            <FileCheck2 className="h-5 w-5" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">
            InvoiceFlow
          </span>
        </Link>
        <nav
          className="flex items-center gap-1 overflow-x-auto"
          aria-label="Main navigation"
        >
          {navigation.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-medium transition ${active ? "bg-sky-50 text-sky-800" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
