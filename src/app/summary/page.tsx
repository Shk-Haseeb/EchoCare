"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { shortDate } from "@/lib/format";
import type { VisitSummary } from "@/lib/schema";
import { useCareLog } from "@/lib/store";

const RANGES = [7, 14, 30] as const;

const TREND_STYLE: Record<VisitSummary["symptom_trends"][number]["trend"], string> = {
  new: "bg-rose-50 text-rose-700",
  worsening: "bg-rose-50 text-rose-700",
  stable: "bg-stone-100 text-stone-700",
  improving: "bg-emerald-50 text-emerald-700",
  resolved: "bg-emerald-50 text-emerald-700",
};

export default function SummaryPage() {
  const log = useCareLog();
  const [days, setDays] = useState<(typeof RANGES)[number]>(7);
  const [summary, setSummary] = useState<VisitSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cutoff = log.now - days * 86_400_000;
  const inRange = log.notes.filter((n) => new Date(n.recordedAt).getTime() >= cutoff);

  async function generate() {
    if (inRange.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/summary", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ patient: log.patient, notes: inRange }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setSummary(data.summary);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  // Build one automatically the first time the page has notes to work with.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- kicks off a fetch once data has loaded
    if (log.ready && !summary && !loading && inRange.length > 0) void generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [log.ready]);

  const first = inRange.at(-1)?.recordedAt;
  const last = inRange[0]?.recordedAt;

  return (
    <>
      <Header patientName={log.patient.name} />
      <main className="mx-auto w-full max-w-3xl px-5 py-6 print:max-w-none print:p-0">
        <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden">
          <div className="flex rounded-lg border border-stone-200 bg-white p-0.5 text-sm">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setDays(r)}
                className={`rounded-md px-3 py-1 ${days === r ? "bg-stone-900 text-white" : "text-stone-600"}`}
              >
                {r} days
              </button>
            ))}
          </div>
          <button
            onClick={generate}
            disabled={loading || inRange.length === 0}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm hover:border-stone-400 disabled:opacity-50"
          >
            {loading ? "Writing summary..." : summary ? "Regenerate" : "Generate"}
          </button>
          <button
            onClick={() => window.print()}
            disabled={!summary}
            className="ml-auto rounded-lg bg-teal-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50"
          >
            Print / save PDF
          </button>
        </div>

        {error && <p className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        {inRange.length === 0 && log.ready && (
          <p className="py-10 text-center text-stone-500">No notes in the last {days} days.</p>
        )}

        {summary && (
          <article className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm print:border-0 print:p-0 print:shadow-none">
            <header className="flex items-end justify-between border-b border-stone-200 pb-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-teal-700">Caregiver report</p>
                <h1 className="text-2xl font-semibold text-stone-900">{log.patient.name}</h1>
                <p className="text-sm text-stone-500">
                  {[log.patient.age && `${log.patient.age} yrs`, log.patient.conditions].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="text-right text-sm text-stone-500">
                {first && last && (
                  <p>
                    {shortDate(first)} to {shortDate(last)}
                  </p>
                )}
                <p>{inRange.length} notes</p>
              </div>
            </header>

            <p className="mt-5 leading-relaxed text-stone-800">{summary.overview}</p>

            {summary.concerns.length > 0 && (
              <Section title="Main concerns">
                <ol className="list-decimal space-y-1 pl-5 text-stone-800">
                  {summary.concerns.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ol>
              </Section>
            )}

            <div className="grid gap-x-8 sm:grid-cols-2 print:grid-cols-2">
              <Section title="Medications">
                <ul className="space-y-2 text-sm">
                  {summary.medication_adherence.map((m) => (
                    <li key={m.name}>
                      <span className="font-medium text-stone-900">{m.name}</span>
                      <span className="block text-stone-600">{m.summary}</span>
                    </li>
                  ))}
                </ul>
              </Section>
              <Section title="Symptoms">
                <ul className="space-y-2 text-sm">
                  {summary.symptom_trends.map((s) => (
                    <li key={s.name}>
                      <span className="font-medium text-stone-900">{s.name}</span>{" "}
                      <span className={`rounded px-1.5 py-0.5 text-xs ${TREND_STYLE[s.trend]}`}>{s.trend}</span>
                      <span className="block text-stone-600">{s.detail}</span>
                    </li>
                  ))}
                </ul>
              </Section>
            </div>

            <Section title="Mood and behaviour">
              <p className="text-sm text-stone-700">{summary.mood_and_behaviour}</p>
            </Section>

            <Section title="Questions to ask">
              <ul className="space-y-1.5 text-sm text-stone-800">
                {summary.questions_for_doctor.map((q, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-0.5 h-4 w-4 shrink-0 rounded border border-stone-300" />
                    {q}
                  </li>
                ))}
              </ul>
            </Section>

            <footer className="mt-8 border-t border-stone-200 pt-3 text-xs text-stone-400">
              Compiled from caregiver voice notes with EchoCare. This is an observation log, not a medical
              assessment.
            </footer>
          </article>
        )}
      </main>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 break-inside-avoid">
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-stone-500">{title}</h2>
      {children}
    </section>
  );
}
