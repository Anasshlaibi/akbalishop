-- Migration: Secure Row Level Security (RLS) Policies
-- Created: 2026-12-30
-- Purpose: Restrict write access on catalog/storage and read/write on orders
--          to authenticated Supabase Auth admin users, while keeping storefront
--          reads and public customer checkout working.
--
-- IMPORTANT: Before running this in Supabase SQL Editor, create your admin user
--            under Supabase Dashboard -> Authentication -> Users -> Add user.

-- 1. PRODUCTS: Public read, authenticated-only write
DROP POLICY IF EXISTS "Enable write access for products" ON public.products;
DROP POLICY IF EXISTS "Authenticated write products" ON public.products;
CREATE POLICY "Authenticated write products" ON public.products
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- 2. CATEGORIES: Public read, authenticated-only write
DROP POLICY IF EXISTS "Enable write access for categories" ON public.categories;
DROP POLICY IF EXISTS "Authenticated write categories" ON public.categories;
CREATE POLICY "Authenticated write categories" ON public.categories
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- 3. ORDERS: Public checkout INSERT, authenticated-only SELECT / UPDATE / DELETE
DROP POLICY IF EXISTS "Admin select orders" ON public.orders;
CREATE POLICY "Admin select orders" ON public.orders
    FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Admin update orders" ON public.orders;
CREATE POLICY "Admin update orders" ON public.orders
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Admin delete orders" ON public.orders;
CREATE POLICY "Admin delete orders" ON public.orders
    FOR DELETE
    TO authenticated
    USING (true);

-- 4. INVENTORY: Authenticated-only access
DROP POLICY IF EXISTS "Authenticated manage inventory" ON public.inventory;
CREATE POLICY "Authenticated manage inventory" ON public.inventory
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- 5. SEARCH ANALYTICS: Public insert, authenticated-only read
DROP POLICY IF EXISTS "Allow public read to search_analytics" ON public.search_analytics;
DROP POLICY IF EXISTS "Authenticated read search_analytics" ON public.search_analytics;
CREATE POLICY "Authenticated read search_analytics" ON public.search_analytics
    FOR SELECT
    TO authenticated
    USING (true);

-- 6. STORAGE ('products' bucket): Public read, authenticated-only upload/update/delete
DROP POLICY IF EXISTS "Public Insert Product Images" ON storage.objects;
CREATE POLICY "Authenticated Insert Product Images" ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'products');

DROP POLICY IF EXISTS "Public Update Product Images" ON storage.objects;
CREATE POLICY "Authenticated Update Product Images" ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (bucket_id = 'products');

DROP POLICY IF EXISTS "Public Delete Product Images" ON storage.objects;
CREATE POLICY "Authenticated Delete Product Images" ON storage.objects
    FOR DELETE
    TO authenticated
    USING (bucket_id = 'products');
