import { existsSync } from "node:fs";
import path from "node:path";
import { isConceptId } from "@/lib/domain/types";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ concept: string }> }) {
  const { concept } = await context.params;
  if (!isConceptId(concept)) return Response.json({ available: false, path: null });
  const file = path.join(process.cwd(), "public", "mexty", concept, "index.html");
  const available = existsSync(file);
  return Response.json({
    available,
    path: available ? `/mexty/${concept}/index.html` : null,
  });
}
