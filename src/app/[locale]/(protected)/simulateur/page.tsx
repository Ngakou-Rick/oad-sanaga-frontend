import { getTranslations, setRequestLocale } from "next-intl/server";

import { SimulatorPanel } from "@/components/features/simulator/simulator-panel";

type Props = { params: Promise<{ locale: string }> };

export default async function SimulatorPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("simulator");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground text-sm">{t("subtitle")}</p>
      </header>
      <SimulatorPanel />
    </div>
  );
}
