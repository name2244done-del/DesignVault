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

async function hmacHex(secret: string, value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(signature), b => b.toString(16).padStart(2, "0")).join("");
}

async function guestIdentity(req: Request, secret: string): Promise<string | null> {
  // Supabase's Cloudflare ingress overwrites this header with the connecting IP.
  const clientIp = req.headers.get("cf-connecting-ip")?.trim();
  if (!clientIp) return null;
  const userAgent = req.headers.get("user-agent") ?? "unknown";
  const hex = await hmacHex(secret, `${clientIp}\n${userAgent}`);
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-4${hex.slice(13,16)}-a${hex.slice(17,20)}-${hex.slice(20,32)}`;
}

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
    if (!designId) return json(400, { error: "design_required" });

    const { data: design, error: designError } = await admin
      .from("designs")
      .select("id, download_path, access_tier, status")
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
    } else if (suppliedCredential.startsWith("eyJ")) {
      return json(401, { error: "invalid_session" });
    }

    if (!userId) {
      if (design.access_tier === "premium") {
        return json(401, { error: "login_required", message: "Sign in and subscribe to download this design." });
      }

      const visitorId = await guestIdentity(req, serviceRoleKey);
      if (!visitorId) return json(503, { error: "guest_quota_unavailable", message: "Guest downloads are temporarily unavailable. Please sign in." });

      const { data: signed, error: signedError } = await admin.storage
        .from("design-downloads").createSignedUrl(design.download_path, 60);
      if (signedError || !signed?.signedUrl) return json(403, { error: "download_unavailable" });

      const { data: quota, error: quotaError } = await admin.rpc("consume_guest_download_quota", {
        p_visitor_id: visitorId,
        p_design_id: design.id,
        p_limit: 3,
      });
      if (quotaError) return json(500, { error: "download_check_failed" });
      const result = Array.isArray(quota) ? quota[0] : quota;
      if (!result?.allowed) {
        return json(401, { error: "login_required", message: "Your 3 guest downloads are used. Sign in to continue." });
      }
      return json(200, { url: signed.signedUrl, remaining: result.remaining });
    }

    const [{ data: profile, error: profileError }, { data: activeSubscription, error: subscriptionError }] = await Promise.all([
      admin.from("profiles").select("role").eq("id", userId).maybeSingle(),
      admin.from("subscriptions").select("id")
        .eq("user_id", userId).eq("status", "active")
        .lte("starts_at", new Date().toISOString()).gt("ends_at", new Date().toISOString()).limit(1).maybeSingle(),
    ]);
    if (profileError || subscriptionError) return json(500, { error: "access_check_failed" });
    if (!profile) return json(403, { error: "profile_not_found" });

    const isAdmin = profile.role === "admin";
    const isPremium = Boolean(activeSubscription);
    if (design.access_tier === "premium" && !isPremium && !isAdmin) {
      return json(403, { error: "subscription_required", message: "An active subscription is required for this design." });
    }

    const { data: signed, error: signedError } = await admin.storage
      .from("design-downloads").createSignedUrl(design.download_path, 60);
    if (signedError || !signed?.signedUrl) return json(403, { error: "download_unavailable" });

    if (!isAdmin && !isPremium) {
      const { data: setting, error: settingError } = await admin.from("site_settings")
        .select("value").eq("key", "free_account_download_limit").maybeSingle();
      if (settingError) return json(500, { error: "download_setting_unavailable" });
      const rawLimit = Number((setting?.value as { limit?: number } | null)?.limit ?? 5);
      const limit = Number.isFinite(rawLimit) ? Math.max(0, Math.floor(rawLimit)) : 5;

      const { data: quota, error: quotaError } = await admin.rpc("consume_account_download_quota", {
        p_user_id: userId,
        p_design_id: design.id,
        p_limit: limit,
      });
      if (quotaError) return json(500, { error: "download_check_failed" });
      const result = Array.isArray(quota) ? quota[0] : quota;
      if (!result?.allowed) {
        return json(403, { error: "free_limit_reached", limit, message: "Your free monthly download limit has been reached." });
      }
    }
    return json(200, { url: signed.signedUrl, unlimited: isPremium || isAdmin });
  } catch {
    return json(400, { error: "invalid_request" });
  }
});
