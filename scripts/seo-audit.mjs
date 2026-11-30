#!/usr/bin/env node
// SEO audit of a running build.
//
//   npm run build && npx next start -p 3100
//   node scripts/seo-audit.mjs http://localhost:3100 > seo-audit.out.md
//
// Reads every <loc> in /sitemap.xml (following sitemap index files), maps the
// production host to the local base URL, then crawls internal links found on
// those pages too, so pages left out of the sitemap (noindex) are covered.
// No dependencies: the HTML is parsed with regular expressions, which is good
// enough for markup this site generates.

const BASE = (process.argv[2] || "http://localhost:3100").replace(/\/$/, "");
const SITE = "https://www.baku40.co.il";

const TITLE_MIN = 30, TITLE_MAX = 60;
const DESC_MIN = 70, DESC_MAX = 160;

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");

const toLocal = (u) => (u.startsWith(SITE) ? BASE + u.slice(SITE.length) : u);
const pathOf = (u) => new URL(u, BASE).pathname;

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
  return m ? decode(m[1] ?? m[2]) : null;
}

async function get(url) {
  const res = await fetch(url, { redirect: "manual" });
  const body = res.status === 200 ? await res.text() : "";
  return { status: res.status, location: res.headers.get("location"), body };
}

async function sitemapUrls(url, out = new Set()) {
  const { body } = await get(url);
  const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1].trim()));
  if (/<sitemapindex/i.test(body)) for (const l of locs) await sitemapUrls(toLocal(l), out);
  else for (const l of locs) out.add(l);
  return out;
}

function audit(path, html) {
  const issues = [];
  const head = html.split(/<\/head>/i)[0];
  const title = decode((head.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] ?? "").trim();
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
  const meta = (n) => {
    const t = metas.find((m) => attr(m, "name")?.toLowerCase() === n);
    return t ? attr(t, "content") ?? "" : null;
  };
  const desc = meta("description");
  const robots = meta("robots") ?? "";
  const canonTag = [...head.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).find((t) => attr(t, "rel") === "canonical");
  const canonical = canonTag ? attr(canonTag, "href") : null;

  const tl = [...title].length;
  if (!title) issues.push(["title", "missing <title>"]);
  else if (tl < TITLE_MIN || tl > TITLE_MAX) issues.push(["title", `title ${tl} chars: ${title}`]);
  if (desc == null) issues.push(["description", "missing meta description"]);
  else {
    const dl = [...desc].length;
    if (dl < DESC_MIN || dl > DESC_MAX) issues.push(["description", `description ${dl} chars`]);
  }

  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => decode(m[1].replace(/<[^>]+>/g, "")).trim());
  if (h1s.length !== 1) issues.push(["h1", `${h1s.length} H1 elements`]);

  if (!canonical) issues.push(["canonical", "missing canonical"]);
  else if (canonical !== SITE + path) issues.push(["canonical", `canonical ${canonical} (expected ${SITE + path})`]);

  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const alt = attr(m[0], "alt");
    const decorative = attr(m[0], "aria-hidden") === "true" || attr(m[0], "role") === "presentation";
    if (alt == null) issues.push(["img-alt", `img without alt: ${attr(m[0], "src")?.slice(0, 80)}`]);
    else if (alt.trim() === "" && !decorative) issues.push(["img-alt", `empty alt (not marked decorative): ${attr(m[0], "src")?.slice(0, 80)}`]);
  }

  for (const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      issues.push(["json-ld", `invalid JSON-LD: ${e.message}`]);
    }
  }

  const links = new Set();
  const body = html.split(/<body\b/i)[1] ?? html;
  for (const m of body.matchAll(/<a\b[^>]*>/gi)) {
    const href = attr(m[0], "href");
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) continue;
    let u;
    try {
      u = new URL(href, BASE + path);
    } catch {
      continue;
    }
    if (u.origin === BASE || u.origin === SITE) links.add(u.pathname);
  }

  return { title, desc, robots, canonical, h1: h1s[0] ?? "", issues, links, noindex: /noindex/i.test(robots) };
}

const sitemap = await sitemapUrls(BASE + "/sitemap.xml");
const inSitemap = new Set([...sitemap].map(pathOf));
const queue = [...inSitemap];
const seen = new Set(queue);
const pages = new Map(); // path -> result
const status = new Map(); // path -> {status, location}
const linkedFrom = new Map(); // path -> Set(source)

while (queue.length) {
  const batch = queue.splice(0, 8);
  await Promise.all(
    batch.map(async (p) => {
      const r = await get(BASE + p);
      status.set(p, r);
      if (r.status !== 200 || !/<html/i.test(r.body)) return;
      const a = audit(p, r.body);
      pages.set(p, a);
      for (const l of a.links) {
        if (/\.(png|jpe?g|webp|svg|xml|txt|ico|pdf)$/i.test(l) || l.startsWith("/_next/") || l.startsWith("/api/")) continue;
        if (!linkedFrom.has(l)) linkedFrom.set(l, new Set());
        linkedFrom.get(l).add(p);
        if (!seen.has(l)) {
          seen.add(l);
          queue.push(l);
        }
      }
    }),
  );
}

const out = [];
const w = (s = "") => out.push(s);
w(`# SEO audit · ${new Date().toISOString().slice(0, 10)}`);
w();
w(`Sitemap URLs: ${inSitemap.size}. Pages crawled (sitemap + internal links): ${status.size}.`);
w();

w("## Sitemap URLs that are not 200");
const badSitemap = [...inSitemap].filter((p) => status.get(p)?.status !== 200);
if (!badSitemap.length) w("None.");
for (const p of badSitemap) w(`- ${p}: ${status.get(p).status}${status.get(p).location ? ` → ${status.get(p).location}` : ""}`);
w();

w("## Broken internal links (404)");
const broken = [...status].filter(([, r]) => r.status === 404);
if (!broken.length) w("None.");
for (const [p] of broken) w(`- ${p} (linked from ${[...(linkedFrom.get(p) ?? [])].slice(0, 5).join(", ")})`);
w();

w("## Internal links that redirect");
const redirected = [...status].filter(([, r]) => r.status >= 300 && r.status < 400);
if (!redirected.length) w("None.");
for (const [p, r] of redirected) w(`- ${p} → ${r.location} (linked from ${[...(linkedFrom.get(p) ?? [])].slice(0, 3).join(", ")})`);
w();

w("## Pages marked noindex");
const noindex = [...pages].filter(([, a]) => a.noindex);
if (!noindex.length) w("None.");
for (const [p, a] of noindex) w(`- ${p}${inSitemap.has(p) ? " (in sitemap!)" : ""}: ${a.h1}`);
w();

const kinds = ["title", "description", "h1", "canonical", "img-alt", "json-ld"];
for (const k of kinds) {
  const rows = [...pages].filter(([p, a]) => !a.noindex || k === "json-ld").flatMap(([p, a]) => a.issues.filter((i) => i[0] === k).map((i) => [p, i[1]]));
  w(`## ${k} (${rows.length})`);
  if (!rows.length) w("None.");
  for (const [p, msg] of rows) w(`- ${p}: ${msg}`);
  w();
}

process.stdout.write(out.join("\n") + "\n");

if (process.argv.includes("--json")) {
  const fs = await import("node:fs");
  fs.writeFileSync(
    process.argv[process.argv.indexOf("--json") + 1],
    JSON.stringify(Object.fromEntries([...pages].map(([p, a]) => [p, { ...a, links: [...a.links] }])), null, 1),
  );
}
