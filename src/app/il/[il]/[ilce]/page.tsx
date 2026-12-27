import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Feed } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getIller, getKayitlar, vitrinSec, ilceSayim } from "@/lib/data";
import { turOzeti, yerSss } from "@/lib/metin";
import { breadcrumbJsonLd, de, faqJsonLd, metaDesc, seoTitle, ilHref, ilceHref, listJsonLd } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";

export const revalidate = 900;
export const dynamicParams = false;

export async function generateStaticParams() {
  const seen = new Set<string>();
  const out: { il: string; ilce: string }[] = [];
  for (const k of await getKayitlar()) {
    if (!k.ilceSlug || seen.has(`${k.ilSlug}/${k.ilceSlug}`)) continue;
    seen.add(`${k.ilSlug}/${k.ilceSlug}`);
    out.push({ il: k.ilSlug, ilce: k.ilceSlug });
  }
  return out;
}

type Props = { params: Promise<{ il: string; ilce: string }> };

async function load(p: Props["params"]) {
  const { il, ilce } = await p;
  const [all, iller] = await Promise.all([getKayitlar(), getIller()]);
  const ilRow = iller.find((i) => i.slug === il);
  const ilList = all.filter((k) => k.ilSlug === il);
  const list = ilList.filter((k) => k.ilceSlug === ilce);
  if (!ilRow || !list.length) return null;
  return { il: ilRow, ilce: { ad: list[0]!.ilce, slug: ilce }, ilList, list };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load(params);
  if (!d) return { title: "Sayfa bulunamadı", robots: { index: false } };
  const yer = `${d.ilce.ad}, ${d.il.ad}`;
  const title = `${de(d.ilce.ad)} masa tenisi, ${d.il.ad} (${d.list.length})`;
  const path = ilceHref(d.il.slug, d.ilce.slug);
  return {
    title: seoTitle(title),
    description: metaDesc(`${yer} için masa tenisi rehberi: ${turOzeti(d.list, 4)}. ${d.list.slice(0, 3).map((k) => k.ad).join(", ")}. Adres, telefon ve harita.`),
    ...(d.list.length >= 3 ? {} : { robots: { index: false, follow: true } }),
    alternates: { canonical: path },
    openGraph: { ...OG, url: path, title, images: [OG_IMAGE] },
  };
}

export default async function IlcePage({ params }: Props) {
  const d = await load(params);
  if (!d) notFound();
  const { il, ilce, list, ilList } = d;
  const yer = `${ilce.ad}, ${il.ad}`;
  const sss = yerSss(yer, list).slice(0, 3);
  const crumbs = [
    { name: "Keşfet", path: "/" }, { name: "İller", path: "/iller" }, { name: il.ad, path: ilHref(il.slug) },
    { name: ilce.ad, path: ilceHref(il.slug, ilce.slug) },
  ];
  return (
    <Feed
      view="liste"
      nav="iller"
      scope={{ il: il.slug, ilce: ilce.slug }}
      vitrin={{ list: vitrinSec(list, ilce.slug), baslik: `${ilce.ad} bölgesinde öne çıkanlar`, yer: "ilce-vitrin" }}
      crumbs={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))}
      h1={`${ilce.ad} masa tenisi (${il.ad})`}
      lead={`${de(yer)} masa tenisi oynayabileceğiniz yerler ve ders alabileceğiniz kişiler: ${turOzeti(list)}.`}
      list={list}
      heading={`${de(yer)} masa tenisi`}
      subheading={`${list.length} kayıt`}
      jsonLd={[listJsonLd(`${de(yer)} masa tenisi`, list), breadcrumbJsonLd(crumbs), ...(sss.length ? [faqJsonLd(sss)] : [])]}
    >
      <h2>{il.ad} ilinin diğer ilçeleri</h2>
      <LinkGrid items={[
        { href: ilHref(il.slug), ad: `${il.ad}: tüm kayıtlar`, n: ilList.length },
        ...ilceSayim(ilList).filter((x) => x.slug !== ilce.slug).map((x) => ({ href: ilceHref(il.slug, x.slug), ad: x.ad, n: x.n })),
      ]} />
      <Sss items={sss} baslik={`${ilce.ad} masa tenisi: sık sorulan sorular`} />
    </Feed>
  );
}
