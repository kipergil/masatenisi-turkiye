import type { Metadata } from "next";
import { Ozet } from "@/components/ozet";
import { notFound } from "next/navigation";
import { Feed } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getIller, getKayitlar, vitrinSec, ilceSayim, tipSayim } from "@/lib/data";
import { yerSss } from "@/lib/metin";
import { breadcrumbJsonLd, de, kucukBas, faqJsonLd, metaDesc, seoTitle, ilHref, ilceHref, listJsonLd, tipHref, tipIlHref } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";
import { TIP_BY_SLUG, tipIndex } from "@/lib/tipler";

export const revalidate = 900;
export const dynamicParams = true; // kaydı olmayan tür + il birleşimleri ilk ziyarette çizilir (dizine eklenmez)

export async function generateStaticParams() {
  const all = await getKayitlar();
  const seen = new Set<string>();
  const out: { tip: string; il: string }[] = [];
  for (const k of all) {
    const tip = [...TIP_BY_SLUG.values()].find((t) => t.key === k.tip)!.slug;
    if (!seen.has(`${tip}/${k.ilSlug}`)) {
      seen.add(`${tip}/${k.ilSlug}`);
      out.push({ tip, il: k.ilSlug });
    }
  }
  return out;
}

type Props = { params: Promise<{ tip: string; il: string }> };

async function load(p: Props["params"]) {
  const { tip, il } = await p;
  const t = TIP_BY_SLUG.get(tip);
  if (!t) return null;
  const [all, iller] = await Promise.all([getKayitlar(), getIller()]);
  const ilRow = iller.find((i) => i.slug === il);
  if (!ilRow) return null;
  const ilList = all.filter((k) => k.ilSlug === il);
  return { t, il: ilRow, ilList, list: ilList.filter((k) => k.tip === t.key) };
}

const baslik = (il: string, cogul: string) => `${il} ${kucukBas(cogul)}`;
/** Arama sonucunda görünen başlık: koçlar için insanların aradığı "özel ders" ifadesi. */
const seoBaslik = (il: string, t: { key: string; cogul: string }, n: number) =>
  t.key === "koc" ? `${il} masa tenisi özel ders ve koçlar (${n})`
  : t.key === "kamu_tesisi" ? `${il} ücretsiz ve belediye masa tenisi kursları (${n})`
  : `${baslik(il, t.cogul)} (${n})`;
/** 3'ten az kaydı olan tür + il sayfası, kaydın kendi sayfasının kopyası gibidir: ziyaretçiye açık, dizine kapalı. */
export const INCE_SINIR = 3;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load(params);
  if (!d) return { title: "Sayfa bulunamadı", robots: { index: false } };
  const title = baslik(d.il.ad, d.t.cogul);
  const path = tipIlHref(d.t, d.il.slug);
  return {
    title: seoTitle(seoBaslik(d.il.ad, d.t, d.list.length)),
    description: metaDesc(d.list.length
      ? `${de(d.il.ad)} ${d.list.length} ${d.t.kucuk}: ${d.list.slice(0, 4).map((k) => k.ad).join(", ")}${d.list.length > 4 ? " ve diğerleri" : ""}. Adres, telefon, hizmetler ve harita.`
      : `${de(d.il.ad)} henüz kayıtlı ${d.t.kucuk} yok.`),
    alternates: { canonical: path },
    openGraph: { ...OG, url: path, title, images: [OG_IMAGE] },
    ...(d.list.length >= INCE_SINIR ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function TipIlPage({ params }: Props) {
  const d = await load(params);
  if (!d) notFound();
  const { t, il, list, ilList } = d;
  const title = baslik(il.ad, t.cogul);
  const ilceler = ilceSayim(list);
  const sss = yerSss(il.ad, ilList);
  const crumbs = [{ name: "Keşfet", path: "/" }, { name: t.cogul, path: tipHref(t) }, { name: il.ad, path: tipIlHref(t, il.slug) }];
  return (
    <Feed
      view="liste"
      nav={null}
      scope={{ tip: t.key, il: il.slug }}
      ozet={<Ozet yer={il.ad} list={list} />}
      vitrin={{ list: vitrinSec(list, t.key + il.slug).length ? vitrinSec(list, t.key + il.slug) : vitrinSec(ilList, il.slug, 2), baslik: `${de(il.ad)} öne çıkanlar`, yer: "tur-il-vitrin" }}
      crumbs={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))}
      h1={title}
      lead={list.length
        ? `${de(il.ad)} kayıtlı ${list.length} ${t.kucuk}. ${t.giris}`
        : `${de(il.ad)} henüz kayıtlı ${t.kucuk} yok. Aşağıdan ildeki diğer kayıtlara bakabilirsiniz.`}
      list={list}
      heading={title}
      subheading={`${list.length} kayıt`}
      jsonLd={[listJsonLd(title, list), breadcrumbJsonLd(crumbs), ...(sss.length ? [faqJsonLd(sss)] : [])]}
    >
      <h2>{de(il.ad)} diğer türler</h2>
      <LinkGrid cat items={[
        { href: ilHref(il.slug), ad: `${il.ad}: tüm kayıtlar`, n: ilList.length },
        ...tipSayim(ilList).filter((x) => x.tip.key !== t.key).map((x) => ({ href: tipIlHref(x.tip, il.slug), ad: x.tip.ad, n: x.n, c: tipIndex(x.tip.key) })),
      ]} />
      {ilceler.length ? (
        <>
          <h2>İlçelere göre</h2>
          <LinkGrid items={ilceler.map((x) => ({ href: ilceHref(il.slug, x.slug), ad: x.ad, n: x.n }))} />
        </>
      ) : null}
      <Sss items={sss} baslik={`${il.ad} masa tenisi: sık sorulan sorular`} />
    </Feed>
  );
}
