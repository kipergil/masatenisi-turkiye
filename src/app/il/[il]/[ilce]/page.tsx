import type { Metadata } from "next";
import { Ozet } from "@/components/ozet";
import { notFound } from "next/navigation";
import { Feed } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getIller, getKayitlar, vitrinSec, ilceSayim } from "@/lib/data";
import { turOzeti, yerSss } from "@/lib/metin";
import { breadcrumbJsonLd, de, faqJsonLd, metaDesc, seoTitle, ilkSigan, ilHref, ilceHref, listJsonLd } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";
import { BOLGELER, bolgeBul, bolgeninKayitlari, kaydinBolgesi } from "@/lib/bolge";
import { kursHref, kursVerir } from "@/lib/kurs";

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
  for (const b of BOLGELER) out.push({ il: b.il, ilce: b.slug });
  return out;
}

type Props = { params: Promise<{ il: string; ilce: string }> };

async function load(p: Props["params"]) {
  const { il, ilce } = await p;
  const [all, iller] = await Promise.all([getKayitlar(), getIller()]);
  const ilRow = iller.find((i) => i.slug === il);
  const ilList = all.filter((k) => k.ilSlug === il);
  const bolge = bolgeBul(il, ilce);
  const list = bolge ? bolgeninKayitlari(bolge, ilList) : ilList.filter((k) => k.ilceSlug === ilce);
  if (!ilRow || !list.length) return null;
  return { il: ilRow, ilce: { ad: bolge ? bolge.ad : list[0]!.ilce, slug: ilce }, bolge, ilList, list };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load(params);
  if (!d) return { title: "Sayfa bulunamadı", robots: { index: false } };
  const yer = `${d.ilce.ad}, ${d.il.ad}`;
  const title = d.bolge
    ? `${d.il.ad} ${d.bolge.ad} masa tenisi: kurs, kulüp ve salonlar (${d.list.length})`
    : `${d.ilce.ad} masa tenisi kursu, kulüp ve salonları – ${d.il.ad} (${d.list.length})`;
  const path = ilceHref(d.il.slug, d.ilce.slug);
  return {
    title: d.bolge
      ? ilkSigan([title, `${d.il.ad} ${d.bolge.ad} masa tenisi: kurs ve kulüpler (${d.list.length})`, `${d.il.ad} ${d.bolge.ad} masa tenisi (${d.list.length})`])
      : ilkSigan([title, `${d.ilce.ad} masa tenisi kursu ve salonları – ${d.il.ad} (${d.list.length})`, `${d.ilce.ad} masa tenisi – ${d.il.ad} (${d.list.length})`]),
    description: metaDesc(`${d.bolge ? `${d.il.ad} ${d.bolge.ad}` : yer} masa tenisi: kurs, kulüp, salon ve oynanacak yerler. ${turOzeti(d.list, 4)}. ${d.list.slice(0, 3).map((k) => k.ad).join(", ")}. Adres, telefon ve harita.`),
    ...(d.list.length >= 3 ? {} : { robots: { index: false, follow: true } }),
    alternates: { canonical: path },
    openGraph: { ...OG, url: path, title, images: [OG_IMAGE] },
  };
}

export default async function IlcePage({ params }: Props) {
  const d = await load(params);
  if (!d) notFound();
  const { il, ilce, list, ilList, bolge } = d;
  const yer = bolge ? `${il.ad} ${bolge.ad}` : `${ilce.ad}, ${il.ad}`;
  const kurs = list.filter(kursVerir);
  const ust = bolge ? null : kaydinBolgesi(list[0]!);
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
      ozet={<Ozet yer={yer} list={list} ilceler={!!bolge} />}
      vitrin={{ list: vitrinSec(list, ilce.slug), baslik: `${ilce.ad} bölgesinde öne çıkanlar`, yer: "ilce-vitrin" }}
      crumbs={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))}
      h1={bolge ? `${il.ad} ${bolge.ad} masa tenisi` : `${ilce.ad} masa tenisi (${il.ad})`}
      lead={`${de(yer)} masa tenisi oynayabileceğiniz yerler ve ders alabileceğiniz kişiler: ${turOzeti(list)}.`}
      list={list}
      heading={`${de(yer)} masa tenisi`}
      subheading={`${list.length} kayıt`}
      jsonLd={[listJsonLd(`${de(yer)} masa tenisi`, list), breadcrumbJsonLd(crumbs), ...(sss.length ? [faqJsonLd(sss)] : [])]}
    >
      {kurs.length || ust ? (
        <>
          <h2>{de(yer)} ayrıca</h2>
          <LinkGrid items={[
            ...(kurs.length ? [{ href: kursHref(il.slug, ilce.slug), ad: `${yer} masa tenisi kursu ve özel ders`, n: kurs.length }] : []),
            ...(ust ? [{ href: ilceHref(il.slug, ust.slug), ad: `${il.ad} ${ust.ad}: tüm ilçeler`, n: bolgeninKayitlari(ust, ilList).length }] : []),
          ]} />
        </>
      ) : null}
      <h2>{bolge ? `${bolge.ad} ilçeleri` : `${il.ad} ilinin diğer ilçeleri`}</h2>
      <LinkGrid items={[
        { href: ilHref(il.slug), ad: `${il.ad}: tüm kayıtlar`, n: ilList.length },
        ...(il.slug === "istanbul" ? BOLGELER.filter((b) => b.slug !== ilce.slug).map((b) => ({ href: ilceHref(il.slug, b.slug), ad: `İstanbul ${b.ad}`, n: bolgeninKayitlari(b, ilList).length })) : []),
        ...ilceSayim(bolge ? list : ilList).filter((x) => x.slug !== ilce.slug).map((x) => ({ href: ilceHref(il.slug, x.slug), ad: x.ad, n: x.n })),
      ]} />
      <Sss items={sss} baslik={`${ilce.ad} masa tenisi: sık sorulan sorular`} />
    </Feed>
  );
}
