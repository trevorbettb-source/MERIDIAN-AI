# MERIDIAN — Supabase setup

This repository is being prepared for real, multi-business data. The current public website remains a demo until the setup below is completed.

## 1. Create the Supabase project
1. Create a project at https://supabase.com/dashboard.
2. Choose a strong database password and keep it private.
3. Select a region close to your first customers where available.
4. In **Project Settings → API**, copy the Project URL and the publishable (anon) key. Never put a service-role or secret key in browser code.

## 2. Create the database
1. Open **SQL Editor** in the Supabase dashboard.
2. Open `supabase/schema.sql` from this repository.
3. Paste the complete SQL into the editor and run it.
4. Confirm the tables exist: profiles, businesses, business_members, products, customers, orders, order_items, conversations and messages.

The schema enables Row Level Security (RLS) and scopes business records to authenticated workspace members. Workspace creation is done through the `create_business` database function.

## 3. Authentication settings
For the first private pilot, enable email authentication and configure the allowed redirect URL to your deployed MERIDIAN site. Keep email confirmation enabled for real customer accounts.

## 4. What is not connected yet
The existing front-end still uses illustrative sample data. It does not yet authenticate against Supabase or read/write these tables. Do not enter real customer, order or payment information until the next integration step is complete and tested.

## Security notes
- Only the Supabase publishable/anon key belongs in a browser application.
- Never commit database passwords, service-role keys, access tokens or messaging credentials.
- Every query from a signed-in client must include the workspace context; RLS is the security boundary, not a substitute for careful application logic.
- Before handling live customer data, test cross-workspace isolation with two separate accounts.


## Business JARVIS assistant (new)
See `docs/DEPLOY-BUSINESS-JARVIS.md` for the private conversation migration, Edge Function deployment and server-side AI secret setup. The AI key must never be added to browser code. The assistant is read-only in this phase.
