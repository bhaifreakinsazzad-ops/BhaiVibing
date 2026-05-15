# DhandaBuzz Production Supabase + AI + AAB Guide

## Supabase

1. Create a fresh Supabase project.
2. Run [schema.sql](</C:/Users/sazza/Music/ChatGPT Codex/DBuzz BD/supabase/schema.sql>).
3. Verify the `payment-proofs` bucket exists and stays private.
4. Create the first admin user in `public.users` with role `admin`.
5. Put the following in app client env:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - `EXPO_PUBLIC_USE_EDGE_AI=true`
   - `EXPO_PUBLIC_AI_EDGE_FUNCTION_URL`
   - `EXPO_PUBLIC_SUPABASE_BUCKET_PAYMENT_PROOFS=payment-proofs`

## Edge Function Secrets

Set these as Supabase function secrets:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GROQ_API_KEY`
- `GEMINI_API_KEY`
- `OPENROUTER_API_KEY`
- `HUGGINGFACE_API_KEY`
- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN`
- `POLLINATIONS_ENABLED=true`
- `OPENAI_API_KEY` only if you want a paid fallback

## AI Routing

Production priority is free-first:

1. Groq for general and CRM text
2. Gemini for development and long-context planning
3. OpenRouter for free overflow routing
4. Hugging Face and Cloudflare as additional server-side fallbacks
5. Pollinations for image URL fallback
6. OpenAI only as paid fallback
7. Mock only when all live providers fail

## Deploy

1. Deploy [generate-content/index.ts](</C:/Users/sazza/Music/ChatGPT Codex/DBuzz BD/supabase/functions/generate-content/index.ts>).
2. Confirm `GET` on the function returns provider status.
3. Confirm `POST` returns routed AI output.
4. Confirm the app provider pages show live edge status.

## Android AAB

Use the production profile without publishing:

```bash
npx eas-cli build -p android --profile production
```

This creates the Play Store `.aab` build artifact only. Do not submit until:

- Supabase auth and RLS are verified
- payment proof upload is tested against live storage
- AI provider secrets are live
- Play Store signing and listing assets are final
