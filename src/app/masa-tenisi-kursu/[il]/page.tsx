import type { Metadata } from "next";
import { Ozet } from "@/components/ozet";
import { notFound } from "next/navigation";
import { Feed } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getIller, getKayitlar, ilceSayim, tipSayim } from "@/lib/data";
import { KURS_ILCE_SINIR, KURS_PATH, kursGiris, kursHref, kursSss, kursVerir } from "@/lib/kurs";
import { BOLGELER, bolgeninKayitlari } from "@/lib/bolge";
import { breadcrumbJsonLd, de, faqJsonLd, ilHref, ilceHref, listJsonLd, metaDesc, seoTitle, tipIlHref } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";
import { tipIndex } from "@/lib/tipler";

export const revalidate = 900;
// Kurs kaydı olmayan iller de açılır (filtreden gelinebilir) ama dizine eklenmez.
export const dynamicParams = true;
const INCE_SINIR = 3;

export async function generateStaticParams() {
  const all = (await getKayitlar()).filter(kursVerir);
  return [...new Set(all.map((k) => k.ilSlug))].map((il) => ({ il }));
}

type Props = { params: Promise<{ il: string }> };

async function load(p: Props["params"]) {
  const { il } = await p;
  const [all, iller] = await Promise.all([getKayitlar(), getIller()]);
  const ilRow = iller.find((i) => i.slug === il);
  if (!ilRow) return null;
  const kurslar = all.filter(kursVerir);
  return { il: ilRow, iller, kurslar, ilList: all.filter((k) => k.ilSlug === il), list: kurslar.filter((k) => k.ilSlug === il) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load(params);
  if (!d) return { title: "Sayfa bulunamadı", robots: { index: false } };
  const title = `${d.il.ad} masa tenisi kursu ve özel ders (${d.list.length})`;
  const path = kursHref(d.il.slug);
  return {
    title: seoTitle(title),
    description: metaDesc(d.list.length
      ? `${de(d.il.ad)} masa tenisi kursu, grup dersi ve özel ders veren ${d.list.length} yer ve koç: ${d.list.slice(0, 3).map((k) => k.ad).join(", ")}${d.list.length > 3 ? " ve diğerleri" : ""}. Ücretler ve iletişim.`
      : `${de(d.il.ad)} kurs ya da ders verdiği bilinen kayıt henüz yok; ildeki kulüp ve tesislere bakın.`),
    alternates: { canonical: path },
    openGraph: { ...OG, url: path, title, images: [OG_IMAGE] },
    ...(d.list.length >= INCE_SINIR ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function KursIlPage({ params }: Props) {
  const d = await load(params);
  if (!d) notFound();
  const { il, iller, kurslar, ilList, list } = d;
  const sss = kursSss(il.ad, list);
  const ilceler = ilceSayim(list);
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: "Kurslar ve özel ders", path: KURS_PATH }, { name: il.ad, path: kursHref(il.slug) }];
  const diger = new Map<string, number>();
  for (const k of kurslar) if (k.ilSlug !== il.slug) diger.set(k.ilSlug, (diger.get(k.ilSlug) ?? 0) + 1);
  const yakin = iller
    .filter((i) => diger.has(i.slug) && i.lat != null && il.lat != null)
    .map((i) => ({ i, km: Math.hypot((i.lat! - il.lat!) * 111, (i.lng! - il.lng!) * 85) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, 8);
  return (
    <Feed
      view="liste"
      nav={null}
      scope={{ il: il.slug, kapsam: "kurs" }}
      ozet={<Ozet yer={`${il.ad} kurs ve özel ders`} list={list} />}
      crumbs={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))}
      h1={`${il.ad} masa tenisi kursu ve özel ders`}
      lead={list.length
        ? `${de(il.ad)} kurs, grup dersi ya da özel ders veren ${list.length} kulüp, salon, tesis ve koç.`
        : `${de(il.ad)} kurs ya da ders verdiği bilinen kayıt henüz yok. İldeki kulüpler ve tesisler kurs düzenliyor olabilir; aşağıdaki bağlantılara bakın.`}
      intro={list.length ? kursGiris(il.ad, list).map((p, i) => <p key={i}>{p}</p>) : undefined}
      list={list}
      heading={`${il.ad} masa tenisi kursları ve özel ders`}
      subheading={`${list.length} kayıt`}
      jsonLd={[listJsonLd(`${il.ad} masa tenisi kursu`, list), breadcrumbJsonLd(crumbs), ...(sss.length ? [faqJsonLd(sss)] : [])]}
    >
      {list.length ? (
        <>
          <h2>Türe göre</h2>
          <LinkGrid cat items={tipSayim(list).map((x) => ({ href: tipIlHref(x.tip, il.slug), ad: `${il.ad}: ${x.tip.ad.toLocaleLowerCase("tr")}`, n: ilList.filter((k) => k.tip === x.tip.key).length, c: tipIndex(x.tip.key) }))} />
        </>
      ) : null}
      {ilceler.length ? (
        <>
          <h2>İlçelere göre</h2>
          <LinkGrid items={[
            ...BOLGELER.filter((b) => b.il === il.slug).map((b) => ({ href: kursHref(il.slug, b.slug), ad: `${il.ad} ${b.ad} masa tenisi kursu`, n: bolgeninKayitlari(b, list).length })),
            ...ilceler.map((x) => ({ href: x.n >= KURS_ILCE_SINIR ? kursHref(il.slug, x.slug) : ilceHref(il.slug, x.slug), ad: x.n >= KURS_ILCE_SINIR ? `${x.ad} masa tenisi kursu` : x.ad, n: x.n })),
          ]} />
        </>
      ) : null}
      <Sss items={sss} baslik={`${il.ad} masa tenisi kursu: sık sorulan sorular`} />
      <h2>{il.ad} için diğer sayfalar</h2>
      <LinkGrid items={[
        { href: ilHref(il.slug), ad: `${de(il.ad)} masa tenisi oynanacak yerler`, n: ilList.length },
        { href: "/masa-tenisi-ucretleri", ad: "Masa tenisi ücretleri: il il karşılaştırma" },
      ]} />
      {yakin.length ? (
        <>
          <h2>Yakın illerde masa tenisi kursu</h2>
          <LinkGrid items={yakin.map(({ i }) => ({ href: kursHref(i.slug), ad: i.ad, n: diger.get(i.slug) }))} />
        </>
      ) : null}
    </Feed>
  );
}
