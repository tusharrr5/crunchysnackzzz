-- =============================================================================
-- Crunchy Snackzzz — made-to-order notice
-- Everything is made fresh after an order is placed (no ready stock), so the site
-- asks customers to order this many days in advance. Editable in Admin → Settings.
-- =============================================================================

alter table public.site_settings
  add column if not exists order_lead_days smallint not null default 2
  check (order_lead_days between 0 and 30);
