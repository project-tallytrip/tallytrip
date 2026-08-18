# TallyTrip

TallyTrip is a responsive trip-expense web app prototype. It includes a marketing website, an installable mobile-friendly dashboard, Supabase authentication helpers, secure Postgres tables with Row Level Security, receipt storage, and Netlify deployment settings.

## What is included

- Landing page using the TallyTrip artwork as the hero image
- Responsive dashboard for desktop, Android, and iPhone
- Equal and custom expense splits
- Automatic balance and settlement calculations
- Receipt camera/upload and crop prototype
- Optional browser date, time, and geolocation capture
- Supabase email/password authentication
- Supabase tables for trips, members, expenses, splits, and settlements
- Private `receipts` Storage bucket with access policies
- API routes for trips, expenses, and receipt uploads
- Netlify-ready Next.js configuration
- Demo data so the interface works before Supabase is connected

## 1. Run locally

Requirements: Node.js 22 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The dashboard is available at `/dashboard`.

## 2. Create the Supabase backend

1. Create a new project at [Supabase](https://supabase.com/dashboard).
2. Open **SQL Editor**, create a new query, paste the complete contents of `supabase/schema.sql`, and run it once.
3. Open the project's **Connect** dialog and copy:
   - Project URL
   - Publishable key
4. Add them to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Do not put a Supabase secret/service-role key in a `NEXT_PUBLIC_` variable or browser code. The publishable key is intentionally used with the included Row Level Security policies.

## 3. Configure Supabase Auth

In **Authentication → URL Configuration**:

- Set the local Site URL to `http://localhost:3000` while developing.
- Add `http://localhost:3000/auth/callback` as a redirect URL.
- After Netlify is live, change the Site URL to the production Netlify URL.
- Add `https://YOUR-NETLIFY-SITE.netlify.app/auth/callback` as another redirect URL.

Email/password sign-up and sign-in are available at `/login`. The callback route exchanges confirmation codes for cookie-based sessions.

## 4. Deploy to Netlify

1. Unzip this project and push it to GitHub, GitLab, or Bitbucket.
2. In Netlify, choose **Add new project → Import an existing project** and select the repository.
3. Netlify should detect Next.js automatically. The included `netlify.toml` uses:
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Node.js: `22`
4. Under **Project configuration → Environment variables**, add:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=https://YOUR-NETLIFY-SITE.netlify.app
```

5. Deploy the site, then add its production callback URL to Supabase Auth as described above.

Netlify's current Next.js adapter supports the App Router, SSR, route handlers, middleware/proxy, image optimization, and Server Components without a manually pinned adapter package.

## Supabase data model

- `profiles`: one public profile per authenticated user
- `trips`: trip name, currency, dates, and secure invite code
- `trip_members`: admin/member roles for each trip
- `expenses`: payer, amount, date/time, optional place/GPS, category, and receipt path
- `expense_splits`: exact share allocated to each member
- `settlements`: suggested or completed repayments
- `storage.objects` / `receipts`: private receipt files, readable only by trip members

Every exposed table has Row Level Security enabled. Membership checks happen inside database policies, not only in the user interface.

## API routes

- `GET /api/trips` — list the signed-in user's trips
- `POST /api/trips` — create a trip and make the creator its admin
- `GET /api/expenses?tripId=...` — list a trip's expenses and splits
- `POST /api/expenses` — create an expense and its member splits
- `POST /api/receipts` — upload a receipt using multipart fields `file` and `tripId`

The visual dashboard currently starts with demo data so it is immediately explorable. The Supabase clients, authentication, schema, storage, and API routes are ready for replacing that demo state with live records during the production phase.

## Production checklist

- Verify all RLS policies against your exact admin/member rules.
- Add email rate limits and abuse protection.
- Add transactional expense creation with a Postgres function if partial writes must be impossible.
- Add image compression and malware/content checks for receipt uploads.
- Add audit logs for edits and deletions.
- Add multi-currency conversion rules before mixing currencies in one balance.
- Test authentication and private data access in Netlify Deploy Previews and production.
