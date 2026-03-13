import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface DbSubService {
  id: string;
  service_id: string;
  name: string;
  price: number;
  price_label: string;
  description: string;
  image_url: string | null;
  rating: number | null;
  review_count: string | null;
}

export interface DbService {
  id: string;
  slug: string;
  name: string;
  icon: string;
  starting_price: string;
  description: string;
  image_url: string | null;
  subServices: DbSubService[];
}

export function useServices() {
  const [services, setServices] = useState<DbService[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchServices = async () => {
    setLoading(true);
    const [sRes, subRes] = await Promise.all([
      supabase.from("admin_services").select("*").order("created_at"),
      supabase.from("admin_sub_services").select("*").order("created_at"),
    ]);
    const svcList = (sRes.data || []) as any[];
    const subList = (subRes.data || []) as any[];

    const mapped: DbService[] = svcList.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      icon: s.icon,
      starting_price: s.starting_price,
      description: s.description,
      image_url: s.image_url,
      subServices: subList
        .filter((sub) => sub.service_id === s.id)
        .map((sub) => ({
          id: sub.id,
          service_id: sub.service_id,
          name: sub.name,
          price: sub.price,
          price_label: sub.price_label,
          description: sub.description,
          image_url: sub.image_url,
          rating: sub.rating,
          review_count: sub.review_count,
        })),
    }));
    setServices(mapped);
    setLoading(false);
  };

  useEffect(() => { fetchServices(); }, []);

  return { services, loading, refetch: fetchServices };
}
