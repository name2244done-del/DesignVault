import { createClient } from "jsr:@supabase/supabase-js@2.120.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) return json(500, { error: "server_not_configured" });

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    const body = await req.json();
    const designId = typeof body.designId === "string" ? body.designId : "";
    const visitorId = typeof body.visitorId === "string" ? body.visitorId : "";
    if (!designId) return json(400, { error: "design_required" });

    const { data: design, error: designError } = await admin
      .from("designs")
      .select("id, title, download_path, access_tier, status")
      .eq("id", designId)
      .eq("status", "published")
      .maybeSingle();

    if (designError || !design) return json(404, { error: "design_not_found" });
    if (!design.download_path) return json(404, { error: "download_not_available" });

    const authHeader = req.headers.get("Authorization") ?? "";
    const suppliedCredential = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const token = suppliedCredential.startsWith("eyJ") ? suppliedCredential : "";
    let userId: string | null = null;

    if (token) {
      const { data, error } = await admin.auth.getUser(token);
      if (error || !data.user) return json(401, { error: "invalid_session" });
      userId = data.user.id;
    }

    if (!userId) {
      if (design.access_tier === "premium") {
        return json(401, { error: "login_required", message: "Sign in and subscribe to download this design." });
      }
      if (!visitorId || visitorId.length > 80) return json(400, { error: "visitor_id_required" });

      const { count, error: countError } = await admin
        .from("guest_download_events")
        .select("id", { count: "exact", head: true })
        .eq("visitor_id", visitorId);
      if (countError) return json(500, { error: "download_check_failed" });
      if ((count ?? 0) >= 3) {
        return json(401, { error: "login_required", message: "Your 3 guest downloads are used. Sign in to continue." });
      }

      const { data: signed, error: signedError } = await admin.storage
        .from("design-downloads").createSignedUrl(design.download_path, 60);
      if (signedError || !signed?.signedUrl) return json(403, { error: "download_unavailable" });

      const { error: insertError } = await admin.from("guest_download_events").insert({
        visitor_id: visitorId, design_id: design.id,
      });
      if (insertError) return json(500, { error: "download_record_failed" });
      return json(200, { url: signed.signedUrl, remaining: Math.max(0, 2 - (count ?? 0)) });
    }

    const now = new Date().toISOString();
    const [{ data: profile }, { data: activeSubscription }] = await Promise.all([
      admin.from("profiles").select("role").eq("id", userId).maybeSingle(),
      admin.from("subscriptions").select("id")
        .eq("user_id", userId).eq("status", "active")
        .lte("starts_at", now).gt("ends_at", now).limit(1).maybeSingle(),
    ]);

    const isAdmin = profile?.role === "admin";
    const isPremium = Boolean(activeSubscription);
    if (design.access_tier === "premium" && !isPremium && !isAdmin) {
      return json(403, { error: "subscription_required", message: "An active subscription is required for this design." });
    }

    if (!isAdmin && !isPremium) {
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      const [{ count }, { data: setting }] = await Promise.all([
        admin.from("download_events").select("id", { count: "exact", head: true })
          .eq("user_id", userId).gte("downloaded_at", monthStart.toISOString()),
        admin.from("site_settings").select("value")
          .eq("key", "free_account_download_limit").maybeSingle(),
      ]);
      const rawLimit = Number((setting?.value as { limit?: number } | null)?.limit ?? 5);
      const limit = Number.isFinite(rawLimit) ? Math.max(0, Math.floor(rawLimit)) : 5;
      if ((count ?? 0) >= limit) {
        return json(403, { error: "free_limit_reached", limit, message: "Your free monthly download limit has been reached." });
      }
    }

    const { data: signed, error: signedError } = await admin.storage
      .from("design-downloads").createSignedUrl(design.download_path, 60);
    if (signedError || !signed?.signedUrl) return json(403, { error: "download_unavailable" });

    if (!isAdmin) {
      const { error: insertError } = await admin.from("download_events").insert({
        user_id: userId, design_id: design.id,
      });
      if (insertError) return json(500, { error: "download_record_failed" });
    }
    return json(200, { url: signed.signedUrl, unlimited: isPremium || isAdmin });
  } catch {
    return json(400, { error: "invalid_request" });
  }
});
