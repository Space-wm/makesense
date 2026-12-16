/*
 * Make sense · Higgsfield relay (Cloudflare Worker)
 *
 * The Make sense website runs only in the browser. Higgsfield's MCP server
 * (https://mcp.higgsfield.ai/mcp) does not accept requests from other
 * websites (CORS), so the page cannot call it directly. This Worker only
 * passes requests through:
 *
 *   POST /oauth/register   -> mcp.higgsfield.ai/oauth2/register  (one-time app registration)
 *   POST /oauth/token      -> mcp.higgsfield.ai/oauth2/token     (sign-in code / refresh -> token)
 *   POST|GET|DELETE /mcp   -> mcp.higgsfield.ai/mcp              (tool calls, with the user's own token)
 *   GET  /file?url=...     -> a Higgsfield result file, so the page can show a preview
 *   PUT  /upload?url=...   -> a Higgsfield presigned upload URL, so the page can send a photo
 *
 * It keeps nothing: no tokens, no logs, no storage. Each user signs in with
 * their own Higgsfield account and pays with their own credits.
 *
 * Settings (wrangler.toml [vars]):
 *   ALLOWED_ORIGINS  comma-separated sites that may use this relay
 *                    (default: https://space-wm.github.io)
 */

const UPSTREAM = "https://mcp.higgsfield.ai";
const DEFAULT_ORIGINS = "https://space-wm.github.io";
/* hosts that /file and /upload may reach (Higgsfield storage and CDNs) */
const FILE_HOSTS = [/(^|\.)higgsfield\.ai$/i, /\.cloudfront\.net$/i, /\.amazonaws\.com$/i, /\.r2\.cloudflarestorage\.com$/i, /\.r2\.dev$/i];
const MAX_UPLOAD = 30 * 1024 * 1024;

function allowedOrigin(req, env) {
  const origin = req.headers.get("Origin") || "";
  const list = String(env.ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(",").map(s => s.trim()).filter(Boolean);
  return list.includes(origin) ? origin : "";
}

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID, X-Upload-Headers",
    "Access-Control-Expose-Headers": "Mcp-Session-Id, WWW-Authenticate, Content-Type",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin",
  };
}

function json(status, body, origin) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...cors(origin) } });
}

function pick(req, names) {
  const h = new Headers();
  for (const n of names) { const v = req.headers.get(n); if (v) h.set(n, v); }
  return h;
}

function fileUrl(u) {
  let url;
  try { url = new URL(u || ""); } catch (e) { return null; }
  if (url.protocol !== "https:" || !FILE_HOSTS.some(re => re.test(url.hostname))) return null;
  return url;
}

async function relay(upstreamReq, origin) {
  const r = await fetch(upstreamReq);
  const h = new Headers(cors(origin));
  for (const n of ["Content-Type", "Mcp-Session-Id", "WWW-Authenticate", "Cache-Control"]) {
    const v = r.headers.get(n); if (v) h.set(n, v);
  }
  return new Response(r.body, { status: r.status, headers: h });
}

export default {
  async fetch(req, env) {
    env = env || {};
    const origin = allowedOrigin(req, env);
    if (!origin) return new Response("This relay only serves the Make sense website.", { status: 403 });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });

    const url = new URL(req.url);
    const base = env.UPSTREAM || UPSTREAM; /* UPSTREAM override is for local tests only */
    try {
      if (url.pathname === "/" || url.pathname === "/health") return json(200, { ok: true, relay: "makesense-higgsfield" }, origin);

      if (url.pathname === "/oauth/register" && req.method === "POST") {
        return relay(new Request(base + "/oauth2/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: await req.text() }), origin);
      }
      if (url.pathname === "/oauth/token" && req.method === "POST") {
        return relay(new Request(base + "/oauth2/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" }, body: await req.text() }), origin);
      }
      if (url.pathname === "/mcp" && ["POST", "GET", "DELETE"].includes(req.method)) {
        const h = pick(req, ["Authorization", "Content-Type", "Accept", "Mcp-Session-Id", "Mcp-Protocol-Version", "Last-Event-ID"]);
        return relay(new Request(base + "/mcp", { method: req.method, headers: h, body: req.method === "POST" ? await req.text() : undefined }), origin);
      }
      if (url.pathname === "/file" && req.method === "GET") {
        const f = fileUrl(url.searchParams.get("url"));
        if (!f) return json(400, { error: "file host not allowed" }, origin);
        return relay(new Request(f.toString(), { method: "GET" }), origin);
      }
      if (url.pathname === "/upload" && req.method === "PUT") {
        const f = fileUrl(url.searchParams.get("url"));
        if (!f) return json(400, { error: "upload host not allowed" }, origin);
        const body = await req.arrayBuffer();
        if (body.byteLength > MAX_UPLOAD) return json(413, { error: "file too large" }, origin);
        const h = new Headers();
        if (req.headers.get("Content-Type")) h.set("Content-Type", req.headers.get("Content-Type"));
        /* extra headers the presigned URL requires (e.g. x-amz-tagging), sent as JSON */
        try {
          const extra = JSON.parse(req.headers.get("X-Upload-Headers") || "{}");
          for (const [k, v] of Object.entries(extra)) if (/^(content-type|x-amz-[a-z0-9-]+|cache-control)$/i.test(k)) h.set(k, String(v));
        } catch (e) {}
        return relay(new Request(f.toString(), { method: "PUT", headers: h, body }), origin);
      }
      return json(404, { error: "not found" }, origin);
    } catch (e) {
      return json(502, { error: "relay failed", detail: String(e && e.message || e).slice(0, 200) }, origin);
    }
  },
};
