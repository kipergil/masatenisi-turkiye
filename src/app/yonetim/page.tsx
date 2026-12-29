import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { UyelikSayfasi } from "@/components/uyelik/sayfa";
import { duzenlemeKarar, talepKarar } from "@/lib/uyelik/eylemler";
import { aktifUye, yoneticiMi } from "@/lib/uyelik/oturum";
import { ALANLAR, DUZENLEME_DURUM_ETIKET, ILISKI_ETIKET, TALEP_DURUM_ETIKET, girisYolu } from "@/lib/uyelik/sabitler";
import { duzenlemeleriDurumla, talepleriDurumla } from "@/lib/uyelik/veri";

export const metadata: Metadata = { title: "Yönetim", robots: { index: false, follow: false } };

const DIRECTUS = (process.env.DIRECTUS_URL ?? "https://directus-kips-u25134.vm.elestio.app").replace(/\/$/, "");
const zaman = (s: string | null) => (s ? new Date(s).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "");
const etiket = (alan: string) => ALANLAR.find((a) => a.alan === alan)?.etiket ?? alan;

function NotAlani({ yer }: { yer: string }) {
  return <textarea name="not" rows={2} maxLength={1000} placeholder={yer} />;
}

export default async function Yonetim() {
  const uye = await aktifUye();
  if (!uye) redirect(girisYolu("/yonetim"));
  if (!(await yoneticiMi())) notFound();
  const [talepler, duzenlemeler, sahipler, sonTalepler, sonDuzenlemeler] = await Promise.all([
    talepleriDurumla(["bekliyor"]),
    duzenlemeleriDurumla(["bekliyor"]),
    talepleriDurumla(["onaylandi"]),
    talepleriDurumla(["reddedildi", "kaldirildi", "birakildi", "geri_cekildi"], 15),
    duzenlemeleriDurumla(["onaylandi", "reddedildi"], 15),
  ]);

  return (
    <UyelikSayfasi baslik="Yönetim" yol={[{ name: "Hesabım", path: "/hesabim" }, { name: "Yönetim" }]} genis>
      <p className="uyelik-lede">Sahiplik talepleri ve sahiplerin önerdiği değişiklikler. Kararlar üyeye e-postayla bildirilir; onaylanan değişiklikler kayda yazılır ve sayfa yenilenir.</p>

      <h2>Sahiplik talepleri <span className="sayi">{talepler.length}</span></h2>
      {talepler.length === 0 ? <p className="detail-note">Bekleyen talep yok.</p> : (
        <ul className="uyelik-liste">
          {talepler.map((t) => (
            <li key={t.id} className="uyelik-kart">
              <div className="uyelik-kart-bas"><a href={t.kayit_url} target="_blank" rel="noopener"><strong>{t.kayit_ad}</strong></a><span className="detail-note">{zaman(t.date_created)}</span></div>
              <dl className="uyelik-dl">
                <dt>Kayıt</dt><dd>{t.kayit_tip} · {t.kayit_il}</dd>
                <dt>Bağlantı</dt><dd>{t.iliski ? ILISKI_ETIKET[t.iliski] : "-"}</dd>
                <dt>Başvuran</dt><dd>{t.ad_soyad} · <a href={`mailto:${t.iletisim_eposta}`}>{t.iletisim_eposta}</a>{t.iletisim_telefon ? ` · ${t.iletisim_telefon}` : ""}</dd>
                <dt>Doğrulama</dt><dd className="uyelik-kanit">{t.kanit}</dd>
              </dl>
              <form action={talepKarar} className="uyelik-karar">
                <input type="hidden" name="talep" value={t.id} />
                <NotAlani yer="Not (ret nedeni üyeye gider; isteğe bağlı)" />
                <div className="uf-dugmeler">
                  <button className="btn primary" name="karar" value="onayla" type="submit">Onayla</button>
                  <button className="btn" name="karar" value="reddet" type="submit">Reddet</button>
                  <a className="btn linkish-btn" href={`${DIRECTUS}/admin/content/ttt_sahiplik_talepleri/${t.id}`} target="_blank" rel="noopener">Directus</a>
                </div>
              </form>
            </li>
          ))}
        </ul>
      )}

      <h2>Onay bekleyen değişiklikler <span className="sayi">{duzenlemeler.length}</span></h2>
      {duzenlemeler.length === 0 ? <p className="detail-note">Bekleyen değişiklik yok.</p> : (
        <ul className="uyelik-liste">
          {duzenlemeler.map((x) => (
            <li key={x.id} className="uyelik-kart">
              <div className="uyelik-kart-bas"><a href={x.kayit_url} target="_blank" rel="noopener"><strong>{x.kayit_ad}</strong></a><span className="detail-note">{x.eposta} · {zaman(x.date_updated ?? x.date_created)}</span></div>
              <div className="tablo-sar">
                <table className="fark">
                  <thead><tr><th>Alan</th><th>Önce</th><th>Sonra</th></tr></thead>
                  <tbody>
                    {Object.entries(x.degisiklikler ?? {}).map(([k, v]) => (
                      <tr key={k}><th scope="row">{etiket(k)}</th><td className="fark-eski">{v.eski || <em>(boş)</em>}</td><td className="fark-yeni">{v.yeni || <em>(boş)</em>}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <form action={duzenlemeKarar} className="uyelik-karar">
                <input type="hidden" name="duzenleme" value={x.id} />
                <NotAlani yer="Not (ret nedeni sahibine gider; isteğe bağlı)" />
                <div className="uf-dugmeler">
                  <button className="btn primary" name="karar" value="onayla" type="submit">Onayla ve yayınla</button>
                  <button className="btn" name="karar" value="reddet" type="submit">Reddet</button>
                </div>
              </form>
            </li>
          ))}
        </ul>
      )}

      <h2>Onaylı sahipler <span className="sayi">{sahipler.length}</span></h2>
      {sahipler.length === 0 ? <p className="detail-note">Henüz onaylı sahip yok.</p> : (
        <ul className="uyelik-liste">
          {sahipler.map((t) => (
            <li key={t.id} className="uyelik-kart uyelik-kart--dar">
              <div className="uyelik-kart-bas"><a href={t.kayit_url} target="_blank" rel="noopener">{t.kayit_ad}</a><span className="detail-note">{t.iletisim_eposta} · {zaman(t.incelendi)}</span></div>
              <details>
                <summary>Yetkiyi kaldır</summary>
                <form action={talepKarar} className="uyelik-karar">
                  <input type="hidden" name="talep" value={t.id} />
                  <NotAlani yer="Neden (sahibine gider)" />
                  <button className="btn" name="karar" value="kaldir" type="submit">Yetkiyi kaldır</button>
                </form>
              </details>
            </li>
          ))}
        </ul>
      )}

      <h2>Son kararlar</h2>
      <ul className="uyelik-gecmis">
        {[...sonTalepler.map((t) => ({ k: `t${t.id}`, z: t.incelendi ?? t.date_created, ad: t.kayit_ad, url: t.kayit_url, ne: `Talep: ${TALEP_DURUM_ETIKET[t.durum]}`, kim: t.iletisim_eposta })),
          ...sonDuzenlemeler.map((x) => ({ k: `d${x.id}`, z: x.incelendi ?? x.date_created, ad: x.kayit_ad, url: x.kayit_url, ne: `Değişiklik: ${DUZENLEME_DURUM_ETIKET[x.durum]}`, kim: x.eposta }))]
          .sort((a, b) => String(b.z).localeCompare(String(a.z)))
          .slice(0, 20)
          .map((r) => <li key={r.k}><span className="detail-note">{zaman(r.z)}</span> <a href={r.url}>{r.ad}</a> · {r.ne} · {r.kim}</li>)}
      </ul>
    </UyelikSayfasi>
  );
}
