# DhandaBuzz V6 Client Review Guide

Date: 2026-05-15  
Review build: V6 Interactive Billion-Dollar UI  
Platform: Android preview APK

## What The Client Should Review

Review the app as a premium AI business operating system, not just as a feature checklist.

Focus on:

- Does the app now feel premium, alive, and interactive?
- Does the dashboard feel like an AI business command center?
- Does CRM feel like a simple Customer Follow-up Center for Bangladesh users?
- Do Marketing and Development departments feel like real service sales surfaces?
- Does payment feel trustworthy and clear?
- Does the app avoid claiming automatic payment verification?

## User Review Checklist

### Onboarding

- Open the app.
- Swipe through the 3 onboarding slides.
- Confirm the visual direction feels premium, dark, glassy, and futuristic.
- Tap the CTA buttons and check the motion/feedback.

### Dashboard

- Open dashboard.
- Check animated hero.
- Swipe Next Best Action cards.
- Tap metrics and quick actions.
- Confirm dashboard feels like a command center.

### AI Tools Hub

- Open AI Tools.
- Switch categories.
- Use AI Launch Studio wizard.
- Generate output.
- Check animated output cards.
- Test Copy, Save, Service Request, Expert Review, and Buy Blueprint actions.

### CRM / Customer Follow-up Center

- Open CRM.
- Add a lead using the floating orb.
- Change pipeline stage.
- Generate AI follow-up message.
- Add note and task.
- Confirm CRM feels like a follow-up center, not a table.

### Digital Marketing Department

- Open Departments.
- Select Marketing Lab.
- Filter service categories.
- Expand service cards.
- Test AI Generate and Expert Request.
- Confirm all services show BDT starting price and timeline.

### Development Department

- Select Development Lab.
- Filter service categories.
- Expand service cards.
- Test AI Project Brief and Expert Build.
- Confirm app/software services feel clear and premium.

### Marketplace

- Open Marketplace.
- Search product.
- Switch categories.
- Swipe featured cards.
- Tap Buy Now.
- Confirm it routes to payment.

### Payment

- Confirm numbers exactly:
  - bKash Personal: `01778307704`
  - Nagad Personal: `01677975845`
  - Upay Personal: `01677975845`
  - Rocket Personal: `016779758453`
- Select payment methods.
- Copy number.
- Upload screenshot.
- Submit transaction ID.
- Confirm status is `verification_pending` / Payment Verification Pending.
- Confirm the app never says payment is automatically verified.

### Admin Control Room

- Login as admin.
- Open admin.
- Check overview command room.
- Verify/reject payments.
- Update request status.
- Update CRM leads.
- Review provider status and AI usage.
- Approve/reject listings.
- Update support ticket status.

## What Is Ready

- Premium interactive UI shell.
- Animated onboarding and command dashboard.
- AI Tools Hub and AI Launch Studio experience.
- CRM Follow-up Center interaction flow.
- Digital Marketing and Development department buyer flow.
- Marketplace buyer flow.
- Payment proof UX with screenshot upload path.
- Admin verification flow.
- EAS preview APK readiness.

## What Still Needs External Accounts

- Supabase production project.
- Supabase `payment-proofs` storage bucket.
- Supabase Edge Function deployment.
- AI provider keys:
  - Gemini
  - Groq
  - OpenRouter
  - HuggingFace
  - Cloudflare Workers AI
  - OpenAI optional paid fallback
- Google Play Console account for publishing.
- Final production signing/Play Store rollout decision.

## Do Not Publish Yet

This V6 build is for client review and APK testing only.

Next production steps after client approval:

1. Complete Supabase production setup.
2. Add live AI provider secrets to the server/Edge Function.
3. Build production AAB with:

```bash
npx eas-cli build -p android --profile production
```

4. Upload AAB to Google Play Console manually.
