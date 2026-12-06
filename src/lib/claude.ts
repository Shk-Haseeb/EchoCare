import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import {
  NoteExtractionSchema,
  VisitSummarySchema,
  type CareNote,
  type NoteExtraction,
  type Patient,
  type VisitSummary,
} from "./schema";

export const MODEL = process.env.ECHOCARE_MODEL ?? "claude-opus-5-5";

/** True when the server has credentials to call Claude. */
export function hasClaude(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic();
  return client;
}

const EXTRACT_SYSTEM = `You help family caregivers keep a care log for someone they look after.
You receive one short voice-note transcript, recorded during the day. It may be informal, rambling or contain speech-to-text mistakes.

Extract only what the note actually says. Do not invent medications, doses or readings, and do not diagnose.
Correct obvious transcription errors in medication names (e.g. "met forming" -> "metformin") when you are confident.
Flag items a clinician would care about. Use "urgent" sparingly: falls, chest pain, breathing trouble, new confusion, fainting, very abnormal readings, or a missed medication that is usually critical. Use "watch" for patterns worth raising at the next appointment.`;

const SUMMARY_SYSTEM = `You prepare a one-page summary for a family caregiver to bring to a doctor's appointment.
You receive a patient profile and a dated care log of voice notes with structured extractions.
Be factual, concise and specific: cite days and counts ("dizziness on 3 of 7 days"). Do not diagnose or recommend treatment changes; instead turn concerns into questions for the doctor.`;

/** Extract medications, symptoms, mood and flags from one transcript. */
export async function extractNote(
  transcript: string,
  recordedAt: string,
  patient: Patient,
): Promise<NoteExtraction> {
  const response = await getClient().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    output_config: { effort: "low", format: betaZodOutputFormat(NoteExtractionSchema) },
    // Route a safety decline to Anthropic's recommended fallback model instead of failing.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: EXTRACT_SYSTEM,
    messages: [
      {
        role: "user",
        content: `Patient: ${describePatient(patient)}
Recorded: ${recordedAt}

<transcript>
${transcript}
</transcript>`,
      },
    ],
  });

  if (response.stop_reason === "refusal") throw new Error("Claude declined to process this note.");
  if (!response.parsed_output) throw new Error("Claude returned an unparseable extraction.");
  return response.parsed_output;
}

/** Build the one-page doctor-visit summary from the care log. */
export async function summarizeNotes(notes: CareNote[], patient: Patient): Promise<VisitSummary> {
  const log = notes
    .slice()
    .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))
    .map(
      (n) =>
        `## ${n.recordedAt}\nTranscript: ${n.transcript}\nExtraction: ${JSON.stringify(n.extraction)}`,
    )
    .join("\n\n");

  const stream = getClient().beta.messages.stream({
    model: MODEL,
    max_tokens: 64000,
    output_config: { effort: "medium", format: betaZodOutputFormat(VisitSummarySchema) },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SUMMARY_SYSTEM,
    messages: [
      {
        role: "user",
        content: `Patient: ${describePatient(patient)}\n\n<care_log>\n${log}\n</care_log>`,
      },
    ],
  });
  const response = await stream.finalMessage();

  if (response.stop_reason === "refusal") throw new Error("Claude declined to build this summary.");
  if (!response.parsed_output) throw new Error("Claude returned an unparseable summary.");
  return response.parsed_output;
}

function describePatient(p: Patient): string {
  return [p.name, p.age ? `${p.age} years old` : null, p.conditions ? `known conditions: ${p.conditions}` : null]
    .filter(Boolean)
    .join(", ");
}
