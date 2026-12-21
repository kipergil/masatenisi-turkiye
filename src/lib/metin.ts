import type { Kayit } from "@/lib/data";
import { tipSayim } from "@/lib/data";
import { de } from "@/lib/seo";

/** ["a", "b", "c"] -> "a, b ve c" */
export function liste(parts: string[]): string {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} ve ${parts[parts.length - 1]}`;
}

/** "30 kulüp, 26 bireysel koç ve 5 özel salon ve akademi" */
export function turOzeti(list: Kayit[], max = 8): string {
  const s = tipSayim(list).sort((a, b) => b.n - a.n).slice(0, max);
  return liste(s.map((x) => `${x.n} ${x.tip.kucuk}`));
}

const OYNANIR = new Set(["ozel_salon", "kamu_tesisi", "kafe_mekan", "kulup"]);

/** Bir il ya da ilçe için veriden üretilen sık sorulan sorular. Yalnızca verinin söylediğini söyler. */
export function yerSss(yer: string, list: Kayit[]): { s: string; c: string }[] {
  const out: { s: string; c: string }[] = [];
  if (!list.length) return out;
  const oynanir = list.filter((k) => OYNANIR.has(k.tip) && (k.adres || k.telefon)).slice(0, 5);
  out.push({
    s: `${de(yer)} masa tenisi nerede oynanır?`,
    c: oynanir.length
      ? `Bu rehberde ${yer} için ${list.length} kayıt var: ${turOzeti(list)}. Adresi ya da telefonu bilinenlerden bazıları: ${liste(oynanir.map((k) => k.ad))}.`
      : `Bu rehberde ${yer} için ${list.length} kayıt var: ${turOzeti(list)}. Bu kayıtların adres ve telefon bilgisi henüz eksik; il temsilciliği güncel antrenman yerlerini söyleyebilir.`,
  });
  const ders = list.filter((k) => k.etiketler.includes("ozel-ders"));
  if (ders.length) {
    const ucret = ders.find((k) => k.ucret)?.ucret;
    out.push({
      s: `${de(yer)} masa tenisi özel dersi veren var mı?`,
      c: `Evet, ${yer} için özel ders verdiği belirtilen ${ders.length} kayıt var${ders.length <= 4 ? `: ${liste(ders.map((k) => k.ad))}` : ""}.${ucret ? ` Kaynaklardaki ücret notu: ${ucret}.` : ""} Ücretler derlendiği tarihe aittir, güncelini koçtan öğrenin.`,
    });
  }
  const kulup = list.filter((k) => k.tip === "kulup");
  if (kulup.length) {
    out.push({
      s: `${de(yer)} kaç masa tenisi kulübü var?`,
      c: `Bu rehberde ${yer} için ${kulup.length} kulüp kayıtlı. Liste, Türkiye Masa Tenisi Federasyonu'nun kulüp kayıtları ile harita ve web kaynaklarından derlendi; eksik kulüpler olabilir.`,
    });
  }
  const fed = list.find((k) => k.tip === "federasyon");
  if (fed) {
    out.push({
      s: `${yer} masa tenisi il temsilcisine nasıl ulaşılır?`,
      c: `${fed.ad}${fed.kocAdlari ? ` (yetkili: ${fed.kocAdlari})` : ""}${fed.telefon ? `, telefon: ${fed.telefon}` : ""}. Lisans, kulüp işlemleri ve il müsabakaları için başvuru noktası il temsilciliğidir; güncel bilgi için federasyonun sayfasına bakın.`,
    });
  }
  return out;
}

const ilkParca = (s: string, max = 90) => {
  const p = (s.split(/;/)[0] ?? "").trim();
  return p.length > max ? `${p.slice(0, max - 1).replace(/\s+\S*$/, "")}…` : p;
};
const ilceli = (k: Kayit) => (k.ilce ? `${k.ad} (${k.ilce})` : k.ad);

/**
 * İl sayfasının girişi: yalnızca o ilin verisinden kurulan, her il için farklı 2–3 paragraf.
 * Sayılar, ilçeler, oynanacak yerler, kurslar, ücret örnekleri ve il temsilciliği. Veride olmayanı söylemez.
 */
export function ilGiris(il: { ad: string; bolge: string }, list: Kayit[]): string[] {
  if (!list.length) return [`Bu rehberde ${il.ad} için henüz masa tenisi kaydı yok. ${il.bolge} Bölgesi'ndeki yakın illere bakabilirsiniz.`];
  const out: string[] = [];
  const ilceler = new Map<string, number>();
  for (const k of list) if (k.ilce) ilceler.set(k.ilce, (ilceler.get(k.ilce) ?? 0) + 1);
  const top = [...ilceler.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const ilcesiz = list.filter((k) => !k.ilce).length;
  let p1 = `Bu rehberde ${il.ad} için ${list.length} masa tenisi kaydı var: ${turOzeti(list)}.`;
  if (top.length > 1) p1 += ` Kayıtların çoğu ${liste(top.map(([ad, n]) => `${ad} (${n})`))} ilçelerinde.`;
  else if (top.length === 1) p1 += ` İlçesi bilinen kayıtlar ${top[0]![0]} ilçesinde.`;
  if (ilcesiz) p1 += ` ${ilcesiz} kaydın ilçesi kaynaklarda belirtilmemiş.`;
  out.push(p1);

  const p2: string[] = [];
  const oyna = list.filter((k) => k.etiketler.includes("masa-kiralama") || k.tip === "ozel_salon" || k.tip === "kafe_mekan");
  if (oyna.length) p2.push(`Saatlik masa kiralayıp ya da serbest oynayabileceğiniz ${oyna.length} yer var${oyna.length <= 3 ? `: ${liste(oyna.map(ilceli))}` : `; bunlardan bazıları ${liste(oyna.slice(0, 3).map(ilceli))}`}.`);
  const kurs = list.filter((k) => k.etiketler.includes("kurs"));
  if (kurs.length) p2.push(`Kurs ya da grup dersi verdiği belirtilen ${kurs.length} kayıt var${kurs.length <= 3 ? `: ${liste(kurs.map(ilceli))}` : ""}.`);
  const koc = list.filter((k) => k.tip === "koc").length;
  const ders = list.filter((k) => k.tip !== "koc" && k.etiketler.includes("ozel-ders")).length;
  if (koc || ders) p2.push(`Özel ders için ${koc ? `${koc} bireysel koç` : ""}${koc && ders ? " ve " : ""}${ders ? `özel ders verdiğini belirten ${ders} kulüp ya da salon` : ""} kayıtlı.`);
  const kamu = list.filter((k) => k.tip === "kamu_tesisi").length;
  if (kamu) p2.push(`${kamu} belediye ya da gençlik merkezi tesisi de var; bunlar çoğunlukla ücretsiz ya da düşük ücretlidir.`);
  const ucretli = list.filter((k) => k.ucret && !/^armut/i.test(k.ucret)).slice(0, 2);
  if (ucretli.length) p2.push(`Kaynaklarda geçen ücretlerden örnekler: ${ucretli.map((k) => `${k.ad}, ${ilkParca(k.ucret)}`).join("; ")}. Ücretler derlendiği tarihe aittir.`);
  if (p2.length) out.push(p2.join(" "));

  const fed = list.find((k) => k.tip === "federasyon" && /temsilci/i.test(k.ad)) ?? list.find((k) => k.tip === "federasyon");
  const p3 = fed
    ? `Lisans, kulüp kaydı ve il müsabakaları için başvuru noktası ${fed.ad}${fed.telefon ? ` (telefon: ${fed.telefon.split(/[;,]/)[0]!.trim()})` : ""}. ${il.ad}, ${il.bolge} Bölgesi'nde.`
    : `${il.ad}, ${il.bolge} Bölgesi'nde.`;
  out.push(list.length < 5 ? `${p3} Bu ilde kayıt az; aşağıdaki listede bölgedeki diğer illere de bakabilirsiniz.` : p3);
  return out;
}

/** Kayıt sayfasının "Hakkında" paragrafları: yalnızca kayıttaki alanlardan kurulur. */
export function kayitParagraflari(k: Kayit, tipAd: string, yer: string): string[] {
  const out: string[] = [];
  const kim = k.tip === "koc" ? "masa tenisi dersi veren bir koç" : `bir ${tipAd.toLocaleLowerCase("tr")}`;
  let p1 = `${k.ad}, ${de(yer)} ${kim}.`;
  const hiz = k.hizmetler.split(";").map((x) => x.trim()).filter(Boolean);
  if (hiz.length) p1 += ` Kaynaklara göre sunduğu hizmetler: ${liste(hiz.slice(0, 8))}.`;
  if (k.kocAdlari) p1 += ` ${k.tip === "federasyon" ? "Yetkili" : "Antrenörler"}: ${k.kocAdlari.split(";").map((x) => x.trim()).filter(Boolean).join(", ")}.`;
  out.push(p1);
  const p2: string[] = [];
  if (k.saatler) p2.push(`Çalışma saatleri: ${k.saatler}.`);
  if (k.ucret && !/^armut/i.test(k.ucret)) p2.push(`Kaynakta geçen ücret: ${ilkParca(k.ucret, 120)}.`);
  if (k.yasSeviye) p2.push(`Yaş ve seviye: ${k.yasSeviye}.`);
  if (k.puan != null) p2.push(`Google Haritalar'da ${String(k.puan).replace(".", ",")} puanı${k.yorum != null ? ` ve ${k.yorum} yorumu` : ""} var.`);
  if (!k.adres) p2.push(k.ilce ? `Tam adresi bilinmiyor; ${k.ilce} ilçesinde kayıtlı.` : "Adresi ve ilçesi kaynaklarda belirtilmemiş.");
  if (p2.length) out.push(p2.join(" "));
  return out;
}

/** Kayıt sayfasının SSS'si: yalnızca cevabı kayıtta olan sorular. */
export function kayitSss(k: Kayit): { s: string; c: string }[] {
  const out: { s: string; c: string }[] = [];
  if (k.adres) out.push({ s: `${k.ad} nerede?`, c: `${k.adres}.${k.hassasiyet === "adres" ? "" : " Konumu haritada yaklaşık olarak gösteriliyor."}` });
  const iletisim = [k.telefon ? `telefon: ${k.telefon.replace(/;\s*/g, ", ")}` : "", k.email ? `e-posta: ${k.email}` : "", k.web ? `web sitesi: ${k.web.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}` : ""].filter(Boolean);
  if (iletisim.length) out.push({ s: `${k.ad} ile nasıl iletişime geçilir?`, c: `${buyukHarf(liste(iletisim))}.` });
  if (k.saatler) out.push({ s: `${k.ad} kaçta açık?`, c: `${k.saatler}. Gitmeden önce güncel saati teyit edin.` });
  if (k.ucret) out.push({ s: `${k.ad} ücretleri ne kadar?`, c: `${k.ucret.replace(/;\s*/g, "; ")}. Ücretler derlendiği tarihe aittir.` });
  const ozelDers = k.tip === "koc" || k.etiketler.includes("ozel-ders");
  if (ozelDers && k.tip !== "koc") out.push({ s: `${k.ad} özel ders veriyor mu?`, c: `Evet, kaynaklarda özel ders verdiği belirtiliyor.${k.kocAdlari ? ` Antrenörler: ${k.kocAdlari.replace(/;\s*/g, ", ")}.` : ""}` });
  if (k.etiketler.includes("cocuk")) out.push({ s: `${k.ad} çocuklar için uygun mu?`, c: `Kaynaklarda çocuklara uygun olduğu belirtiliyor.${k.yasSeviye ? ` Yaş ve seviye: ${k.yasSeviye}.` : ""}` });
  return out;
}
const buyukHarf = (s: string) => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);

/** İstanbul'un Anadolu Yakası ilçeleri (slug); geri kalanı Avrupa Yakası. */
export const IST_ANADOLU = new Set([
  "adalar", "atasehir", "beykoz", "cekmekoy", "kadikoy", "kartal", "maltepe", "pendik",
  "sancaktepe", "sultanbeyli", "sile", "tuzla", "umraniye", "uskudar",
]);

/** Kaynaklarda MultiSport kartının geçtiği belirtilen kayıt. */
export const multisport = (k: Pick<Kayit, "notlar" | "saatler">) => /multi\s?sport/i.test(`${k.notlar} ${k.saatler}`);
