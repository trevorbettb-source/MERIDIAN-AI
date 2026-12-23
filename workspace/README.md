# MERIDIAN AI workspace, phase 1
Copy this folder into the repository root. GitHub Pages will serve it at /workspace/.
Uses your existing tables and functions; schema.sql, order_workflow.sql, expense_tracking.sql and cogs_tracking.sql must have been run.
In Supabase > Authentication > URL configuration, allow the /workspace/ address as a redirect URL.

Fix needed in your SQL: create_order_with_item always records KES (the workspace corrects it afterwards).
Review: your policy lets any member, including staff, update the business record.
Not built: AI assistant, marketing, automations, team, reports, activity feed, customer profiles, order detail, password reset, custom dates.
