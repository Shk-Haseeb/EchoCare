"use client";

import { Header } from "@/components/Header";
import { NoteCard } from "@/components/NoteCard";
import { Recorder } from "@/components/Recorder";
import { Sidebar } from "@/components/Sidebar";
import { dayKey, dayLabel } from "@/lib/format";
import type { CareNote } from "@/lib/schema";
import { useCareLog } from "@/lib/store";

export default function Home() {
  const log = useCareLog();

  async function handleSave(transcript: string) {
    const recordedAt = new Date().toISOString();
    const res = await fetch("/api/extract", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ transcript, recordedAt, patient: log.patient }),
    });
    const data = res.ok ? await res.json() : null;
    log.addNote({
      id: crypto.randomUUID(),
      recordedAt,
      transcript,
      extraction: data?.extraction ?? null,
      source: data?.source ?? "demo",
    });
  }

  const days = groupByDay(log.notes);

  return (
    <>
      <Header patientName={log.patient.name} />
      <main className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Recorder onSave={handleSave} />

          {!log.ready ? null : days.length === 0 ? (
            <p className="py-10 text-center text-stone-500">No notes yet. Record the first one above.</p>
          ) : (
            days.map(([label, notes]) => (
              <section key={label}>
                <h3 className="mb-2 text-sm font-semibold text-stone-500">{label}</h3>
                <div className="space-y-3">
                  {notes.map((n) => (
                    <NoteCard key={n.id} note={n} onDelete={() => log.removeNote(n.id)} />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>

        <Sidebar
          notes={log.notes}
          now={log.now}
          patient={log.patient}
          onPatientChange={log.setPatient}
          onReset={log.resetToSample}
          onClear={log.clearAll}
        />
      </main>
    </>
  );
}

function groupByDay(notes: CareNote[]): Array<[string, CareNote[]]> {
  const groups = new Map<string, { label: string; notes: CareNote[] }>();
  for (const n of notes) {
    const key = dayKey(n.recordedAt);
    if (!groups.has(key)) groups.set(key, { label: dayLabel(n.recordedAt), notes: [] });
    groups.get(key)!.notes.push(n);
  }
  return [...groups.values()].map((g) => [g.label, g.notes]);
}
