// The sign-up's rules, apart from where it is kept, so they can be tried without a server (Tests/site_signup.test.mjs
// in the apps' repository). One person is one small private file per list; signing up twice changes nothing.
import { createHash } from "node:crypto";

const LISTS = { stick: [""], test: ["iphone", "android"] };
const say = (status, body) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const file = (list, email) => `${list}/${createHash("sha256").update(email).digest("hex")}.json`;

const originHost = (raw) => {
  if (!raw) return null;
  try { return new URL(raw).host; } catch { return null; }
};

export async function signup(request, store, now = new Date()) {
  const host = originHost(request.headers.get("origin"));
  if (!host || host !== new URL(request.url).host) return say(403, { error: "Open handspan.io and try again." });
  if (Number(request.headers.get("content-length") ?? 0) > 2000) return say(413, { error: "That is too long." });
  const form = await request.formData().catch(() => null);
  const get = (name) => String(form?.get(name) ?? "").trim();
  if (get("website")) return say(200, { ok: true }); // a field people can't see: only programs fill it in
  const email = get("email").toLowerCase();
  if (email.length > 254 || !/^[^\s@<>"]+@[^\s@<>".]+(\.[^\s@<>".]+)+$/.test(email)) {
    return say(400, { error: "Check the email address." });
  }
  if (get("remove")) {
    await store.del(Object.keys(LISTS).map((list) => file(list, email)));
    return say(200, { ok: true });
  }
  const list = get("list"), phone = get("phone");
  if (!Object.hasOwn(LISTS, list)) return say(400, { error: "Choose a list." });
  if (!LISTS[list].includes(phone)) return say(400, { error: "Choose iPhone or Android." });
  await store.put(file(list, email), JSON.stringify({ email, list, phone, at: now.toISOString() }),
    { access: "private", allowOverwrite: true, contentType: "application/json" });
  return say(200, { ok: true });
}
