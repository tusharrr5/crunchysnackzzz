-- =============================================================================
-- Crunchy Snackzzz — Row Level Security, policies and grants
--
-- Rules:
--   * Visitors (anon) can only READ published content.
--   * Only users listed in public.admins can INSERT / UPDATE / DELETE.
--   * rate_limits is reachable only through SECURITY DEFINER functions that
--     only the service role may execute.
-- =============================================================================

alter table public.categories       enable row level security;
alter table public.products         enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images   enable row level security;
alter table public.faqs             enable row level security;
alter table public.site_settings    enable row level security;
alter table public.admins           enable row level security;
alter table public.redirects        enable row level security;
alter table public.rate_limits      enable row level security;

-- Defence in depth: visitors never get write privileges, whatever the policies say.
revoke insert, update, delete, truncate, references, trigger
  on all tables in schema public from anon;
revoke truncate, references, trigger
  on all tables in schema public from authenticated;
revoke all on public.rate_limits from anon, authenticated;
revoke all on public.admins from anon;
revoke insert, update, delete on public.admins from authenticated;

-- -----------------------------------------------------------------------------
-- categories (all categories are public)
-- -----------------------------------------------------------------------------
drop policy if exists "Categories are public" on public.categories;
create policy "Categories are public" on public.categories
  for select to anon, authenticated
  using (true);

drop policy if exists "Admins insert categories" on public.categories;
create policy "Admins insert categories" on public.categories
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins update categories" on public.categories;
create policy "Admins update categories" on public.categories
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete categories" on public.categories;
create policy "Admins delete categories" on public.categories
  for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- products (public sees published rows only)
-- -----------------------------------------------------------------------------
drop policy if exists "Published products are public" on public.products;
create policy "Published products are public" on public.products
  for select to anon, authenticated
  using (is_published or (select public.is_admin()));

drop policy if exists "Admins insert products" on public.products;
create policy "Admins insert products" on public.products
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins update products" on public.products;
create policy "Admins update products" on public.products
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete products" on public.products;
create policy "Admins delete products" on public.products
  for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- product_variants (visible when the parent product is visible)
-- -----------------------------------------------------------------------------
drop policy if exists "Variants of published products are public" on public.product_variants;
create policy "Variants of published products are public" on public.product_variants
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
       where p.id = product_variants.product_id
         and (p.is_published or (select public.is_admin()))
    )
  );

drop policy if exists "Admins insert variants" on public.product_variants;
create policy "Admins insert variants" on public.product_variants
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins update variants" on public.product_variants;
create policy "Admins update variants" on public.product_variants
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete variants" on public.product_variants;
create policy "Admins delete variants" on public.product_variants
  for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- product_images (visible when the parent product is visible)
-- -----------------------------------------------------------------------------
drop policy if exists "Images of published products are public" on public.product_images;
create policy "Images of published products are public" on public.product_images
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
       where p.id = product_images.product_id
         and (p.is_published or (select public.is_admin()))
    )
  );

drop policy if exists "Admins insert images" on public.product_images;
create policy "Admins insert images" on public.product_images
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins update images" on public.product_images;
create policy "Admins update images" on public.product_images
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete images" on public.product_images;
create policy "Admins delete images" on public.product_images
  for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- faqs (public sees published rows only)
-- -----------------------------------------------------------------------------
drop policy if exists "Published FAQs are public" on public.faqs;
create policy "Published FAQs are public" on public.faqs
  for select to anon, authenticated
  using (is_published or (select public.is_admin()));

drop policy if exists "Admins insert FAQs" on public.faqs;
create policy "Admins insert FAQs" on public.faqs
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins update FAQs" on public.faqs;
create policy "Admins update FAQs" on public.faqs
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete FAQs" on public.faqs;
create policy "Admins delete FAQs" on public.faqs
  for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- site_settings (public read, admins update the single row; no insert/delete)
-- -----------------------------------------------------------------------------
drop policy if exists "Site settings are public" on public.site_settings;
create policy "Site settings are public" on public.site_settings
  for select to anon, authenticated
  using (true);

drop policy if exists "Admins update site settings" on public.site_settings;
create policy "Admins update site settings" on public.site_settings
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()) and id = 1);

revoke insert, delete on public.site_settings from authenticated;

-- -----------------------------------------------------------------------------
-- redirects (public read so the site can resolve old URLs; admins write)
-- -----------------------------------------------------------------------------
drop policy if exists "Redirects are public" on public.redirects;
create policy "Redirects are public" on public.redirects
  for select to anon, authenticated
  using (true);

drop policy if exists "Admins insert redirects" on public.redirects;
create policy "Admins insert redirects" on public.redirects
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins update redirects" on public.redirects;
create policy "Admins update redirects" on public.redirects
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete redirects" on public.redirects;
create policy "Admins delete redirects" on public.redirects
  for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- admins (a signed-in user may only see whether they themselves are listed).
-- Rows are added by the owner via the SQL editor or `npm run make-admin`.
-- -----------------------------------------------------------------------------
drop policy if exists "Users can see their own admin row" on public.admins;
create policy "Users can see their own admin row" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- rate_limits: RLS on, no policies → no direct access for anon/authenticated.
-- -----------------------------------------------------------------------------

-- =============================================================================
-- Function privileges
-- =============================================================================
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

revoke all on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;

revoke all on function public.clear_rate_limit(text) from public, anon, authenticated;
grant execute on function public.clear_rate_limit(text) to service_role;

revoke all on function public.reorder_products(uuid[]) from public, anon;
revoke all on function public.reorder_categories(uuid[]) from public, anon;
revoke all on function public.reorder_faqs(uuid[]) from public, anon;
revoke all on function public.reorder_product_images(uuid[]) from public, anon;
grant execute on function public.reorder_products(uuid[]) to authenticated;
grant execute on function public.reorder_categories(uuid[]) to authenticated;
grant execute on function public.reorder_faqs(uuid[]) to authenticated;
grant execute on function public.reorder_product_images(uuid[]) to authenticated;

-- Trigger functions are never called directly.
revoke all on function public.touch_parent_product() from public, anon, authenticated;
revoke all on function public.track_slug_change() from public, anon, authenticated;
