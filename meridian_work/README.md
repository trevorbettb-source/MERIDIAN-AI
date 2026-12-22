# MERIDIAN — Commerce, in rhythm

The public website is the immersive commerce story at `index.html`. The authenticated business workspace is at `app.html`.

## Public website
- `index.html` is the main public experience.
- The sample counter and trading engine are simulations only. They do not write to business data.
- “Open workspace” takes the visitor to the MERIDIAN sign-in flow.

## Business workspace
- `app.html` contains the authenticated application.
- `backend.js` connects authentication and business records to Supabase.
- `app.js` renders workspace modules and interactions.
- Products, orders, customers, expenses and finance workflows use the connected Supabase project where configured.
- Some areas remain previews, including the scripted AI assistant, sample inbox conversations, and sample analytics content. WhatsApp, Instagram and payment-provider integrations are not connected yet.

## Deployment
This is a static GitHub Pages site. Keep `index.html`, `app.html`, `styles.css`, `app.js`, `backend.js`, and the `.github/workflows/deploy.yml` file in the repository root structure.

## Supabase
See [SUPABASE_SETUP.md](SUPABASE_SETUP.md) and the SQL migrations in `supabase/`.
