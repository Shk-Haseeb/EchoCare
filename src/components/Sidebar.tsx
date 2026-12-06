"use client";

import { shortDate } from "@/lib/format";
import type { CareNote, Patient } from "@/lib/schema";

const WEEK_MS = 7 * 86_400_000;

export function Sidebar({
  notes,
  now,
  patient,
  onPatientChange,
  onReset,
  onClear,
}: {
  notes: CareNote[];
  now: number;
  patient: Patient;
  onPatientChange: (p: Patient) => void;
  onReset: () => void;
  onClear: () => void;
}) {
  const recent = notes.filter((n) => now - new Date(n.recordedAt).getTime() < WEEK_MS);

  const flags = recent
    .flatMap((n) => (n.extraction?.flags ?? []).map((f) => ({ ...f, at: n.recordedAt })))
    .sort((a, b) => (a.level === b.level ? b.at.localeCompare(a.at) : a.level === "urgent" ? -1 : 1));

  const doses = recent.flatMap((n) => n.extraction?.medications ?? []);
  const missed = doses.filter((m) => m.status === "missed" || m.status === "refused").length;
  const taken = doses.filter((m) => m.status === "taken").length;

  const symptomCounts = new Map<string, number>();
  for (const n of recent) {
    const seen = new Set((n.extraction?.symptoms ?? []).map((s) => s.name));
    seen.forEach((s) => symptomCounts.set(s, (symptomCounts.get(s) ?? 0) + 1));
  }
  const topSymptoms = [...symptomCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <aside className="space-y-5">
      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Needs attention</h2>
        {flags.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">Nothing flagged this week.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {flags.slice(0, 6).map((f, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${f.level === "urgent" ? "bg-rose-500" : "bg-amber-400"}`}
                />
                <span className="text-stone-700">
                  {f.reason} <span className="text-stone-400">· {shortDate(f.at)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Last 7 days</h2>
        <dl className="mt-3 grid grid-cols-3 gap-3 text-center">
          <Stat label="notes" value={recent.length} />
          <Stat label="doses taken" value={taken} />
          <Stat label="missed" value={missed} warn={missed > 0} />
        </dl>
        {topSymptoms.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {topSymptoms.map(([name, count]) => (
              <li key={name} className="flex items-center gap-2 text-sm">
                <span className="w-32 truncate text-stone-700">{name}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-100">
                  <span
                    className="block h-full rounded-full bg-violet-400"
                    style={{ width: `${(count / 7) * 100}%` }}
                  />
                </span>
                <span className="w-10 text-right text-xs text-stone-500">{count}/7d</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Caring for</h2>
        <div className="mt-3 space-y-2 text-sm">
          <input
            value={patient.name}
            onChange={(e) => onPatientChange({ ...patient, name: e.target.value })}
            className="w-full rounded-md border border-stone-200 px-2 py-1.5"
            placeholder="Name"
          />
          <input
            value={patient.age ?? ""}
            onChange={(e) => onPatientChange({ ...patient, age: e.target.value ? Number(e.target.value) : null })}
            className="w-full rounded-md border border-stone-200 px-2 py-1.5"
            placeholder="Age"
            inputMode="numeric"
          />
          <textarea
            value={patient.conditions}
            onChange={(e) => onPatientChange({ ...patient, conditions: e.target.value })}
            className="w-full resize-none rounded-md border border-stone-200 px-2 py-1.5"
            rows={2}
            placeholder="Known conditions"
          />
        </div>
        <div className="mt-3 flex gap-3 text-xs text-stone-500">
          <button onClick={onReset} className="hover:text-teal-700">Load sample week</button>
          <button onClick={onClear} className="hover:text-rose-600">Clear notes</button>
        </div>
      </section>
    </aside>
  );
}

function Stat({ label, value, warn }: { label: string; value: number; warn?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-stone-500">{label}</dt>
      <dd className={`text-2xl font-semibold ${warn ? "text-amber-600" : "text-stone-900"}`}>{value}</dd>
    </div>
  );
}
