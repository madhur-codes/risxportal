# RISX GTI Portal

Full-stack digital and social media services portal built with Next.js App Router, TypeScript, Tailwind CSS, Prisma (PostgreSQL), and Razorpay — designed for fast Vercel deployment with no separate Render backend required.

## Stack

- **Frontend & API:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Lucide icons
- **Typography:** Plus Jakarta Sans, Chakra Petch, and JetBrains Mono (`next/font/google`)
- **Database:** PostgreSQL via Prisma 7 (`@prisma/adapter-pg`), compatible with the existing `risxportal-backend` schema
- **Payments:** Razorpay Checkout with server-side order totals and HMAC-SHA256 signature verification
- **Auth:** `bcryptjs` + JWT stored in `httpOnly` cookie (`risx_token`) with Bearer header fallback

## Local development

1. Copy `.env.example` to `.env` and fill in your values:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `NEXT_PUBLIC_SITE_URL`
   - `NEXT_PUBLIC_WHATSAPP_URL`
   - `NEXT_PUBLIC_TELEGRAM_URL`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Generate Prisma client (also runs on `postinstall` and `build`):
   ```bash
   npx prisma generate
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```

## Deploy on Vercel

1. Import `madhur-codes/risxportal` in Vercel.
2. Add the environment variables from `.env.example` in **Project Settings → Environment Variables**.
3. Deploy — `npm run build` runs `prisma generate && next build`.
4. Point `risxportal.in` to the Vercel project.

## Routes

- `/` — Portal home, services catalog with search & order modal, 3-step guide, FAQ, and contact links
- `/orders` — Customer order history, expandable details, and **Pay Now** retry flow for pending orders
- `/login` — Sign in and create account
- `/admin` — Admin panel (Overview, Orders, Services with dynamic form builder, Users, Payments)
- `/api/health` — Database connectivity check

## Legacy backend issues fixed

- Fixed `requireAdmin` crash (`auth.js` default export vs destructured import).
- Added missing `GET /api/admin/payments` endpoint.
- Added `formSchema` validation and persistence on `/api/admin/services`.
- Updated `POST /api/orders` to validate dynamic `customerDetails` from `service.formSchema` (falling back to the classic 4 fields when a service has no custom schema) and return Razorpay checkout details in one round trip.
- Replaced hardcoded `risxportal.2bd.net` references in `robots.txt` / `sitemap.xml` with dynamic `robots.ts` and `sitemap.ts` using `NEXT_PUBLIC_SITE_URL`.
