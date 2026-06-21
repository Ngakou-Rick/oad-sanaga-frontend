import { getTranslations, setRequestLocale } from "next-intl/server";

import { getSystemStatusSync } from "@/lib/api/prescriptions";
import { PrescriptionCards } from "@/components/features/prescriptions/prescription-cards";
import { SystemStatusCard } from "@/components/features/prescriptions/system-status-card";
import { RoutingDiagram } from "@/components/features/prescriptions/routing-diagram";

type Props = { params: Promise<{ locale: string }> };

export default async function PrescriptionsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("prescriptions");
  const status = getSystemStatusSync();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground text-sm">{t("subtitle")}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PrescriptionCards />
        </div>
        <SystemStatusCard status={status} />
      </div>

      <RoutingDiagram />
    </div>
  );
}
