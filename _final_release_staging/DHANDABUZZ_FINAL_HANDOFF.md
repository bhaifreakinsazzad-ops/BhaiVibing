# DhandaBuzz Final Handoff

Date: 2026-05-15  
App: DhandaBuzz / ধান্দাবাজ INC  
Android package: `com.dhandabuzz.app`  
Status: Client-review-ready, beta-sales-ready, APK-ready.

## What Is Complete

DhandaBuzz is now a Bangladesh-first AI Business Operating System with:

- Premium Luxury Dark AI SaaS + Apple Liquid Glass UI.
- Animated onboarding.
- Dashboard Command Center.
- AI Tools Hub and AI Launch Studio.
- Customer Follow-up Center.
- Digital Marketing Growth Lab.
- Development & Software Lab.
- Marketplace.
- Expert service request flow.
- Local payment proof upload.
- Payment history.
- Support tickets.
- Admin Control Room.
- Supabase-ready backend path.
- Free-first AI Edge Function path.
- Mock/offline fallback.
- Android EAS preview and production build readiness.

## Payment Rules

Payment is manual proof + admin verification only.

Payment numbers are:

- bKash Personal: `01778307704`
- Nagad Personal: `01677975845`
- Upay Personal: `01677975845`
- Rocket Personal: `016779758453`

After a user submits sender number, transaction ID, amount, and screenshot, status becomes `verification_pending`. Admin must verify before an order/request becomes active.

## Demo Access

- Normal user: any email with password `demo1234`.
- Admin: `admin@example.com` with password `demo1234`.

## Core User Flow

1. Open app and complete onboarding.
2. Login/signup.
3. Open Dashboard Command Center.
4. Generate AI output in AI Tools Hub.
5. Copy/save output or turn it into a service request.
6. Add CRM leads and follow-up notes/tasks.
7. Open Marketing or Development department.
8. Generate AI plan or request expert service.
9. Buy marketplace product or submit service request.
10. Submit manual payment proof.
11. Track payment/request/support status.

## Admin Flow

Admin can:

- View and verify/reject payments.
- Update service request status.
- Manage CRM leads.
- Review AI usage and provider status.
- Approve/reject marketplace listings.
- Update support tickets.

## Production Setup Still Needed

Before public launch:

- Create production Supabase project.
- Run `supabase/schema.sql`.
- Create/confirm `payment-proofs` bucket.
- Deploy `generate-content` Edge Function.
- Add AI provider secrets server-side.
- Configure EAS production environment.
- Build production AAB.
- Test on real Android devices.
- Submit to Google Play only after approval.

## Final Commands

Preview APK:

```bash
npx eas-cli build -p android --profile preview --non-interactive
```

Production AAB:

```bash
npx eas-cli build -p android --profile production
```

Do not publish until real-device/client testing is approved.
