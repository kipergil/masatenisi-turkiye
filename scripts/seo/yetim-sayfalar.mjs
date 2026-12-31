#!/usr/bin/env node
/**
 * Yetim sayfa denetimi: site haritasındaki her adrese başka bir sayfadan bağlantı var mı?
 * Kullanım: node scripts/seo/yetim-sayfalar.mjs [taban-adres]   (varsayılan http://localhost:3100)
 * Site haritasındaki sayfaları gezer, iç bağlantıları toplar; hiç bağlantı almayanları listeler.
 * Yetim sayfa bulunursa çıkış kodu 1 olur.
 */
const BASE = (process.argv[2] || "http://localhost:3100").replace(/\/$/, "");
const SITE = /^https?:\/\/(www\.)?masatenisirehberi\.xyz/;

const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const dizin = await (await fetch(`${BASE}/sitemap.xml`)).text();
// Site haritası dizinse alt haritaları da oku.
const haritalar = dizin.includes("<sitemapindex") ? locs(dizin).map((u) => BASE + new URL(u).pathname) : null;
const tum = haritalar ? (await Promise.all(haritalar.map(async (u) => locs(await (await fetch(u)).text())))).flat() : locs(dizin);
const yollar = tum.map((u) => new URL(u).pathname.replace(/\/$/, "") || "/");
const gelen = new Map(yollar.map((y) => [y, 0]));
let i = 0;
async function isci() {
  while (i < yollar.length) {
    const y = yollar[i++];
    const html = await (await fetch(BASE + y)).text();
    const hedefler = new Set();
    for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"#?]+)/g)) {
      let h = m[1].replace(SITE, "");
      if (!h.startsWith("/")) continue;
      h = h.replace(/\/$/, "") || "/";
      if (h !== y) hedefler.add(h);
    }
    for (const h of hedefler) if (gelen.has(h)) gelen.set(h, gelen.get(h) + 1);
  }
}
await Promise.all(Array.from({ length: 8 }, isci));
const yetim = [...gelen].filter(([y, n]) => n === 0 && y !== "/");
const zayif = [...gelen].filter(([, n]) => n === 1);
console.log(`${yollar.length} adres tarandı; yetim ${yetim.length}, tek bağlantılı ${zayif.length}.`);
for (const [y] of yetim) console.log("  yetim:", y);
process.exit(yetim.length ? 1 : 0);
