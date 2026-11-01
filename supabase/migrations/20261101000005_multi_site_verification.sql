-- =============================================================================
-- Crunchy Snackzzz — several Google Search Console verification codes
-- Moving domains needs the old and the new Search Console property verified at
-- the same time, so the setting now holds up to three codes separated by spaces.
-- =============================================================================

alter table public.site_settings
  drop constraint if exists site_settings_google_site_verification_check;

alter table public.site_settings
  add constraint site_settings_google_site_verification_check
  check (
    google_site_verification is null
    or google_site_verification ~ '^[A-Za-z0-9_-]{10,100}( [A-Za-z0-9_-]{10,100}){0,2}$'
  );
