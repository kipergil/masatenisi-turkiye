import { Feed, type View } from "@/components/feed";
import { LinkGrid, Sss } from "@/components/sss";
import { getIller, getKanallar, getKayitlar, vitrinSec, getPages, tipSayim } from "@/lib/data";
import { PLATFORMLAR } from "@/lib/kanal";
import { faqJsonLd, ilHref, listJsonLd, siteJsonLd, tipHref } from "@/lib/seo";
import { BOLGELER, TIPLER, tipIndex } from "@/lib/tipler";
import { kursHref, kursVerir } from "@/lib/kurs";

const SSS = [
  {
    s: "Türkiye'de masa tenisi nerede oynanır?",
    c: "Dört ana seçenek var: lisanslı sporcu yetiştiren kulüpler, saatlik masa kiralanan özel salonlar, belediye ve gençlik merkezlerinin kamu tesisleri, bir de masası olan kafe ve sosyal mekanlar. Bu rehber hepsini il ve ilçeye göre listeler.",
  },
  {
    s: "Masa tenisine yeni başlıyorum, ilk adım ne olmalı?",
    c: "Yaşadığınız ili seçip kulüplere ve kurs veren tesislere bakın. Düzenli antrenman istiyorsanız bir kulübe ya da belediye kursuna, kendi hızınızda ilerlemek istiyorsanız özel ders veren bir koça başvurabilirsiniz. Nereye gideceğinizden emin değilseniz ilinizdeki federasyon temsilciliği yönlendirebilir.",
  },
  {
    s: "Masa tenisi lisansı nasıl çıkarılır?",
    c: "Lisans işlemleri genellikle bir kulüp üzerinden ve il düzeyinde yürütülür. Gerekli belgeler ve dönem tarihleri değişebildiği için güncel koşulları kulübünüzden, ilinizdeki Türkiye Masa Tenisi Federasyonu (TMTF) temsilciliğinden ya da Gençlik ve Spor İl Müdürlüğü'nden öğrenin.",
  },
  {
    s: "Buradaki bilgiler ne kadar güvenilir?",
    c: "Kayıtlar herkese açık kaynaklardan derlendi ve her kaydın sayfasında kaynağı gösterilir. Kulüplerin büyük bölümü federasyon listesinden geldiği için adres ve telefonu eksiktir; saatler ve ücretler derlendiği tarihe aittir. Gitmeden önce arayarak doğrulayın.",
  },
];

/** Ana sayfa ve /harita aynı içeriği paylaşır; `view` hangisinin önce görüneceğini seçer. */
export async function Home({ view }: { view: View }) {
  const [all, iller, pages, kanallar] = await Promise.all([getKayitlar(), getIller(), getPages(), getKanallar()]);
  const sayim = tipSayim(all);
  const n = (key: string) => all.filter((k) => k.tip === key).length;
  const ilSayi = new Map<string, number>();
  for (const k of all) ilSayi.set(k.ilSlug, (ilSayi.get(k.ilSlug) ?? 0) + 1);
  const rehber = pages.filter((p) => p.tur === "rehber");
  const kurslar = all.filter(kursVerir);
  const kursSayi = new Map<string, number>();
  for (const k of kurslar) kursSayi.set(k.ilSlug, (kursSayi.get(k.ilSlug) ?? 0) + 1);
  // Yalnızca dizinde olan (en az 3 kayıtlı) il kurs sayfaları, en kalabalık önce
  const kursIller = iller.filter((i) => (kursSayi.get(i.slug) ?? 0) >= 3).sort((a, b) => kursSayi.get(b.slug)! - kursSayi.get(a.slug)!);
  const ilAdSira = [...iller].sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
  const populer = [...iller].sort((a, b) => (ilSayi.get(b.slug) ?? 0) - (ilSayi.get(a.slug) ?? 0)).slice(0, 8);
  // "Ne arıyorsunuz + nerede": betiksiz çalışan düz form, /ara doğru sayfaya yönlendirir.
  const bulucu = (
    <div className="finder-box">
      <form className="finder" action="/ara" method="get">
        <label className="finder-f">
          <span>Ne arıyorsunuz?</span>
          <select name="tur" defaultValue="">
            <option value="">Her şey</option>
            <option value="kurs">Kurs ve özel ders</option>
            {TIPLER.filter((t) => n(t.key)).map((t) => <option key={t.key} value={t.key}>{t.ad}</option>)}
          </select>
        </label>
        <label className="finder-f">
          <span>Nerede?</span>
          <select name="il" defaultValue="">
            <option value="">Tüm Türkiye</option>
            {ilAdSira.map((i) => <option key={i.slug} value={i.slug}>{i.ad} ({ilSayi.get(i.slug) ?? 0})</option>)}
          </select>
        </label>
        <button type="submit" className="btn primary finder-go">Bul</button>
      </form>
      <p className="finder-pop">
        <span>Sık bakılan iller:</span>
        {populer.map((i) => <a key={i.slug} href={ilHref(i.slug)}>{i.ad}</a>)}
      </p>
    </div>
  );
  return (
    <Feed
      vitrin={{ list: vitrinSec(all, "ana", 3), baslik: "Öne çıkanlar", yer: "ana-sayfa-vitrin" }}
      view={view}
      heroExtra={view === "liste" ? bulucu : undefined}
      nav={view}
      h1={<>Türkiye&apos;de masa tenisi oynanan her yer, <em>tek yerde</em></>}
      lead="Kulüpler, özel salonlar, belediye ve gençlik merkezi tesisleri, masası olan kafeler ve özel ders veren koçlar. 81 il, ilçe ilçe; arayın, süzün, haritada görün."
      kpis={[
        { num: all.length, label: "kayıt" },
        { num: iller.length, label: "il", href: "/iller" },
        { num: n("kulup"), label: "kulüp", href: "/kulupler" },
        { num: n("koc"), label: "bireysel koç", href: "/koclar" },
      ]}
      list={all}
      ssrLimit={60}
      heading="Türkiye'de masa tenisi: tüm kayıtlar"
      subheading={`${all.length} kayıt, ${iller.length} ilde`}
      jsonLd={[...siteJsonLd(), listJsonLd("Türkiye'de masa tenisi oynanan yerler ve koçlar", all), faqJsonLd(SSS)]}
    >
      <h2>Türe göre keşfedin</h2>
      <LinkGrid cat items={sayim.map((x) => ({ href: tipHref(x.tip), ad: x.tip.cogul, n: x.n, c: tipIndex(x.tip.key) }))} />
      <h2>Kurs ve özel ders</h2>
      <LinkGrid items={[
        { href: kursHref(), ad: "Türkiye'de masa tenisi kursları ve özel ders", n: kurslar.length },
        { href: "/masa-tenisi-ucretleri", ad: "Masa tenisi ücretleri: ders, kurs, masa kiralama" },
        ...kursIller.map((i) => ({ href: kursHref(i.slug), ad: `${i.ad} masa tenisi kursu`, n: kursSayi.get(i.slug) })),
      ]} />
      <h2>İl il masa tenisi</h2>
      {BOLGELER.map((b) => (
        <div key={b}>
          <h3 className="bolge-h">{b}</h3>
          <LinkGrid items={iller.filter((i) => i.bolge === b).map((i) => ({ href: ilHref(i.slug), ad: i.ad, n: ilSayi.get(i.slug) ?? 0 }))} />
        </div>
      ))}
      <h2>Türkçe masa tenisi yayınları</h2>
      <LinkGrid items={[{ href: "/kanallar", ad: "Tüm kanallar ve siteler", n: kanallar.length }, ...PLATFORMLAR.map((p) => ({ href: `/kanallar/${p.slug}`, ad: p.cogul, n: kanallar.filter((k) => k.platform === p.key).length }))]} />
      {rehber.length ? (
        <>
          <h2>Masa tenisi rehberi</h2>
          <LinkGrid items={rehber.map((p) => ({ href: `/rehber/${p.slug}`, ad: p.title }))} />
        </>
      ) : null}
      <Sss items={SSS} />
    </Feed>
  );
}
