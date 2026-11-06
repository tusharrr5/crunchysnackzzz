# Crunchy Snackzzz — website & admin portal

Showcase website and secure admin portal for **Crunchy Snackzzz**, a namkeen, mathri and Indian sweets brand in
Sant Nagar, Sidh Baba Colony, Katni, Madhya Pradesh. Customers browse the menu and order on WhatsApp; the owner
manages products, prices, photos, FAQs and settings from `/admin`.

- **Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Supabase (Postgres, Auth,
  Storage) · Framer Motion · react-hook-form + zod · Vercel
- **Language:** English only (`<html lang="en-IN">`)
- **Every public page is static HTML** (prerendered, regenerated on demand when you edit in the admin)

---

## Contents

1. [Preview it locally in 2 minutes](#1-preview-it-locally-in-2-minutes)
2. [Set up Supabase](#2-set-up-supabase)
3. [Environment variables](#3-environment-variables)
4. [Create your admin account](#4-create-your-admin-account)
5. [Add your logo & photos, then seed](#5-add-your-logo--photos-then-seed)
6. [Run locally](#6-run-locally)
7. [Deploy to Vercel](#7-deploy-to-vercel)
8. [Using the admin portal](#8-using-the-admin-portal)
9. [SEO launch checklist](#9-seo-launch-checklist)
10. [What's built in (SEO, performance, security)](#10-whats-built-in)
11. [What you still need to fill in](#11-what-you-still-need-to-fill-in)
12. [Project structure & scripts](#12-project-structure--scripts)

---

## 1. Preview it locally in 2 minutes

Without any Supabase setup the site runs in **demo mode** using the starter catalogue in `src/content/catalog.ts`
(15 products, 3 categories, FAQs) with branded placeholder images.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. The admin portal (`/admin`) shows setup instructions until Supabase is connected.

Requires Node.js 20.9 or newer.

## 2. Set up Supabase

1. Create a free project at https://supabase.com (region: **Mumbai / ap-south-1** is closest to Katni).
2. Open **SQL Editor → New query**, paste the whole of **`supabase/setup.sql`** and click *Run* (it contains all
   three migrations below, in order, and is safe to run again). Or run the three files one by one:
   1. `supabase/migrations/20261029000001_schema.sql` — tables, triggers, functions
   2. `supabase/migrations/20261029000002_security.sql` — Row Level Security and permissions
   3. `supabase/migrations/20261029000003_storage.sql` — the public `product-images` bucket (5 MB, JPG/PNG/WebP only)

   *Alternatively with the Supabase CLI:* `npx supabase link --project-ref <ref>` then `npx supabase db push`.
3. **Authentication → Sign In / Providers → Email:** turn **off** "Allow new users to sign up" (only you create
   admin accounts). Recommended: enable *Leaked password protection* and set a minimum password length of 10+.
4. **Authentication → URL Configuration:**
   - **Site URL:** your live URL, e.g. `https://www.crunchysnackzzz.com` (use `http://localhost:3000` while testing)
   - **Redirect URLs:** add `https://www.crunchysnackzzz.com/admin/auth/confirm` and
     `http://localhost:3000/admin/auth/confirm`
5. **Password-reset email.** On the free plan Supabase doesn't allow custom email templates with its built-in
   email sender, so the default reset email is used. It works as long as you open the link **in the same browser**
   where you clicked *Forgot password?*. To make reset links work on any device, add your own SMTP provider
   (Authentication → Emails → SMTP Settings), then use the template in `supabase/templates/recovery.html`
   (it's also wired up, commented out, in `supabase/config.toml`).

**Using the Supabase CLI instead of the dashboard** (this repo includes `supabase/config.toml`):

```bash
npx supabase login
```

```bash
npx supabase link --project-ref <your-project-ref>
```

```bash
npx supabase db push --linked
```

```bash
npx supabase config push
```

`db push` applies new files in `supabase/migrations/`; `config push` applies the auth settings in
`supabase/config.toml` (sign-ups off, 10-character minimum password, redirect URLs). When you go live, update
`site_url` and `additional_redirect_urls` there to your real domain and run `config push` again.

## 3. Environment variables

Copy the template and fill in the values from **Supabase → Project Settings → API Keys**:

```bash
cp .env.example .env.local
```

| Variable | Where it's used | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, Open Graph, structured data, www redirect | No |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | No |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `…_ANON_KEY`) | Public reads — protected by RLS | No |
| `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`) | Seed & make-admin scripts, login rate limiting | **Yes — server only** |
| `CRON_SECRET` | Protects `/api/keep-alive`, the daily cron that stops a free Supabase project from pausing | **Yes — server only** |

`.env.local` is git-ignored. Never prefix the secret key with `NEXT_PUBLIC_`; the file that reads it
(`src/lib/supabase/admin.ts`) is marked `server-only`, so the build fails if it is ever imported in the browser.

Check everything is connected (it never prints your keys):

```bash
npm run check:supabase
```

## 4. Create your admin account

1. Supabase → **Authentication → Users → Add user → Create new user**. Enter your email and a strong password and
   tick **Auto Confirm User**.
2. Grant admin access (only users listed in the `admins` table can sign in to `/admin`):

   ```bash
   npm run make-admin -- you@example.com
   ```

   Or in the SQL Editor:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

## 5. Add your logo & photos, then seed

1. Put your files in `seed-images/` (see `seed-images/README.md` for names):
   - `logo.png` — square, at least 512×512
   - `<product-slug>.jpg` per product, e.g. `nachos.jpg`, `pani-puri-flavour-chivda.jpg` (extra photos: `nachos-2.jpg`, …)
   - optional `category-namkeen.jpg`, `category-mathri.jpg`, `category-sweets.jpg`
2. Regenerate the favicon set, app icons and header logo from your logo:

   ```bash
   npm run assets
   ```

3. Copy the catalogue into Supabase (photos are converted to WebP with SEO-friendly file names; products without
   photos get a branded placeholder):

   ```bash
   npm run seed
   ```

   The seed is safe to re-run — it only adds what's missing and never overwrites your prices or edits.
   `npm run seed -- --prices` is the exception: it resets every product's pack sizes and prices to the ones in
   `src/content/catalog.ts` (500g = half the 1kg price + ₹5).

4. **Replacing the stand-in photos with your own.** The site currently uses representative photos from Wikimedia
   Commons (credited on `/credits` as their Creative Commons licences require). Put your own photos in
   `seed-images/` with the same names (e.g. `nachos.jpg`) and run:

   ```bash
   npm run seed -- --replace-photos
   ```

   Then delete the matching entries from `src/content/photo-credits.ts` (or upload photos in Admin → Products and
   delete the old ones there).

## 6. Run locally

```bash
npm run dev
```

Production check (same as Vercel):

```bash
npm run build
```

```bash
npm run start
```

Quality checks:

```bash
npm run typecheck
```

```bash
npm run lint
```

## 7. Deploy to Vercel

1. Push this folder to a GitHub repository (the `.gitignore` already excludes `.env*` files and `node_modules`).
2. In Vercel: **Add New → Project → Import** the repository (framework: Next.js, no other settings needed).
3. **Settings → Environment Variables:** add the five variables from step 3 for *Production* (and *Preview* if you
   want previews to work). Set `NEXT_PUBLIC_SITE_URL` to your final domain.
4. Deploy. Then **Settings → Domains:** add `crunchysnackzzz.com` and `www.crunchysnackzzz.com` (or your domain),
   choose one as primary and let Vercel redirect the other. The app also 301-redirects the non-canonical host
   based on `NEXT_PUBLIC_SITE_URL`.
5. Update Supabase **Site URL** and **Redirect URLs** (step 2.4) to the live domain.
6. **Keep-alive:** `vercel.json` schedules `/api/keep-alive` once a day (03:30 UTC). Supabase pauses free projects
   after about a week of inactivity, which would take the menu offline; this one tiny read keeps it awake. Vercel
   sends `CRON_SECRET` with the request automatically — check **Settings → Cron Jobs** shows it after deploying.

Preview deployments are automatically `noindex` and their `robots.txt` blocks all crawling, so only production is
indexed.

### Backups (once a month)

The Supabase Free plan has **no automatic backups**, so make your own:

```bash
npm run backup
```

It saves every product, price, photo record, category, FAQ, setting and redirect as JSON, downloads all photos, and
packs everything into `backups/<date-time>.zip` (git-ignored). Upload that zip to Google Drive. It only reads from
Supabase, never changes it. Do it monthly and before big edits.

To restore, unzip the backup and run a dry run first (shows what would change, writes nothing):

```bash
npm run restore:backup -- backups/2026-11-07_0025
```

Add `--apply` to actually restore (you'll be asked to type `RESTORE`). It adds back missing rows, resets changed rows
to the backed-up version and re-uploads missing photos; it never deletes anything added after the backup. Take a fresh
backup before restoring so you can undo it.

## 8. Using the admin portal

Sign in at `/admin` (there is a *Forgot password?* link on the login page).

- **Dashboard** — product, out-of-stock and featured counts, plus an **SEO health** list (missing meta
  description, image alt text, prices, ingredients, shelf life) and missing site details. Each item links to the fix.
- **Products** — search, drag ⠿ (or ▲▼ on a phone) to reorder, one-tap **Published / Featured / In stock**
  toggles, duplicate, delete (with confirmation). Edit page: details, pack sizes & prices (500g / 1kg …),
  ingredients, shelf life, storage tips, tags, and SEO (slug, meta title with 60-char counter, meta description with
  160-char counter, auto-fill suggestions, Google preview).
- **Images** — drag & drop or tap to upload (JPG/PNG/WebP up to 5 MB). Photos are resized and converted to WebP in
  the browser, re-checked and normalised on the server, stored with descriptive names like
  `nachos-crunchy-snackzzz-katni-….webp`. Alt text is required; reorder and delete any time.
- **Categories** — add, edit, delete, reorder; intro text, image + alt text, SEO fields and Google preview.
- **FAQs** — add, edit, hide, delete, reorder.
- **Settings** — WhatsApp number, Instagram URL, phone, address, PIN code, map coordinates, opening hours, banner
  on/off and text, **order notice** ("please order at least N days in advance" — everything is made to order; 0
  hides it), **Festive mode** (maroon & gold accents), Google Search Console code, default meta tags.

Every save updates the live site immediately (the affected pages, sitemap and social images are regenerated).
**Changing a product or category slug automatically creates a permanent redirect** from the old URL (chains are
collapsed, and re-using an old slug removes its redirect). Next.js answers with HTTP **308 Permanent Redirect**,
which Google treats exactly like a 301.

## 9. SEO launch checklist

Do these in order once the site is live on your domain:

- [ ] **Custom domain** connected in Vercel; `NEXT_PUBLIC_SITE_URL` set to it; one canonical host (www or not).
- [ ] **Fill in the basics** in `/admin/settings`: Instagram URL, opening hours, PIN code, map coordinates.
- [x] **Real prices** set for every product except Pakwan (Products → Edit). Products need a price to be eligible
      for price-rich results in Google.
- [ ] **Real photos** for every product with descriptive alt text (e.g. "Crispy pani puri flavour chivda in a bowl").
- [ ] **Google Search Console** (https://search.google.com/search-console): add a *URL prefix* property for your
      domain, choose *HTML tag*, paste the code into **Admin → Settings → Google Search Console verification**,
      save, then click **Verify**. (Or verify the whole domain with a DNS TXT record at your domain registrar.)
- [ ] **Submit the sitemap** in Search Console → *Sitemaps*: `https://<your-domain>/sitemap.xml`.
- [ ] **Request indexing** for the home page and the three category pages (URL Inspection → *Request indexing*).
- [ ] **Google Business Profile** (https://business.google.com): create "Crunchy Snackzzz", category such as
      *Snack shop* / *Indian sweets shop*, and use **exactly** the same name, address and phone as the website:
      *Crunchy Snackzzz, Sant Nagar, Sidh Baba Colony, Katni, Madhya Pradesh, India · +91 93038 45207*. Add your
      website URL, hours and photos, then complete Google's verification (postcard, phone or video).
- [ ] **Link Instagram**: put the website URL in your Instagram bio and the Instagram URL in Admin → Settings
      (it is then added to the Organization schema `sameAs`).
- [ ] **Rich Results Test** (https://search.google.com/test/rich-results): test the home page (Organization,
      LocalBusiness), `/faq` (FAQPage), a category page (BreadcrumbList) and a product page (Product + Breadcrumb).
      Warnings like "missing review / aggregateRating / shippingDetails" are optional and expected.
- [ ] **PageSpeed Insights** (https://pagespeed.web.dev): test the home page and a product page on mobile.
- [ ] Ask happy customers to leave **Google reviews** on your Business Profile — the biggest local ranking factor.

## 10. What's built in

**Technical SEO**
- All public pages are prerendered static HTML (Next.js Cache Components) with all text and links in the initial
  HTML. New products added later still get complete HTML on their first visit (`ensureStatic = "navigation"`).
- Unique `<title>` and meta description on every page, from admin SEO fields or smart defaults
  (e.g. "Pani Puri Flavour Chivda | Crunchy Snackzzz, Katni"); canonical URL on every page; lowercase hyphenated
  slugs; no trailing slashes; www/non-www 301.
- Exactly one H1 per page, logical H2/H3 structure, semantic landmarks, breadcrumbs on category and product pages,
  internal links home → categories → products, related products, footer links to every category.
- `sitemap.xml` (all pages, categories and published products with `lastmod` and image entries), `robots.txt`
  (blocks `/admin`, points to the sitemap), Open Graph + Twitter cards everywhere, a branded OG image generated per
  product and category, favicon set, apple-touch-icon, web app manifest.
- JSON-LD: Organization + WebSite (every page), LocalBusiness/FoodEstablishment (home & contact), Product + Offer
  in INR with stock status (products), BreadcrumbList (categories, products, inner pages), FAQPage (`/faq`; Google
  asks for FAQ markup on one URL only, so the home page FAQ section links there).
- Name, address and phone are rendered from one source everywhere (footer, contact page, schema).

**Performance** (measured with Lighthouse 12, mobile, simulated slow 4G, local production build)

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Home `/` | 91–94 | 100 | 100 | 100 |
| Product page | 86–92 | 100 | 100 | 100 |
| Category page | 93–98 | 100 | 100 | 100 |

CLS 0 and total blocking time 10–30 ms on every page. The hero's best-sellers animation is plain CSS (no
animation library or WebGL): only the first photo is preloaded, it pauses on hover/keyboard focus, and it does
not auto-rotate for visitors who prefer reduced motion. Fonts are self-hosted with `next/font` (2 families,
`display: swap`), CSS is inlined, images are served as AVIF/WebP with correct `sizes`. The home page scores a
little lower than the others in the lab because it is the largest page (full product grid + featured carousel);
re-check it with PageSpeed Insights on the live domain.

**Security**
- Row Level Security on every table: visitors can only read published rows; only users in `admins` can write.
  Tested against Postgres: anonymous users, signed-in non-admins and admins each get exactly the intended access.
- Storage bucket `product-images`: public read; upload/replace/delete for admins only; 5 MB, JPG/PNG/WebP.
- `/admin` is protected by the Next.js proxy (middleware) **and** every server action, route handler and admin page
  re-checks the user with Supabase Auth and the `is_admin()` database function.
- Strict zod validation on the server for every input (unexpected fields are rejected), text sanitising, image type
  and content checks with sharp, rate-limited login (5 attempts per email and 20 per IP per 15 minutes, stored in
  Postgres so it works across serverless instances) and password-reset requests, generic login errors, no user
  enumeration.
- Headers: Content-Security-Policy, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy, HSTS (on HTTPS),
  X-Content-Type-Options, COOP. `/admin` is `noindex, nofollow`, `no-store`, and blocked in `robots.txt`.
- The CSP allows inline scripts because nonce-based CSP would force every page to render dynamically, hurting
  SEO and speed; everything else is locked down to this site, Supabase and the Google Maps embed.

## 11. What you still need to fill in

| Item | Where |
| --- | --- |
| Instagram profile URL (`[INSTAGRAM_URL]`) | Admin → Settings |
| Pakwan price (`[PRICE]`) — shown as "Ask for price" until set | Admin → Products → Edit |
| Opening hours | Admin → Settings |
| PIN code for the address | Admin → Settings |
| Real product photos and your real logo | `seed-images/` + `npm run assets` / `npm run seed`, or Admin → Products → Images |
| Ingredients and shelf life for each product | Admin → Products → Edit |
| Google Search Console verification code | Admin → Settings |
| Confirm every product is vegetarian (all are marked veg by default) | Admin → Products → Edit |
| Confirm the FAQ answers (delivery areas, payment, bulk orders) match how you work | Admin → FAQs |
| Optional: personalise the About story in `src/content/catalog.ts` (`ABOUT`) | Code |

## 12. Project structure & scripts

```
supabase/migrations/      SQL: schema, RLS & grants, storage bucket
scripts/                  seed.ts, make-admin.ts, generate-assets.ts (+ placeholder art)
seed-images/              your logo & product photos (input for the scripts)
src/content/catalog.ts    starter products, descriptions, categories, FAQs, About text
src/app/(site)/           public pages (home, products, category, product, about, contact, faq)
src/app/admin/            admin portal (login, dashboard, products, categories, FAQs, settings) + server actions
src/app/sitemap.ts, robots.ts, manifest.ts, opengraph-image.tsx
src/components/snacks/    flat SVG snack doodles (heading and pill decor)
src/lib/                  data access (cached), SEO/JSON-LD builders, Supabase clients, auth, validation
src/proxy.ts              /admin guard (Next.js 16 "proxy", formerly middleware)
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` / `npm run start` | Production build / serve |
| `npm run typecheck` / `npm run lint` | TypeScript / ESLint |
| `npm run assets` | Favicons, app icons, logo PNGs and placeholder images from `seed-images/logo.png` |
| `npm run seed` | Copy the starter catalogue and photos into Supabase (`-- --force` re-applies text/SEO) |
| `npm run seed -- --replace-photos` | Swap the seed-uploaded photos for the files now in `seed-images/` (admin uploads are never touched) |
| `npm run make-admin -- email` | Grant admin access to an existing Supabase Auth user |
| `npm run check:supabase` | Verify keys, tables, security rules, storage bucket, admin and seeded data |
| `npm run backup` | Save all content + photos to `backups/<date-time>.zip` (keep it in Google Drive) |
| `npm run restore:backup -- <folder> [--apply]` | Restore a backup (dry run unless `--apply`) |
| `npm run db:bundle` | Rebuild `supabase/setup.sql` from the migration files |
