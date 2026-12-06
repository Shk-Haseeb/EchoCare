import { z } from "zod";
import { extractNote, hasClaude } from "@/lib/claude";
import { offlineExtract } from "@/lib/offline-extract";

const Body = z.object({
  transcript: z.string().trim().min(1).max(10_000),
  recordedAt: z.string(),
  patient: z.object({ name: z.string(), age: z.number().nullable(), conditions: z.string() }),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const { transcript, recordedAt, patient } = parsed.data;

  if (!hasClaude()) {
    return Response.json({ extraction: offlineExtract(transcript), source: "demo" });
  }

  try {
    const extraction = await extractNote(transcript, recordedAt, patient);
    return Response.json({ extraction, source: "claude" });
  } catch (err) {
    console.error("extract failed", err);
    // Keep the note rather than losing it; the UI shows it as a rough extraction.
    return Response.json({ extraction: offlineExtract(transcript), source: "demo", warning: "AI extraction failed" });
  }
}
