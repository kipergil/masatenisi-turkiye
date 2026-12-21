import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Feed } from "@/components/feed";
import { LinkGrid } from "@/components/sss";
import { getIller, getKayitlar } from "@/lib/data";
import { SAYFA_BOYU, breadcrumbJsonLd, listJsonLd, tipHref, tipIlHref, tipSayfaHref, metaDesc, seoTitle } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";
import { TIPLER, TIP_BY_SLUG, tipIndex } from "@/lib/tipler";

export const revalidate = 900;
export const dynamicParams = false;

export function generateStaticParams() {
  return TIPLER.map((t) => ({ tip: t.slug }));
}

type Props = { params: Promise<{ tip: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = TIP_BY_SLUG.get((await params).tip);
  if (!t) return { title: "Sayfa bulunamadı", robots: { index: false } };
  const n = (await getKayitlar()).filter((k) => k.tip === t.key).length;
  const title = `${t.cogul} (${n})`;
  return {
    title: seoTitle(title),
    description: metaDesc(`Türkiye'deki ${n} ${t.kucuk}, il ve ilçeye göre. ${t.giris}`),
    alternates: { canonical: tipHref(t), types: { "application/json": `/data/${t.slug}.json` } },
    openGraph: { ...OG, url: tipHref(t), title, images: [OG_IMAGE] },
  };
}

export default async function TipPage({ params }: Props) {
  const t = TIP_BY_SLUG.get((await params).tip);
  if (!t) notFound();
  const [all, iller] = await Promise.all([getKayitlar(), getIller()]);
  const list = all.filter((k) => k.tip === t.key);
  const ilSayi = new Map<string, number>();
  for (const k of list) ilSayi.set(k.ilSlug, (ilSayi.get(k.ilSlug) ?? 0) + 1);
  const ilList = iller.filter((i) => ilSayi.has(i.slug));
  return (
    <Feed
      view="liste"
      nav={null}
      scope={{ tip: t.key }}
      crumbs={[{ name: "Keşfet", path: "/" }, { name: t.cogul }]}
      h1={t.cogul}
      lead={t.giris}
      list={list}
      ssrLimit={SAYFA_BOYU}
      pager={{ current: 1, total: Math.ceil(list.length / SAYFA_BOYU), href: (n) => tipSayfaHref(t, n) }}
      heading={t.cogul}
      subheading={`${list.length} kayıt, ${ilList.length} ilde`}
      jsonLd={[listJsonLd(t.cogul, list), breadcrumbJsonLd([{ name: "Keşfet", path: "/" }, { name: t.cogul, path: tipHref(t) }])]}
    >
      <h2>İllere göre {t.cogul.toLocaleLowerCase("tr")}</h2>
      <LinkGrid items={ilList.map((i) => ({ href: tipIlHref(t, i.slug), ad: i.ad, n: ilSayi.get(i.slug) }))} />
      <h2>Diğer türler</h2>
      <LinkGrid cat items={TIPLER.filter((x) => x.key !== t.key).map((x) => ({ href: tipHref(x), ad: x.cogul, n: all.filter((k) => k.tip === x.key).length, c: tipIndex(x.key) }))} />
    </Feed>
  );
}
