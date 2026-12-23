# Deploy the MERIDIAN Business JARVIS assistant

> Current checkpoint (23 Dec 2026): the assistant database migration is applied to the MERIDIAN Supabase project and the `meridian-assistant` Edge Function is deployed with JWT verification enabled. The `GROQ_API_KEY` secret must be configured, and the frontend branch still needs review and publication. The Edge Function now defaults to GPT-6.2 Sol through the Groq Responses API. Do not treat the assistant as live until the key is configured and an authenticated end-to-end test passes.

This adds a real, read-only AI assistant to the authenticated workspace. It uses the signed-in user's Supabase JWT and Row Level Security; it does not use the service-role key.

## 1. Apply the database migration
In Supabase Dashboard → SQL Editor, run the complete file:
`supabase/migrations/20261223000000_meridian_assistant.sql`

It creates private assistant threads and messages. RLS limits each user to their own conversations and verifies their membership in the selected business.

## 2. Deploy the Edge Function
From the repository root, with the Supabase CLI installed and linked to the existing project:

```sh
supabase login
supabase link --project-ref vigukdzcvpxzemohijfg
supabase functions deploy meridian-assistant
```

## 3. Add server-side secrets
Set the AI provider key as a Supabase Function secret. Never put it in `workspace/config.js`, GitHub Pages, or any browser code.

```sh
supabase secrets set GROQ_API_KEY=YOUR_GROQ_API_KEY
# Optional override; the function already defaults to GPT-6.2 Sol
supabase secrets set OPENAI_MODEL=gpt-6.2-sol
```

Supabase supplies `SUPABASE_URL` and `SUPABASE_ANON_KEY` to Edge Functions. The function uses the user's bearer token and anon key; it does not need a service-role key. GPT-6.2 Sol is called through `POST /v1/responses` with `store: false`.

## 4. Test privately before inviting customers
- Sign in with a test business and ask for a summary.
- Verify answers reflect only that business's records.
- Sign in with a second account/business and verify the first user's thread cannot be read.
- Test empty datasets, missing optional expenses table, expired sessions, malformed input and provider errors.
- Confirm AI provider usage and privacy terms are appropriate before sending real customer information.

## Current limits
- Read-only analysis of aggregate business context; it does not execute actions.
- Per-user limit: 8 requests per minute and 100 requests per day.
- Up to 500 recent orders, 250 active products, exact customer count and up to 500 recent expenses over 90 days.
- Customer names, phone numbers, emails, message content and payment credentials are not sent as context.
- Chat messages are stored in the user's private Supabase thread. AI provider requests use `store: false`, but provider-side retention is governed by the provider account and applicable terms.
- Forecasting, action approvals, audit events and autopilot are later milestones.


## Free AI Adviser provider

The Free plan uses Groq-hosted open-weight inference for genuine conversational AI. Create a Groq API key in the Groq Console, then add it to Supabase Edge Function secrets as `GROQ_API_KEY`. Keep it server-side; never put it in `workspace/config.js` or browser code.

The default model is `openai/gpt-oss-120b`. To change it, set the optional `GROQ_MODEL` secret. Groq's free tier has provider-enforced request and token limits, which can change and are shared at the provider organization level. MERIDIAN must show a clear retry message when those limits are reached. Do not promise unlimited free AI.

The Free plan is read-only advice and analysis. Paid-plan execution tools must be implemented separately with server-side authorization, audit logs and explicit approval for consequential actions.
