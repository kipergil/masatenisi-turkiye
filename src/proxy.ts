import { clerkMiddleware } from "@clerk/nextjs/server";

// Next.js 16'da middleware dosyasının adı proxy. Burada yalnızca Clerk'in istek bağlamı kurulur;
// korunan sayfalar (hesabım, sahiplen, yönetim) kendi içinde auth() ile kontrol eder.
export default clerkMiddleware();

export const config = {
  // Yalnızca üyelik sayfaları (ve onların sunucu eylemleri) Clerk'ten geçer; herkese açık sayfalar
  // önbellekten doğrudan sunulur, Clerk el sıkışması ve betiği olmadan.
  matcher: ["/giris(.*)", "/uye-ol(.*)", "/sahiplen/(.*)", "/hesabim(.*)", "/yonetim(.*)", "/(api|trpc)(.*)"],
};
