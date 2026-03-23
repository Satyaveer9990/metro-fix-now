
CREATE TABLE public.vendor_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL UNIQUE,
  password text NOT NULL,
  city text NOT NULL DEFAULT '',
  skill text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.vendor_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read vendors" ON public.vendor_accounts FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert vendors" ON public.vendor_accounts FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can update vendors" ON public.vendor_accounts FOR UPDATE TO public USING (true);
CREATE POLICY "Anyone can delete vendors" ON public.vendor_accounts FOR DELETE TO public USING (true);

CREATE TABLE public.vendor_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid REFERENCES public.vendor_accounts(id) ON DELETE CASCADE NOT NULL,
  booking_id uuid REFERENCES public.bookings(id) ON DELETE CASCADE,
  lat double precision NOT NULL DEFAULT 0,
  lng double precision NOT NULL DEFAULT 0,
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.vendor_locations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read vendor_locations" ON public.vendor_locations FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert vendor_locations" ON public.vendor_locations FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can update vendor_locations" ON public.vendor_locations FOR UPDATE TO public USING (true);
CREATE POLICY "Anyone can delete vendor_locations" ON public.vendor_locations FOR DELETE TO public USING (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.vendor_locations;
