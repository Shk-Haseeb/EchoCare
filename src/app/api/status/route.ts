import { connection } from "next/server";
import { hasClaude, MODEL } from "@/lib/claude";

export async function GET() {
  // Read env per request rather than baking it in at build time.
  await connection();
  return Response.json({ ai: hasClaude(), model: hasClaude() ? MODEL : null });
}
