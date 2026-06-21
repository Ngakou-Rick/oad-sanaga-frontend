import { getTranslations, setRequestLocale } from "next-intl/server";

import { getAnomaliesSync, getDownstreamImpactsSync } from "@/lib/api/prescriptions";
import { OracleToolbar } from "@/components/features/oracle/oracle-toolbar";
import { OracleForecastChart } from "@/components/features/oracle/oracle-forecast-chart";
import {
  OracleDeltaCard,
  OracleMetrics,
} from "@/components/features/oracle/oracle-metrics";
import { AnomalyList } from "@/components/features/oracle/oracle-anomalies";
import { DownstreamImpacts } from "@/components/features/oracle/oracle-impacts";
import { SpatialOutlook } from "@/components/features/oracle/oracle-spatial";

type Props = { params: Promise<{ locale: string }> };

export default async function OraclePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("oracle");

  const anomalies = getAnomaliesSync();
  const impacts = getDownstreamImpactsSync();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground text-sm">{t("subtitle")}</p>
      </header>

      <OracleToolbar />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <OracleForecastChart />
        </div>
        <OracleMetrics />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <OracleDeltaCard />
        <AnomalyList anomalies={anomalies} />
        <DownstreamImpacts impacts={impacts} />
      </div>

      <SpatialOutlook />
    </div>
  );
}
