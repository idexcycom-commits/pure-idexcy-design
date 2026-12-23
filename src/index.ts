export interface Env {
  IMAGES: R2Bucket;
  ASSETS: Fetcher;
  API: Fetcher;
  RAZORPAY_KEY_ID: string;
  RAZORPAY_KEY_SECRET: string;
}

const reply = (body: unknown, status = 200) => Response.json(body, { status });

async function createOrder(request: Request, env: Env) {
  const { amount, currency = "INR", receipt, notes } = await request.json() as any;
  if (typeof amount !== "number" || amount <= 0) return reply({ error: "Invalid amount" }, 400);
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`)}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: Math.round(amount * 100),
      currency,
      receipt: receipt ?? `rcpt_${Date.now()}`,
      notes: notes ?? {},
    }),
  });
  if (!res.ok) return reply({ error: "Razorpay error" }, res.status);
  return reply({ order: await res.json(), keyId: env.RAZORPAY_KEY_ID });
}

async function verifyPayment(request: Request, env: Env) {
  const b = await request.json() as any;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(env.RAZORPAY_KEY_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode(`${b.razorpay_order_id}|${b.razorpay_payment_id}`));
  const hex = [...new Uint8Array(mac)].map((x) => x.toString(16).padStart(2, "0")).join("");
  const valid = hex === b.razorpay_signature;
  return reply({ valid }, valid ? 200 : 400);
}

const IMAGE_PREFIX = "BLOGS/";

function contentTypeFor(key: string): string {
  const ext = key.split(".").pop()?.toLowerCase();

  switch (ext) {
    case "avif": return "image/avif";
    case "webp": return "image/webp";
    case "png": return "image/png";
    case "jpg":
    case "jpeg": return "image/jpeg";
    case "gif": return "image/gif";
    case "svg": return "image/svg+xml";
    case "ico": return "image/x-icon";
    default: return "application/octet-stream";
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/api/razorpay/create-order") {
      return createOrder(request, env);
    }
    if (request.method === "POST" && url.pathname === "/api/razorpay/verify") {
      return verifyPayment(request, env);
    }
    if (url.pathname.startsWith("/api/")) return env.API.fetch(request);

    if (url.pathname.startsWith("/BLOGS/")) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
      }
      const key = url.pathname.slice(1);
      if (!key.startsWith(IMAGE_PREFIX)) return new Response("Not Found", { status: 404 });
      const object = await env.IMAGES.get(key);
      if (!object) return new Response("Not Found", { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
      const headers = new Headers();
      object.writeHttpMetadata(headers);
      headers.set("ETag", object.httpEtag);
      headers.set("Content-Type", object.httpMetadata?.contentType || contentTypeFor(key));
      headers.set("Cache-Control", "public, max-age=31536000, immutable");
      if (request.method === "HEAD") return new Response(null, { status: 200, headers });
      return new Response(object.body, { status: 200, headers });
    }
    return env.ASSETS.fetch(request);
  },
};
