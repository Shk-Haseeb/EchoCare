"use client";

import { useState } from "react";
import { cap, timeLabel } from "@/lib/format";
import type { CareNote, NoteExtraction } from "@/lib/schema";

const MED_STYLE: Record<NoteExtraction["medications"][number]["status"], string> = {
  taken: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  missed: "bg-amber-50 text-amber-800 ring-amber-200",
  refused: "bg-amber-50 text-amber-800 ring-amber-200",
  changed: "bg-sky-50 text-sky-800 ring-sky-200",
  mentioned: "bg-stone-50 text-stone-700 ring-stone-200",
};

export const MOOD_COLOR: Record<NoteExtraction["mood"], string> = {
  good: "bg-emerald-400",
  okay: "bg-teal-300",
  low: "bg-indigo-300",
  anxious: "bg-amber-400",
  agitated: "bg-orange-500",
  confused: "bg-rose-400",
  unknown: "bg-stone-300",
};

export function NoteCard({ note, onDelete }: { note: CareNote; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const x = note.extraction;

  return (
    <article className="group rounded-xl border border-stone-200 bg-white p-4">
      <header className="flex items-center gap-2 text-xs text-stone-500">
        <span className="font-medium text-stone-700">{timeLabel(note.recordedAt)}</span>
        {x && (
          <span className="flex items-center gap-1">
            <span className={`h-2 w-2 rounded-full ${MOOD_COLOR[x.mood]}`} />
            {x.mood === "unknown" ? "mood not mentioned" : cap(x.mood)}
          </span>
        )}
        {note.source === "demo" && !note.id.startsWith("sample") && (
          <span className="rounded bg-stone-100 px-1.5 py-0.5" title="Processed without AI (no API key set)">
            offline
          </span>
        )}
        <button
          onClick={onDelete}
          className="ml-auto opacity-0 transition hover:text-rose-600 group-hover:opacity-100"
          aria-label="Delete note"
        >
          Delete
        </button>
      </header>

      <p className="mt-1.5 text-[15px] text-stone-900">{x?.summary ?? note.transcript}</p>

      {x && x.flags.length > 0 && (
        <ul className="mt-2 space-y-1">
          {x.flags.map((f, i) => (
            <li
              key={i}
              className={`rounded-md px-2.5 py-1.5 text-sm ${
                f.level === "urgent" ? "bg-rose-50 text-rose-800" : "bg-amber-50 text-amber-900"
              }`}
            >
              <span className="font-medium">{f.level === "urgent" ? "Call about this: " : "Keep an eye on: "}</span>
              {f.reason}
            </li>
          ))}
        </ul>
      )}

      {x && (x.medications.length > 0 || x.symptoms.length > 0 || x.vitals.length > 0) && (
        <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
          {x.medications.map((m, i) => (
            <span key={`m${i}`} className={`rounded-full px-2 py-0.5 ring-1 ${MED_STYLE[m.status]}`}>
              {m.name}
              {m.dose ? ` ${m.dose}` : ""} · {m.status}
            </span>
          ))}
          {x.symptoms.map((s, i) => (
            <span key={`s${i}`} className="rounded-full bg-violet-50 px-2 py-0.5 text-violet-800 ring-1 ring-violet-200">
              {s.name}
              {s.severity !== "mild" ? ` (${s.severity})` : ""}
            </span>
          ))}
          {x.vitals.map((v, i) => (
            <span key={`v${i}`} className="rounded-full bg-sky-50 px-2 py-0.5 text-sky-800 ring-1 ring-sky-200">
              {v.kind}: {v.value}
            </span>
          ))}
        </div>
      )}

      <button onClick={() => setOpen((o) => !o)} className="mt-3 text-xs text-stone-500 hover:text-teal-700">
        {open ? "Hide what was said" : "Show what was said"}
      </button>
      {open && (
        <blockquote className="mt-2 border-l-2 border-stone-200 pl-3 text-sm italic text-stone-600">
          {note.transcript}
        </blockquote>
      )}
    </article>
  );
}
