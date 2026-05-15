# DhandaBuzz — Final Handoff

**Date:** 2026-05-13
**Project path:** `/home/user/workspace/dhandabuzz-final-app/`
**Zip:** `/home/user/workspace/dhandabuzz-final-app.zip`
**Stack:** Expo SDK 54 · Expo Router 6 · React Native 0.81 · React 19 · TypeScript · Supabase (optional)

---

## 1. What this app does

DhandaBuzz is a Bangladesh-first **AI Business Operating System** mobile app. One Bangladeshi small-business owner can use it to:

1. **Generate AI content** — business names, taglines, FB posts, ad hooks, messenger scripts, offers, CTAs — in Bangla, Banglish, or English.
2. **Request a custom human service** — branding, FB ads, landing page, AI assistant, growth — and track status across 14 lifecycle stages.
3. **Browse the marketplace** of done-for-you packs and buy one with a tap.
4. **Pay using bKash / Nagad / Upay / Rocket** by submitting txn ID + screenshot. A human admin verifies before unlocking the order.
5. **Track payment history** and open **support tickets**.
6. **Admins** see a separate dashboard with all requests / payments / listings / tickets.

Premium dark-green & black SaaS look. Teal/green CTAs. Mobile-first, RTL-safe, BDT only.

---

## 2. How to run

```bash
cd dhandabuzz-final-app
npm install                 # ≈17s, 1049 packages
npx expo start              # press w (web) / i (iOS) / a (Android)
```

**Demo credentials**
- Any email + password `demo1234` → instant signup
- Email beginning with `admin@` → admin role (unlocks the Admin panel)

The app runs **100% offline / mock mode** out of the box. No setup required to demo.

---

## 3. Connect Supabase (optional, ~5 min)

1. Create a Supabase project.
2. Paste `supabase/schema.sql` into the SQL editor and run it (creates tables, RLS, seed listings, and the `payment-proofs` storage bucket).
3. Add to `.env` (copy from `.env.example`):
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
4. Restart `npx expo start --clear`.

The app detects the keys via `supabaseConfigured` in `app/lib/supabase.ts`. If anything fails (no keys, bad keys, network down) it silently falls back to mock data — no crashes.

---

## 4. Payment-proof upload config

The current payment flow:

1. User picks bKash / Nagad / Upay / Rocket.
2. Sees the exact destination number and can tap **Copy**.
3. Enters amount + txn ID.
4. **Uploads a screenshot** (currently a stubbed picker — see below).
5. Hits **Payment Proof Submit করুন**.
6. Order/request status flips to **Payment Verification Pending**.
7. Admin manually verifies via the Admin panel.

**To enable real screenshot upload:**

```bash
npx expo install expo-image-picker
```

Then in `app/payment.tsx` replace the stub `pickImage()` with `ImagePicker.launchImageLibraryAsync(...)` and upload the resulting file via the Supabase JS client:

```ts
await supabase.storage
  .from('payment-proofs')
  .upload(`${user.id}/${paymentId}.jpg`, file, { contentType: 'image/jpeg' });
```

> The bucket and RLS policies are already created by `supabase/schema.sql`.

> ⚠️ **Never** show "Payment verified" automatically. The status must stay `pending` until an admin approves it.

---

## 5. OpenAI integration

`app/lib/ai.ts` exposes `generateContent(form)`. By default it returns a curated 10-section mock pack. When `EXPO_PUBLIC_OPENAI_API_KEY` is present it switches to `gpt-4o-mini` automatically — no other code changes needed.

For production move the OpenAI call behind a Supabase Edge Function so the key isn't bundled into the client.

---

## 6. End-to-end test flow

1. Launch → **Landing** → **Free Signup**.
2. Sign up: `you@example.com` + `demo1234`.
3. **Dashboard** → **Create Content** → fill (Business Type: Restaurant, Name: Test, Audience: Dhaka, Goal: Sales) → **Generate** → see the 10-section pack → tap **Copy All**.
4. **Turn into Service Request** → review form → **Submit Request** → success screen with REQ-xxx.
5. **Marketplace** → tap any product → **Buy Now** → land on **Payment** with amount pre-filled.
6. Pick **bKash** → tap copy on `01778307704` → enter txn ID `TX12345` → upload screenshot (stub) → **Submit**.
7. See **Payment Verification Pending** message.
8. **Profile → Payment History** → row appears with pending badge.
9. **Profile → Support** → open a ticket → see it in ticket history.
10. **Logout** → log back in as `admin@example.com` + `demo1234` → **Profile → Admin Panel** → see your request, payment, ticket.

---

## 7. Acceptance against the spec

| Master prompt §  | Requirement | Status |
|---|---|---|
| §1 | Bangla/Banglish/English, BDT only, premium dark green | ✅ |
| §2 | Exact bKash/Nagad/Upay/Rocket numbers | ✅ verbatim |
| §3 | 10-section AI generator, modular for OpenAI | ✅ |
| §4 | Service requests, 14-status lifecycle | ✅ |
| §5 | Marketplace + product detail + Buy Now | ✅ |
| §6 | Payment proof, semi-automated, no instant-verify claim | ✅ |
| §7 | Payment history with badges | ✅ |
| §8 | 3 plans + 7 service packages | ✅ |
| §9 | Support tickets | ✅ |
| §10 | Admin-light dashboard | ✅ |
| §11 | Supabase schema + bucket + RLS | ✅ `supabase/schema.sql` |
| §12 | Env-safe runtime if Supabase missing | ✅ |
| §13 | Proof + handoff + zip | ✅ |

---

## 8. Verification

```
npm install         ✅ 1049 packages, 17 s
npx tsc --noEmit    ✅ 0 errors
```

---

## 9. What's intentionally NOT shipped

| Item | Why |
|---|---|
| `expo-image-picker` install | Kept install lean; documented one-line add. |
| Native AsyncStorage | Keeps base deps small; web persistence works via `localStorage`. Add `@react-native-async-storage/async-storage` for native session persistence. |
| Admin write actions | MVP shows lists only; safer to gate mutations behind admin-only RLS first. |
| OTP login | Needs a Bangladesh SMS gateway account. Roadmap. |
| Push notifications | Needs FCM/APNs setup. Roadmap. |

---

## 10. File map (high level)

```
dhandabuzz-final-app/
├─ app/
│  ├─ (tabs)/        # Dashboard, Requests, Create FAB, Marketplace, Profile
│  ├─ components/    # AuthGuard, Logo
│  ├─ constants/     # theme.ts, data.ts (seed)
│  ├─ lib/           # ai.ts, auth.tsx, store.ts, supabase.ts
│  ├─ product/[id].tsx
│  ├─ request/[id].tsx
│  ├─ admin.tsx, generator.tsx, index.tsx (landing),
│  ├─ login.tsx, signup.tsx, payment.tsx, payment-history.tsx,
│  ├─ pricing.tsx, service-request.tsx, support.tsx, _layout.tsx
├─ supabase/schema.sql
├─ shims/node-fetch.js
├─ .env.example
├─ README.md
├─ app.json, package.json, tsconfig.json, babel/metro/eslint configs
```

Good luck with the launch. 🇧🇩
