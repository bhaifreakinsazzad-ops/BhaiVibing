# DhandaBuzz Smart Card Admin Guide

## Admin Responsibilities

The admin panel now includes a Smart Cards section for:

- Reviewing Founder 50 reservations
- Verifying or rejecting payment proof
- Assigning a member name or email
- Activating a card
- Marking a card as lost
- Replacing an old card
- Approving or rejecting benefit claims
- Reviewing AI Agent Blueprint requests
- Adjusting maals / service credits

## Reservation Review Flow

1. Open `/admin`
2. Go to `Smart Cards`
3. Review the reservation proof screenshot
4. Read the admin note
5. Click `Verify Payment` or `Reject Payment`
6. If payment is valid, activate the card
7. The card becomes visible on the member dashboard

## Benefit Claim Review

1. Open the `Benefit claims` section
2. Review the requested service benefit
3. Approve, reject, or mark it delivered
4. If approved, the claim stays visible in the user account flow

## AI Agent Request Review

1. Open the `AI Agent requests` section
2. Check the submitted blueprint brief
3. Approve, mark in review, or reject
4. Keep the work queue aligned with Founder 50 benefits and upsells

## Card Security Flow

- Lost card: mark it lost and ask the user to contact support
- Replacement: deactivate the old card and assign a new one
- Security logs: use the admin note and audit trail for review

## Important Rules

- Payment is never auto-verified.
- The exact payment numbers must never change.
- The app must keep mock fallback active.
- The member dashboard should only be activated after manual admin approval.

## Operational Notes

- If you are using Supabase, ensure the `nfc_cards`, `card_reservations`, `benefit_redemptions`, `service_credits`, `digital_product_access`, `card_security_logs`, and `agent_requests` tables exist.
- If you are using the mock mode, the same admin controls still work locally.
