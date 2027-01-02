// Ephemeral 60-second same-origin WebRTC SDP handshake rules (separated from storage so tests run without a server).
// Only SDP offer/answer blobs pass through here; cursor/click events flow strictly peer-to-peer over local Wi-Fi.

const TOKEN_RE = /^[a-f0-9]{24,48}$/;
const ROLES = new Set(["offer", "answer"]);
const MAX_BODY_BYTES = 12000;
const TTL_MS = 60_000;

const say = (status, body) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const empty = (status = 204) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
const keyFor = (token, role) => `sandbox/${token}/${role}.json`;

const originHost = (raw) => {
  if (!raw) return null;
  try { return new URL(raw).host; } catch { return null; }
};

export async function sandboxGet(request, store, now = new Date()) {
  const url = new URL(request.url);
  const token = (url.searchParams.get("token") || "").trim();
  const role = (url.searchParams.get("role") || "").trim();
  if (!token && !role) return empty(204); // readiness probe
  if (!TOKEN_RE.test(token) || !ROLES.has(role)) {
    return say(400, { error: "Invalid pairing token." });
  }
  const key = keyFor(token, role);
  const raw = await store.get(key);
  if (!raw) return empty(204);
  let parsed;
  try { parsed = JSON.parse(raw); } catch {
    await store.del(key);
    return empty(204);
  }
  await store.del(key); // one-time read
  if (!parsed || typeof parsed.sdp !== "string" || Number(parsed.exp || 0) <= now.getTime()) {
    return empty(204);
  }
  return say(200, { sdp: parsed.sdp });
}

export async function sandboxPost(request, store, now = new Date()) {
  const host = originHost(request.headers.get("origin"));
  if (!host || host !== new URL(request.url).host) {
    return say(403, { error: "Open opencontroller.app and try again." });
  }
  const lenHeader = request.headers.get("content-length");
  if (lenHeader !== null && (!/^\d+$/.test(lenHeader) || Number(lenHeader) > MAX_BODY_BYTES)) {
    return say(413, { error: "Payload too large." });
  }
  const text = await request.text().catch(() => null);
  if (text === null || Buffer.byteLength(text, "utf8") > MAX_BODY_BYTES) {
    return say(413, { error: "Payload too large." });
  }
  let body;
  try { body = JSON.parse(text); } catch {
    return say(400, { error: "Invalid JSON." });
  }
  const token = typeof body?.token === "string" ? body.token.trim() : "";
  const role = typeof body?.role === "string" ? body.role.trim() : "";
  const sdp = typeof body?.sdp === "string" ? body.sdp : "";
  if (!TOKEN_RE.test(token) || !ROLES.has(role)) {
    return say(400, { error: "Invalid pairing token." });
  }
  if (!sdp.startsWith("v=0") || sdp.length > MAX_BODY_BYTES - 512) {
    return say(400, { error: "Invalid SDP." });
  }
  const payload = JSON.stringify({ sdp, exp: now.getTime() + TTL_MS });
  await store.put(keyFor(token, role), payload, 60);
  return say(200, { ok: true });
}
