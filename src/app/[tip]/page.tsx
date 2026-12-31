import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Feed } from "@/components/feed";
import { Cipler, LinkGrid } from "@/components/sss";
import { Ozet } from "@/components/ozet";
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
  const ilceSayisi = new Set(list.filter((k) => k.ilceSlug).map((k) => `${k.ilSlug}/${k.ilceSlug}`)).size;
  const puanli = list.filter((k) => k.puan != null).length;
  const ilSirali = [...ilList].sort((a, b) => (ilSayi.get(b.slug) ?? 0) - (ilSayi.get(a.slug) ?? 0) || a.ad.localeCompare(b.ad, "tr"));
  const bolgeler = [...new Set(ilList.map((i) => i.bolge))].sort((a, b) => a.localeCompare(b, "tr"));
  return (
    <Feed
      view="liste"
      nav={null}
      sayfa="il-sayfa"
      heroCat={tipIndex(t.key)}
      scope={{ tip: t.key }}
      ozet={<Ozet yer="Türkiye" list={list} ilceler={false} />}
      crumbs={[{ name: "Keşfet", path: "/" }, { name: t.cogul }]}
      h1={t.cogul}
      lead={t.giris}
      kpis={[
        { num: list.length, label: "kayıt" },
        { num: ilList.length, label: "il", href: "#iller" },
        ...(ilceSayisi ? [{ num: ilceSayisi, label: "ilçe" }] : []),
        ...(puanli ? [{ num: puanli, label: "Google puanı olan" }] : []),
      ]}
      heroExtra={
        <ul className="hero-turler" aria-label="En çok kayıt olan iller">
          {ilSirali.slice(0, 8).map((i) => <li key={i.slug}><a href={tipIlHref(t, i.slug)}>{i.ad} <b>{ilSayi.get(i.slug)}</b></a></li>)}
        </ul>
      }
      list={list}
      ssrLimit={SAYFA_BOYU}
      pager={{ current: 1, total: Math.ceil(list.length / SAYFA_BOYU), href: (n) => tipSayfaHref(t, n) }}
      heading={t.cogul}
      subheading={`${list.length} kayıt, ${ilList.length} ilde`}
      jsonLd={[listJsonLd(t.cogul, list), breadcrumbJsonLd([{ name: "Keşfet", path: "/" }, { name: t.cogul, path: tipHref(t) }])]}
    >
      <section className="il-sec" id="iller">
        <h2>İllere göre {t.cogul.toLocaleLowerCase("tr")}</h2>
        {bolgeler.map((b) => (
          <div key={b} className="tur-bolge">
            <h3 className="bolge-h">{b}</h3>
            <Cipler items={ilList.filter((i) => i.bolge === b).map((i) => ({ href: tipIlHref(t, i.slug), ad: i.ad, n: ilSayi.get(i.slug) }))} />
          </div>
        ))}
      </section>
      <section className="il-sec">
        <h2>Diğer türler</h2>
        <LinkGrid cat items={TIPLER.filter((x) => x.key !== t.key).map((x) => ({ href: tipHref(x), ad: x.cogul, n: all.filter((k) => k.tip === x.key).length, c: tipIndex(x.key) }))} />
      </section>
    </Feed>
  );
}
