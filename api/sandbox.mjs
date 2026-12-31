// Ephemeral 60-second same-origin SDP signaling for the optional local-Wi-Fi browser sandbox (/try/).
// Uses Upstash/Vercel KV REST when configured, falls back to private Vercel Blob when configured,
// and returns 200 {"open":false} cleanly when no storage backend is connected yet.
import { del, get, put } from "@vercel/blob";
import { sandboxGet, sandboxPost } from "./_sandbox.mjs";

const kvUrl = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const kvToken = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const hasKv = () => Boolean(kvUrl() && kvToken());
const hasBlob = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

function makeStore() {
  if (hasKv()) {
    const base = kvUrl().replace(/\/+$/, "");
    const headers = { Authorization: `Bearer ${kvToken()}`, "Content-Type": "application/json" };
    const cmd = async (...args) => {
      const r = await fetch(base, { method: "POST", headers, body: JSON.stringify(args) });
      if (!r.ok) throw new Error(`kv_${r.status}`);
      return (await r.json())?.result ?? null;
    };
    return {
      get: (k) => cmd("GET", k),
      put: (k, v, ttlSec) => cmd("SET", k, v, "EX", ttlSec),
      del: (k) => cmd("DEL", k)
    };
  }
  if (hasBlob()) {
    return {
      get: async (k) => {
        const res = await get(k, { access: "private", useCache: false }).catch(() => null);
        if (!res || res.statusCode !== 200 || !res.stream) return null;
        return await new Response(res.stream).text();
      },
      put: async (k, v) => {
        await put(k, v, {
          access: "private",
          allowOverwrite: true,
          addRandomSuffix: false,
          ttlDays: 1,
          contentType: "application/json"
        });
      },
      del: async (k) => { await del(k).catch(() => {}); }
    };
  }
  return null;
}

export async function GET(request) {
  const store = makeStore();
  if (!store) return Response.json({ open: false }, { status: 200, headers: { "Cache-Control": "no-store" } });
  try {
    return await sandboxGet(request, store);
  } catch (err) {
    console.error("sandbox get failed:", err?.name);
    return Response.json({ error: "Pairing unavailable." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}

export async function POST(request) {
  const store = makeStore();
  if (!store) return Response.json({ error: "Sandbox pairing isn't open yet." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  try {
    return await sandboxPost(request, store);
  } catch (err) {
    console.error("sandbox post failed:", err?.name);
    return Response.json({ error: "Pairing failed." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
