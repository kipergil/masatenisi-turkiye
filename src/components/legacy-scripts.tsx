"use client";

import { useEffect } from "react";

function load(src: string): Promise<void> {
  return new Promise((resolve) => {
    if (document.querySelector(`script[data-legacy="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.dataset.legacy = src;
    s.onload = () => resolve();
    s.onerror = () => resolve(); // yüklenemeyen bir CDN betiği gerisini durdurmasın (sayfalar düz HTML ile çalışır)
    document.body.appendChild(s);
  });
}

/**
 * Sitenin etkileşimli tarayıcı betiklerini (filtreler, sıralama, haritalar, paylaşım) React sayfayı
 * hazırladıktan sonra sırayla çalıştırır. Betikler düz JS'tir ve sunucunun gönderdiği HTML'i canlandırır.
 */
export function LegacyScripts({ src }: { src: string[] }) {
  useEffect(() => {
    let stop = false;
    (async () => {
      for (const s of src) {
        if (stop) return;
        await load(s);
      }
    })();
    return () => {
      stop = true;
    };
  }, [src]);
  return null;
}
