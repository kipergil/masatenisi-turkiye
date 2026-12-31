import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs, JsonLd, SiteFooter, SiteNav } from "@/components/chrome";
import { LinkGrid, Sss } from "@/components/sss";
import { getIller, getKayitlar, getSettings } from "@/lib/data";
import { kursHref, kursVerir } from "@/lib/kurs";
import { liste } from "@/lib/metin";
import { breadcrumbJsonLd, de, faqJsonLd, ilHref, kayitHref, metaDesc, tipOf } from "@/lib/seo";
import { OG, OG_IMAGE, SITE_NAME, abs } from "@/lib/site";
import { UCRET_IL_SINIR, UCRET_PATH, araligiYaz, ortanca, tlYaz, ucretHref, ucretNotlari } from "@/lib/ucret";

export const revalidate = 900;
export const dynamicParams = true;

export async function generateStaticParams() {
  const n = new Map<string, number>();
  for (const k of await getKayitlar()) if (k.ucret) n.set(k.ilSlug, (n.get(k.ilSlug) ?? 0) + 1);
  return [...n].filter(([, v]) => v >= UCRET_IL_SINIR).map(([il]) => ({ il }));
}

type Props = { params: Promise<{ il: string }> };

async function load(p: Props["params"]) {
  const { il } = await p;
  const [all, iller, settings] = await Promise.all([getKayitlar(), getIller(), getSettings()]);
  const ilRow = iller.find((i) => i.slug === il);
  if (!ilRow) return null;
  const ilList = all.filter((k) => k.ilSlug === il);
  const ucretli = ilList.filter((k) => k.ucret);
  if (!ucretli.length) return null;
  const notlar = ucretNotlari(ucretli);
  const yil = new Date(settings.veri_guncelleme ?? Date.now()).getFullYear();
  return { il: ilRow, ilList, ucretli, notlar, settings, yil };
}

const buyukBas = (s: string) => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
const tarih = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("tr-TR", { month: "long", year: "numeric" }) : "");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load(params);
  if (!d) return { title: "Sayfa bulunamadı", robots: { index: false } };
  const ders = d.notlar.filter((n) => n.tur === "ders" && n.tl).map((n) => n.tl!);
  const masa = d.notlar.filter((n) => n.tur === "masa" && n.tl).map((n) => n.tl!);
  const title = `${d.il.ad} masa tenisi ücretleri ${d.yil}: kurs, özel ders, masa`;
  const parca = [ders.length ? `özel ders ${araligiYaz(ders)}/saat` : "", masa.length ? `masa kiralama ${araligiYaz(masa)}/saat` : ""].filter(Boolean).join(", ");
  return {
    title: { absolute: title },
    description: metaDesc(`${de(d.il.ad)} masa tenisi ücretleri: ${parca || `${d.ucretli.length} yerin ücret bilgisi`}. Kulüp, salon ve koçların kaynaklı ücretleri ve ücretsiz seçenekler.`),
    alternates: { canonical: ucretHref(d.il.slug) },
    openGraph: { ...OG, type: "article", url: ucretHref(d.il.slug), title, images: [OG_IMAGE] },
    ...(d.ucretli.length >= UCRET_IL_SINIR ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function UcretIlPage({ params }: Props) {
  const d = await load(params);
  if (!d) notFound();
  const { il, ilList, ucretli, notlar, settings, yil } = d;
  const ders = notlar.filter((n) => n.tur === "ders" && n.tl);
  const masa = notlar.filter((n) => n.tur === "masa" && n.tl);
  const pd = notlar.find((n) => n.tur === "platform-ders")?.aralik;
  const pk = notlar.find((n) => n.tur === "platform-kurs")?.aralik;
  const kamu = ilList.filter((k) => k.tip === "kamu_tesisi");
  const somut = notlar.filter((n) => n.tur !== "platform-ders" && n.tur !== "platform-kurs");
  const dersOrt = ortanca(ders.map((n) => n.tl!));
  const baslik = `${il.ad} masa tenisi ücretleri ${yil}`;
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: "Ücretler", path: UCRET_PATH }, { name: il.ad, path: ucretHref(il.slug) }];
  const sss = [
    ...(ders.length || pd ? [{
      s: `${de(il.ad)} masa tenisi özel ders ücreti ne kadar?`,
      c: `${ders.length ? `Kaynaklarda bulduğumuz ${ders.length} saatlik özel ders ücreti ${araligiYaz(ders.map((n) => n.tl!))}${dersOrt && ders.length > 2 ? `, ortancası ${tlYaz(dersOrt)}` : ""}.` : ""}${pd ? ` Ders platformu Armut'un ${il.ad} geneli aralığı ${araligiYaz(pd)}; bu aralık kişiye özel değildir.` : ""}`.trim(),
    }] : []),
    ...(masa.length ? [{
      s: `${de(il.ad)} saatlik masa tenisi masası kiralamak ne kadar?`,
      c: `${liste(masa.map((n) => `${n.k.ad} ${tlYaz(n.tl!)}`))}. Bazı salonlar ücreti masa başına, bazıları kişi başına alır.`,
    }] : []),
    {
      s: `${de(il.ad)} ücretsiz masa tenisi var mı?`,
      c: kamu.length
        ? `Bu rehberde ${il.ad} için ${kamu.length} belediye ve kamu tesisi kaydı var: ${liste(kamu.slice(0, 4).map((k) => k.ad))}. Kamu tesislerinin kursları genellikle ücretsiz ya da düşük ücretlidir.`
        : `Bu rehberde ${il.ad} için kamu tesisi kaydı yok. Halk eğitim merkezinin e-Yaygın'daki kurslarına ve gençlik merkezlerine bakın.`,
    },
  ];
  return (
    <>
      <JsonLd data={[
        {
          "@context": "https://schema.org", "@type": "Article", headline: `${baslik}: kurs, özel ders ve masa kiralama`, inLanguage: "tr",
          mainEntityOfPage: abs(ucretHref(il.slug)), ...(settings.veri_guncelleme ? { dateModified: settings.veri_guncelleme } : {}),
          author: { "@type": "Organization", name: SITE_NAME }, publisher: { "@type": "Organization", name: SITE_NAME }, image: [abs(OG_IMAGE.url)],
        },
        breadcrumbJsonLd(crumbs),
        faqJsonLd(sss),
      ]} />
      <a className="skip-link" href="#content">İçeriğe geç</a>
      <header className="site-header"><SiteNav active={null} /></header>
      <main id="content" tabIndex={-1}>
        <div className="wrap prose prose-wide">
          <Crumbs items={[crumbs[0]!, crumbs[1]!, { name: il.ad }]} />
          <h1>{baslik}: kurs, özel ders ve masa kiralama</h1>
          <p className="tagline-dark">
            {de(il.ad)} {ucretli.length} kulüp, salon ve koçun yayımladığı ücretlerden derlendi{settings.veri_guncelleme ? ` (${tarih(settings.veri_guncelleme)})` : ""}.
            Ücretler sık değişir; gitmeden önce yerin kendisine sorun.
          </p>
          <h2>Özet</h2>
          <div className="table-scroll">
            <table className="ucret-table">
              <thead><tr><th scope="col">Ne için</th><th scope="col">Bulunan ücretler</th><th scope="col">Dayanak</th></tr></thead>
              <tbody>
                {masa.length ? <tr><th scope="row">Saatlik masa kiralama</th><td>{araligiYaz(masa.map((n) => n.tl!))} / saat</td><td>{masa.length} yerin kendi ücreti</td></tr> : null}
                {ders.length ? <tr><th scope="row">Özel ders (saatlik)</th><td>{araligiYaz(ders.map((n) => n.tl!))} / saat{dersOrt && ders.length > 2 ? <>, ortanca {tlYaz(dersOrt)}</> : null}</td><td>{ders.length} ilan ve salon ücreti</td></tr> : null}
                {pd ? <tr><th scope="row">Özel ders, platform genel aralığı</th><td>{araligiYaz(pd)}</td><td>Armut, {il.ad} geneli; kişiye özel değil</td></tr> : null}
                {pk ? <tr><th scope="row">Kurs, platform genel aralığı</th><td>{araligiYaz(pk)}</td><td>Armut, {il.ad} geneli; kişiye özel değil</td></tr> : null}
                <tr><th scope="row">Belediye ve kamu kursları</th><td>Çoğunlukla ücretsiz ya da düşük ücretli</td><td>{kamu.length ? `${kamu.length} kamu tesisi` : "Bu ilde kayıt yok"}</td></tr>
              </tbody>
            </table>
          </div>
          <h2>Ücreti bilinen yerler</h2>
          <div className="table-scroll">
            <table className="ucret-table">
              <thead><tr><th scope="col">Yer</th><th scope="col">İlçe</th><th scope="col">Ücret notu</th></tr></thead>
              <tbody>
                {somut.map((n, i) => (
                  <tr key={`${n.k.slug}-${i}`}>
                    <td><a href={kayitHref(n.k)}>{n.k.ad}</a><br /><small className="muted">{tipOf(n.k).ad}</small></td>
                    <td>{n.k.ilce || "—"}</td>
                    <td>{buyukBas(n.metin)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Sss items={sss} baslik={`${il.ad} masa tenisi ücretleri: sık sorulan sorular`} />
          <h2>{il.ad} için diğer sayfalar</h2>
          <LinkGrid items={[
            { href: kursHref(il.slug), ad: `${il.ad} masa tenisi kursu ve özel ders`, n: ilList.filter(kursVerir).length },
            { href: ilHref(il.slug), ad: `${de(il.ad)} masa tenisi oynanacak yerler`, n: ilList.length },
            { href: UCRET_PATH, ad: "Türkiye geneli masa tenisi ücretleri" },
          ]} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
