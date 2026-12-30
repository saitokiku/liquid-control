// POST: join a list or leave them all. GET: is the list there yet? The pages show their form only when it is.
import { del, put } from "@vercel/blob";
import { signup } from "./_signup.mjs";

const ready = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

export const GET = () =>
  ready()
    ? new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } })
    : Response.json({ open: false }, { status: 200, headers: { "Cache-Control": "no-store" } });

export async function POST(request) {
  if (!ready()) return Response.json({ error: "Sign-up isn't open yet." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  try {
    return await signup(request, { put, del });
  } catch (error) {
    console.error("sign-up failed:", error?.name); // never the address
    return Response.json({ error: "That didn't work. Try again in a minute." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
