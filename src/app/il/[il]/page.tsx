import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Feed } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getIller, getKanallar, getKayitlar, ilceSayim, tipSayim } from "@/lib/data";
import { kursHref, kursVerir } from "@/lib/kurs";
import { PLATFORM_BY_KEY } from "@/lib/kanal";
import { ilGiris, turOzeti, yerSss } from "@/lib/metin";
import { breadcrumbJsonLd, de, faqJsonLd, metaDesc, seoTitle, ilHref, ilceHref, listJsonLd, tipIlHref } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";
import { tipIndex } from "@/lib/tipler";

export const revalidate = 900;
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getIller()).map((i) => ({ il: i.slug }));
}

type Props = { params: Promise<{ il: string }> };

async function load(p: Props["params"]) {
  const { il } = await p;
  const [all, iller, kanallar] = await Promise.all([getKayitlar(), getIller(), getKanallar()]);
  const ilRow = iller.find((i) => i.slug === il);
  if (!ilRow) return null;
  const sayi = new Map<string, number>();
  for (const k of all) sayi.set(k.ilSlug, (sayi.get(k.ilSlug) ?? 0) + 1);
  return { il: ilRow, iller, sayi, list: all.filter((k) => k.ilSlug === il), kanallar: kanallar.filter((k) => k.ilSlug === il) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load(params);
  if (!d) return { title: "Sayfa bulunamadı", robots: { index: false } };
  const title = `${de(d.il.ad)} masa tenisi oynanacak yerler (${d.list.length})`;
  return {
    title: seoTitle(title),
    description: metaDesc(`${de(d.il.ad)} masa tenisi oynanan ${d.list.length} yer ve koç: ${turOzeti(d.list, 4)}. İlçelere göre liste, ücretler ve harita.`),
    alternates: { canonical: ilHref(d.il.slug) },
    openGraph: { ...OG, url: ilHref(d.il.slug), title, images: [OG_IMAGE] },
  };
}

export default async function IlPage({ params }: Props) {
  const d = await load(params);
  if (!d) notFound();
  const { il, iller, list, sayi, kanallar } = d;
  const kurs = list.filter(kursVerir).length;
  // Komşuluk verisi yok; il merkezleri arasındaki kuş uçuşu uzaklık yeterince iyi bir yaklaşım.
  const yakin = il.lat == null ? [] : iller
    .filter((i) => i.slug !== il.slug && i.lat != null && i.lng != null)
    .map((i) => ({ i, km: Math.hypot((i.lat! - il.lat!) * 111, (i.lng! - il.lng!) * 85) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, 8);
  const ilceler = ilceSayim(list);
  const ilcesiz = list.filter((k) => !k.ilce).length;
  const sss = yerSss(il.ad, list);
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: "İller", path: "/iller" }, { name: il.ad, path: ilHref(il.slug) }];
  return (
    <Feed
      view="liste"
      nav="iller"
      scope={{ il: il.slug }}
      crumbs={[crumbs[0]!, crumbs[1]!, { name: il.ad }]}
      h1={`${de(il.ad)} masa tenisi oynanacak yerler`}
      lead={`${de(il.ad)} masa tenisi oynayabileceğiniz yerler ve ders alabileceğiniz kişiler: ${turOzeti(list)}. ${il.bolge} Bölgesi.`}
      intro={il.aciklama
        ? <div dangerouslySetInnerHTML={{ __html: il.aciklama }} />
        : ilGiris(il, list).map((p, i) => <p key={i}>{p}</p>)}
      list={list}
      heading={`${de(il.ad)} masa tenisi`}
      subheading={`${list.length} kayıt`}
      jsonLd={[listJsonLd(`${de(il.ad)} masa tenisi`, list), breadcrumbJsonLd(crumbs), ...(sss.length ? [faqJsonLd(sss)] : [])]}
    >
      <h2>{de(il.ad)} türe göre</h2>
      <LinkGrid cat items={tipSayim(list).map((x) => ({ href: tipIlHref(x.tip, il.slug), ad: x.tip.ad, n: x.n, c: tipIndex(x.tip.key) }))} />
      {kurs ? (
        <p className="detail-note"><a href={kursHref(il.slug)}>{il.ad} masa tenisi kursu ve özel ders</a>: kurs, grup dersi ya da özel ders veren {kurs} kayıt tek sayfada.</p>
      ) : null}
      {ilceler.length ? (
        <>
          <h2>{il.ad} ilçeleri</h2>
          <LinkGrid items={ilceler.map((x) => ({ href: ilceHref(il.slug, x.slug), ad: x.ad, n: x.n }))} />
          {ilcesiz ? <p className="detail-note">{ilcesiz} kaydın ilçesi kaynaklarda belirtilmediği için ilçe listesinde yer almıyor.</p> : null}
        </>
      ) : <p className="detail-note">Bu ildeki kayıtların ilçesi kaynaklarda belirtilmemiş.</p>}
      <Sss items={sss} baslik={`${il.ad} masa tenisi: sık sorulan sorular`} />
      {kanallar.length ? (
        <>
          <h2>{il.ad} masa tenisi kanalları ve hesapları</h2>
          <ul className="link-grid">
            {kanallar.map((k) => (
              <li key={k.slug}><a href={k.url} target="_blank" rel="noopener nofollow"><span>{k.ad}</span><span className="count">{PLATFORM_BY_KEY.get(k.platform)?.ad ?? k.platform}</span></a></li>
            ))}
          </ul>
        </>
      ) : null}
      {yakin.length ? (
        <>
          <h2>{il.ad} yakınındaki iller</h2>
          <LinkGrid items={yakin.map(({ i }) => ({ href: ilHref(i.slug), ad: i.ad, n: sayi.get(i.slug) ?? 0 }))} />
        </>
      ) : null}
      <h2>{il.bolge} Bölgesi&apos;ndeki diğer iller</h2>
      <LinkGrid items={iller.filter((i) => i.bolge === il.bolge && i.slug !== il.slug).map((i) => ({ href: ilHref(i.slug), ad: i.ad }))} />
    </Feed>
  );
}
