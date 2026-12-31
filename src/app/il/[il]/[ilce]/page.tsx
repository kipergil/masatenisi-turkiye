import type { Metadata } from "next";
import { Ozet } from "@/components/ozet";
import { notFound } from "next/navigation";
import { Feed } from "@/components/feed";
import { Cipler, Sss, TurCipleri } from "@/components/sss";
import { getIller, getKayitlar, vitrinSec, ilceSayim, tipSayim, type Kayit } from "@/lib/data";
import { turOzeti, yerSss } from "@/lib/metin";
import { breadcrumbJsonLd, de, faqJsonLd, metaDesc, seoTitle, ilkSigan, ilHref, ilceHref, kayitHref, listJsonLd, tipIlHref } from "@/lib/seo";
import { tipIndex } from "@/lib/tipler";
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
  const turler = tipSayim(list);
  const puanlar = list.filter((k) => k.puan != null).map((k) => k.puan!);
  // Diğer ilçeler: kayıtların konum ortalamasına göre en yakından uzağa (konum yoksa kayıt sayısına göre).
  const merkez = (l: Kayit[]) => { const p = l.filter((k) => k.lat != null && k.lng != null); return p.length ? { lat: p.reduce((a, k) => a + k.lat!, 0) / p.length, lng: p.reduce((a, k) => a + k.lng!, 0) / p.length } : null; };
  const bu = merkez(list);
  const digerIlceler = ilceSayim(bolge ? list : ilList).filter((x) => x.slug !== ilce.slug).map((x) => {
    const m = bu ? merkez(ilList.filter((k) => k.ilceSlug === x.slug)) : null;
    return { ...x, km: bu && m ? Math.hypot((m.lat - bu.lat) * 111, (m.lng - bu.lng) * 85) : Infinity };
  }).sort((a, b) => a.km - b.km || b.n - a.n);
  const yakinSirali = !bolge && digerIlceler.some((x) => x.km !== Infinity);
  const turHref = (tKey: string) => { const t = turler.find((x) => x.tip.key === tKey)!.tip; return bolge ? tipIlHref(t, il.slug) : `${tipIlHref(t, il.slug)}?ilce=${ilce.slug}`; };
  return (
    <Feed
      view="liste"
      nav="iller"
      sayfa="il-sayfa"
      scope={{ il: il.slug, ilce: ilce.slug }}
      ozet={<Ozet yer={yer} list={list} ilceler={!!bolge} />}
      vitrin={{ list: vitrinSec(list, ilce.slug), baslik: `${ilce.ad} bölgesinde öne çıkanlar`, yer: "ilce-vitrin" }}
      crumbs={crumbs.map((c, i) => (i === crumbs.length - 1 ? { name: c.name } : c))}
      h1={bolge ? `${il.ad} ${bolge.ad} masa tenisi` : `${ilce.ad} masa tenisi (${il.ad})`}
      lead={`${de(yer)} masa tenisi oynayabileceğiniz yerler ve ders alabileceğiniz kişiler. ${il.ad} ili, ${il.bolge} Bölgesi.`}
      kpis={[
        { num: list.length, label: "kayıt" },
        ...(kurs.length ? [{ num: kurs.length, label: "kurs ve özel ders", href: kursHref(il.slug, ilce.slug) }] : []),
        ...(puanlar.length ? [{ num: (puanlar.reduce((a, b) => a + b, 0) / puanlar.length).toFixed(1).replace(".", ","), label: "ortalama Google puanı" }] : [{ num: turler.length, label: "tür" }]),
        { num: ilList.length, label: `${il.ad}: tüm kayıtlar`, href: ilHref(il.slug) },
      ]}
      heroExtra={<TurCipleri items={turler.map((x) => ({ key: x.tip.key, href: turHref(x.tip.key), ad: x.tip.ad, n: x.n, c: tipIndex(x.tip.key) }))} />}
      list={list}
      heading={`${de(yer)} masa tenisi`}
      subheading={`${list.length} kayıt`}
      jsonLd={[listJsonLd(`${de(yer)} masa tenisi`, list), breadcrumbJsonLd(crumbs), ...(sss.length ? [faqJsonLd(sss)] : [])]}
    >
      {turler.length > 1 && list.length >= 5 ? (
        <section className="il-sec">
          <h2>{de(yer)} türe göre öne çıkanlar</h2>
          <div className="one-cikan">
            {turler.map((x) => {
              const enIyi = list.filter((k) => k.tip === x.tip.key).sort((a, b) => b.skor - a.skor).slice(0, 3);
              return (
                <section key={x.tip.key} className={`oc cat-${tipIndex(x.tip.key)}`}>
                  <h3><a href={turHref(x.tip.key)}>{x.tip.ad}</a> <span className="count">{x.n}</span></h3>
                  <ul>{enIyi.map((k) => <li key={k.slug}><a href={kayitHref(k)}>{k.ad}</a>{k.ilce && bolge ? <span>{k.ilce}</span> : null}</li>)}</ul>
                  {x.n > enIyi.length ? <a className="oc-all" href={turHref(x.tip.key)}>Tümü ({x.n}) →</a> : null}
                </section>
              );
            })}
          </div>
        </section>
      ) : null}

      {kurs.length || ust ? (
        <section className="il-sec">
          <h2>{de(yer)} ayrıca</h2>
          <ul className="il-linkler">
            {kurs.length ? <li><a href={kursHref(il.slug, ilce.slug)}><b>{yer} masa tenisi kursu ve özel ders</b><span>{kurs.length} kayıt</span></a></li> : null}
            {ust ? <li><a href={ilceHref(il.slug, ust.slug)}><b>{il.ad} {ust.ad}: tüm ilçeler</b><span>{bolgeninKayitlari(ust, ilList).length} kayıt</span></a></li> : null}
            <li><a href={ilHref(il.slug)}><b>{il.ad}: tüm kayıtlar</b><span>{ilList.length} kayıt</span></a></li>
          </ul>
        </section>
      ) : null}

      <section className="il-sec">
        <h2>{bolge ? `${bolge.ad} ilçeleri` : yakinSirali ? `${ilce.ad} yakınındaki ilçeler` : `${il.ad} ilinin diğer ilçeleri`}</h2>
        {il.slug === "istanbul" ? (
          <Cipler items={BOLGELER.filter((b) => b.slug !== ilce.slug).map((b) => ({ href: ilceHref(il.slug, b.slug), ad: `İstanbul ${b.ad}`, n: bolgeninKayitlari(b, ilList).length }))} />
        ) : null}
        <div className={il.slug === "istanbul" ? "il-h2-ara" : undefined}>
          <Cipler items={digerIlceler.map((x) => ({ href: ilceHref(il.slug, x.slug), ad: x.ad, n: x.n }))} />
        </div>
        <p className="d-tumu"><a href={ilHref(il.slug)}>{il.ad}: tüm kayıtlar ({ilList.length}) →</a></p>
      </section>

      {sss.length ? (
        <section className="il-sec">
          <Sss items={sss} baslik={`${ilce.ad} masa tenisi: sık sorulan sorular`} />
        </section>
      ) : null}
    </Feed>
  );
}
