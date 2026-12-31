import type { Metadata } from "next";
import { Feed } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getKayitlar } from "@/lib/data";
import { COCUK_PATH, UCRETSIZ_PATH, cocukMu, ilSayim } from "@/lib/konu";
import { KURS_PATH, kursHref, kursVerir } from "@/lib/kurs";
import { liste } from "@/lib/metin";
import { breadcrumbJsonLd, faqJsonLd, ilHref, listJsonLd, metaDesc, seoTitle } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";

export const revalidate = 900;

async function load() {
  const all = await getKayitlar();
  const list = all.filter(cocukMu);
  const kursIller = new Set(all.filter(kursVerir).map((k) => k.ilSlug));
  return { list, iller: ilSayim(list), kursIller };
}

export async function generateMetadata(): Promise<Metadata> {
  const { list, iller } = await load();
  const title = `Çocuklar için masa tenisi kursu ve kulüpler (${list.length})`;
  return {
    title: seoTitle(title),
    description: metaDesc(`Çocuklara masa tenisi kursu veren ${list.length} kulüp, salon, tesis ve koç, ${iller.length} ilde. Kaç yaşında başlanır, nasıl seçilir, faydaları ve ücretler.`),
    alternates: { canonical: COCUK_PATH },
    openGraph: { ...OG, url: COCUK_PATH, title, images: [OG_IMAGE] },
  };
}

export default async function CocukPage() {
  const { list, iller, kursIller } = await load();
  const yasli = list.filter((k) => k.yasSeviye).slice(0, 4);
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: "Çocuklar için masa tenisi", path: COCUK_PATH }];
  const sss = [
    {
      s: "Masa tenisine kaç yaşında başlanır?",
      c: `Kulüplerin çoğu ilkokul çağındaki çocukları alır; kesin yaş kulübe ve çocuğun boyuna göre değişir (masa 76 cm yüksekliğindedir).${yasli.length ? ` Kayıtlardaki örnekler: ${liste(yasli.map((k) => `${k.ad}: ${k.yasSeviye}`))}.` : ""} Kayıt olmadan önce hangi yaş grubunu aldıklarını kulübe sorun.`,
    },
    {
      s: "Çocuklar için masa tenisi kursu nerede var?",
      c: `Bu rehberde çocuklara uygun olduğu belirtilen ${list.length} kayıt var; en çok ${liste(iller.slice(0, 5).map((x) => `${x.ad} (${x.n})`))}. Belediye ve gençlik merkezlerinin yaz okulları da çocuk kursu açar.`,
    },
    {
      s: "Çocuğum için kurs seçerken nelere bakmalıyım?",
      c: "Antrenörün lisanslı olup olmadığına, grupların yaşa ve seviyeye göre ayrılıp ayrılmadığına, haftada kaç ders yapıldığına ve deneme dersi olup olmadığına bakın. Lisanslı oynamak ve turnuvalara katılmak için kulübe kayıt gerekir.",
    },
  ];
  return (
    <Feed
      view="liste"
      nav={null}
      duz
      crumbs={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))}
      h1="Çocuklar için masa tenisi kursu"
      lead={`Çocuklara kurs ve ders veren ${list.length} kulüp, salon, tesis ve koç, ${iller.length} ilde.`}
      intro={<p>En çok seçenek {liste(iller.slice(0, 5).map((x) => `${x.ad} (${x.n})`))} illerinde. Listede yalnızca çocuklara uygun olduğu kaynağında belirtilen yerler var; il sayfalarında başka kulüpler de olabilir.</p>}
      list={list}
      heading="Çocuklara kurs veren yerler"
      subheading={`${list.length} kayıt`}
      jsonLd={[listJsonLd("Çocuklar için masa tenisi kursu", list), breadcrumbJsonLd(crumbs), faqJsonLd(sss)]}
    >
      <h2>İllere göre</h2>
      <LinkGrid items={iller.map((x) => ({ href: kursIller.has(x.slug) ? kursHref(x.slug) : ilHref(x.slug), ad: `${x.ad}: çocuklar için masa tenisi`, n: x.n }))} />
      <Sss items={sss} baslik="Çocuklar için masa tenisi: sık sorulan sorular" />
      <h2>İlgili sayfalar</h2>
      <LinkGrid items={[
        { href: KURS_PATH, ad: "Masa tenisi kursları ve özel ders" },
        { href: UCRETSIZ_PATH, ad: "Ücretsiz masa tenisi kursları" },
        { href: "/kulupler", ad: "Masa tenisi kulüpleri" },
        { href: "/veteran-masa-tenisi", ad: "Veteran ve yetişkin masa tenisi" },
      ]} />
    </Feed>
  );
}
