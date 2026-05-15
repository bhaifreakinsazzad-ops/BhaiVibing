# DhandaBuzz Smart Card Engine Handoff

## What Was Added

- Founder 50 smart-card public landing page: `/smart-card`
- Smart-card reservation flow: `/smart-card-reserve`
- Private member dashboard: `/my-smart-card`
- Founder benefits center: `/my-benefits`
- AI Agent Blueprint request: `/agent-blueprint`
- Card security/support page: `/card-security`
- Dynamic tap/scan pass route: `/pass/[card_id]`
- Admin Smart Cards control section inside `/admin`
- Supabase smart-card schema for cards, memberships, reservations, redemptions, credits, products, logs, and agent requests
- Login and signup redirect support so QR/pass flows can return correctly after auth

## Founder 50 Pricing

- Super Early Founder: first 10 cards - ৳6,999
- Founder Batch: next 20 cards - ৳9,999
- Final Founder Batch: last 20 cards - ৳14,999
- Reservation amount: ৳999

## Payment Numbers

- bKash Personal: 01778307704
- Nagad Personal: 01677975845
- Upay Personal: 01677975845
- Rocket Personal: 016779758453

## Core Flow

1. Customer sees Founder 50 campaign.
2. Customer reserves a card for ৳999.
3. Customer submits payment proof.
4. Admin manually verifies payment.
5. Admin links or activates the card.
6. NFC/QR opens `/pass/[card_id]`.
7. Active owners see private smart-card dashboard and benefits.
8. Benefit claims create service requests.
9. AI Agent Blueprint requests create admin queue items.

## Validation Completed

- `npm install`
- `npx expo-doctor`
- `npx tsc --noEmit`
- `npm run lint`
- `npx expo export --platform web --clear`
- `npx eas-cli@latest build -p android --profile preview --non-interactive`

## EAS Build

- Build URL: https://expo.dev/accounts/freakinstudio/projects/ai-business-payment/builds/91e615c9-5431-40e6-a9a4-59642f648cf0
- APK: https://expo.dev/artifacts/eas/j1Wve8sKPE3gy2Nsu8UMa3.apk
- Final ZIP: dhandabuzz-smart-card-engine-founder50-mvp.zip

## Notes

- Payment remains manual proof + admin verification only.
- Supabase is optional, and mock fallback remains active.
- No delivery tracking was added for the smart-card MVP.
- The current Founder 50 implementation is launch-ready for beta sales, but physical card printing/manufacturing still needs to be arranged.
