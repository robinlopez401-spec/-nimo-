# Aliado — Backend setup (staging first)

## What this increment does

- Adds an append-only consent ledger protected by Supabase Row Level Security.
- Adds an authenticated Supabase Edge Function that calls the OpenAI Responses API.
- Requires a current `ai_processing` consent before forwarding a message.
- Does not persist chat messages or diary entries. The endpoint returns `stored: false`.
- Uses `store: false` on the OpenAI Responses request.
- Limits user message size to 4,000 characters, context to 8 prior messages and output to 450 tokens.

This is a staging foundation, not a production-ready clinical or crisis-support system. The function currently uses CORS is restricted to the GitHub Pages origin `https://robinlopez401-spec.github.io`. If the app moves to a custom domain, update the allowlist before switching traffic. Add per-user rate limiting and abuse monitoring before public launch.

## 1. Create Supabase project

1. Create a project in the Supabase dashboard and choose a region after considering user latency, data residency and cross-border processing.
2. Keep database password and all secret keys private.
3. Apply `supabase/migrations/202612090001_aliado_foundation.sql` using Supabase CLI migrations or SQL Editor.
4. Deploy the `aliado-chat` Edge Function.

## 2. Configure secrets

In Supabase Dashboard → Edge Functions → Secrets, add:

- `OPENAI_API_KEY`: an OpenAI project API key.
- `OPENAI_MODEL`: a model identifier enabled for the OpenAI project.

Do not place either value in HTML, JavaScript, GitHub Pages, or any browser bundle. Supabase injects its own URL and API key environment values into Edge Functions.

For local development, copy `supabase/functions/.env.example` to `supabase/functions/.env`, fill it locally, and never commit the filled file.

## 3. OpenAI account controls

- Create a dedicated project/key for Ánimo rather than reusing a personal production key.
- Configure usage notifications and the strictest available project spending controls.
- The COP 100,000 monthly target is a budget ceiling, not a guaranteed API bill. API billing is generally denominated in USD and depends on model, token volume and usage. Monitor usage frequently and disable the function if the threshold is reached.
- Select a cost-efficient model available to the account and test response quality before enabling real users.

## 4. Consent flow required in the client

Before calling `aliado-chat`, show a clear explanation that the message and selected context will be sent to OpenAI to generate a response. Do not pre-check the box.

After the user accepts, insert a row into `ai_consents`:

```ts
await supabase.from("ai_consents").insert({
  user_id: session.user.id,
  purpose: "ai_processing",
  consent_version: "2026-12-09-v1",
  granted: true
});
```

To revoke, insert a new row with `granted: false`. The Edge Function checks the latest record. Do not let the client supply an arbitrary user ID as authority; RLS checks `auth.uid()`.

The separate `contextual_memory` purpose is reserved for a future memory feature. This increment does not store or retrieve memories. Voice consent is also separate.

## 5. Invoke the function

```ts
const { data, error } = await supabase.functions.invoke("aliado-chat", {
  body: {
    message: "Hoy me he sentido ansioso.",
    mode: "listen",
    history: []
  }
});
```

Valid modes: `listen`, `reflect`, `help_now`, `progress`.

Never send Ánimo's historical emotional records unless the user has separately selected them and consented to that specific use. This initial endpoint does not accept mood records.

## 6. Important gaps before production

- Replace wildcard CORS with the exact production origins.
- Add per-user rate limiting, daily quotas and abuse prevention.
- Add tests for expired/revoked consent, unauthorized access, oversized payloads and provider errors.
- Decide whether conversation history should remain local-only or be stored encrypted. This implementation deliberately does not store it.
- Review privacy notice, sensitive-data processing, international data transfers and deletion/export obligations with Colombian counsel.
- Have a qualified mental-health professional review the safety flow. This assistant is not diagnosis, treatment or emergency response.
- Do not launch voice until separate audio consent, retention and provider processing are documented.
