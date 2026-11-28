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

Create `.env.local` with the project credentials:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

`SUPABASE_SERVICE_ROLE_KEY` and `TELEGRAM_BOT_TOKEN` are server-only secrets.
Never use them in browser code or commit their values.

## Main features

- Public catalog of available products and an order form
- Supabase-backed order creation and Telegram notifications
- `/admin` dashboard for order status, product CRUD and review moderation
- Order summaries, search/filter, and CSV export
- Admin access check through the Supabase `is_admin` RPC

The admin UI uses Supabase row-level security for database access. Ensure the
`is_admin` function and RLS policies are configured in the Supabase project.
Product images are stored in the `products` Storage bucket.

## Validation

```bash
npm run lint
npx tsc --noEmit
npm run build
```

For Netlify builds, configure the same environment variables in the site's
environment settings. Keep the service-role and Telegram tokens private.
