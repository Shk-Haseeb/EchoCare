import type { NoteExtraction } from "./schema";

// Rough keyword extractor used when there's no API key configured.
// It's only here so the app is usable for a quick look; Claude does the real work.

const MEDS = [
  "metformin", "lisinopril", "furosemide", "amlodipine", "atorvastatin", "aspirin",
  "insulin", "warfarin", "apixaban", "levothyroxine", "omeprazole", "donepezil",
  "paracetamol", "acetaminophen", "ibuprofen", "sertraline", "gabapentin",
];

const SYMPTOMS: Array<[RegExp, string, "mild" | "moderate" | "severe"]> = [
  [/dizz/i, "dizziness", "moderate"],
  [/chest pain|tight chest/i, "chest pain", "severe"],
  [/short(ness)? of breath|breathless|can'?t breathe/i, "shortness of breath", "severe"],
  [/fell|fall\b|fallen/i, "fall", "severe"],
  [/stumbl|unsteady|wobbly/i, "unsteadiness", "moderate"],
  [/confus|didn'?t recogni[sz]e|disorient/i, "confusion", "moderate"],
  [/swell|swollen|puffy/i, "swelling", "mild"],
  [/cough/i, "cough", "mild"],
  [/nause|sick to|vomit|threw up/i, "nausea", "moderate"],
  [/headache/i, "headache", "mild"],
  [/tired|fatigue|exhausted/i, "fatigue", "mild"],
  [/pain|ache|sore/i, "pain", "mild"],
  [/didn'?t (want|eat)|no appetite|skipped (lunch|dinner|breakfast)/i, "low appetite", "mild"],
];

const URGENT = new Set(["chest pain", "shortness of breath", "fall", "confusion"]);

export function offlineExtract(transcript: string): NoteExtraction {
  const text = transcript.toLowerCase();

  const medications: NoteExtraction["medications"] = MEDS.filter((m) => text.includes(m)).map((name) => {
    // Look only at the clause the medication appears in, so "took X but forgot Y" reads right.
    const near = text.split(/[.;,!?]|\bbut\b|\band\b(?= (?:forgot|missed|skipp))/).find((c) => c.includes(name)) ?? "";
    const status = /out of|missed|forgot|skipp/.test(near)
      ? "missed"
      : /refus|wouldn'?t take|didn'?t want/.test(near)
        ? "refused"
        : /took|taken|had his|had her|gave/.test(near)
          ? "taken"
          : "mentioned";
    return { name, dose: near.match(/\d+\s?mg/)?.[0] ?? null, status, time: null };
  });

  const symptoms: NoteExtraction["symptoms"] = [];
  for (const [re, name, severity] of SYMPTOMS) {
    if (re.test(transcript) && !symptoms.some((s) => s.name === name)) {
      symptoms.push({ name, severity, detail: null });
    }
  }

  const vitals: NoteExtraction["vitals"] = [];
  const bp = transcript.match(/(\d{2,3})\s*(?:over|\/)\s*(\d{2,3})/i);
  if (bp) vitals.push({ kind: "blood pressure", value: `${bp[1]}/${bp[2]}` });
  const sugar = transcript.match(/(?:blood sugar|glucose|sugar)\D{0,10}(\d{2,3})/i);
  if (sugar) vitals.push({ kind: "blood sugar", value: sugar[1] });

  const flags: NoteExtraction["flags"] = [];
  for (const s of symptoms) {
    if (URGENT.has(s.name)) flags.push({ level: "urgent", reason: `Mentions ${s.name}. Worth a call to the GP if this is new.` });
  }
  for (const m of medications) {
    if (m.status === "missed" || m.status === "refused") {
      flags.push({ level: "watch", reason: `${m.name} was ${m.status}.` });
    }
  }

  const mood: NoteExtraction["mood"] = /confus/i.test(transcript)
    ? "confused"
    : /anxious|worried|panick/i.test(transcript)
      ? "anxious"
      : /agitat|angry|upset|snapp/i.test(transcript)
        ? "agitated"
        : /down|sad|low|quiet/i.test(transcript)
          ? "low"
          : /good mood|happy|cheerful|sharp|great/i.test(transcript)
            ? "good"
            : "unknown";

  const first = transcript.split(/(?<=[.!?])\s/)[0]?.trim() ?? transcript;
  return {
    summary: first.length > 140 ? first.slice(0, 137) + "..." : first,
    medications,
    symptoms,
    mood,
    vitals,
    flags,
    tags: [...new Set([...symptoms.map((s) => s.name), medications.length ? "medication" : ""])]
      .filter(Boolean)
      .slice(0, 4),
  };
}
