# ServiceHub

A full-featured e-commerce site for selling **services** instead of physical goods — packaged freelance work
and online courses, sold like tickets. Built to match the project brief: browse → cart → checkout (card/PayPal-ready
via Stripe) → instant access, plus an admin panel to manage listings, orders, coupons, and basic analytics.

## Stack

- **Backend:** Node.js + Express + Prisma (SQLite locally, swap to Postgres for production) + JWT auth + Safepay Checkout
  (Pakistan-based gateway — Stripe doesn't support Pakistani merchant accounts)
- **Frontend:** React (Vite) + Tailwind CSS + React Router

## Project structure

```
servicehub/
  server/     Express API, Prisma schema, seed script
  client/     React storefront + admin panel
```

## 1. Backend setup

```bash
cd server
npm install
cp .env.example .env
npx prisma generate
npx prisma db push      # creates dev.db (SQLite)
npm run seed             # adds 2 freelance packages, 2 courses, admin + test customer
npm run dev               # http://localhost:4000
```

Demo accounts created by the seed script:
- **Admin:** admin@servicehub.dev / admin1234
- **Customer:** customer@servicehub.dev / customer1234

### Payments — Safepay (Pakistan)

Stripe does not support Pakistani merchant accounts, so this project uses **Safepay** instead — a Pakistan-based
gateway (often called "the Stripe of Pakistan") built for exactly this kind of custom Node integration, with support
for cards and local payment rails.

The checkout route works out of the box **without** Safepay keys — it falls back to an instant "mock paid" order so
you can test the full cart → order → admin analytics flow immediately. To use real Safepay Checkout:

1. Sign up at https://getsafepay.com and create a **sandbox** account (no approval needed to start testing)
2. Get your sandbox `API Key` and `v1 Secret` from Dashboard → Developers, and set them as `SAFEPAY_API_KEY` and
   `SAFEPAY_V1_SECRET` in `server/.env`
3. Set up a webhook in the Safepay dashboard pointing at `{SERVER_URL}/api/orders/safepay/webhook`, and put the
   signing secret it gives you into `SAFEPAY_WEBHOOK_SECRET`
4. **Important — how Safepay's redirect works differently from Stripe:** after a customer pays, Safepay does a
   **server-side POST** (not a simple browser redirect) to your `redirectUrl`, containing the order ID and a
   signature your backend must verify. That's why `SERVER_URL` in `.env` needs to be a URL Safepay's servers can
   actually reach — `localhost` only works if you tunnel it (e.g. `ngrok http 4000`) during local testing. The
   verification logic lives in `server/src/routes/orders.js` (`safepayCallbackHandler`).
5. **Before going live:** place one small real sandbox order (e.g. Rs. 100) and confirm the charged amount matches
   what you expected. Safepay's public docs are inconsistent about whether `amount` is passed in paisa or whole
   rupees — there's a comment in `orders.js` marking exactly where to adjust this if your test shows it's off.
6. Getting approved for a **live/production** account requires a KYC submission to Safepay (business documents) —
   budget a few days for this before you need to accept real payments.

To accept JazzCash or Easypaisa wallet payments specifically (very common in Pakistan), check Safepay's dashboard
for enabling those as additional payment methods, or add JazzCash/Easypaisa as a second gateway alongside Safepay
for customers who prefer mobile wallets over cards.

## 2. Frontend setup

```bash
cd client
npm install
npm run dev    # http://localhost:5173 (proxies /api to the backend)
```

## What's included (mapped to the brief's deliverables)

- ✅ Two browsable categories — Freelance Work and Online Courses — with cart and secure checkout
- ✅ Card payments via Safepay Checkout (a Pakistan-based gateway, since Stripe isn't available to PK merchants);
  mock-instant checkout when no keys are set, so the flow is testable immediately
- ✅ Customer dashboard showing order history and status
- ✅ Admin panel: create/edit/deactivate listings, view all orders, coupon codes, and revenue analytics
  (total revenue, order count, avg order value, revenue by category, units sold per listing)
- ✅ Mobile-responsive, fast (Vite), SEO-friendly page structure
- ✅ Two sample freelance packages + two sample courses pre-seeded
- ⬜ Deploying to your domain with SSL — see below, this is an infrastructure step you'll do at hosting time

## Deploying to your domain with SSL

1. **Database:** swap `provider = "sqlite"` to `"postgresql"` in `server/prisma/schema.prisma`, point `DATABASE_URL`
   at a hosted Postgres instance (Railway, Render, Supabase, or RDS all work), then `npx prisma db push`.
2. **Backend:** deploy `server/` to Railway, Render, Fly.io, or a VPS. Set the env vars from `.env.example`.
   Most of these platforms provision SSL automatically once you attach your domain.
3. **Frontend:** `npm run build` in `client/`, deploy the `dist/` folder to Vercel, Netlify, or Cloudflare Pages
   (all give you free SSL + custom domain support). Point its API proxy/base URL at your deployed backend.
4. **Safepay:** complete Safepay's KYC/approval process for a production account, switch `SAFEPAY_ENV` to
   `"production"`, use your live API keys, and update the webhook endpoint in the Safepay dashboard to your
   production `SERVER_URL`.

## Next steps you may want

- Swap the mock checkout fallback for required Stripe keys once you're ready to go live
- Add file/video hosting for course content delivery (S3, Mux, or similar) — currently "access" is represented
  by order status; wire this to your actual content storage
- Add automated emails on order confirmation (Resend, Postmark, or Stripe's built-in receipt emails)
