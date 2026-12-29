import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { UyelikSayfasi } from "@/components/uyelik/sayfa";

export const metadata: Metadata = { title: "Üye olun", robots: { index: false, follow: false }, alternates: { canonical: "/uye-ol" } };

export default function UyeOl() {
  return (
    <UyelikSayfasi baslik="Üye olun" yol={[{ name: "Üye olun" }]}>
      <p className="uyelik-lede">Üyelik ücretsiz. Kaydınızı sahiplenip bilgilerinizi güncel tutabilirsiniz. E-posta adresinize gelen kodla doğrularsınız; şifre gerekmez.</p>
      <div className="clerk-kutu"><SignUp path="/uye-ol" routing="path" signInUrl="/giris" fallbackRedirectUrl="/hesabim" /></div>
    </UyelikSayfasi>
  );
}
