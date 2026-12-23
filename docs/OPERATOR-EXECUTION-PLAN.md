# MERIDIAN Operator — execution contract

## What the Operator is
The Free Adviser remains a genuine, read-only AI conversation. The Paid Operator is a separate capability that can prepare and carry out approved business work through narrowly scoped server-side tools.

## Non-negotiable execution rules
1. The browser may display requests and collect an explicit approval, but it never performs privileged writes directly.
2. Every request is scoped to one authenticated user and one business. The server re-checks membership and role at proposal, approval, and execution time.
3. A request is a proposal until a human with the required permission approves the exact action and payload.
4. Approval is bound to the immutable request payload. Editing the payload requires a new request and a new approval.
5. Consequential actions require fresh confirmation: financial changes, customer-facing messages, supplier orders, access changes, and destructive or irreversible work.
6. Every state transition is recorded in the append-only event table. Execution uses idempotency keys and must be safe to retry.
7. A failed or expired request is never silently retried as a new action. It returns to the user with a clear reason.
8. The AI must report only outcomes confirmed by the execution service. Preparing a draft is not the same as sending it.

## Initial action types
- `update_order_status`: move an existing order through an allowed operational status transition.
- `adjust_inventory`: prepare a stock adjustment with a reason and exact quantity delta.
- `draft_customer_message`: prepare a customer message for review. Sending requires a separate channel integration and explicit send approval.

No payment movement, refunds, supplier purchases, outbound messages, staff invitations, or destructive deletion is enabled by this foundation.

## Request lifecycle
`awaiting_approval → approved → executing → completed`

Alternative terminal states: `rejected`, `failed`, `cancelled`, `expired`.

Approval and execution are separate server-side operations. The executor must revalidate current records and permissions immediately before writing, reject stale proposals, and use the request's idempotency key to prevent duplicate effects.

## Entitlements and rollout gate
The current schema does not yet contain a trusted subscription/entitlement source. Do not infer Paid access from browser state, editable user metadata, or a client-supplied plan name. Before enabling Operator routes, add a server-verified entitlement check tied to billing state. Until then, this migration is storage foundation only and exposes no execution endpoint.

## Database foundation
`operator_action_requests` stores proposals and their approval/execution state. `operator_action_events` stores the audit trail. Both tables have RLS enabled; authenticated browser clients have read-only access. Only trusted server-side code should create or transition requests and events.

## Next implementation steps
1. Add a trusted, server-verified Paid entitlement source.
2. Implement proposal creation in an Edge Function with strict action schemas and business-role checks.
3. Implement approval and execution endpoints with payload binding, idempotency, and audit events.
4. Add the Operator Action Desk UI: review exact changes, approve/reject, show execution result and audit history.
5. Test tenant isolation, staff-vs-owner permissions, stale proposals, duplicate requests, retries, expired approvals, and provider failures before enabling production actions.
