import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { UyelikSayfasi } from "@/components/uyelik/sayfa";

export const metadata: Metadata = { title: "Giriş", robots: { index: false, follow: false }, alternates: { canonical: "/giris" } };

export default function Giris() {
  return (
    <UyelikSayfasi baslik="Giriş yapın" yol={[{ name: "Giriş" }]}>
      <p className="uyelik-lede">Kulübünüzün, salonunuzun ya da antrenör kaydınızın bilgilerini kendiniz güncellemek için giriş yapın. Şifre yok: e-posta adresinize gelen kodla girersiniz. Hesabınız yoksa aynı adımda oluşur.</p>
      <div className="clerk-kutu"><SignIn path="/giris" routing="path" signUpUrl="/uye-ol" fallbackRedirectUrl="/hesabim" /></div>
    </UyelikSayfasi>
  );
}
