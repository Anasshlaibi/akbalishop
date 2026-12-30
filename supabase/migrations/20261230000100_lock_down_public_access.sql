-- STEP 2 of 2: remove public write access and public access to orders.
-- Run this only AFTER the new admin login works on the live site.
-- Everything runs in one transaction: if any part fails, nothing changes.

BEGIN;

-- Refuse to run if it would lock everyone out of the Admin Panel.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.admin_users) THEN
    RAISE EXCEPTION 'No admin account in public.admin_users. Finish step 1 first.';
  END IF;
END $$;

-- Drop every existing policy except the admin ones from step 1. Policies are
-- found by table, not by name, because the live names may differ from this repo.
DO $$
DECLARE
  p RECORD;
BEGIN
  FOR p IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE policyname NOT LIKE 'Admins manage %'
      AND (
        (schemaname = 'public' AND tablename IN
          ('products', 'categories', 'brands', 'orders', 'inventory', 'search_analytics', 'hero_slides'))
        OR (schemaname = 'storage' AND tablename = 'objects'
          AND concat(qual, ' ', with_check) LIKE '%''products''%')
      )
  LOOP
    EXECUTE format('DROP POLICY %I ON %I.%I', p.policyname, p.schemaname, p.tablename);
  END LOOP;
END $$;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Shoppers can read the catalog.
CREATE POLICY "Public read products" ON public.products
    FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read categories" ON public.categories
    FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read product images" ON storage.objects
    FOR SELECT TO anon, authenticated USING (bucket_id = 'products');

-- Shoppers can place an order, but never read or change one.
CREATE POLICY "Public insert orders" ON public.orders
    FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');

-- Tables that may not exist in every database.
DO $$
BEGIN
  IF to_regclass('public.brands') IS NOT NULL THEN
    ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Public read brands" ON public.brands
      FOR SELECT TO anon, authenticated USING (true);
  END IF;

  IF to_regclass('public.search_analytics') IS NOT NULL THEN
    ALTER TABLE public.search_analytics ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Public insert search analytics" ON public.search_analytics
      FOR INSERT TO anon, authenticated WITH CHECK (true);
    DROP POLICY IF EXISTS "Admins manage search analytics" ON public.search_analytics;
    CREATE POLICY "Admins manage search analytics" ON public.search_analytics
      FOR ALL TO authenticated
      USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
  END IF;

  IF to_regclass('public.inventory') IS NOT NULL THEN
    ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Admins manage inventory" ON public.inventory;
    CREATE POLICY "Admins manage inventory" ON public.inventory
      FOR ALL TO authenticated
      USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
  END IF;

  IF to_regclass('public.hero_slides') IS NOT NULL THEN
    ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Public read hero slides" ON public.hero_slides
      FOR SELECT TO anon, authenticated USING (true);
    DROP POLICY IF EXISTS "Admins manage hero slides" ON public.hero_slides;
    CREATE POLICY "Admins manage hero slides" ON public.hero_slides
      FOR ALL TO authenticated
      USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));
  END IF;
END $$;

COMMIT;

-- Final state, to review: one row per rule, plus any table left without protection.
SELECT c.relnamespace::regnamespace::text || '.' || c.relname AS table_name,
       c.relrowsecurity AS protected,
       p.policyname, p.cmd, p.roles::text AS roles
FROM pg_class c
LEFT JOIN pg_policies p
  ON p.schemaname = c.relnamespace::regnamespace::text AND p.tablename = c.relname
WHERE c.relkind IN ('r', 'p')
  AND (c.relnamespace = 'public'::regnamespace OR c.oid = 'storage.objects'::regclass)
ORDER BY 1, 3;
