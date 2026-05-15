# DhandaBuzz V5 AI Engine Report

## Provider Strategy
- Mock fallback
- Supabase Edge AI
- Gemini
- Groq
- OpenRouter
- Hugging Face
- Cloudflare Workers AI
- OpenAI fallback
- Pollinations image adapter

## Free-First Rule
- Try server-side edge / free providers first.
- Fall back to the mock engine if keys are missing.
- Never crash the app because a provider is unavailable.

## Supported Categories
- Business tools
- Marketing tools
- Design / image tools
- Video tools
- Audio tools
- Development tools
- CRM tools

## Catalog Notes
- The app ships with a 40-model-style catalog grouped by provider.
- Provider status is visible in the AI hub and the provider control room.
- Recent generations are stored locally and optionally in Supabase.

## Remaining Keys Needed
- `OPENAI_API_KEY`
- Optional `GEMINI_API_KEY`
- Optional `GROQ_API_KEY`
- Optional `OPENROUTER_API_KEY`
- Optional `HUGGINGFACE_API_KEY`
- Optional `CLOUDFLARE_ACCOUNT_ID`
- Optional `CLOUDFLARE_API_TOKEN`

