# DhandaBuzz Final Production Setup Guide

## Client App Environment

Copy `.env.example` to `.env` and set:

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_USE_EDGE_AI=true
EXPO_PUBLIC_AI_EDGE_FUNCTION_URL=
EXPO_PUBLIC_SUPABASE_BUCKET_PAYMENT_PROOFS=payment-proofs
```

Do not put provider API keys or service role keys in Expo client env.

## Supabase SQL File

Run this exact file in Supabase SQL Editor:

```text
supabase/schema.sql
```

This creates:

- users
- ai_generations
- ai_generation_history
- ai_models
- ai_providers
- ai_usage_logs
- service_departments
- department_services
- service_requests
- marketplace_listings
- orders
- payments
- support_tickets
- crm_leads
- crm_notes
- crm_tasks
- crm_activities
- wallet_transactions
- RLS policies
- payment proof storage bucket policy

Admin role source of truth:

- `public.users.role`
- No `public.user_roles` table is required for this project

If you are setting up the admin email, run:

```text
supabase/admin_setup.sql
```

This marks `bhaifreakinstudio@gmail.com` as an admin in `public.users`.

## Required Bucket

Create/confirm this bucket:

```text
payment-proofs
```

Recommended:

- Private bucket.
- Authenticated users upload only to their own folder.
- Admins can read proofs for verification.

## Required Edge Function

Deploy:

```text
supabase/functions/generate-content/index.ts
```

Function name:

```text
generate-content
```

## Edge Function Secrets

Set these in Supabase function secrets:

```env
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
GROQ_API_KEY=
OPENROUTER_API_KEY=
HUGGINGFACE_API_KEY=
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=
POLLINATIONS_ENABLED=true
OPENAI_API_KEY=
```

`OPENAI_API_KEY` is optional paid fallback.

## Free-First AI Strategy

Recommended provider order:

1. Groq for fast free-first text.
2. Gemini for planning and long-context tasks.
3. OpenRouter for free-model coverage.
4. HuggingFace for open models.
5. Cloudflare Workers AI for server-side backup.
6. Pollinations for image path.
7. OpenAI only as optional paid fallback.
8. Mock fallback always remains available.

## Android Build

Preview APK:

```bash
npx eas-cli build -p android --profile preview --non-interactive
```

Production AAB:

```bash
npx eas-cli build -p android --profile production
```

Do not submit the AAB until real-device QA and client approval are complete.
