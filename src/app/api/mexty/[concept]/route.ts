import { existsSync } from "node:fs";
import path from "node:path";
import { resolveMextyLesson } from "@/lib/mextyLesson";
import { isConceptId } from "@/lib/domain/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ concept: string }> }) {
  const { concept } = await context.params;
  if (!isConceptId(concept)) return Response.json({ available: false, path: null });
  const customUrl = new URL(request.url).searchParams.get("url") ?? undefined;
  const flat = path.join(process.cwd(), "public", "mexty", `${concept}.html`);
  const nested = path.join(process.cwd(), "public", "mexty", concept, "index.html");
  return Response.json(resolveMextyLesson({
    conceptId: concept,
    flatExists: existsSync(flat),
    nestedExists: existsSync(nested),
    customUrl,
  }));
}
