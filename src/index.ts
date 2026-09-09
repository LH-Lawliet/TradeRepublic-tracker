import { serve } from "bun";
import index from "./index.html";

/** Hosts the browser cannot call directly (CORS). Fetched only by this local process. */
const PROXY_ALLOWED_HOSTS = new Set([
  "www.tradegate.de",
  "query1.finance.yahoo.com",
  "query2.finance.yahoo.com",
]);

async function proxyExternalGet(req: Request): Promise<Response> {
  const targetParam = new URL(req.url).searchParams.get("url");
  if (!targetParam) {
    return Response.json({ error: "Missing url query parameter" }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(targetParam);
  } catch {
    return Response.json({ error: "Invalid url" }, { status: 400 });
  }

  if (target.protocol !== "https:" || !PROXY_ALLOWED_HOSTS.has(target.hostname)) {
    return Response.json({ error: "Host not allowed" }, { status: 403 });
  }

  try {
    const upstream = await fetch(target.toString(), {
      headers: {
        // Some finance endpoints are picky about User-Agent
        "User-Agent": "Mozilla/5.0 (compatible; TR-Analyzer/1.0)",
        Accept: "*/*",
      },
    });

    const headers = new Headers();
    const contentType = upstream.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    headers.set("cache-control", "no-store");

    return new Response(upstream.body, {
      status: upstream.status,
      headers,
    });
  } catch (error) {
    console.warn("Proxy fetch failed:", target.toString(), error);
    return Response.json({ error: "Upstream fetch failed" }, { status: 502 });
  }
}

const server = serve({
  routes: {
    "/api/proxy": {
      GET: proxyExternalGet,
    },

    // Serve index.html for all unmatched routes.
    "/*": index,
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
