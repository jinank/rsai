# AutoReels pre-launch

Standalone Next.js project. Use validation as the project root. The existing studio and corporate site have separate builds. The six committed samples reuse original illustrations from the studio. FFmpeg with flite produced both English tracks. Spanish is a caption option. No generation infrastructure runs here.

## Local

Use Node 22.17 or newer and Chrome. Run npm ci. Copy .env.example to .env.local, set a random ADMIN_PASSWORD, then npm run dev. Open http://127.0.0.1:3200 and /admin. LOCAL_PREVIEW=1 uses embedded PostgreSQL under .local/pg and writes confirmation messages to .local/*.txt. Use one server per data directory. Never use this mode for real subscribers. Keep .local private.

Run npm run check, npm run build and npm test. The journey starts the built app on port 3287 with an isolated test database. Keep public analytics variables empty when building for tests. Development records and screenshots are ignored by Git.

## Vercel and Supabase

1. Use an isolated Supabase project. Execute supabase/migrations/001.sql as owner using SQL Editor, or export DATABASE_URL and run npm run migrate. Use the TLS transaction pool URL with a trusted CA. The private schema uses RLS with no browser policies. Use a server-only connection with privileges to bypass RLS for this schema. No client keys.
2. Set the Vercel project root to validation. Set LOCAL_PREVIEW=0, SITE_URL to the exact HTTPS origin without trailing slash, DATABASE_URL, CONTACT_EMAIL, independent random ADMIN_PASSWORD and SIGNING_SECRET values of at least 32 bytes each. Preserve the signing secret for outstanding unsubscribe links. Restrict /admin to operators and protect exported CSV files.
3. Verify a Resend sending domain and configure RESEND_API_KEY and FROM_EMAIL. Confirm inbox delivery, unsubscribe and suppression. Leads with sent=false need manual investigation and resend. Only send updates to updates=true. Periodically delete expired marketing.limits rows and configure platform rate limits on /api. Review retention, legal drafts and branding before ads.
4. Follow CAMPAIGNS.md. Run a staging signup and compare both touch fields to the ad URL. Use a separate staging database. Avoid production analytics keys in preview builds. Confirm the egress and TLS configuration before accepting traffic.

## Optional beta

Leave BETA_ENABLED=false until capacity and manual fulfillment are approved. Set BETA_INCLUDED to a concrete deliverable, BETA_MANUAL to steps and responsibilities, BETA_DELIVERY to a future ISO timestamp, BETA_REFUND to the exact policy, and BETA_CENTS to a positive one-off USD price. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET. Subscribe /api to checkout.session.completed and checkout.session.async_payment_succeeded. Use Stripe test mode and a separate database first. Enable explicitly with BETA_ENABLED=true. Only new registrations with a valid one-hour cookie can open Checkout. Fulfill from Stripe and reconcile captured sessions in marketing.sales. Gross reporting excludes refunds and fees. Never point test webhooks at live data.
