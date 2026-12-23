# MERIDIAN — Business JARVIS product blueprint

## Product promise
MERIDIAN is the operating intelligence behind a business: it understands business context, surfaces what matters, helps the owner decide, and safely carries out approved work. It is not a generic chatbot or a dashboard full of disconnected widgets.

## Product principles
- One business context shared by every workspace: products, orders, customers, conversations, payments, expenses, suppliers, team and regional settings.
- Evidence before confidence: every insight points to the records and time period behind it. Never invent figures or present demo data as live.
- Action with permission: read and prepare within the user's access; ask for explicit confirmation before sending messages, changing money, placing orders, changing access or performing irreversible actions.
- Privacy by design: tenant isolation, least privilege, encryption in transit and at rest, server-side secrets, audit trails and no owner/operator access to private customer content by default.
- Global by configuration: country, timezone, language, currency, tax rules, payment rails and logistics are set per business, not hard-coded to one country.
- Resilient by default: mobile-first, accessible, low-bandwidth friendly and tolerant of interrupted connections.

## Full capability map
1. **Intelligence Centre** — detect unusual activity, stock risks, unpaid orders, sales movement, customer retention signals and operational bottlenecks. Every signal explains why it appeared and links to the records.
2. **Command Centre** — natural-language questions and instructions using authenticated, business-scoped tools. Answers must use real records, never invented context.
3. **Customer Memory** — consented customer timeline: interactions, purchases, preferences, support history and follow-up reminders. Mask sensitive fields unless role and purpose authorize access.
4. **Autopilot** — event-driven workflows for reminders, stock alerts, order updates, reconciliation and routine follow-ups. Every automation has preview, permissions, execution log, pause control and rollback where possible.
5. **Forecast Room** — scenario-based cash-flow, demand, stock and revenue forecasts with assumptions, confidence ranges and data coverage.
6. **Business Health** — transparent operational scorecard across sales, cash collection, stock, retention and fulfilment. Publish methodology; never imply a credit or compliance rating.
7. **African & Global Infrastructure** — country-aware currencies, timestamped FX sources, local payment providers, tax configuration, delivery integrations, languages and low-bandwidth operation.
8. **Supplier & Services Marketplace** — verified suppliers and service providers with transparent terms, location, currencies, reviews and dispute paths.
9. **Live Business Universe** — real-time operational view of orders, customers, suppliers and delivery routes. Use real geography and connected tracking; label illustrative movement as demo.
10. **Core Workspaces** — Finance, Sales, Inventory, Operations, Marketing, Team and Reports as shared operational data sources, not disconnected products.

## Delivery sequence
### Foundation — now
- Preserve Supabase authentication and tenant-scoped schema.
- Establish shared business context and data access rules.
- Ship transparent, data-backed Intelligence Centre signals.
- Design audit and permission boundaries before enabling actions.
- Keep existing Overview, Customers, Sales, Orders, Inventory and Finance functions intact.

### Intelligence
- Secure server-side AI gateway; provider keys never in browser code.
- Tool calling against business-scoped, read-only functions first.
- Command Centre with source records and visible time range.
- Customer Memory built from consented business interactions.

### Controlled execution
- Draft actions, confirmation screens, idempotency keys and audit records.
- Autopilot rules with schedules, retries, pause/resume and failure alerts.
- Role-based approvals for financial, customer-facing and destructive actions.

### Foresight and ecosystem
- Forecasts with explicit assumptions and confidence.
- Transparent Business Health methodology.
- Country-specific payments, tax, FX and logistics integrations.
- Verified marketplace and real-time operational map.

## Security gates
- Never expose Supabase service-role keys or AI provider secrets in frontend files.
- Enforce RLS and business membership on every tenant-owned table and server function.
- Review staff/admin/owner permissions separately.
- Add audit events for access-sensitive reads and every consequential write.
- Minimize and encrypt sensitive fields; define retention and deletion controls.
- Do not promise platform owners cannot access data until architecture, support tooling, backups and key management have been independently reviewed.
- Test cross-tenant access, privilege escalation, session handling, injection and webhook verification before production.

## Current implementation status
- Existing Supabase-backed workspace and tenant tables: present.
- Existing overview and core record pages: present.
- Intelligence Centre: first rule-based live-data implementation on the feature branch.
- AI gateway, natural-language tool use, customer memory, automation runner, forecasts, marketplace and external integrations: not yet implemented.
