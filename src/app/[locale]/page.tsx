import { redirect } from "@/i18n/navigation";

// La racine localisee redirige vers le tableau de bord.
export default async function LocaleIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect({ href: "/supervision", locale });
}
