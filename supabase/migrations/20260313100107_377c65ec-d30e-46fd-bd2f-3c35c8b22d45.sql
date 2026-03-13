-- Create bookings table
CREATE TABLE public.bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  service_type TEXT NOT NULL,
  service_name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  booking_date DATE NOT NULL,
  booking_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Assigned', 'Completed')),
  technician_name TEXT,
  payment_method TEXT DEFAULT 'cash',
  price NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create technicians table
CREATE TABLE public.technicians (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  skill TEXT NOT NULL,
  city TEXT NOT NULL,
  experience TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create services price overrides table (for admin price editing)
CREATE TABLE public.service_prices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  service_id TEXT NOT NULL,
  sub_service_id TEXT NOT NULL,
  price NUMERIC NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(service_id, sub_service_id)
);

-- Enable RLS on all tables
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technicians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_prices ENABLE ROW LEVEL SECURITY;

-- Bookings: public access for now (no auth yet)
CREATE POLICY "Anyone can create bookings" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can read bookings" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "Anyone can update bookings" ON public.bookings FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete bookings" ON public.bookings FOR DELETE USING (true);

-- Technicians: public access
CREATE POLICY "Anyone can read technicians" ON public.technicians FOR SELECT USING (true);
CREATE POLICY "Anyone can insert technicians" ON public.technicians FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update technicians" ON public.technicians FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete technicians" ON public.technicians FOR DELETE USING (true);

-- Service prices: public access
CREATE POLICY "Anyone can read service prices" ON public.service_prices FOR SELECT USING (true);
CREATE POLICY "Anyone can upsert service prices" ON public.service_prices FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update service prices" ON public.service_prices FOR UPDATE USING (true);

-- Seed default technicians
INSERT INTO public.technicians (name, phone, skill, city, experience) VALUES
  ('Manoj Kumar', '9876543210', 'AC', 'Delhi', '5 years'),
  ('Suresh Yadav', '9876543211', 'Plumber', 'Noida', '3 years'),
  ('Ravi Singh', '9876543212', 'Electrician', 'Gurgaon', '7 years'),
  ('Amit Verma', '9876543213', 'Geyser', 'Ghaziabad', '4 years'),
  ('Deepak Sharma', '9876543214', 'AC', 'Faridabad', '6 years');

-- Timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_service_prices_updated_at BEFORE UPDATE ON public.service_prices FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();