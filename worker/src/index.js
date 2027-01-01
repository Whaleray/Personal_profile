/**
 * Cloudflare Worker: Global "Send a Signal" Counter for Whaleray Personal Homepage
 * Free tier: 100,000 requests/day with Cloudflare KV.
 */

const ALLOWED_ORIGINS = [
  "https://whaleray.github.io",
  "http://localhost:3000",
  "http://localhost:3005",
];

function corsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : "https://whaleray.github.io";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "Vary": "Origin",
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    const key = "global_signal_count";

    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/signal")) {
      const raw = await env.SIGNALS_KV.get(key);
      const count = Number.parseInt(raw || "0", 10) || 0;
      return new Response(JSON.stringify({ count }), { status: 200, headers });
    }

    if (request.method === "POST" && (url.pathname === "/hit" || url.pathname === "/signal")) {
      if (!ALLOWED_ORIGINS.includes(origin)) {
        return new Response(JSON.stringify({ error: "Forbidden origin" }), { status: 403, headers });
      }
      // shortcut: KV get+put is non-atomic under high concurrency; upgrade to Durable Objects if traffic grows.
      const raw = await env.SIGNALS_KV.get(key);
      const next = (Number.parseInt(raw || "0", 10) || 0) + 1;
      await env.SIGNALS_KV.put(key, String(next));
      return new Response(JSON.stringify({ count: next }), { status: 200, headers });
    }

    return new Response(JSON.stringify({ error: "Not Found" }), { status: 404, headers });
  },
};
