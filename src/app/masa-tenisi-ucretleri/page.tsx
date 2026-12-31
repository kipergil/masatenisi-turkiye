import type { Metadata } from "next";
import { Crumbs, JsonLd, SiteFooter, SiteNav } from "@/components/chrome";
import { LinkGrid, Sss } from "@/components/sss";
import { getIller, getKayitlar, getSettings } from "@/lib/data";
import { KURS_PATH, kursHref } from "@/lib/kurs";
import { liste } from "@/lib/metin";
import { breadcrumbJsonLd, faqJsonLd, kayitHref, metaDesc, tipIlHref, tipOf } from "@/lib/seo";
import { OG, OG_IMAGE, SITE_NAME, abs } from "@/lib/site";
import { TIP_BY_KEY } from "@/lib/tipler";
import { UCRET_IL_SINIR, UCRET_PATH, ucretHref, type UcretNotu, araligiYaz, ortanca, tlYaz, ucretNotlari } from "@/lib/ucret";

export const revalidate = 900;


async function load() {
  const [all, iller, settings] = await Promise.all([getKayitlar(), getIller(), getSettings()]);
  const notlar = ucretNotlari(all);
  const yil = new Date(settings.veri_guncelleme ?? Date.now()).getFullYear();
  return { all, iller, settings, notlar, yil };
}

export async function generateMetadata(): Promise<Metadata> {
  const { yil, notlar } = await load();
  const ders = notlar.filter((n) => n.tur === "ders" && n.tl).map((n) => n.tl!);
  const masa = notlar.filter((n) => n.tur === "masa" && n.tl).map((n) => n.tl!);
  const title = `Masa tenisi ücretleri ${yil}: özel ders, kurs, masa kiralama`;
  return {
    title: { absolute: title },
    description: metaDesc(`Masa tenisi özel ders ücretleri ${araligiYaz(ders)}/saat, saatlik masa kiralama ${araligiYaz(masa)}. Kaynaklardan derlenen gerçek ücretler, il il fiyat aralıkları ve ücretsiz kurslar.`),
    alternates: { canonical: UCRET_PATH },
    openGraph: { ...OG, type: "article", url: UCRET_PATH, title, images: [OG_IMAGE] },
  };
}

const tarih = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("tr-TR", { month: "long", year: "numeric" }) : "");
const buyukBas = (s: string) => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);

export default async function UcretPage() {
  const { all, iller, settings, notlar, yil } = await load();
  const ders = notlar.filter((n) => n.tur === "ders" && n.tl);
  const masa = notlar.filter((n) => n.tur === "masa" && n.tl);
  const ucretsiz = notlar.filter((n) => n.tur === "ucretsiz");
  const uyelik = notlar.filter((n) => n.tur === "uyelik" || n.tur === "paket");
  const kamu = all.filter((k) => k.tip === "kamu_tesisi");

  // Platform aralıkları il başına bir kez: aynı il için her koç ilanında aynı genel aralık yazıyor.
  const ilAralik = new Map<string, { il: string; ilSlug: string; ders?: [number, number]; kurs?: [number, number]; koc: number }>();
  for (const n of notlar) {
    if (n.tur !== "platform-ders" && n.tur !== "platform-kurs") continue;
    const e = ilAralik.get(n.k.ilSlug) ?? { il: n.k.il, ilSlug: n.k.ilSlug, koc: all.filter((k) => k.ilSlug === n.k.ilSlug && k.tip === "koc").length };
    if (n.tur === "platform-ders") e.ders = n.aralik!; else e.kurs = n.aralik!;
    ilAralik.set(n.k.ilSlug, e);
  }
  const ilSatirlar = [...ilAralik.values()].sort((a, b) => b.koc - a.koc || a.il.localeCompare(b.il, "tr"));
  const pd = ilSatirlar.flatMap((x) => (x.ders ? [x.ders] : []));
  const pk = ilSatirlar.flatMap((x) => (x.kurs ? [x.kurs] : []));
  const aralikMetin = (ar: [number, number][]) => araligiYaz(ar.flat());

  const somut = [...masa, ...ders, ...uyelik, ...ucretsiz];
  const dersOrt = ortanca(ders.map((n) => n.tl!));
  const masaOrt = ortanca(masa.map((n) => n.tl!));
  const sss = [
    {
      s: "Masa tenisi özel ders ücreti ne kadar?",
      c: `Kaynaklarda bulduğumuz ${ders.length} saatlik özel ders ücreti ${araligiYaz(ders.map((n) => n.tl!))} arasında${dersOrt ? `, ortancası ${tlYaz(dersOrt)}` : ""}. Bunlar koç ilanlarındaki başlangıç ücretleri ve salonların ders ücretleri.${pd.length ? ` Ders platformu Armut'un il geneli aralığı ${aralikMetin(pd)}; bu aralık talebe göre değişir ve kişiye özel değildir.` : ""}`,
    },
    ...(masa.length ? [{
      s: "Saatlik masa tenisi masası kiralamak ne kadar?",
      c: `Bulduğumuz ${masa.length} saatlik masa ücreti ${araligiYaz(masa.map((n) => n.tl!))}: ${liste(masa.map((n) => `${n.k.ad} (${n.k.il}) ${tlYaz(n.tl!)}`))}. Bazı salonlar ücreti masa başına, bazıları kişi başına alır.`,
    }] : []),
    ...(pk.length ? [{
      s: "Masa tenisi kursu ücretleri ne kadar?",
      c: `Armut'un il geneli masa tenisi kursu aralığı ${aralikMetin(pk)}. Kulüp ve salonların kurs ücretleri çoğunlukla aylık ya da paket olarak belirlenir; ${uyelik.length ? `örneğin ${uyelik[0]!.k.ad}: ${uyelik[0]!.metin}` : "ücreti doğrudan sorun"}.`,
    }] : []),
    {
      s: "Ücretsiz masa tenisi kursu var mı?",
      c: `Evet. Belediyelerin, gençlik merkezlerinin ve halk eğitim merkezlerinin kursları genellikle ücretsiz ya da düşük ücretlidir. Bu rehberde ${kamu.length} kamu tesisi kaydı var${ucretsiz.length ? `; ücretsiz olduğu açıkça belirtilenler: ${liste(ucretsiz.map((n) => `${n.k.ad} (${n.k.il})`))}` : ""}.`,
    },
  ];
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: "Ücretler", path: UCRET_PATH }];
  const baslik = `Masa tenisi ücretleri ${yil}`;
  return (
    <>
      <JsonLd data={[
        {
          "@context": "https://schema.org", "@type": "Article", headline: `${baslik}: özel ders, kurs ve masa kiralama`, inLanguage: "tr",
          mainEntityOfPage: abs(UCRET_PATH), ...(settings.veri_guncelleme ? { dateModified: settings.veri_guncelleme } : {}),
          author: { "@type": "Organization", name: SITE_NAME }, publisher: { "@type": "Organization", name: SITE_NAME }, image: [abs(OG_IMAGE.url)],
        },
        breadcrumbJsonLd(crumbs),
        faqJsonLd(sss),
      ]} />
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header"><SiteNav active={null} /></header>
      <main id="content" tabIndex={-1}>
        <div className="wrap prose prose-wide">
          <Crumbs items={[crumbs[0]!, { name: "Ücretler" }]} />
          <h1>{baslik}: özel ders, kurs ve masa kiralama</h1>
          <p className="tagline-dark">
            Kulüp, salon ve koçların kendi sitelerinde, ilanlarında ve haberlerde yayımladığı ücretlerden derlendi
            {settings.veri_guncelleme ? ` (${tarih(settings.veri_guncelleme)})` : ""}. Ücretler sık değişir; gitmeden önce yerin kendisine sorun.
          </p>

          <h2>Özet</h2>
          <div className="table-scroll">
            <table className="ucret-table">
              <thead><tr><th scope="col">Ne için</th><th scope="col">Bulunan ücretler</th><th scope="col">Dayanak</th></tr></thead>
              <tbody>
                {masa.length ? <tr><th scope="row">Saatlik masa kiralama, serbest oyun</th><td>{araligiYaz(masa.map((n) => n.tl!))} / saat{masaOrt && masa.length > 2 ? <>, ortanca {tlYaz(masaOrt)}</> : null}</td><td>{masa.length} yerin kendi ücreti</td></tr> : null}
                {ders.length ? <tr><th scope="row">Özel ders (saatlik)</th><td>{araligiYaz(ders.map((n) => n.tl!))} / saat{dersOrt ? <>, ortanca {tlYaz(dersOrt)}</> : null}</td><td>{ders.length} ilan ve salon ücreti</td></tr> : null}
                {pd.length ? <tr><th scope="row">Özel ders, platform genel aralığı</th><td>{aralikMetin(pd)}</td><td>Armut, {pd.length} il; kişiye özel değil</td></tr> : null}
                {pk.length ? <tr><th scope="row">Kurs, platform genel aralığı</th><td>{aralikMetin(pk)}</td><td>Armut, {pk.length} il; kişiye özel değil</td></tr> : null}
                <tr><th scope="row">Belediye ve kamu kursları</th><td>Çoğunlukla ücretsiz ya da düşük ücretli</td><td><a href="/kamu-tesisleri">{kamu.length} kamu tesisi</a>{ucretsiz.length ? `, ${ucretsiz.length}'ünde ücretsiz olduğu açık` : ""}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="detail-note">
            &quot;Platform genel aralığı&quot;, ders platformu Armut&apos;un o ildeki bütün masa tenisi ilanları için gösterdiği aralıktır; tek bir koçun ücreti değildir.
            Ortanca, sıralanmış ücretlerin ortasındaki değerdir; birkaç çok yüksek ya da düşük ücretten etkilenmez.
          </p>

          <h2>Ücreti bilinen yerler</h2>
          <div className="table-scroll">
            <table className="ucret-table">
              <thead><tr><th scope="col">Yer</th><th scope="col">İl</th><th scope="col">Ücret notu</th></tr></thead>
              <tbody>
                {somut.map((n: UcretNotu, i) => (
                  <tr key={`${n.k.slug}-${i}`}>
                    <td><a href={kayitHref(n.k)}>{n.k.ad}</a><br /><small className="muted">{tipOf(n.k).ad}</small></td>
                    <td>{n.k.ilce ? `${n.k.ilce}, ` : ""}{n.k.il}</td>
                    <td>{buyukBas(n.metin)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {ilSatirlar.length ? (
            <>
              <h2>İl il özel ders ve kurs fiyat aralıkları</h2>
              <div className="table-scroll">
                <table className="ucret-table">
                  <thead><tr><th scope="col">İl</th><th scope="col">Özel ders</th><th scope="col">Kurs</th><th scope="col">Koç</th></tr></thead>
                  <tbody>
                    {ilSatirlar.map((x) => (
                      <tr key={x.ilSlug}>
                        <th scope="row"><a href={all.filter((k) => k.ilSlug === x.ilSlug && k.ucret).length >= UCRET_IL_SINIR ? ucretHref(x.ilSlug) : kursHref(x.ilSlug)}>{x.il}</a></th>
                        <td>{x.ders ? araligiYaz(x.ders) : "—"}</td>
                        <td>{x.kurs ? araligiYaz(x.kurs) : "—"}</td>
                        <td>{x.koc ? <a href={tipIlHref(TIP_BY_KEY.get("koc")!, x.ilSlug)}>{x.koc} koç</a> : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="detail-note">Kaynak: Armut il sayfaları. Aralıklar talebe göre değişir; bir koçun gerçek ücreti için ilanına ya da koça sorun.</p>
            </>
          ) : null}

          <h2>Ücreti etkileyenler</h2>
          <ul>
            <li><strong>Birebir mi grup mu:</strong> grup dersleri ve kurslar kişi başına genellikle birebir dersten ucuzdur.</li>
            <li><strong>Paket ve üyelik:</strong> salonlar aylık üyelik ya da 8, 16, 24 derslik paketlerde ders başına daha düşük ücret uygular.</li>
            <li><strong>Masa ücreti kimin:</strong> bazı salonlarda ders ücretine masa dahildir, bazılarında ayrıca alınır.</li>
            <li><strong>Kamu tesisleri:</strong> belediye, gençlik merkezi ve halk eğitim kursları çoğunlukla ücretsizdir ama kontenjanlıdır ve dönem başında kayıt alır.</li>
          </ul>

          <Sss items={sss} baslik="Masa tenisi ücretleri: sık sorulan sorular" />

          <h2>İlgili sayfalar</h2>
          <LinkGrid items={[
            { href: KURS_PATH, ad: "Masa tenisi kursları ve özel ders" },
            { href: "/koclar", ad: "Masa tenisi koçları" },
            { href: "/ozel-salonlar", ad: "Masa tenisi salonları" },
            { href: "/kamu-tesisleri", ad: "Belediye ve ücretsiz kurslar" },
            { href: "/rehber/ozel-ders-rehberi", ad: "Özel ders rehberi" },
          ]} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
