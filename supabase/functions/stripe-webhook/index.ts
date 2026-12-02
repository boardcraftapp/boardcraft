// Unlocks BoardCraft Extras automatically after someone pays.
// Stripe calls this when a checkout finishes; we check Stripe's signature, then add the
// buyer's email (lowercase) to extras_buyers, which is what has_extras() looks at.
// Deployed to Supabase as the "stripe-webhook" Edge Function with JWT checks off (Stripe can't send one;
// the signature check below is the protection). Needs the STRIPE_WEBHOOK_SECRET secret (starts with whsec_).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const TOLERANCE_SECONDS = 300;

function hex(buf: ArrayBuffer) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function validSignature(payload: string, header: string, secret: string) {
  const parts = header.split(",").map((p) => p.trim().split("="));
  const t = parts.find((p) => p[0] === "t")?.[1];
  const sigs = parts.filter((p) => p[0] === "v1").map((p) => p[1]);
  if (!t || !sigs.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > TOLERANCE_SECONDS) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(t + "." + payload)));
  return sigs.some((s) => safeEqual(s, mac));
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("method", { status: 405 });
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!secret) return new Response("not set up", { status: 503 });
  const payload = await req.text();
  if (!(await validSignature(payload, req.headers.get("stripe-signature") || "", secret))) {
    return new Response("bad signature", { status: 400 });
  }
  let event: any;
  try { event = JSON.parse(payload); } catch { return new Response("bad json", { status: 400 }); }

  const types = ["checkout.session.completed", "checkout.session.async_payment_succeeded"];
  if (!types.includes(event.type)) return new Response("ignored", { status: 200 });
  const s = event.data?.object || {};
  // "no_payment_required" covers a 100% discount code.
  if (s.payment_status !== "paid" && s.payment_status !== "no_payment_required") return new Response("not paid yet", { status: 200 });
  const email = String(s.customer_details?.email || s.customer_email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("paid checkout without a usable email", s.id);
    return new Response("no email", { status: 200 });
  }

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error } = await admin.from("extras_buyers").upsert(
    { email, note: "Stripe " + String(s.id || "").slice(0, 80) },
    { onConflict: "email", ignoreDuplicates: true },
  );
  if (error) {
    console.error("could not save buyer", error.message);
    return new Response("db error", { status: 500 }); // Stripe retries
  }
  return new Response("ok", { status: 200 });
});
