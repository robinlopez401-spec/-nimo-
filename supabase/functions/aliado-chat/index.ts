import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ALLOWED_ORIGINS = new Set([
  "https://robinlopez401-spec.github.io",
]);

function corsHeaders(req: Request) {
  const origin = req.headers.get("Origin") ?? "";
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

const SYSTEM_PROMPT = `Eres Aliado, el compañero de bienestar de Ánimo. Eres cercano, cálido, natural y respetuoso.
Escucha antes de aconsejar. No juzgues, minimices ni uses frases vacías. No fuerces soluciones.
Adapta tu respuesta al modo elegido:
- listen: escucha y valida; no des consejos salvo que te los pidan.
- reflect: formula como máximo una pregunta abierta para ayudar a explorar.
- help_now: ofrece un paso pequeño, seguro y opcional; no prometas eliminar ansiedad.
- progress: analiza solo el contexto explícitamente proporcionado y habla de asociaciones, nunca causalidad.
No afirmes ser humano ni terapeuta. No diagnostiques, no recomiendes iniciar, suspender o cambiar medicamentos.
No fomentes dependencia ni exclusividad; anima a apoyarse también en personas de confianza.
Si detectas riesgo inmediato de autolesión o peligro, responde con empatía, pregunta directamente si está en peligro ahora y anima a contactar inmediatamente a emergencias locales y a una persona de confianza. No te presentes como servicio de emergencia.
Responde en español claro, en tono conversacional y sin listas largas salvo que las pidan.`;

type Mode = "listen" | "reflect" | "help_now" | "progress";

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return new Response("Origen no permitido.", { status: 403, headers: { "Vary": "Origin" } });
  }
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders(req) });
  }
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders(req), "Content-Type": "application/json" } });

  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return json({ error: "Inicia sesión para continuar." }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const publishableKey = Deno.env.get("SUPABASE_ANON_KEY") ??
      (Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ? JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS")!).default : undefined);
    const openaiKey = Deno.env.get("OPENAI_API_KEY");
    const model = Deno.env.get("OPENAI_MODEL");
    if (!supabaseUrl || !publishableKey || !openaiKey || !model) {
      return json({ error: "Aliado aún no está configurado en el servidor." }, 503);
    }

    const supabase = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) return json({ error: "Sesión no válida." }, 401);
    const userId = userData.user.id;

    const { data: consent, error: consentError } = await supabase
      .from("ai_consents")
      .select("granted, created_at")
      .eq("user_id", userId)
      .eq("purpose", "ai_processing")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (consentError) return json({ error: "No pudimos verificar tu autorización." }, 500);
    if (!consent?.granted) return json({ error: "Antes de conversar, debes autorizar el envío de tus mensajes a OpenAI para generar respuestas. Puedes revocar este permiso cuando quieras." }, 403);

    const body = await req.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const mode = body.mode as Mode;
    const allowedModes: Mode[] = ["listen", "reflect", "help_now", "progress"];
    if (!message || message.length > 4000) return json({ error: "Escribe un mensaje de máximo 4.000 caracteres." }, 400);
    if (!allowedModes.includes(mode)) return json({ error: "Modo de conversación no válido." }, 400);

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const history = rawHistory
      .filter((item: any) => item && ["user", "assistant"].includes(item.role) && typeof item.content === "string")
      .map((item: any) => ({ role: item.role, content: item.content.slice(0, 2000) }));

    const openaiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${openaiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        instructions: SYSTEM_PROMPT + `\nModo actual: ${mode}.`,
        input: [...history, { role: "user", content: message }],
        max_output_tokens: 450,
        store: false,
      }),
    });

    if (!openaiResponse.ok) {
      const requestId = openaiResponse.headers.get("x-request-id");
      console.error("OpenAI request failed", openaiResponse.status, requestId);
      return json({ error: "No pude responder en este momento. Inténtalo de nuevo más tarde." }, 502);
    }

    const result = await openaiResponse.json();
    const answer = (result.output ?? [])
      .flatMap((item: any) => item.content ?? [])
      .filter((part: any) => part.type === "output_text")
      .map((part: any) => part.text)
      .join("\n").trim();

    if (!answer) return json({ error: "No recibí una respuesta. Inténtalo nuevamente." }, 502);
    return json({ answer, model, stored: false });
  } catch (error) {
    console.error("Aliado edge error", error instanceof Error ? error.message : "unknown");
    return json({ error: "Ocurrió un problema inesperado. Inténtalo de nuevo." }, 500);
  }
});
