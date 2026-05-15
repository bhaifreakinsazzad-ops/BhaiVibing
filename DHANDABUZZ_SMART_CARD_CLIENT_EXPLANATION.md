# DhandaBuzz Smart Card Client Explanation

## What This Feature Is

Founder 50 is a physical-digital smart card product for DhandaBuzz customers.
It lets a buyer reserve a limited card, submit manual payment proof, get admin verification, and then open a private member dashboard by scanning or tapping the card.

## What The Buyer Can Do

- Reserve a Founder 50 card for ৳999
- Upload payment proof and transaction ID
- Open a private card page at `/pass/[card_id]`
- View card status and founder benefits
- Claim included benefits
- Request an AI Agent Blueprint
- Submit support or security requests if the card is lost or replaced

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

## What Happens After Payment

1. Customer submits proof.
2. DhandaBuzz team checks the proof manually.
3. Admin approves or rejects the reservation.
4. If approved, the card is activated and linked to the member.
5. The member opens the private dashboard from the card QR or tap URL.

## What Is Not Included Yet

- Delivery tracking
- Automatic payment verification
- Fully autonomous AI agent execution

## What Still Needs External Setup

- Supabase production project
- Supabase storage bucket `payment-proofs`
- Supabase Edge Function deployment
- Live AI provider keys
- Physical card printing/manufacturing

## Recommended Review Order

1. Open `/smart-card`
2. Read the Founder 50 pricing
3. Test `/smart-card-reserve`
4. Test `/my-smart-card`
5. Test `/my-benefits`
6. Review `/admin` smart-card controls
7. Confirm the payment numbers are unchanged
