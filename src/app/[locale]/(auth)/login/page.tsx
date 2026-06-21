// Page de connexion — Server Component.
// Split-screen : formulaire (gauche) + vitrine carrousel (droite, toujours sombre).
// L'embleme EDC est pose en arriere-plan de la section droite (glassmorphism).

import { setRequestLocale } from "next-intl/server";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { EdcMark } from "@/components/layout/logo";

import { LoginForm } from "./login-form";
import { ShowcaseCarousel } from "./showcase-carousel";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function LoginPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="relative grid min-h-svh w-full overflow-hidden lg:grid-cols-2">
      {/* Controles globaux : langue + theme (flottants) */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
        <LocaleSwitcher />
        <ThemeToggle />
      </div>

      {/* GAUCHE : formulaire epure */}
      <section className="flex items-center justify-center px-6 py-16 sm:px-12">
        <LoginForm />
      </section>

      {/* DROITE : vitrine EDC (toujours sombre) */}
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 lg:block">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 120% at 80% 0%, rgba(56,189,248,0.22), transparent 55%)," +
              "radial-gradient(90% 90% at 0% 100%, rgba(34,211,238,0.16), transparent 50%)",
          }}
        />

        {/* Embleme en fond : large, faible opacite, flou */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="h-[70%] w-[70%] max-w-lg opacity-[0.08] blur-sm">
            <EdcMark className="h-full w-full" />
          </div>
        </div>

        {/* Contenu : carrousel + signature */}
        <div className="relative z-10 h-full">
          <ShowcaseCarousel />
        </div>
      </section>
    </main>
  );
}
