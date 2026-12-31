"use client";

import { useEffect, useState } from "react";
import { girisYolu } from "@/lib/uyelik/sabitler";

/**
 * Üst çubuktaki üye bağlantısı. Clerk betiği herkese açık sayfalarda yüklenmez; oturum açık mı,
 * Clerk'in kendi __client_uat çerezinden okunur (0 ya da yoksa oturum kapalı). Çıkış /hesabim sayfasında.
 */
export function UyeMenusu() {
  const [durum, setDurum] = useState<"bilinmiyor" | "acik" | "kapali">("bilinmiyor");
  const [donus, setDonus] = useState("/hesabim");
  useEffect(() => {
    const acik = [...document.cookie.matchAll(/(?:^|;\s*)__client_uat(?:_[\w-]+)?=(\d+)/g)].some((m) => Number(m[1]) > 0);
    setDurum(acik ? "acik" : "kapali");
    const p = window.location.pathname;
    setDonus(p === "/giris" || p === "/uye-ol" ? "/hesabim" : p);
  }, []);
  if (durum === "acik") return <a className="uye-giris" href="/hesabim">Hesabım</a>;
  return <a className="uye-giris" href={girisYolu(donus)}>Giriş</a>;
}
