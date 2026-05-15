# DhandaBuzz Smart Card Launch Checklist

## Before Printing Cards

- Confirm Founder 50 launch batch size: 50 cards
- Confirm the exact pricing:
  - Super Early Founder: first 10 cards - ৳6,999
  - Founder Batch: next 20 cards - ৳9,999
  - Final Founder Batch: last 20 cards - ৳14,999
- Confirm reservation amount: ৳999
- Confirm the payment numbers:
  - bKash Personal: 01778307704
  - Nagad Personal: 01677975845
  - Upay Personal: 01677975845
  - Rocket Personal: 016779758453
- Confirm payment is manual proof + admin verification only
- Confirm `payment-proofs` exists as a private Supabase bucket
- Confirm the Supabase schema has the smart-card tables
- Confirm the Founder 50 mock flow works in the app
- Confirm `/pass/0001` opens the correct private access path
- Confirm `Smart Cards` appears in `/admin`

## Before Customer Launch

- Test reservation flow
- Test proof upload
- Test admin verification
- Test card activation
- Test benefit claim
- Test AI Agent Blueprint request
- Test lost card support flow
- Test mock fallback without Supabase env vars
- Test the app on a real Android device

## External Setup Still Needed

- Supabase production project
- Supabase Edge Function deployment
- Live AI provider keys
- Physical card manufacturing / printing
- QR or NFC encoding workflow

## Final Go/No-Go Check

- Do not print cards until the admin verification flow is approved on a real device.
- Do not publish to Play Store until the end-to-end Founder 50 flow is approved.
- Do not change the payment numbers.
