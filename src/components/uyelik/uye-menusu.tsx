"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import { girisYolu } from "@/lib/uyelik/sabitler";

/**
 * Üst çubuktaki üye menüsü. Oturum bilgisi tarayıcıda Clerk'ten gelir; sayfalar statik kalır.
 */
export function UyeMenusu() {
  const { isLoaded, isSignedIn } = useUser();
  if (!isLoaded) return <span className="uye-yer" aria-hidden="true" />;
  if (isSignedIn) {
    return (
      <span className="uye-btn">
        <UserButton>
          <UserButton.MenuItems>
            <UserButton.Link label="Hesabım ve kayıtlarım" href="/hesabim" labelIcon={<span aria-hidden="true">🏓</span>} />
          </UserButton.MenuItems>
        </UserButton>
      </span>
    );
  }
  const donus = typeof window !== "undefined" ? window.location.pathname : "/hesabim";
  return <a className="uye-giris" href={girisYolu(donus === "/giris" ? "/hesabim" : donus)}>Giriş</a>;
}
