import type { Metadata } from "next";
import { Ozet } from "@/components/ozet";
import { notFound } from "next/navigation";
import { Feed } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getIller, getKanallar, getKayitlar, vitrinSec, ilceSayim, tipSayim } from "@/lib/data";
import { kursHref, kursVerir } from "@/lib/kurs";
import { PLATFORM_BY_KEY } from "@/lib/kanal";
import { ilGiris, turOzeti, yerSss } from "@/lib/metin";
import { breadcrumbJsonLd, de, faqJsonLd, metaDesc, ilkSigan, seoTitle, ilHref, ilceHref, kayitHref, listJsonLd, tipIlHref } from "@/lib/seo";
import { OG, OG_IMAGE } from "@/lib/site";
import { UCRET_PATH, araligiYaz, ucretNotlari } from "@/lib/ucret";
import { IST_ANADOLU, multisport } from "@/lib/metin";
import { COCUK_PATH, UCRETSIZ_PATH, cocukMu, ucretsizMi } from "@/lib/konu";
import { UCRET_IL_SINIR, ucretHref } from "@/lib/ucret";
import type { Kayit } from "@/lib/data";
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
  const title = `${d.il.ad} masa tenisi: kurs, kulüp ve oynanacak yerler (${d.list.length})`;
  return {
    title: ilkSigan([title, `${d.il.ad} masa tenisi: kurs ve oynanacak yerler (${d.list.length})`, `${de(d.il.ad)} masa tenisi oynanacak yerler (${d.list.length})`]),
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
      ozet={<Ozet yer={il.ad} list={list} />}
      vitrin={{ list: vitrinSec(list, il.slug), baslik: `${de(il.ad)} öne çıkanlar`, yer: "il-vitrin" }}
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
      <h2>{de(il.ad)} türe göre öne çıkanlar</h2>
      <div className="one-cikan">
        {tipSayim(list).map((x) => {
          const enIyi = list.filter((k) => k.tip === x.tip.key).sort((a, b) => b.skor - a.skor).slice(0, 3);
          return (
            <section key={x.tip.key} className={`oc cat-${tipIndex(x.tip.key)}`}>
              <h3><a href={tipIlHref(x.tip, il.slug)}>{x.tip.ad}</a> <span className="count">{x.n}</span></h3>
              <ul>
                {enIyi.map((k) => <li key={k.slug}><a href={kayitHref(k)}>{k.ad}</a>{k.ilce ? <span>{k.ilce}</span> : null}</li>)}
              </ul>
              {x.n > enIyi.length ? <a className="oc-all" href={tipIlHref(x.tip, il.slug)}>Tümü ({x.n}) →</a> : null}
            </section>
          );
        })}
      </div>
      <UcretOzeti il={il.ad} list={list} />
      <MultiSport il={il.ad} list={list} />
      <h2>{il.ad}: kurs, ücret ve ücretsiz seçenekler</h2>
      <LinkGrid items={[
        ...(kurs ? [{ href: kursHref(il.slug), ad: `${il.ad} masa tenisi kursu ve özel ders`, n: kurs }] : []),
        ...(list.filter((k) => k.ucret).length >= UCRET_IL_SINIR ? [{ href: ucretHref(il.slug), ad: `${il.ad} masa tenisi ücretleri`, n: list.filter((k) => k.ucret).length }] : []),
        ...(list.some(ucretsizMi) ? [{ href: UCRETSIZ_PATH, ad: `Ücretsiz masa tenisi (${il.ad}: ${list.filter(ucretsizMi).length})` }] : []),
        ...(list.some(cocukMu) ? [{ href: COCUK_PATH, ad: `Çocuklar için masa tenisi (${il.ad}: ${list.filter(cocukMu).length})` }] : []),
      ]} />
      {ilceler.length ? (
        <>
          <h2>{il.ad} ilçeleri</h2>
          {il.slug === "istanbul" ? (
            <>
              <h3 className="bolge-h"><a href={ilceHref(il.slug, "avrupa-yakasi")}>Avrupa Yakası</a></h3>
              <LinkGrid items={ilceler.filter((x) => !IST_ANADOLU.has(x.slug)).map((x) => ({ href: ilceHref(il.slug, x.slug), ad: x.ad, n: x.n }))} />
              <h3 className="bolge-h"><a href={ilceHref(il.slug, "anadolu-yakasi")}>Anadolu Yakası</a></h3>
              <LinkGrid items={ilceler.filter((x) => IST_ANADOLU.has(x.slug)).map((x) => ({ href: ilceHref(il.slug, x.slug), ad: x.ad, n: x.n }))} />
            </>
          ) : <LinkGrid items={ilceler.map((x) => ({ href: ilceHref(il.slug, x.slug), ad: x.ad, n: x.n }))} />}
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

/** İldeki ücret notlarının kısa özeti; ayrıntı ücret rehberinde. */
function UcretOzeti({ il, list }: { il: string; list: Kayit[] }) {
  const notlar = ucretNotlari(list);
  const ders = notlar.filter((n) => n.tur === "ders" && n.tl).map((n) => n.tl!);
  const masa = notlar.filter((n) => n.tur === "masa" && n.tl).map((n) => n.tl!);
  const ucretsiz = new Set(notlar.filter((n) => n.tur === "ucretsiz").map((n) => n.k.slug)).size;
  const platform = notlar.filter((n) => n.tur === "platform-ders" && n.aralik);
  const satirlar: [string, string][] = [];
  if (ders.length) satirlar.push(["Özel ders (saatlik)", `${araligiYaz(ders)} · ${ders.length} kayıtta`]);
  if (masa.length) satirlar.push(["Masa kiralama (saatlik)", `${araligiYaz(masa)} · ${masa.length} kayıtta`]);
  if (ucretsiz) satirlar.push(["Ücretsiz kurs ya da oyun", `${ucretsiz} yer`]);
  if (platform.length) {
    const a = platform[0]!.aralik!;
    satirlar.push(["Özel ders, ilan platformu genel aralığı", `${araligiYaz([a[0], a[1]])} (kişiye özel değil)`]);
  }
  if (!satirlar.length) return null;
  return (
    <>
      <h2>{de(il)} masa tenisi ücretleri</h2>
      <dl className="ucret-ozet">
        {satirlar.map(([d, v]) => <div key={d}><dt>{d}</dt><dd>{v}</dd></div>)}
      </dl>
      <p className="detail-note">Ücretler kaynaklarda göründüğü tarihe aittir; gitmeden önce arayıp doğrulayın. Türkiye geneli karşılaştırma: <a href={UCRET_PATH}>masa tenisi ücretleri</a>.</p>
    </>
  );
}

function MultiSport({ il, list }: { il: string; list: Kayit[] }) {
  const ms = list.filter(multisport);
  if (!ms.length) return null;
  return (
    <>
      <h2>{de(il)} MultiSport kartıyla gidilebilecek yerler</h2>
      <p className="detail-note">Kaynaklarda MultiSport kartının geçtiği belirtilen yerler. Anlaşmalar değişebilir; gitmeden önce tesise sorun.</p>
      <ul className="more-list">
        {ms.map((k) => <li key={k.slug}><a href={kayitHref(k)}>{k.ad}</a>{k.ilce ? <span>{k.ilce}</span> : null}</li>)}
      </ul>
    </>
  );
}
