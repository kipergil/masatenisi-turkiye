import type { Metadata } from "next";
import { Ozet } from "@/components/ozet";
import { notFound } from "next/navigation";
import { Feed } from "@/components/feed";
import { Sss } from "@/components/sss";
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
import { tipOf } from "@/lib/seo";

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
  const turler = tipSayim(list);
  const giris = il.aciklama
    ? <div className="prose-sm" dangerouslySetInnerHTML={{ __html: il.aciklama }} />
    : ilGiris(il, list).map((p, i) => <p key={i}>{p}</p>);
  return (
    <Feed
      view="liste"
      nav="iller"
      sayfa="il-sayfa"
      scope={{ il: il.slug }}
      ozet={<Ozet yer={il.ad} list={list} />}
      vitrin={{ list: vitrinSec(list, il.slug), baslik: `${de(il.ad)} öne çıkanlar`, yer: "il-vitrin" }}
      crumbs={[crumbs[0]!, crumbs[1]!, { name: il.ad }]}
      h1={`${de(il.ad)} masa tenisi oynanacak yerler`}
      lead={`${de(il.ad)} masa tenisi oynayabileceğiniz yerler ve ders alabileceğiniz kişiler. ${il.bolge} Bölgesi${ilceler.length ? `, ${ilceler.length} ilçe` : ""}.`}
      kpis={[
        { num: list.length, label: "kayıt" },
        ...(kurs ? [{ num: kurs, label: "kurs ve özel ders", href: kursHref(il.slug) }] : []),
        { num: list.filter((k) => k.tip === "kulup" || k.tip === "ozel_salon").length, label: "kulüp ve salon" },
        ...(list.some(ucretsizMi) ? [{ num: list.filter(ucretsizMi).length, label: "ücretsiz ya da kamu", href: UCRETSIZ_PATH }] : [{ num: ilceler.length, label: "ilçe" }]),
      ]}
      heroExtra={
        <ul className="hero-turler" aria-label="Türlere göre">
          {turler.map((x) => (
            <li key={x.tip.key} className={`cat-${tipIndex(x.tip.key)}`}><a href={tipIlHref(x.tip, il.slug)}><span className="dot" aria-hidden="true" />{x.tip.ad} <b>{x.n}</b></a></li>
          ))}
        </ul>
      }
      list={list}
      heading={`${de(il.ad)} masa tenisi`}
      subheading={`${list.length} kayıt`}
      jsonLd={[listJsonLd(`${de(il.ad)} masa tenisi`, list), breadcrumbJsonLd(crumbs), ...(sss.length ? [faqJsonLd(sss)] : [])]}
    >
      <section className="il-sec il-giris">
        <h2>{il.ad} masa tenisi rehberi</h2>
        {giris}
      </section>

      <section className="il-sec">
        <h2>{de(il.ad)} türe göre öne çıkanlar</h2>
        <div className="one-cikan">
          {turler.map((x) => {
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
      </section>

      <div className="il-iki">
        <UcretOzeti il={il.ad} list={list} />
        <section className="il-sec">
          <h2>{il.ad}: kurs, ücret ve ücretsiz seçenekler</h2>
          <ul className="il-linkler">
            {kurs ? <li><a href={kursHref(il.slug)}><b>{il.ad} masa tenisi kursu ve özel ders</b><span>{kurs} kayıt</span></a></li> : null}
            {list.filter((k) => k.ucret).length >= UCRET_IL_SINIR ? <li><a href={ucretHref(il.slug)}><b>{il.ad} masa tenisi ücretleri</b><span>{list.filter((k) => k.ucret).length} kayıtta ücret bilgisi</span></a></li> : null}
            {list.some(ucretsizMi) ? <li><a href={UCRETSIZ_PATH}><b>Ücretsiz masa tenisi</b><span>{il.ad}: {list.filter(ucretsizMi).length} yer</span></a></li> : null}
            {list.some(cocukMu) ? <li><a href={COCUK_PATH}><b>Çocuklar için masa tenisi</b><span>{il.ad}: {list.filter(cocukMu).length} yer</span></a></li> : null}
          </ul>
        </section>
      </div>

      <MultiSport il={il.ad} list={list} />

      <section className="il-sec">
        <h2>{il.ad} ilçeleri</h2>
        {ilceler.length ? (
          <>
            {il.slug === "istanbul" ? (
              <>
                <h3 className="bolge-h"><a href={ilceHref(il.slug, "avrupa-yakasi")}>Avrupa Yakası</a></h3>
                <IlceCipleri il={il.slug} items={ilceler.filter((x) => !IST_ANADOLU.has(x.slug))} />
                <h3 className="bolge-h"><a href={ilceHref(il.slug, "anadolu-yakasi")}>Anadolu Yakası</a></h3>
                <IlceCipleri il={il.slug} items={ilceler.filter((x) => IST_ANADOLU.has(x.slug))} />
              </>
            ) : <IlceCipleri il={il.slug} items={ilceler} />}
            {ilcesiz ? <p className="detail-note">{ilcesiz} kaydın ilçesi kaynaklarda belirtilmediği için ilçe listesinde yer almıyor.</p> : null}
          </>
        ) : <p className="detail-note">Bu ildeki kayıtların ilçesi kaynaklarda belirtilmemiş.</p>}
      </section>

      <section className="il-sec">
        <Sss items={sss} baslik={`${il.ad} masa tenisi: sık sorulan sorular`} />
      </section>

      {kanallar.length ? (
        <section className="il-sec">
          <h2>{il.ad} masa tenisi kanalları ve hesapları</h2>
          <ul className="il-kanallar">
            {kanallar.map((k) => (
              <li key={k.slug} className={`p-${k.platform}`}><a href={k.url} target="_blank" rel="noopener nofollow"><span className="il-pl">{PLATFORM_BY_KEY.get(k.platform)?.ad ?? k.platform}</span><b>{k.ad}</b></a></li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="il-sec">
        {yakin.length ? (
          <>
            <h2>{il.ad} yakınındaki iller</h2>
            <IlceCipleri items={yakin.map(({ i }) => ({ slug: i.slug, ad: i.ad, n: sayi.get(i.slug) ?? 0 }))} href={(x) => ilHref(x)} />
          </>
        ) : null}
        <h2 className={yakin.length ? "il-h2-ara" : undefined}>{il.bolge} Bölgesi&apos;ndeki diğer iller</h2>
        <IlceCipleri items={iller.filter((i) => i.bolge === il.bolge && i.slug !== il.slug).map((i) => ({ slug: i.slug, ad: i.ad, n: sayi.get(i.slug) ?? 0 }))} href={(x) => ilHref(x)} />
      </section>
    </Feed>
  );
}

/** İlçe ya da il bağlantıları: sayılı çipler. */
function IlceCipleri({ il, items, href }: { il?: string; items: { slug: string; ad: string; n: number }[]; href?: (slug: string) => string }) {
  return (
    <ul className="cipler">
      {items.map((x) => <li key={x.slug}><a href={href ? href(x.slug) : ilceHref(il!, x.slug)}>{x.ad}{x.n ? <b>{x.n}</b> : null}</a></li>)}
    </ul>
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
    <section className="il-sec">
      <h2>{de(il)} masa tenisi ücretleri</h2>
      <dl className="ucret-ozet">
        {satirlar.map(([d, v]) => <div key={d}><dt>{d}</dt><dd>{v}</dd></div>)}
      </dl>
      <p className="detail-note">Ücretler kaynaklarda göründüğü tarihe aittir; gitmeden önce arayıp doğrulayın. Türkiye geneli karşılaştırma: <a href={UCRET_PATH}>masa tenisi ücretleri</a>.</p>
    </section>
  );
}

function MultiSport({ il, list }: { il: string; list: Kayit[] }) {
  const ms = list.filter(multisport);
  if (!ms.length) return null;
  return (
    <section className="il-sec">
      <h2>{de(il)} MultiSport kartıyla gidilebilecek yerler</h2>
      <p className="detail-note">Kaynaklarda MultiSport kartının geçtiği belirtilen yerler. Anlaşmalar değişebilir; gitmeden önce tesise sorun.</p>
      <ul className="mini-grid">
        {ms.map((k) => <li key={k.slug} className={`cat-${tipIndex(k.tip)}`}><a href={kayitHref(k)}><b>{k.ad}</b><span>{k.ilce ? `${k.ilce} · ` : ""}{tipOf(k).ad}</span></a></li>)}
      </ul>
    </section>
  );
}
