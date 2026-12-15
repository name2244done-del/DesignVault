# DesignVault

A multi-page visual discovery and design inspiration platform built with React, TypeScript, Vite, Framer Motion and Supabase.

## Public pages

- Home
- Gallery with search and category filters
- Categories
- Trending
- Design detail pages
- About
- Contact
- Membership plans

There is no public login link in the main navigation. A visitor is prompted to sign in after using the three guest downloads. A private admin sign-in lives at `/admin/login`.

## Download access

- Guests: 3 downloads per browser visitor ID.
- Signed-in free accounts: monthly limit controlled by the administrator in Admin Dashboard.
- Active membership: full download access.
- Premium-only designs require an active membership.
- Admin accounts can publish and manage designs.

Guest download counting currently uses a browser-stored visitor ID recorded server-side. Clearing browser storage or switching browsers can reset that guest ID; this is a lightweight guest allowance, not identity-grade anti-abuse protection.

## Supabase setup

1. Create a local `.env` file from `.env.example`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. The connected DesignVault project already has the core tables, RLS policies and storage buckets applied. The live migration history is recorded in Supabase.
4. Deploy the Edge Function in `supabase/functions/request-design-download` when recreating the backend in another project.
5. Never put a Supabase secret/service-role key in frontend environment variables or source code.

The Supabase project used during development is in the Mumbai region. Its schema uses RLS, a private download bucket and admin-only upload policies.

## Background videos

Add separate MP4 files in `public/videos/`:

- `home.mp4`
- `gallery.mp4`
- `categories.mp4`
- `trending.mp4`
- `about.mp4`
- `contact.mp4`

The site uses a gradient fallback until each video is supplied.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The sample designs are temporary preview content. Original design images and downloadable files are added through the Admin Dashboard after the administrator account is provisioned.
