-- =============================================================================
-- Crunchy Snackzzz — other official profiles (Google Business Profile, Justdial,
-- Facebook …). Listed as `sameAs` in the site's structured data so Google can tell
-- the website, map listing and directory pages are the same business.
-- =============================================================================

alter table public.site_settings
  add column if not exists profile_links text[] not null default '{}'
  check (cardinality(profile_links) <= 8);
