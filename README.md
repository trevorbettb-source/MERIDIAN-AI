# MERIDIAN

**Commerce, in rhythm.**

MERIDIAN is an early-stage commerce operations workspace for independent businesses that sell through conversations and social channels.

## Current build

This repository contains the first interactive front-end prototype:
- Overview dashboard with sample sales, orders and activity
- Unified inbox preview with local demo conversations and reply interaction
- Order management with search, status filters, create and update actions
- Product catalogue with stock adjustment and product creation
- Customer directory
- Scripted AI sales assistant preview grounded in the sample catalogue
- Analytics and connection setup screens

## Important: prototype, not production

The current app runs entirely in the browser and uses illustrative sample data. It does **not** connect to WhatsApp, Instagram, payment providers, a database, delivery providers or a live AI model. Demo replies and changes are local to the current browser session and are not persisted.

Do not enter real customer or payment information into this prototype.

## Run locally

Open `index.html` in a browser, or serve the folder with any static web server.

## Next engineering milestones

1. Confirm the first target business niche and validate workflows with business owners.
2. Add a secure backend, authentication, database and tenant isolation.
3. Connect official messaging APIs with explicit business authorization.
4. Add inventory/order persistence and payment reconciliation through supported providers.
5. Integrate a live AI provider with grounded catalogue retrieval, tool permissions, human handoff, audit logs and safety checks.
6. Add automated tests, monitoring, backups and production deployment.

## Product principle

MERIDIAN should not be a generic chatbot. It should become the reliable operating layer behind a business's customer conversations, orders and inventory.
