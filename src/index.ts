export interface Env {
  IMAGES: R2Bucket;
  ASSETS: Fetcher;
}

const IMAGE_PREFIX = "BLOGS/";

function contentTypeFor(key: string): string {
  const ext = key.split(".").pop()?.toLowerCase();

  switch (ext) {
    case "avif":
      return "image/avif";
    case "webp":
      return "image/webp";
    case "png":
      return "image/png";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "gif":
      return "image/gif";
    case "svg":
      return "image/svg+xml";
    case "ico":
      return "image/x-icon";
    default:
      return "application/octet-stream";
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // R2 is the source of truth for /BLOGS/*.
    if (url.pathname.startsWith("/BLOGS/")) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method Not Allowed", {
          status: 405,
          headers: {
            Allow: "GET, HEAD",
          },
        });
      }

      // URL paths are normalized into R2 object keys without the leading slash.
      const key = url.pathname.slice(1);

      if (!key.startsWith(IMAGE_PREFIX)) {
        return new Response("Not Found", { status: 404 });
      }

      const object = await env.IMAGES.get(key);

      if (!object) {
        return new Response("Not Found", {
          status: 404,
          headers: {
            "Cache-Control": "public, max-age=60",
          },
        });
      }

      const headers = new Headers();
      object.writeHttpMetadata(headers);
      headers.set("ETag", object.httpEtag);
      headers.set(
        "Content-Type",
        object.httpMetadata?.contentType || contentTypeFor(key),
      );
      headers.set(
        "Cache-Control",
        "public, max-age=31536000, immutable",
      );

      if (request.method === "HEAD") {
        return new Response(null, {
          status: 200,
          headers,
        });
      }

      return new Response(object.body, {
        status: 200,
        headers,
      });
    }

    // All non-R2 routes continue to use the existing React SPA/static-assets
    // configuration, including the configured SPA fallback.
    return env.ASSETS.fetch(request);
  },
};
