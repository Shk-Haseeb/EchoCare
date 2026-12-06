"use client";

import { useCallback, useEffect, useState } from "react";
import { buildSampleNotes, samplePatient } from "./sample-data";
import type { CareNote, Patient } from "./schema";

// Everything lives in localStorage for now. No accounts, nothing leaves the
// device except the transcript sent to /api/extract.
const NOTES_KEY = "echocare.notes.v1";
const PATIENT_KEY = "echocare.patient.v1";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function useCareLog() {
  const [notes, setNotes] = useState<CareNote[]>([]);
  const [patient, setPatientState] = useState<Patient>(samplePatient);
  const [ready, setReady] = useState(false);
  // Captured once on load so date filtering stays stable across renders.
  const [now, setNow] = useState(0);

  useEffect(() => {
    // First visit: seed with a week of sample notes so there's something to look at.
    const stored = localStorage.getItem(NOTES_KEY);
    /* eslint-disable react-hooks/set-state-in-effect -- hydrating from localStorage */
    setNotes(stored ? read<CareNote[]>(NOTES_KEY, []) : buildSampleNotes());
    setPatientState(read(PATIENT_KEY, samplePatient));
    setNow(Date.now());
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }, [notes, ready]);

  useEffect(() => {
    if (ready) localStorage.setItem(PATIENT_KEY, JSON.stringify(patient));
  }, [patient, ready]);

  const addNote = useCallback((note: CareNote) => setNotes((n) => [note, ...n]), []);
  const updateNote = useCallback(
    (id: string, patch: Partial<CareNote>) =>
      setNotes((n) => n.map((x) => (x.id === id ? { ...x, ...patch } : x))),
    [],
  );
  const removeNote = useCallback((id: string) => setNotes((n) => n.filter((x) => x.id !== id)), []);
  const resetToSample = useCallback(() => {
    setNotes(buildSampleNotes());
    setPatientState(samplePatient);
  }, []);
  const clearAll = useCallback(() => setNotes([]), []);

  const sorted = [...notes].sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));

  return {
    ready,
    now,
    notes: sorted,
    patient,
    setPatient: setPatientState,
    addNote,
    updateNote,
    removeNote,
    resetToSample,
    clearAll,
  };
}
