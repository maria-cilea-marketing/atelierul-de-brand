/* Citește site-ul omului și întoarce doar ce ne trebuie pentru brand:
   culorile folosite, fonturile, logo-ul (ca imagine încorporată), telefonul și emailul.
   Rulează pe Cloudflare Pages (/api/site?u=adresa). Nu păstrează nimic: nici adresa, nici răspunsul.
   Browserul nu are voie să citească direct alt site, de aceea trece pe aici. */

const MAX_HTML = 1_500_000, MAX_CSS = 400_000, MAX_IMG = 700_000, MAX_SHEETS = 4;

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  if (origin) {
    try { if (new URL(origin).host !== url.host) return json({ ok: false, error: "origin" }, 403); }
    catch (e) { return json({ ok: false, error: "origin" }, 403); }
  }
  const target = safeUrl(url.searchParams.get("u") || "", env && env.SITE_TEST_ALLOW_LOCAL === "1");
  if (!target) return json({ ok: false, error: "url" }, 400);
  try {
    const page = await get(target, MAX_HTML, "text/html");
    if (!page) return json({ ok: false, error: "fetch" }, 502);
    const base = new URL(page.url || target.href);
    const html = page.text;
    const css = [];
    for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) css.push(m[1]);
    const inline = [...html.matchAll(/\sstyle\s*=\s*"([^"]*)"/gi)].map(m => m[1]).join(";");
    const google = new Set();
    const links = [];
    for (const tag of html.match(/<link\b[^>]*>/gi) || []) {
      const rel = attr(tag, "rel").toLowerCase(), href = attr(tag, "href");
      if (!href) continue;
      if (/fonts\.googleapis\.com/i.test(href)) { gFamilies(href).forEach(f => google.add(f)); continue; }
      if (rel.split(/\s+/).includes("stylesheet")) links.push(href);
    }
    const sheets = await Promise.all(links.slice(0, MAX_SHEETS).map(async h => {
      const u = abs(h, base); if (!u) return "";
      const r = await get(u, MAX_CSS, "text/css"); return r ? r.text : "";
    }));
    const allCss = css.concat(sheets).join("\n");
    for (const m of allCss.matchAll(/@import\s+(?:url\()?["']?([^"')\s;]+)/gi)) if (/fonts\.googleapis\.com/i.test(m[1])) gFamilies(m[1]).forEach(f => google.add(f));
    const theme = attr((html.match(/<meta\b[^>]*name\s*=\s*["']theme-color["'][^>]*>/i) || [""])[0], "content");
    const colors = pickColors(allCss + "\n" + inline, theme);
    const fonts = pickFonts(allCss, [...google]);
    const logo = await pickLogo(html, base);
    const tel = (html.match(/href\s*=\s*["']tel:([^"']{6,30})["']/i) || [])[1];
    const mail = (html.match(/href\s*=\s*["']mailto:([^"'?]{5,80})/i) || [])[1];
    const name = attr((html.match(/<meta\b[^>]*property\s*=\s*["']og:site_name["'][^>]*>/i) || [""])[0], "content");
    return json({
      ok: true, colors, fonts, logo,
      phone: tel ? clean(decodeURIComponent(tel)).replace(/[^\d+ ().-]/g, "").trim() : "",
      email: mail && /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(clean(decodeURIComponent(mail))) ? clean(decodeURIComponent(mail)) : "",
      name: clean(name).slice(0, 80)
    });
  } catch (e) {
    return json({ ok: false, error: "fetch" }, 502);
  }
}

function json(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}

/* doar adrese publice http(s), fără IP-uri, porturi ciudate sau nume interne */
function safeUrl(u, allowLocal) {
  u = String(u).trim(); if (!u || u.length > 300) return null;
  let t; try { t = new URL(/^https?:\/\//i.test(u) ? u : "https://" + u); } catch (e) { return null; }
  if (!/^https?:$/.test(t.protocol) || t.username || t.password) return null;
  if (allowLocal) return t;
  const h = t.hostname.toLowerCase();
  if (t.port && t.port !== "80" && t.port !== "443") return null;
  if (!h.includes(".") || /^[\d.]+$/.test(h) || h.includes(":") || h.startsWith("[")) return null;
  if (/(^|\.)(localhost|local|internal|lan|home|intranet)$/.test(h)) return null;
  return t;
}
function abs(h, base) { try { const u = new URL(h.replace(/&amp;/g, "&"), base); return /^https?:$/.test(u.protocol) ? u : null; } catch (e) { return null; } }

async function get(u, max, accept, binary) {
  let r;
  try { r = await fetch(u.href, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (compatible; AtelierulDeBrand/1.0)", accept: accept + ",*/*;q=0.5" }, signal: AbortSignal.timeout(7000) }); }
  catch (e) { return null; }
  if (!r.ok || !r.body) return null;
  const len = Number(r.headers.get("content-length") || 0);
  if (len && len > max * 2) return null;
  const reader = r.body.getReader(); const parts = []; let n = 0;
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    n += value.length; if (n > max) { if (binary) { try { reader.cancel(); } catch (e) {} return null; } parts.push(value.slice(0, value.length - (n - max))); try { reader.cancel(); } catch (e) {} break; }
    parts.push(value);
  }
  const buf = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; }
  const type = (r.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (binary) return { buf, type, url: r.url };
  return { text: new TextDecoder("utf-8").decode(buf), type, url: r.url };
}

function attr(tag, name) { const m = String(tag).match(new RegExp("\\s" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i")); return m ? (m[1] ?? m[2] ?? m[3] ?? "").trim() : ""; }
function clean(s) { return String(s || "").replace(/&amp;/g, "&").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/[<>]/g, "").replace(/\s+/g, " ").trim(); }
function gFamilies(href) {
  const out = []; let q = ""; try { q = new URL(href.replace(/&amp;/g, "&"), "https://fonts.googleapis.com").search; } catch (e) { return out; }
  const p = new URLSearchParams(q);
  for (const f of p.getAll("family")) for (const one of f.split("|")) { const n = one.split(":")[0].replace(/\+/g, " ").trim(); if (/^[A-Za-z0-9 ]{2,40}$/.test(n)) out.push(n); }
  return out;
}

/* culori: numărăm culorile din CSS; cele din variabilele de brand (primary, accent…) și theme-color contează mult mai mult */
function hex6(c) {
  c = c.trim().toLowerCase();
  let m = c.match(/^#([0-9a-f]{3,8})$/);
  if (m) { let h = m[1]; if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split("").map(x => x + x).join(""); else if (h.length === 8) { if (parseInt(h.slice(6), 16) < 200) return null; h = h.slice(0, 6); } else if (h.length !== 6) return null; return "#" + h; }
  m = c.match(/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (m) { if (m[4] != null) { const a = m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]); if (a < .8) return null; } return "#" + [m[1], m[2], m[3]].map(v => Math.min(255, +v).toString(16).padStart(2, "0")).join(""); }
  return null;
}
function rgbOf(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function pickColors(css, theme) {
  const W = new Map(); const add = (c, w) => { const h = hex6(c); if (!h) return; W.set(h, (W.get(h) || 0) + w); };
  if (theme) add(theme, 60);
  for (const m of css.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-f]{3,8}\b|rgba?\([^)]*\))/gi)) {
    const v = m[1].toLowerCase();
    add(m[2], /primary|brand|accent|secondary|main|theme|global-color/.test(v) && !/text|bg-|background|border|gray|grey|white|black|base/.test(v) ? 25 : 1);
  }
  for (const m of css.matchAll(/(?:^|[;{\s])(?:color|background(?:-color)?|border(?:-[a-z]+)?-color|border|fill|stroke|outline)\s*:\s*[^;}]*?(#[0-9a-f]{3,8}\b|rgba?\([^)]*\))/gi)) add(m[1], 1);
  const list = [...W.entries()].map(([hex, n]) => { const [r, g, b] = rgbOf(hex); return { hex, n, chroma: Math.max(r, g, b) - Math.min(r, g, b), min: Math.min(r, g, b), l: (r * .2126 + g * .7152 + b * .0722) / 255 }; });
  const chromatic = list.filter(c => c.chroma >= 24 && c.min < 235).sort((a, b) => b.n - a.n).slice(0, 8);
  const dark = list.filter(c => c.l < .2).sort((a, b) => b.n - a.n)[0];
  const out = chromatic.map(c => ({ hex: c.hex.toUpperCase(), n: c.n }));
  if (dark && !out.some(c => c.hex === dark.hex.toUpperCase())) out.push({ hex: dark.hex.toUpperCase(), n: Math.max(1, Math.round(dark.n / 4)) });
  return out;
}

/* fonturi: cel din titluri și cel din text */
const GENERIC = /^(inherit|initial|unset|sans-serif|serif|monospace|cursive|system-ui|-apple-system|blinkmacsystemfont|segoe ui|helvetica neue|helvetica|arial|times new roman|times|georgia|verdana|tahoma|roboto mono|apple color emoji|segoe ui emoji|var\(.*|dashicons|fontawesome|font awesome.*|eicons|icomoon|star|swiper-icons|elementskit|themify)$/i;
function firstFamily(v) { for (const p of v.split(",")) { const n = p.trim().replace(/^["']|["']$/g, "").replace(/!important/i, "").trim(); if (n && !GENERIC.test(n) && /^[A-Za-z0-9 ]{2,40}$/.test(n)) return n; } return ""; }
function pickFonts(css, google) {
  const title = new Map(), body = new Map(), any = new Map(); const inc = (m, k, w) => k && m.set(k, (m.get(k) || 0) + w);
  for (const m of css.matchAll(/--e-global-typography-(primary|secondary|text|accent)-font-family\s*:\s*([^;}]+)/gi)) { const f = firstFamily(m[2]); inc(m[1] === "primary" ? title : body, f, 30); }
  for (const m of css.matchAll(/([^{}]{1,300})\{([^{}]*)\}/g)) {
    const fm = m[2].match(/font-family\s*:\s*([^;}]+)/i); if (!fm) continue; const f = firstFamily(fm[1]); if (!f) continue;
    const sel = m[1].toLowerCase(); inc(any, f, 1);
    if (/(^|[\s,>])h[1-3]\b|heading|title|headline/.test(sel)) inc(title, f, 3);
    if (/(^|[\s,])(body|html|p)\b(?![-\w])/.test(sel)) inc(body, f, 3);
  }
  const top = m => [...m.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0])[0] || "";
  const b = top(body) || top(any) || google[0] || "";
  const t = top(title) || (google.find(g => g !== b) || "") || b;
  return { title: t, body: b, google };
}

/* logo: imaginea care are „logo” în nume sau clasă; altfel iconița mare a site-ului */
async function pickLogo(html, base) {
  const cands = [];
  for (const tag of html.match(/<img\b[^>]*>/gi) || []) {
    const s = (attr(tag, "class") + " " + attr(tag, "id") + " " + attr(tag, "alt") + " " + attr(tag, "src")).toLowerCase();
    if (!/logo/.test(s)) continue;
    const src = attr(tag, "src") || attr(tag, "data-src") || (attr(tag, "srcset").split(/\s+/)[0] || "");
    if (src && !/^data:/i.test(src)) cands.push({ src, w: /custom-logo/.test(s) ? 3 : 2 });
  }
  for (const tag of html.match(/<link\b[^>]*>/gi) || []) {
    const rel = attr(tag, "rel").toLowerCase();
    if (/apple-touch-icon/.test(rel)) cands.push({ src: attr(tag, "href"), w: 1 });
  }
  cands.sort((a, b) => b.w - a.w);
  for (const c of cands.slice(0, 3)) {
    const u = abs(c.src, base); if (!u) continue;
    const r = await get(u, MAX_IMG, "image/*", true); if (!r) continue;
    const t = /^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(r.type) ? r.type : guessType(r.buf);
    if (!t) continue;
    return "data:" + t + ";base64," + b64(r.buf);
  }
  return "";
}
function guessType(b) {
  if (b[0] === 0x89 && b[1] === 0x50) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57) return "image/webp";
  const head = new TextDecoder().decode(b.slice(0, 300)).toLowerCase();
  if (head.includes("<svg")) return "image/svg+xml";
  return null;
}
function b64(buf) { let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); return btoa(s); }
