import { Droplets, Gauge } from "lucide-react";
import { useTranslations } from "next-intl";

import { Card, CardContent } from "@/components/ui/card";
import { cn, formatFlow } from "@/lib/utils";

interface KpiProps {
  edeaFlow: number;
  bviFlow: number;
}

export function SupervisionKpis({
  edeaFlow,
  bviFlow,
}: KpiProps) {
  const t = useTranslations("supervision");

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Stat
        icon={Droplets}
        accent="text-chart-1"
        label={t("kpiFlow")}
        value={formatFlow(edeaFlow)}
      />
      <Stat
        icon={Gauge}
        accent="text-chart-2"
        label={t("kpiBvi")}
        value={formatFlow(bviFlow)}
      />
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
