# DhandaBuzz Final Client Review Guide

Date: 2026-05-15

## Review Goal

Review DhandaBuzz as a premium Bangladesh-first AI Business Operating System:

- AI business/content tools.
- Customer follow-up center.
- Marketing and development service departments.
- Marketplace purchase flow.
- Manual payment proof flow.
- Admin verification/control room.

## What To Test First

1. Open onboarding and swipe through all slides.
2. Login with any email and password `demo1234`.
3. Open Dashboard Command Center.
4. Tap AI Tools and generate content.
5. Copy/save output and create a service request.
6. Add a CRM lead and generate AI follow-up.
7. Open Marketing Lab and Development Lab.
8. Use AI Generate / AI Project Brief.
9. Use Request Expert / Expert Build.
10. Open Marketplace and Buy Now.
11. Confirm payment numbers and submit payment proof.
12. Open Payment History.
13. Submit a Support Ticket.
14. Login as admin with `admin@example.com` / `demo1234`.
15. Verify/reject payment, update request, update CRM, update listing, update support ticket.

## Payment Review

Payment numbers must appear exactly:

- bKash Personal: `01778307704`
- Nagad Personal: `01677975845`
- Upay Personal: `01677975845`
- Rocket Personal: `016779758453`

Expected behavior:

- User pays manually outside the app.
- User submits sender number, transaction ID, amount, and screenshot.
- App status becomes `verification_pending`.
- Admin verifies or rejects.
- App must not show instant paid confirmation.

## User-Friendly Checks

Each main screen should answer:

- What is this screen for?
- What should the user do next?
- What happens after submit?
- Where does payment/admin verification fit?

Screens to review:

- Onboarding
- Login / Signup
- Dashboard
- AI Tools Hub
- AI Launch Studio
- CRM
- Lead detail
- Marketing Lab
- Development Lab
- Service request
- Marketplace
- Product detail
- Payment
- Payment history
- Support
- Profile
- Provider status
- Admin Control Room

## External Accounts Needed For Live Launch

- Supabase production project.
- Supabase `payment-proofs` bucket.
- Supabase Edge Function `generate-content`.
- AI provider keys.
- Google Play Console.

## Approval Rule

Approve APK only after real-device testing. Do not publish to Play Store until client confirms the APK works on Android devices.
