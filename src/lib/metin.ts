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
