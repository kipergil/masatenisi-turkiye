"use client";

import { useActionState } from "react";
import { duzenlemeGonder, type FormDurumu } from "@/lib/uyelik/eylemler";
import type { Alan } from "@/lib/uyelik/sabitler";

const BAS: FormDurumu = { durum: "bos" };
const GIRDI: Record<string, string> = { metin: "text", telefon: "tel", eposta: "email", url: "url" };

export function DuzenlemeFormu({ talepId, alanlar, degerler, bekleyen }: { talepId: number; alanlar: Alan[]; degerler: Record<string, string>; bekleyen: string[] }) {
  const [s, eylem, bekliyor] = useActionState(duzenlemeGonder.bind(null, talepId), BAS);
  const bek = new Set(bekleyen);
  const v = s.degerler ?? degerler;
  return (
    <form action={eylem} className="uf" noValidate>
      {alanlar.map((a) => (
        <label className={`uf-alan${bek.has(a.alan) ? " uf-bekleyen" : ""}`} key={a.alan}>
          <span>{a.etiket}{bek.has(a.alan) ? <em> · onay bekleyen değişiklik</em> : null}</span>
          {a.tur === "uzun" ? (
            <textarea name={a.alan} defaultValue={v[a.alan] ?? ""} maxLength={a.max} rows={a.max > 600 ? 6 : 3} />
          ) : (
            <input name={a.alan} type={GIRDI[a.tur]} defaultValue={v[a.alan] ?? ""} maxLength={a.max} required={a.alan === "ad"} />
          )}
          {a.ipucu ? <small>{a.ipucu}</small> : null}
        </label>
      ))}
      {s.durum !== "bos" ? <p className={s.durum === "hata" ? "uf-hata" : "uf-tamam"} role={s.durum === "hata" ? "alert" : "status"}>{s.mesaj}</p> : null}
      <div className="uf-dugmeler">
        <button className="btn primary" type="submit" disabled={bekliyor}>{bekliyor ? "Gönderiliyor…" : "Değişiklikleri onaya gönder"}</button>
        <a className="btn" href="/hesabim">Vazgeç</a>
      </div>
    </form>
  );
}
