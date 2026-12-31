import type { Metadata } from "next";
import { Feed } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getKayitlar, getPages } from "@/lib/data";
import { COCUK_PATH, VETERAN_PATH, ilSayim, veteranMi } from "@/lib/konu";
import { KURS_PATH } from "@/lib/kurs";
import { liste } from "@/lib/metin";
import { breadcrumbJsonLd, faqJsonLd, listJsonLd, metaDesc, seoTitle } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";

export const revalidate = 900;

async function load() {
  const [all, pages] = await Promise.all([getKayitlar(), getPages()]);
  const list = all.filter(veteranMi);
  return { list, iller: ilSayim(list), yazi: pages.find((p) => p.tur === "rehber" && p.slug === "veteran-masa-tenisi") };
}

export async function generateMetadata(): Promise<Metadata> {
  const { list, iller } = await load();
  const title = `Veteran ve yetişkin masa tenisi: kulüpler ve dernekler (${list.length})`;
  return {
    title: seoTitle(title),
    description: metaDesc(`Veteran ve yetişkinlere yönelik ${list.length} masa tenisi kulübü, derneği ve tesisi, ${iller.length} ilde. Yetişkin olarak başlamak ve veteran turnuvaları.`),
    alternates: { canonical: VETERAN_PATH },
    openGraph: { ...OG, url: VETERAN_PATH, title, images: [OG_IMAGE] },
  };
}

export default async function VeteranPage() {
  const { list, iller, yazi } = await load();
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: "Veteran ve yetişkin masa tenisi", path: VETERAN_PATH }];
  const sss = [
    {
      s: "Yetişkin biri masa tenisine başlayabilir mi?",
      c: "Evet. Kulüplerin çoğu yetişkinleri de alır; veteran dernekleri ve masa kiralanan salonlar yetişkinlerin en sık başladığı yerlerdir. Özel ders, tekniği kısa sürede oturtmanın en hızlı yoludur.",
    },
    {
      s: "Veteran masa tenisi kulüpleri hangi illerde var?",
      c: `Bu rehberde veteran ya da yetişkinlere yönelik olduğu belirtilen ${list.length} kayıt var; en çok ${liste(iller.slice(0, 4).map((x) => `${x.ad} (${x.n})`))}.`,
    },
    {
      s: "Veteran turnuvalarına kimler katılabilir?",
      c: "Veteran kategorileri yaşa göre ayrılır ve katılım koşullarını federasyonun veteran talimatı belirler. Güncel yaş grupları ve turnuva takvimi için Türkiye Masa Tenisi Federasyonu'nun duyurularına ya da ilinizdeki temsilciliğe bakın.",
    },
  ];
  return (
    <Feed
      view="liste"
      nav={null}
      duz
      crumbs={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))}
      h1="Veteran ve yetişkin masa tenisi"
      lead={`Yetişkinlere ve veteran oyunculara yönelik ${list.length} kulüp, dernek ve tesis, ${iller.length} ilde.`}
      intro={<p>Veteran dernekleri ve kulüpleri en çok {liste(iller.slice(0, 4).map((x) => `${x.ad} (${x.n})`))} illerinde. Listede yalnızca veteran ya da yetişkinlere yönelik olduğu kaynağında belirtilen yerler var; diğer kulüplerin çoğu da yetişkin üye alır.</p>}
      list={list}
      heading="Veteran ve yetişkinlere yönelik yerler"
      subheading={`${list.length} kayıt`}
      jsonLd={[listJsonLd("Veteran ve yetişkin masa tenisi", list), breadcrumbJsonLd(crumbs), faqJsonLd(sss)]}
    >
      <Sss items={sss} baslik="Veteran ve yetişkin masa tenisi: sık sorulan sorular" />
      <h2>İlgili sayfalar</h2>
      <LinkGrid items={[
        ...(yazi ? [{ href: `/rehber/${yazi.slug}`, ad: "Veteran masa tenisi rehberi" }] : []),
        { href: "/kulupler", ad: "Masa tenisi kulüpleri" },
        { href: "/ozel-salonlar", ad: "Masa kiralanan salonlar" },
        { href: KURS_PATH, ad: "Kurs ve özel ders" },
        { href: COCUK_PATH, ad: "Çocuklar için masa tenisi" },
      ]} />
    </Feed>
  );
}
