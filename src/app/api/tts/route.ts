import { DEFAULT_MODEL_ID, DEFAULT_VOICE_ID } from "@/lib/elevenlabs";

export const dynamic = "force-dynamic";

function resolveKey(request: Request): string {
  const header = request.headers.get("x-elevenlabs-key")?.trim();
  if (header) return header;
  return process.env.ELEVENLABS_API_KEY?.trim() ?? "";
}

export function GET(request: Request) {
  const configured = Boolean(resolveKey(request));
  return Response.json({ provider: configured ? "elevenlabs" : "browser", fallback: !configured });
}

export async function POST(request: Request) {
  let body: { text?: unknown; voiceId?: unknown; modelId?: unknown };
  try {
    body = (await request.json()) as { text?: unknown; voiceId?: unknown; modelId?: unknown };
  } catch {
    return Response.json({ error: "Expected JSON." }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim().slice(0, 1200) : "";
  if (!text) return Response.json({ error: "text is required" }, { status: 400 });

  const apiKey = resolveKey(request);
  if (!apiKey) {
    return Response.json({ fallback: true, provider: "browser" });
  }

  const voiceId =
    typeof body.voiceId === "string" && body.voiceId.trim() ? body.voiceId.trim() : DEFAULT_VOICE_ID;
  const modelId =
    typeof body.modelId === "string" && body.modelId.trim() ? body.modelId.trim() : DEFAULT_MODEL_ID;

  try {
    const eleven = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: { stability: 0.45, similarity_boost: 0.8 },
      }),
    });

    if (!eleven.ok) {
      return Response.json({ fallback: true, provider: "browser" });
    }

    const audio = await eleven.arrayBuffer();
    return new Response(audio, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return Response.json({ fallback: true, provider: "browser" });
  }
}
