-- Stop anyone from reading or changing customer orders. Safe before the new
-- login is live: the site only inserts orders, and no page displays them.
DROP POLICY IF EXISTS "Public Select Orders" ON public.orders;
DROP POLICY IF EXISTS "Public Update Orders" ON public.orders;
DROP POLICY IF EXISTS "Admin select orders" ON public.orders;
DROP POLICY IF EXISTS "Admin update orders" ON public.orders;
