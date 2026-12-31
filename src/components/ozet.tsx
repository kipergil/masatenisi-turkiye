import type { Kayit } from "@/lib/data";
import { ilceSayim } from "@/lib/data";
import { liste, turOzeti } from "@/lib/metin";
import { kayitHref, tipOf } from "@/lib/seo";
import { araligiYaz, ucretNotlari } from "@/lib/ucret";
import { tipIndex } from "@/lib/tipler";

const OYNANIR = new Set(["ozel_salon", "kamu_tesisi", "kafe_mekan", "kulup"]);

/** Öne çıkan seçenekler: Google puanı ve yorum sayısı olan, adresi ya da telefonu bilinen yerler. */
export function oneCikanlar(list: Kayit[], n = 3): Kayit[] {
  const aday = list.filter((k) => (OYNANIR.has(k.tip) || k.tip === "koc") && (k.adres || k.telefon));
  const p = (k: Kayit) => (k.puan ?? 0) * Math.min(Math.log10((k.yorum ?? 0) + 1), 2.5) + k.skor * 0.05;
  return [...aday].sort((a, b) => p(b) - p(a)).slice(0, n);
}

/**
 * Liste sayfalarının ilk ekranındaki kısa yanıt: kaç yer, kaçı ücretsiz ya da kamu, en çok hangi ilçede,
 * bilinen ücret aralığı ve öne çıkan 3 seçenek. Yalnızca verinin söylediğini söyler.
 */
export function Ozet({ yer, list, ilceler = true }: { yer: string; list: Kayit[]; ilceler?: boolean }) {
  if (list.length < 2) return null;
  const kamu = list.filter((k) => k.tip === "kamu_tesisi").length;
  const ilc = ilceler ? ilceSayim(list).filter((x) => x.n > 1).slice(0, 3) : [];
  const notlar = ucretNotlari(list);
  const ders = notlar.filter((n) => n.tur === "ders" && n.tl).map((n) => n.tl!);
  const masa = notlar.filter((n) => n.tur === "masa" && n.tl).map((n) => n.tl!);
  const one = oneCikanlar(list);
  const cumle = [
    new Set(list.map((k) => k.tip)).size === 1 ? `${yer}: ${list.length} ${tipOf(list[0]!).kucuk}.` : `${yer}: ${list.length} kayıt (${turOzeti(list, 4)}).`,
    kamu ? `${kamu} tanesi belediye ya da kamu tesisi; bunlar çoğunlukla ücretsiz ya da düşük ücretlidir.` : "",
    ilc.length ? `En çok ${liste(ilc.map((x) => `${x.ad} (${x.n})`))}.` : "",
    ders.length ? `Bilinen özel ders ücretleri saatlik ${araligiYaz(ders)}.` : "",
    masa.length ? `Saatlik masa kiralama ${araligiYaz(masa)}.` : "",
  ].filter(Boolean).join(" ");
  return (
    <section className="ozet" aria-label="Kısaca">
      <p className="ozet-p"><strong>Kısaca:</strong> {cumle}</p>
      {one.length ? (
        <div className="ozet-one">
          <span className="ozet-one-h">Öne çıkanlar</span>
          <ol className="ozet-kartlar">
            {one.map((k, i) => (
              <li key={k.slug} className={`cat-${tipIndex(k.tip)}`}>
                <a href={kayitHref(k)}>
                  <span className="ozet-sira" aria-hidden="true">{i + 1}</span>
                  <b>{k.ad}</b>
                  <span className="muted">{tipOf(k).ad}{k.ilce ? ` · ${k.ilce}` : ""}</span>
                  {k.puan != null && k.yorum ? <em>★ {k.puan.toLocaleString("tr-TR")} · {k.yorum} yorum</em> : null}
                </a>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </section>
  );
}
