import { clerkMiddleware } from "@clerk/nextjs/server";

// Next.js 16'da middleware dosyasının adı proxy. Burada yalnızca Clerk'in istek bağlamı kurulur;
// korunan sayfalar (hesabım, sahiplen, yönetim) kendi içinde auth() ile kontrol eder.
export default clerkMiddleware();

export const config = {
  // Statik dosyalar, görseller ve veri dosyaları Clerk'ten geçmez.
  matcher: ["/((?!_next|js/|img/|data/|og|.*\\..*).*)", "/(api|trpc)(.*)"],
};
