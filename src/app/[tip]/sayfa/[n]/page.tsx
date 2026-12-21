import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Feed } from "@/components/feed";
import { getKayitlar } from "@/lib/data";
import { SAYFA_BOYU, breadcrumbJsonLd, listJsonLd, metaDesc, seoTitle, tipHref, tipSayfaHref } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";
import { TIPLER, TIP_BY_SLUG } from "@/lib/tipler";

export const revalidate = 900;
// Kayıt sayısı artınca yeni sayfalar ilk ziyarette çizilir.
export const dynamicParams = true;

export async function generateStaticParams() {
  const all = await getKayitlar();
  return TIPLER.flatMap((t) => {
    const total = Math.ceil(all.filter((k) => k.tip === t.key).length / SAYFA_BOYU);
    return Array.from({ length: Math.max(0, total - 1) }, (_, i) => ({ tip: t.slug, n: String(i + 2) }));
  });
}

type Props = { params: Promise<{ tip: string; n: string }> };

async function load(p: Props["params"]) {
  const { tip, n } = await p;
  const t = TIP_BY_SLUG.get(tip);
  const sayfa = Number(n);
  if (!t || !/^\d+$/.test(n)) return null;
  const list = (await getKayitlar()).filter((k) => k.tip === t.key);
  const total = Math.ceil(list.length / SAYFA_BOYU);
  return { t, sayfa, total, list: list.slice((sayfa - 1) * SAYFA_BOYU, sayfa * SAYFA_BOYU), hepsi: list.length };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load(params);
  if (!d || d.sayfa < 2 || d.sayfa > d.total) return { title: "Sayfa bulunamadı", robots: { index: false } };
  const path = tipSayfaHref(d.t, d.sayfa);
  const title = `${d.t.cogul}, sayfa ${d.sayfa}`;
  return {
    title: seoTitle(title),
    description: metaDesc(`${d.t.cogul}: ${d.hepsi} kaydın ${(d.sayfa - 1) * SAYFA_BOYU + 1}–${(d.sayfa - 1) * SAYFA_BOYU + d.list.length} arası. ${d.list.slice(0, 3).map((k) => k.ad).join(", ")} ve diğerleri.`),
    alternates: { canonical: path },
    openGraph: { ...OG, url: path, title, images: [OG_IMAGE] },
  };
}

export default async function TipSayfa({ params }: Props) {
  const d = await load(params);
  if (!d) notFound();
  if (d.sayfa === 1) permanentRedirect(tipHref(d.t));
  if (d.sayfa < 1 || d.sayfa > d.total) notFound();
  const { t, sayfa, total, list, hepsi } = d;
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: t.cogul, path: tipHref(t) }, { name: `Sayfa ${sayfa}`, path: tipSayfaHref(t, sayfa) }];
  return (
    <Feed
      view="liste"
      nav={null}
      duz
      scope={{ tip: t.key }}
      crumbs={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))}
      h1={`${t.cogul}, sayfa ${sayfa}`}
      lead={`${hepsi} kaydın ${(sayfa - 1) * SAYFA_BOYU + 1}–${(sayfa - 1) * SAYFA_BOYU + list.length} arası. Arama, süzgeç ve harita için ilk sayfaya dönün.`}
      list={list}
      pager={{ current: sayfa, total, href: (n) => tipSayfaHref(t, n) }}
      heading={`${t.cogul}, sayfa ${sayfa} / ${total}`}
      subheading={`${list.length} kayıt`}
      jsonLd={[listJsonLd(`${t.cogul}, sayfa ${sayfa}`, list), breadcrumbJsonLd(crumbs)]}
    >
      <p><a href={tipHref(t)}>← {t.cogul}: arama, süzgeç ve harita</a></p>
    </Feed>
  );
}
