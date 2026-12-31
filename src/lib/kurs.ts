import type { Kayit } from "@/lib/data";
import { de } from "@/lib/seo";
import { liste } from "@/lib/metin";
import { noktaliBol } from "@/lib/ucret";

/** Kurs sayfalarının kök adresi: /masa-tenisi-kursu ve /masa-tenisi-kursu/<il> */
export const KURS_PATH = "/masa-tenisi-kursu";
/** İlçe ve bölge kurs sayfaları bu sayıdan az kayıtla dizine eklenmez ve site haritasına girmez. */
export const KURS_ILCE_SINIR = 3;
export const kursHref = (ilSlug?: string, ilceSlug?: string) => (ilSlug ? `${KURS_PATH}/${ilSlug}${ilceSlug ? `/${ilceSlug}` : ""}` : KURS_PATH);

/** Kurs ya da ders veren kayıt: kurs veya özel ders etiketi olan her yer ve bütün bireysel koçlar. public/js/app.js aynı kuralı kullanır. */
export const kursVerir = (k: Pick<Kayit, "tip" | "etiketler">) =>
  k.tip === "koc" || k.etiketler.includes("kurs") || k.etiketler.includes("ozel-ders");

const ilceli = (k: Kayit) => (k.ilce ? `${k.ad} (${k.ilce})` : k.ad);

/** "Saatlik oynama 600 TL; özel ders 1.750 TL/saat" içinden ders ve kurs ücretlerini alır. */
function dersUcreti(k: Kayit): string {
  const p = noktaliBol(k.ucret).find((x) => /ders|kurs|antren/i.test(x) && /\d/.test(x));
  return p ? p.charAt(0).toLocaleLowerCase("tr") + p.slice(1) : "";
}

/** Kurs sayfasının girişi: yalnızca o ilin (ya da Türkiye'nin) verisinden kurulan paragraflar. */
export function kursGiris(yer: string, list: Kayit[]): string[] {
  const koc = list.filter((k) => k.tip === "koc");
  const kurs = list.filter((k) => k.tip !== "koc" && k.etiketler.includes("kurs"));
  const ders = list.filter((k) => k.tip !== "koc" && !k.etiketler.includes("kurs") && k.etiketler.includes("ozel-ders"));
  const kamu = list.filter((k) => k.tip === "kamu_tesisi");
  const cocuk = list.filter((k) => k.etiketler.includes("cocuk"));
  const p1: string[] = [];
  p1.push(`Bu sayfada ${yer} için kurs, grup dersi ya da özel ders verdiği bilinen ${list.length} kayıt bir arada.`);
  if (kurs.length) p1.push(`${kurs.length} kulüp, salon ya da tesis kurs veya grup dersi düzenliyor${kurs.length <= 4 ? `: ${liste(kurs.map(ilceli))}` : ""}.`);
  if (ders.length) p1.push(`${ders.length} yer özel ders verdiğini belirtiyor${ders.length <= 3 ? `: ${liste(ders.map(ilceli))}` : ""}.`);
  if (koc.length) p1.push(`Ayrıca ${koc.length} bireysel koç birebir ya da küçük grup dersi veriyor.`);
  const p2: string[] = [];
  if (kamu.length) p2.push(`Ücretsiz ya da düşük ücretli seçenek arıyorsanız ${kamu.length} belediye, gençlik merkezi ya da kamu tesisi kaydı var${kamu.length <= 3 ? `: ${liste(kamu.map(ilceli))}` : ""}; kayıt dönemleri tesise göre değişir.`);
  if (cocuk.length) p2.push(`Çocuklara uygun olduğu belirtilen ${cocuk.length} kayıt var.`);
  const ucretli = list.filter((k) => k.tip !== "koc" && dersUcreti(k)).slice(0, 2);
  const kocUcret = koc.find((k) => k.ucret)?.ucret;
  const ornek = [...ucretli.map((k) => `${k.ad}: ${dersUcreti(k)}`), ...(kocUcret ? [`koç ilanlarında ${kocUcret.charAt(0).toLocaleLowerCase("tr") + kocUcret.slice(1)}`] : [])];
  if (ornek.length) p2.push(`Kaynaklarda geçen ücretlerden örnekler: ${ornek.join("; ")}. Ücretler derlendiği tarihe aittir.`);
  const out = [p1.join(" ")];
  if (p2.length) out.push(p2.join(" "));
  out.push("Yeni başlıyorsanız deneme dersi isteyin, haftada kaç ders olduğunu ve raket gerekip gerekmediğini sorun. Lisanslı oynamak ve müsabakalara katılmak istiyorsanız bir kulübe kaydolmanız gerekir.");
  return out;
}

/** Kurs sayfası için sık sorulan sorular. Veride olmayanı söylemez. */
export function kursSss(yer: string, list: Kayit[]): { s: string; c: string }[] {
  const out: { s: string; c: string }[] = [];
  if (!list.length) return out;
  const yerler = list.filter((k) => k.tip !== "koc" && (k.adres || k.telefon)).slice(0, 5);
  out.push({
    s: `${de(yer)} masa tenisi kursu nerede var?`,
    c: `Bu rehberde ${yer} için kurs ya da ders veren ${list.length} kayıt var.${yerler.length ? ` Adresi ya da telefonu bilinenlerden bazıları: ${liste(yerler.map(ilceli))}.` : ""} Tam liste bu sayfada; her kaydın sayfasında iletişim bilgisi bulunur.`,
  });
  const ucretli = list.map((k) => ({ k, u: k.tip === "koc" ? k.ucret : dersUcreti(k) })).filter((x) => x.u).slice(0, 3);
  if (ucretli.length) {
    out.push({
      s: `${de(yer)} masa tenisi kursu ve özel ders ücretleri ne kadar?`,
      c: `Kaynaklarda geçen örnekler: ${ucretli.map((x) => `${x.k.ad}, ${x.u}`).join("; ")}. Ücretler derlendiği tarihe aittir; güncelini kurs verenden öğrenin.`,
    });
  }
  const kamu = list.filter((k) => k.tip === "kamu_tesisi");
  out.push({
    s: `${de(yer)} ücretsiz masa tenisi kursu var mı?`,
    c: kamu.length
      ? `Belediye, gençlik merkezi ve kamu tesislerinin kursları genellikle ücretsiz ya da düşük ücretlidir. Bu rehberde ${yer} için ${kamu.length} kayıt var: ${liste(kamu.slice(0, 4).map(ilceli))}.`
      : `Bu rehberde ${yer} için kurs verdiği bilinen bir kamu tesisi yok. Belediyenizin spor müdürlüğüne, gençlik merkezine ya da halk eğitim merkezine sorabilirsiniz.`,
  });
  const cocuk = list.filter((k) => k.etiketler.includes("cocuk"));
  if (cocuk.length) {
    out.push({
      s: `${de(yer)} çocuklar için masa tenisi kursu var mı?`,
      c: `Evet, çocuklara uygun olduğu belirtilen ${cocuk.length} kayıt var${cocuk.length <= 4 ? `: ${liste(cocuk.map(ilceli))}` : ""}. Hangi yaş grubunu aldığını kurs verene sorun.`,
    });
  }
  return out;
}
