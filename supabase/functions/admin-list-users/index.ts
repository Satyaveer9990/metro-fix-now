import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-pass",
};

// Demo admin password — same as AdminLogin.tsx
const ADMIN_PASS = "admin123";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const adminPass = req.headers.get("x-admin-pass");
    if (adminPass !== ADMIN_PASS) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, serviceKey);

    // 1. Fetch all profiles
    const { data: profiles, error: pErr } = await admin
      .from("profiles")
      .select("id, user_id, full_name, email, phone, created_at")
      .order("created_at", { ascending: false });

    if (pErr) throw pErr;

    // 2. Fetch all auth users to get email confirmation, last sign-in
    const { data: authData, error: aErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
    if (aErr) throw aErr;
    const authMap = new Map(authData.users.map((u) => [u.id, u]));

    // 3. Fetch booking counts per phone
    const { data: bookings } = await admin.from("bookings").select("phone, price, status");
    const bookingStats = new Map<string, { count: number; spent: number; completed: number }>();
    bookings?.forEach((b: any) => {
      const cur = bookingStats.get(b.phone) || { count: 0, spent: 0, completed: 0 };
      cur.count += 1;
      cur.spent += Number(b.price) || 0;
      if (b.status === "Completed") cur.completed += 1;
      bookingStats.set(b.phone, cur);
    });

    const users = (profiles || []).map((p: any) => {
      const auth = authMap.get(p.user_id);
      const stats = bookingStats.get(p.phone) || { count: 0, spent: 0, completed: 0 };
      return {
        id: p.id,
        user_id: p.user_id,
        full_name: p.full_name,
        email: p.email || auth?.email || "",
        phone: p.phone,
        created_at: p.created_at,
        last_sign_in_at: auth?.last_sign_in_at || null,
        email_confirmed: !!auth?.email_confirmed_at,
        bookings_count: stats.count,
        completed_count: stats.completed,
        total_spent: stats.spent,
      };
    });

    return new Response(JSON.stringify({ users, total: users.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("admin-list-users error:", err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
