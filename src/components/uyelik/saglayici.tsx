import { ClerkProvider } from "@clerk/nextjs";
import { trTR } from "@clerk/localizations";

/**
 * Clerk yalnızca üyelik sayfalarında yüklenir (giriş, üye ol, sahiplen, hesabım, yönetim).
 * Herkese açık sayfalar Clerk betiğini indirmez; üst çubuktaki bağlantı çerezden okunur (uye-menusu.tsx).
 */
export function UyelikSaglayici({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      localization={trTR}
      signInUrl="/giris"
      signUpUrl="/uye-ol"
      appearance={{ variables: { colorPrimary: "#17408b", fontFamily: "var(--font-bricolage), system-ui, sans-serif", borderRadius: "10px" } }}
    >
      {children}
    </ClerkProvider>
  );
}
