import { Droplets, Gauge, HeartPulse, Zap } from "lucide-react";
import { useTranslations } from "next-intl";

import type { EtiageStatus } from "@/types/barrage";
import { etiageToken } from "@/lib/status";
import { StatusPill } from "@/components/status-pill";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatFlow, formatNumber } from "@/lib/utils";

interface KpiProps {
  edeaFlow: number;
  generationMW: number;
  saturationPct: number;
  status: EtiageStatus;
}

export function SupervisionKpis({
  edeaFlow,
  generationMW,
  saturationPct,
  status,
}: KpiProps) {
  const t = useTranslations("supervision");
  const td = useTranslations("dashboard");

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <Stat
        icon={Droplets}
        accent="text-chart-1"
        label={t("kpiFlow")}
        value={formatFlow(edeaFlow)}
      />
      <Stat
        icon={Zap}
        accent="text-chart-4"
        label={t("kpiGeneration")}
        value={`${formatNumber(generationMW)} MW`}
      />
      <Stat
        icon={Gauge}
        accent="text-chart-2"
        label={t("kpiSaturation")}
        value={`${saturationPct}%`}
      />
      <Card>
        <CardContent className="space-y-2">
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <HeartPulse className="size-4 text-status-ok" />
            {t("kpiHealth")}
          </div>
          <StatusPill token={etiageToken(status)}>
            {td(`etiage.${status}.label`)}
          </StatusPill>
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({
  icon: Icon,
  accent,
  label,
  value,
}: {
  icon: typeof Droplets;
  accent: string;
  label: string;
  value: string;
}) {
  return (
    <Card>
      <CardContent className="space-y-2">
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <Icon className={cn("size-4", accent)} />
          {label}
        </div>
        <div className="text-2xl font-semibold tabular-nums">{value}</div>
      </CardContent>
    </Card>
  );
}
