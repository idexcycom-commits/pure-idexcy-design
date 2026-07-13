/**
 * IDEXCY auth-proxy — Cloudflare Worker
 * Deploy: `npx wrangler deploy` (from the /worker directory)
 */

const API_BASE = "https://d1-server.idexcy-com.workers.dev/api";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Max-Age": "86400",
};

type AuthAction = "login" | "register";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

export default {
  async fetch(req: Request): Promise<Response> {
    if (req.method === "OPTIONS") {
      return new Response("ok", { headers: corsHeaders });
    }

    if (req.method !== "POST") {
      return json({ ok: false, error: "Method not allowed" });
    }

    try {
      const body = (await req.json().catch(() => null)) as
        | { action?: AuthAction; name?: string; email?: string; password?: string }
        | null;

      const action = body?.action;
      if (action !== "login" && action !== "register") {
        return json({ ok: false, error: "Invalid auth action" });
      }

      const payload =
        action === "register"
          ? { name: body?.name, email: body?.email, password: body?.password }
          : { email: body?.email, password: body?.password };

      const upstream = await fetch(`${API_BASE}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await upstream.text();
      let data: any = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { message: text };
      }

      if (!upstream.ok) {
        return json({
          ok: false,
          error: data?.error || data?.message || `Request failed (${upstream.status})`,
        });
      }

      return json({ ok: true, data });
    } catch (error) {
      return json({
        ok: false,
        error: error instanceof Error ? error.message : "Authentication failed",
      });
    }
  },
};
