import type { Metadata } from "next";
import { Ozet } from "@/components/ozet";
import { notFound } from "next/navigation";
import { Feed } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getIller, getKayitlar, ilceSayim } from "@/lib/data";
import { BOLGELER, bolgeBul, bolgeninKayitlari, kaydinBolgesi } from "@/lib/bolge";
import { KURS_ILCE_SINIR, KURS_PATH, kursGiris, kursHref, kursSss, kursVerir } from "@/lib/kurs";
import { breadcrumbJsonLd, de, faqJsonLd, ilceHref, listJsonLd, metaDesc, seoTitle } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";
import { UCRET_PATH } from "@/lib/ucret";

export const revalidate = 900;
export const dynamicParams = true;

export async function generateStaticParams() {
  const all = (await getKayitlar()).filter(kursVerir);
  const n = new Map<string, number>();
  for (const k of all) if (k.ilceSlug) n.set(`${k.ilSlug}/${k.ilceSlug}`, (n.get(`${k.ilSlug}/${k.ilceSlug}`) ?? 0) + 1);
  const out = [...n].filter(([, v]) => v >= KURS_ILCE_SINIR).map(([key]) => ({ il: key.split("/")[0]!, ilce: key.split("/")[1]! }));
  for (const b of BOLGELER) out.push({ il: b.il, ilce: b.slug });
  return out;
}

type Props = { params: Promise<{ il: string; ilce: string }> };

async function load(p: Props["params"]) {
  const { il, ilce } = await p;
  const [all, iller] = await Promise.all([getKayitlar(), getIller()]);
  const ilRow = iller.find((i) => i.slug === il);
  if (!ilRow) return null;
  const kurslar = all.filter(kursVerir);
  const ilKurs = kurslar.filter((k) => k.ilSlug === il);
  const bolge = bolgeBul(il, ilce);
  const ilceList = bolge ? bolgeninKayitlari(bolge, all) : all.filter((k) => k.ilSlug === il && k.ilceSlug === ilce);
  if (!ilceList.length) return null;
  const list = ilceList.filter(kursVerir);
  const ad = bolge ? bolge.ad : ilceList[0]!.ilce;
  return { il: ilRow, ilce: { ad, slug: ilce }, bolge, ilKurs, ilceList, list, yer: bolge ? `${ilRow.ad} ${bolge.ad}` : `${ad}, ${ilRow.ad}` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load(params);
  if (!d) return { title: "Sayfa bulunamadı", robots: { index: false } };
  const kisa = d.bolge ? `${d.il.ad} ${d.bolge.ad}` : d.ilce.ad;
  const title = `${kisa} masa tenisi kursu ve özel ders (${d.list.length})`;
  const path = kursHref(d.il.slug, d.ilce.slug);
  return {
    title: seoTitle(d.bolge ? title : `${title} – ${d.il.ad}`),
    description: metaDesc(d.list.length
      ? `${de(d.yer)} masa tenisi kursu, grup dersi ve özel ders veren ${d.list.length} kulüp, salon ve koç: ${d.list.slice(0, 3).map((k) => k.ad).join(", ")}${d.list.length > 3 ? " ve diğerleri" : ""}. Ücretler ve iletişim.`
      : `${de(d.yer)} kurs verdiği bilinen kayıt henüz yok; yakındaki seçeneklere bakın.`),
    alternates: { canonical: path },
    openGraph: { ...OG, url: path, title, images: [OG_IMAGE] },
    ...(d.list.length >= KURS_ILCE_SINIR ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function KursIlcePage({ params }: Props) {
  const d = await load(params);
  if (!d) notFound();
  const { il, ilce, bolge, ilKurs, ilceList, list, yer } = d;
  const sss = kursSss(yer, list);
  const crumbs = [
    { name: "Keşfet", path: "/" }, { name: "Kurslar ve özel ders", path: KURS_PATH },
    { name: il.ad, path: kursHref(il.slug) }, { name: ilce.ad, path: kursHref(il.slug, ilce.slug) },
  ];
  // İnce sayfa olmasın: ilçede az kayıt varsa ilin geri kalanından öneriler.
  const ust = bolge ? null : kaydinBolgesi(ilceList[0]!);
  const komsu = (ust ? bolgeninKayitlari(ust, ilKurs) : ilKurs).filter((k) => !list.includes(k));
  const digerIlceler = ilceSayim(ilKurs).filter((x) => x.slug !== ilce.slug && x.n >= KURS_ILCE_SINIR && (!bolge || bolge.ilceler.has(x.slug)));
  return (
    <Feed
      view="liste"
      nav={null}
      scope={{ il: il.slug, ilce: ilce.slug, kapsam: "kurs" }}
      ozet={<Ozet yer={`${yer} kurs ve özel ders`} list={list} ilceler={false} />}
      crumbs={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))}
      h1={`${bolge ? `${il.ad} ${bolge.ad}` : ilce.ad} masa tenisi kursu ve özel ders`}
      lead={list.length
        ? `${de(yer)} kurs, grup dersi ya da özel ders veren ${list.length} kulüp, salon, tesis ve koç.`
        : `${de(yer)} kurs ya da ders verdiği bilinen kayıt henüz yok. ${il.ad} genelindeki ${ilKurs.length} seçeneğe bakın.`}
      intro={list.length ? kursGiris(yer, list).map((p, i) => <p key={i}>{p}</p>) : undefined}
      list={list.length ? list : komsu.slice(0, 12)}
      heading={list.length ? `${yer} masa tenisi kursları` : `${il.ad} genelinde kurs verenler`}
      subheading={`${list.length || Math.min(komsu.length, 12)} kayıt`}
      jsonLd={[listJsonLd(`${yer} masa tenisi kursu`, list), breadcrumbJsonLd(crumbs), ...(sss.length ? [faqJsonLd(sss)] : [])]}
    >
      <Sss items={sss} baslik={`${ilce.ad} masa tenisi kursu: sık sorulan sorular`} />
      <h2>{il.ad} için diğer sayfalar</h2>
      <LinkGrid items={[
        { href: kursHref(il.slug), ad: `${il.ad} masa tenisi kursu: tüm ilçeler`, n: ilKurs.length },
        { href: ilceHref(il.slug, ilce.slug), ad: `${de(yer)} masa tenisi oynanacak yerler`, n: ilceList.length },
        ...(ust ? [{ href: kursHref(il.slug, ust.slug), ad: `${il.ad} ${ust.ad} masa tenisi kursu`, n: bolgeninKayitlari(ust, ilKurs).length }] : []),
        { href: UCRET_PATH, ad: "Masa tenisi ücretleri" },
      ]} />
      {digerIlceler.length ? (
        <>
          <h2>{bolge ? `${bolge.ad} ilçelerinde kurs` : "Yakındaki ilçelerde kurs"}</h2>
          <LinkGrid items={digerIlceler.map((x) => ({ href: kursHref(il.slug, x.slug), ad: `${x.ad} masa tenisi kursu`, n: x.n }))} />
        </>
      ) : null}
    </Feed>
  );
}
