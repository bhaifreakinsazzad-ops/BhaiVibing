# DhandaBuzz

DhandaBuzz is a Bangladesh-first AI Business Operating System built with Expo Router, React Native, TypeScript, and an optional Supabase backend.

It includes:
- Premium dark green / liquid-glass UI
- Free-first AI Launch Studio
- 40-model AI provider catalog
- Customer Follow-up Center
- Digital Marketing department
- Development department
- Founder 50 Smart Card engine
- Marketplace
- Service requests
- Manual payment proof verification
- Admin control room
- Mock/offline fallback

## Run Locally

```bash
npm install
npx expo start
```

Use `w` for web, `i` for iOS, and `a` for Android.

## Demo Login

- Normal demo: any email + password `demo1234`
- Admin demo: `admin@example.com` + `demo1234`
- Supabase admin email: `bhaifreakinstudio@gmail.com`

## Main Paths

- `/` landing
- `/login`
- `/signup`
- `/dashboard`
- `/ai-hub`
- `/crm`
- `/departments`
- `/provider-status`
- `/marketplace`
- `/service-request`
- `/payment`
- `/payment-history`
- `/support`
- `/admin`
- `/smart-card`
- `/smart-card-reserve`
- `/my-smart-card`
- `/my-benefits`
- `/agent-blueprint`
- `/card-security`
- `/pass/[card_id]`

## Environment

Copy `.env.example` to `.env`.

### Client env

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_USE_EDGE_AI=true
EXPO_PUBLIC_AI_EDGE_FUNCTION_URL=
EXPO_PUBLIC_SUPABASE_BUCKET_PAYMENT_PROOFS=payment-proofs
```

### Server env for Supabase Edge Function

```env
OPENAI_API_KEY=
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
```

Important:
- Do not ship any provider key in `EXPO_PUBLIC_*`.
- Use the Supabase Edge Function path for production AI calls.
- Missing env vars should never crash the app; mock fallback remains active.

## Supabase Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql`.
3. Run `supabase/admin_setup.sql` to mark the admin email as `admin`.
4. Confirm the `payment-proofs` bucket exists and is private.
5. Add the Supabase URL and anon key to `.env`.
6. Add Edge Function secrets in Supabase:
   `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and whichever AI provider keys you will use.
7. Deploy `supabase/functions/generate-content/index.ts`.
8. Set `EXPO_PUBLIC_USE_EDGE_AI=true`.
9. Set `EXPO_PUBLIC_AI_EDGE_FUNCTION_URL` to your deployed function URL.
10. Restart the app with `npx expo start --clear`.

Recommended production AI order:
- `GROQ_API_KEY` for fast free-first text routing
- `GEMINI_API_KEY` for development and long-context planning
- `OPENROUTER_API_KEY` for extra free model coverage
- `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN` for server-side backup routing
- `POLLINATIONS_ENABLED=true` for free image prompt/image URL fallback
- `OPENAI_API_KEY` only as paid fallback

## Payment Proof Upload

1. User selects a payment method.
2. User uploads a screenshot from the device gallery.
3. User enters sender number, transaction ID, and amount.
4. Payment is stored as `verification_pending`.
5. Admin manually verifies or rejects it.

Payment methods stay unchanged:

| Method | Number |
|---|---|
| bKash Personal | `01778307704` |
| Nagad Personal | `01677975845` |
| Upay Personal | `01677975845` |
| Rocket Personal | `016779758453` |

If Supabase is configured:
- screenshot uploads to `payment-proofs`
- path format is `userId/paymentId-timestamp.jpg`
- record stores screenshot path and signed URL

## Founder 50 Smart Card

The Smart Card Engine adds a physical-digital Founder 50 flow:
- Reserve a card for ৳999
- Submit payment proof
- Wait for admin verification
- Get a private `/pass/[card_id]` access flow
- Open `My Smart Card`, `My Benefits`, and `AI Agent Blueprint`

Founder 50 launch pricing:
- Super Early Founder: first 10 cards - ৳6,999
- Founder Batch: next 20 cards - ৳9,999
- Final Founder Batch: last 20 cards - ৳14,999

Future card categories remain placeholders for now:
- Agent
- Starter
- Growth Pro
- Product
- Maals
- Client
- Elite

## CRM

The Customer Follow-up Center stores:
- Leads
- Notes
- Tasks
- Activities

Lead stages:
- New
- Contacted
- Interested
- Proposal Sent
- Awaiting Payment
- Paid
- Delivered
- Lost

## Departments

The app ships with:
- Digital Marketing department
- Development department

Each service has:
- AI Generate path
- Request Expert path
- BDT pricing
- Timeline
- Deliverables

## Admin

Admin can:
- Verify or reject payments
- Update request statuses
- Approve or reject listings
- Update support tickets
- Manage CRM leads
- Review AI provider status
- Review Founder 50 reservations, benefit claims, and agent requests

## Validation

```bash
npm install
npx expo-doctor
npx tsc --noEmit
npm run lint
npx expo export --platform web --clear
```

## Android Production AAB Readiness

1. Log into Expo/EAS.
2. Ensure production env vars are set in EAS or bundled through your local `.env`.
3. Build the production bundle:

```bash
npx eas-cli build -p android --profile production
```

4. Review the resulting `.aab`.
5. Do not submit to Play Store until Supabase, AI provider secrets, and signing credentials are confirmed.

## Production Notes

- Payment is never auto-verified.
- Supabase is optional.
- Mock mode remains available.
- The app is beta-launch ready, but live merchant and API accounts are still required for full production scale.
