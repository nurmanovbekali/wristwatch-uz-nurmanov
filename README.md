# WristWatch.uz

WristWatch.uz is a watch catalog and order-management site built with Next.js,
TypeScript, Supabase, and Netlify. Customers submit orders without online
payment; the order is saved in Supabase and sent to the configured Telegram
chat.

## Local development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local`, then fill in the project's values:

```powershell
Copy-Item .env.example .env.local
```

The Supabase URL and anon key are public client configuration. The Telegram bot
token is server-only; never put it in browser code or commit its value. This
application does not need a Supabase service-role key.

## Main features

- Public catalog of available products and an order form
- Supabase-backed order creation and Telegram notifications
- `/admin` dashboard for order status, product CRUD and review moderation
- Order summaries, search/filter, and CSV export
- Admin access check through the Supabase `is_admin` RPC

The admin UI uses Supabase row-level security for database access. Before
production use, verify that RLS is enabled on the product, order, and review
tables; that `is_admin` checks trusted authenticated users; and that privileged
CRUD and Storage policies are limited to authorized admins. The public order
API uses the anon key and needs a narrow `INSERT` policy for orders; it does not
read orders back. Do not grant anonymous users order `SELECT`, `UPDATE`, or
`DELETE` access.
Product images are stored in the `products` Storage bucket; review its upload,
delete, and public-read policies.

The public order endpoint validates and caps request payloads, but it does not
provide distributed rate limiting. Configure an owner-approved edge/WAF or
rate-limiting service before relying on it against sustained automated abuse.
The canonical URL defaults to `https://wristwatch.uz`; confirm this is the live
production origin and set `NEXT_PUBLIC_SITE_URL` in Netlify if not.

## Validation

```bash
npm run lint
npx tsc --noEmit
npm run build
```

For Netlify builds, configure the same environment variables in the site's
environment settings. Keep the Telegram token private and rotate it if it has
ever been exposed.
