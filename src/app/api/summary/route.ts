import { z } from "zod";
import { hasClaude, summarizeNotes } from "@/lib/claude";
import { sampleSummary } from "@/lib/sample-data";
import { NoteExtractionSchema } from "@/lib/schema";

export const maxDuration = 120;

const Body = z.object({
  patient: z.object({ name: z.string(), age: z.number().nullable(), conditions: z.string() }),
  notes: z
    .array(
      z.object({
        id: z.string(),
        recordedAt: z.string(),
        transcript: z.string(),
        extraction: NoteExtractionSchema.nullable(),
        source: z.enum(["claude", "demo"]),
      }),
    )
    .min(1)
    .max(300),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!hasClaude()) {
    return Response.json({ summary: sampleSummary, source: "demo" });
  }

  try {
    const summary = await summarizeNotes(parsed.data.notes, parsed.data.patient);
    return Response.json({ summary, source: "claude" });
  } catch (err) {
    console.error("summary failed", err);
    return Response.json({ error: "Couldn't build the summary. Try again in a moment." }, { status: 502 });
  }
}
