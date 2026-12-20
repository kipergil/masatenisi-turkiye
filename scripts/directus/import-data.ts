/**
 * data/ klasöründeki tohum veriyi Directus'a yazar: ttt_kayitlar, ttt_iller, ttt_kanallar, ttt_pages, ttt_settings.
 *
 * Varsayılan davranış yalnızca eksik olanı eklemektir; Directus'ta elle düzeltilmiş kayıtlara dokunmaz.
 * `--guncelle` verilirse var olan kayıtlar ve iller tohum veriyle güncellenir (sayfa gövdeleri yine korunur;
 * onları da ezmek için `--sayfalar`). Hiçbir şey silinmez.
 *
 * Kullanım: DIRECTUS_URL=... DIRECTUS_TOKEN=<admin> pnpm directus:import [--guncelle] [--sayfalar]
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createDirectus, createItems, readItems, rest, staticToken, updateItem, updateSingleton } from "@directus/sdk";

const url = process.env.DIRECTUS_URL ?? "https://directus-kips-u25134.vm.elestio.app";
const token = process.env.DIRECTUS_TOKEN;
if (!token) throw new Error("DIRECTUS_TOKEN (admin token) gerekli.");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const directus = createDirectus<any>(url).with(rest()).with(staticToken(token));

const GUNCELLE = process.argv.includes("--guncelle");
const SAYFALAR = process.argv.includes("--sayfalar");
const load = (f: string) => JSON.parse(readFileSync(join(__dirname, "..", "..", "data", f), "utf8"));

async function upsert(collection: string, rows: Record<string, unknown>[], update: boolean) {
  const have = new Set(
    (await directus.request(readItems(collection, { fields: ["slug"], limit: -1 }))).map((r: { slug: string }) => r.slug),
  );
  const fresh = rows.filter((r) => !have.has(r.slug as string));
  for (let i = 0; i < fresh.length; i += 100) await directus.request(createItems(collection, fresh.slice(i, i + 100)));
  let updated = 0;
  if (update) {
    for (const r of rows.filter((x) => have.has(x.slug as string))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { slug, status, ...rest } = r;
      await directus.request(updateItem(collection, slug as string, rest));
      updated++;
    }
  }
  console.log(`${collection}: ${fresh.length} eklendi, ${updated} güncellendi, ${have.size - updated} olduğu gibi bırakıldı`);
}

async function main() {
  const kayitlar = load("kayitlar.json");
  await upsert("ttt_iller", load("iller.json"), GUNCELLE);
  await upsert("ttt_kayitlar", kayitlar, GUNCELLE);
  await upsert("ttt_kanallar", load("kanallar.json"), GUNCELLE);
  await upsert("ttt_pages", load("pages.json"), SAYFALAR);
  await directus.request(updateSingleton("ttt_settings", { veri_guncelleme: new Date().toISOString(), kayit_sayisi: kayitlar.length }));
  console.log("tamam");
}
main().catch((e) => {
  console.error(e?.errors ?? e);
  process.exit(1);
});
