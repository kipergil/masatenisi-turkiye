"use client";

import { useActionState } from "react";
import { talepGonder, type FormDurumu } from "@/lib/uyelik/eylemler";
import { ILISKI_ETIKET, type Iliski } from "@/lib/uyelik/sabitler";

const BAS: FormDurumu = { durum: "bos" };

export function TalepFormu({ slug, iliskiler, eposta, ad }: { slug: string; iliskiler: Iliski[]; eposta: string; ad: string }) {
  const [s, eylem, bekliyor] = useActionState(talepGonder.bind(null, slug), BAS);
  const v = s.degerler;
  return (
    <form action={eylem} className="uf" noValidate>
      <fieldset className="uf-alan">
        <legend>Bu kayıtla bağlantınız</legend>
        {iliskiler.map((i, n) => (
          <label className="uf-secim" key={i}>
            <input type="radio" name="iliski" value={i} defaultChecked={v?.iliski ? v.iliski === i : n === 0} /> {ILISKI_ETIKET[i]}
          </label>
        ))}
      </fieldset>
      <div className="uf-iki">
        <label className="uf-alan">
          <span>Adınız soyadınız</span>
          <input name="ad_soyad" defaultValue={v?.ad_soyad ?? ad} required maxLength={120} autoComplete="name" />
        </label>
        <label className="uf-alan">
          <span>Size ulaşacağımız e-posta</span>
          <input name="iletisim_eposta" type="email" defaultValue={v?.iletisim_eposta ?? eposta} required maxLength={120} autoComplete="email" />
        </label>
      </div>
      <label className="uf-alan">
        <span>Telefon <em>(isteğe bağlı)</em></span>
        <input name="iletisim_telefon" type="tel" defaultValue={v?.iletisim_telefon ?? ""} maxLength={40} autoComplete="tel" />
      </label>
      <label className="uf-alan">
        <span>Kaydın size ait olduğunu nasıl doğrulayabiliriz?</span>
        <textarea name="kanit" rows={5} defaultValue={v?.kanit ?? ""} required minLength={20} maxLength={2000}
          placeholder="Örn. İşletmenin web sitesindeki e-posta adresinden yazıyorum; Instagram hesabımızdan (@...) size mesaj atabilirim; kayıttaki telefon numarası benim." />
        <small>Yalnızca biz görürüz. En hızlısı: işletmenin sitesinde ya da kaydında geçen e-posta adresiyle başvurmak veya resmi Instagram hesabından bize mesaj atmak.</small>
      </label>
      <label className="uf-secim uf-onay">
        <input type="checkbox" name="onay" required defaultChecked={v?.onay === "on"} /> Bu kaydı yönetmeye yetkili olduğumu ve verdiğim bilgilerin doğru olduğunu onaylıyorum.
      </label>
      {s.durum === "hata" ? <p className="uf-hata" role="alert">{s.mesaj}</p> : null}
      <button className="btn primary" type="submit" disabled={bekliyor}>{bekliyor ? "Gönderiliyor…" : "Sahiplik talebini gönder"}</button>
    </form>
  );
}
