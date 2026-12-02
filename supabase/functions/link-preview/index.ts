// Looks up the picture and title for a link someone pastes on their inspiration board
// (a Pinterest pin, an Instagram post, a blog recipe...). Browsers can't read other sites
// directly, so the app asks this function, which fetches the page and reads its preview tags.
// Deployed to Supabase as the "link-preview" Edge Function. Needs no secrets.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

// Only public web addresses: no IP numbers, no local or internal names.
function safeUrl(raw: string): URL | null {
  let u: URL;
  try { u = new URL(raw); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (u.username || u.password || (u.port && u.port !== "80" && u.port !== "443")) return null;
  const h = u.hostname.toLowerCase();
  if (!h.includes(".") || /^[\d.]+$/.test(h) || h.includes(":") || /(^|\.)(localhost|local|internal|supabase\.co|supabase\.net)$/.test(h)) return null;
  return u;
}

function decode(s: string) {
  return s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}
function meta(html: string, names: string[]) {
  for (const n of names) {
    const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*content=["']([^"']+)["']`, "i");
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${n}["']`, "i");
    const m = html.match(re1) || html.match(re2);
    if (m) return decode(m[1]).trim();
  }
  return "";
}

async function fetchPage(start: URL) {
  let url = start;
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(6000),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; BoardCraftPreview/1.0; +https://boardcraft-ten.vercel.app)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (r.status >= 300 && r.status < 400 && r.headers.get("location")) {
      const next = safeUrl(new URL(r.headers.get("location")!, url).toString());
      await r.body?.cancel();
      if (!next) return null;
      url = next;
      continue;
    }
    if (!r.ok || !(r.headers.get("content-type") || "").includes("html")) { await r.body?.cancel(); return { url, html: "" }; }
    // Read at most ~600 KB; preview tags are near the top.
    const reader = r.body!.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (size < 600_000) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.length;
    }
    reader.cancel().catch(() => {});
    const all = new Uint8Array(size);
    let o = 0;
    for (const c of chunks) { all.set(c.subarray(0, Math.min(c.length, size - o)), o); o += c.length; if (o >= size) break; }
    return { url, html: new TextDecoder().decode(all) };
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let body: any = {};
  try { body = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  const start = safeUrl(String(body.url || "").trim().slice(0, 2000));
  if (!start) return json({ error: "bad_url" }, 400);

  try {
    const page = await fetchPage(start);
    if (!page) return json({ error: "bad_url" }, 400);
    const { url, html } = page;
    let image = meta(html, ["og:image:secure_url", "og:image", "twitter:image", "twitter:image:src"]);
    if (image) {
      try { image = new URL(image, url).toString(); } catch { image = ""; }
      if (!/^https?:\/\//.test(image)) image = "";
    }
    let title = meta(html, ["og:title", "twitter:title"]);
    if (!title) {
      const t = html.match(/<title[^>]*>([^<]{1,300})<\/title>/i);
      if (t) title = decode(t[1]).trim();
    }
    const site = meta(html, ["og:site_name"]) || url.hostname.replace(/^www\./, "");
    return json({
      url: url.toString(),
      image: image.slice(0, 1000),
      title: title.replace(/\s+/g, " ").slice(0, 140),
      site: site.slice(0, 60),
    });
  } catch (e) {
    console.error("preview failed", String(e).slice(0, 200));
    return json({ url: start.toString(), image: "", title: "", site: start.hostname.replace(/^www\./, "") });
  }
});
