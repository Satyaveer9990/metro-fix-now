
-- Create admin-managed services table
CREATE TABLE public.admin_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  icon text NOT NULL DEFAULT 'Wrench',
  starting_price text NOT NULL DEFAULT '₹299',
  description text NOT NULL DEFAULT '',
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create admin-managed sub-services table
CREATE TABLE public.admin_sub_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid REFERENCES public.admin_services(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  price integer NOT NULL DEFAULT 0,
  price_label text NOT NULL DEFAULT '₹0',
  description text NOT NULL DEFAULT '',
  image_url text,
  rating numeric(3,2) DEFAULT 4.77,
  review_count text DEFAULT '2M',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Disable RLS for public read access
ALTER TABLE public.admin_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sub_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read services" ON public.admin_services FOR SELECT USING (true);
CREATE POLICY "Anyone can read sub_services" ON public.admin_sub_services FOR SELECT USING (true);
CREATE POLICY "Anyone can insert services" ON public.admin_services FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update services" ON public.admin_services FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete services" ON public.admin_services FOR DELETE USING (true);
CREATE POLICY "Anyone can insert sub_services" ON public.admin_sub_services FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update sub_services" ON public.admin_sub_services FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete sub_services" ON public.admin_sub_services FOR DELETE USING (true);

-- Create storage bucket for service images
INSERT INTO storage.buckets (id, name, public) VALUES ('service-images', 'service-images', true);
CREATE POLICY "Public read service images" ON storage.objects FOR SELECT USING (bucket_id = 'service-images');
CREATE POLICY "Anyone can upload service images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'service-images');
CREATE POLICY "Anyone can update service images" ON storage.objects FOR UPDATE USING (bucket_id = 'service-images');
CREATE POLICY "Anyone can delete service images" ON storage.objects FOR DELETE USING (bucket_id = 'service-images');

-- Seed default services
INSERT INTO public.admin_services (slug, name, icon, starting_price, description) VALUES
('ac-service', 'AC Service', 'Snowflake', '₹299', 'AC repair, installation & gas refill by certified experts'),
('refrigerator-repair', 'Refrigerator Repair', 'Snowflake', '₹349', 'Expert fridge repair for all brands'),
('geyser-service', 'Geyser Service', 'Flame', '₹299', 'Geyser repair, installation & maintenance'),
('electrician', 'Electrician', 'Zap', '₹149', 'Wiring, switches, fan & light installation'),
('plumber', 'Plumber', 'Droplets', '₹149', 'Tap, pipe, toilet & drainage solutions'),
('washing-machine-repair', 'Washing Machine Repair', 'WashingMachine', '₹349', 'All brand washing machine repairs'),
('ro-water-purifier', 'RO Water Purifier', 'GlassWater', '₹399', 'RO service, filter change & repair');

-- Seed sub-services for AC
INSERT INTO public.admin_sub_services (service_id, name, price, price_label, description)
SELECT s.id, v.name, v.price, v.price_label, v.description
FROM public.admin_services s,
(VALUES
  ('Split AC Service', 299, '₹299', 'Complete split AC cleaning & gas check'),
  ('Window AC Service', 349, '₹349', 'Full window AC servicing with foam clean'),
  ('AC Gas Refill', 2200, '₹2,200+', 'R22/R32/R410A gas top-up with leak check'),
  ('AC Installation', 1499, '₹1,499+', 'Professional AC installation with piping'),
  ('AC Uninstallation', 799, '₹799', 'Safe AC removal and disconnection'),
  ('AC Repair', 399, '₹399+', 'Diagnosis and repair of all AC issues')
) AS v(name, price, price_label, description)
WHERE s.slug = 'ac-service';

-- Seed sub-services for Refrigerator
INSERT INTO public.admin_sub_services (service_id, name, price, price_label, description)
SELECT s.id, v.name, v.price, v.price_label, v.description
FROM public.admin_services s,
(VALUES
  ('Gas Refill', 2500, '₹2,500+', 'Refrigerant gas top-up'),
  ('Compressor Repair', 3500, '₹3,500+', 'Compressor diagnosis & repair'),
  ('General Repair', 349, '₹349+', 'Troubleshooting & general repair')
) AS v(name, price, price_label, description)
WHERE s.slug = 'refrigerator-repair';

-- Seed sub-services for Geyser
INSERT INTO public.admin_sub_services (service_id, name, price, price_label, description)
SELECT s.id, v.name, v.price, v.price_label, v.description
FROM public.admin_services s,
(VALUES
  ('Geyser Repair', 299, '₹299+', 'Fix leakage, heating issues'),
  ('Geyser Installation', 499, '₹499+', 'New geyser installation'),
  ('Geyser Uninstallation', 299, '₹299', 'Safe removal')
) AS v(name, price, price_label, description)
WHERE s.slug = 'geyser-service';

-- Seed sub-services for Electrician
INSERT INTO public.admin_sub_services (service_id, name, price, price_label, description)
SELECT s.id, v.name, v.price, v.price_label, v.description
FROM public.admin_services s,
(VALUES
  ('Fan Installation', 249, '₹249', 'Ceiling/exhaust fan installation'),
  ('Switchboard Repair', 149, '₹149+', 'Switch & socket repair'),
  ('Wiring Work', 299, '₹299+', 'New wiring & rewiring'),
  ('MCB/Fuse Repair', 199, '₹199+', 'MCB tripping & fuse issues')
) AS v(name, price, price_label, description)
WHERE s.slug = 'electrician';

-- Seed sub-services for Plumber
INSERT INTO public.admin_sub_services (service_id, name, price, price_label, description)
SELECT s.id, v.name, v.price, v.price_label, v.description
FROM public.admin_services s,
(VALUES
  ('Tap Repair/Replace', 149, '₹149+', 'Fix leaking or broken taps'),
  ('Toilet Repair', 249, '₹249+', 'Flush, seat & leakage repair'),
  ('Pipe Leakage', 199, '₹199+', 'Pipe repair & replacement'),
  ('Drainage Cleaning', 349, '₹349+', 'Blocked drain cleaning')
) AS v(name, price, price_label, description)
WHERE s.slug = 'plumber';

-- Seed sub-services for Washing Machine
INSERT INTO public.admin_sub_services (service_id, name, price, price_label, description)
SELECT s.id, v.name, v.price, v.price_label, v.description
FROM public.admin_services s,
(VALUES
  ('Drum Repair', 799, '₹799+', 'Drum noise & spin issues'),
  ('General Repair', 349, '₹349+', 'Troubleshoot & fix common issues'),
  ('Installation', 399, '₹399', 'New machine setup')
) AS v(name, price, price_label, description)
WHERE s.slug = 'washing-machine-repair';

-- Seed sub-services for RO
INSERT INTO public.admin_sub_services (service_id, name, price, price_label, description)
SELECT s.id, v.name, v.price, v.price_label, v.description
FROM public.admin_services s,
(VALUES
  ('RO Service', 399, '₹399', 'Complete RO servicing'),
  ('Filter Replacement', 599, '₹599+', 'Replace RO filters & membrane'),
  ('RO Installation', 499, '₹499+', 'New RO installation')
) AS v(name, price, price_label, description)
WHERE s.slug = 'ro-water-purifier';
