import { z } from "zod";

/**
 * Structured data Claude extracts from one caregiver voice note.
 * Structured outputs require every field to be present, so "unknown" values
 * are modelled as nullable rather than optional.
 */
export const NoteExtractionSchema = z.object({
  summary: z
    .string()
    .describe("One plain-language sentence summarising the note for a busy clinician."),
  medications: z
    .array(
      z.object({
        name: z.string().describe("Medication name as spoken, normalised to its common name."),
        dose: z.string().nullable().describe("Dose if mentioned, e.g. '5 mg', otherwise null."),
        status: z
          .enum(["taken", "missed", "refused", "changed", "mentioned"])
          .describe("What happened with this medication according to the note."),
        time: z.string().nullable().describe("Time of day if mentioned, e.g. 'morning', '8pm'."),
      }),
    )
    .describe("Every medication mentioned in the note."),
  symptoms: z
    .array(
      z.object({
        name: z.string().describe("Short symptom label, e.g. 'dizziness', 'swollen ankles'."),
        severity: z.enum(["mild", "moderate", "severe"]),
        detail: z.string().nullable().describe("Extra context such as timing or triggers."),
      }),
    )
    .describe("Physical or cognitive symptoms observed."),
  mood: z.enum(["good", "okay", "low", "anxious", "agitated", "confused", "unknown"]),
  vitals: z
    .array(
      z.object({
        kind: z.string().describe("e.g. 'blood pressure', 'blood sugar', 'temperature', 'weight'."),
        value: z.string().describe("Reading exactly as spoken, e.g. '150/95'."),
      }),
    )
    .describe("Any measurements read out in the note."),
  flags: z
    .array(
      z.object({
        level: z
          .enum(["watch", "urgent"])
          .describe(
            "'urgent' for things a clinician would want to hear about today (falls, chest pain, confusion that is new, very high or low readings, missed critical meds). 'watch' for patterns worth mentioning at the next visit.",
          ),
        reason: z.string().describe("Short, specific reason, written for the caregiver."),
      }),
    )
    .describe("Items a caregiver or clinician should notice. Empty if nothing concerning."),
  tags: z.array(z.string()).describe("2-4 lowercase topical tags, e.g. 'sleep', 'appetite', 'mobility'."),
});

export type NoteExtraction = z.infer<typeof NoteExtractionSchema>;

/** One-page summary for a doctor visit, built from many notes. */
export const VisitSummarySchema = z.object({
  overview: z.string().describe("3-4 sentence overview of the period, factual and calm."),
  medication_adherence: z
    .array(
      z.object({
        name: z.string(),
        summary: z.string().describe("e.g. 'Taken daily; missed twice (Tue, Thu evening).'"),
      }),
    )
    .describe("One row per medication seen in the notes."),
  symptom_trends: z
    .array(
      z.object({
        name: z.string(),
        trend: z.enum(["new", "improving", "stable", "worsening", "resolved"]),
        detail: z.string(),
      }),
    ),
  mood_and_behaviour: z.string().describe("Two sentences on mood, sleep and behaviour over the period."),
  concerns: z.array(z.string()).describe("The most important items to raise, most urgent first."),
  questions_for_doctor: z
    .array(z.string())
    .describe("3-6 concrete questions the caregiver could ask at the appointment."),
});

export type VisitSummary = z.infer<typeof VisitSummarySchema>;

/** A note as stored on the device. */
export interface CareNote {
  id: string;
  recordedAt: string; // ISO timestamp
  transcript: string;
  extraction: NoteExtraction | null;
  source: "claude" | "demo";
}

export interface Patient {
  name: string;
  age: number | null;
  conditions: string;
}
