CREATE TABLE public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  discount_percent integer NOT NULL DEFAULT 10,
  max_discount numeric DEFAULT NULL,
  min_order numeric DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  expires_at timestamp with time zone DEFAULT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read coupons" ON public.coupons FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert coupons" ON public.coupons FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can update coupons" ON public.coupons FOR UPDATE TO public USING (true);
CREATE POLICY "Anyone can delete coupons" ON public.coupons FOR DELETE TO public USING (true);