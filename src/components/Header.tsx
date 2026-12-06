"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function Header({ patientName }: { patientName?: string }) {
  const [ai, setAi] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((s) => setAi(s.ai))
      .catch(() => setAi(false));
  }, []);

  return (
    <header className="border-b border-stone-200 bg-white/70 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-stone-900">
          <Logo />
          EchoCare
        </Link>
        {patientName && <span className="hidden text-sm text-stone-500 sm:inline">for {patientName}</span>}
        <nav className="ml-auto flex items-center gap-3 whitespace-nowrap text-sm sm:gap-4">
          {ai === false && (
            <span
              className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-800 ring-1 ring-amber-200"
              title="Set ANTHROPIC_API_KEY to enable Claude extraction"
            >
              Offline<span className="hidden sm:inline"> mode</span>
            </span>
          )}
          <Link href="/" className="hidden text-stone-600 hover:text-stone-900 sm:inline">Log</Link>
          <Link
            href="/summary"
            className="rounded-lg bg-teal-700 px-3 py-1.5 font-medium text-white hover:bg-teal-800"
          >
            <span className="sm:hidden">Summary</span>
            <span className="hidden sm:inline">Visit summary</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      <rect width="32" height="32" rx="9" fill="#0f766e" />
      <path
        d="M8 17h3l2-5 3 10 3-7 2 2h3"
        fill="none"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
