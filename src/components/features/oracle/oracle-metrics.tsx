"use client";

import { FlaskConical, TrendingUp, Waves } from "lucide-react";
import { useTranslations } from "next-intl";

import { getBarrage } from "@/config/barrages";
import { HM3_PER_M3S_MONTH } from "@/lib/api/client";
import type { ForecastModel } from "@/types/forecast";
import { useForecast } from "@/hooks/use-forecast";
import { useBasinStore } from "@/stores/basin-store";
import { useOracleStore } from "@/stores/oracle-store";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatFlow } from "@/lib/utils";

const CONFIDENCE: Record<ForecastModel, number> = {
  "cnn-bilstm": 94.2,
  sarimax: 90.5,
  prophet: 88.0,
};

interface Stats {
  peak: number;
  vsHistoricPct: number;
  cumKm3: number;
  capacityPct: number;
  deltaPct: number;
  confidence: number;
}

function useOracleStats(): { isLoading: boolean; stats: Stats | null } {
  const reservoirId = useBasinStore((s) => s.selectedReservoirId) ?? "lom-pangar";
  const model = useOracleStore((s) => s.model);
  const regime = useOracleStore((s) => s.regime);
  const { data, isLoading } = useForecast(reservoirId, model, regime);
  const meta = getBarrage(reservoirId);

  if (!data || !meta) return { isLoading, stats: null };

  const fc = data.points.filter((p) => typeof p.observed !== "number");
  const obs = data.points.filter((p) => typeof p.observed === "number");
  const peak = Math.max(...fc.map((p) => p.p50));
  const histMean = obs.length
    ? obs.reduce((s, p) => s + (p.observed as number), 0) / obs.length
    : peak;
  const cumHm3 = fc.reduce((s, p) => s + p.p50 * HM3_PER_M3S_MONTH, 0);
  const lastObs = obs.length ? (obs[obs.length - 1].observed as number) : peak;
  const firstFc = fc.length ? fc[0].p50 : lastObs;

  return {
    isLoading,
    stats: {
      peak,
      vsHistoricPct: Math.round(((peak - histMean) / Math.max(histMean, 1)) * 100),
      cumKm3: cumHm3 / 1000,
      capacityPct: Math.round((cumHm3 / meta.capacityHm3) * 100),
      deltaPct:
        Math.round(((firstFc - lastObs) / Math.max(lastObs, 1)) * 1000) / 10,
      confidence: CONFIDENCE[model],
    },
  };
}

export function OracleMetrics() {
  const t = useTranslations("oracle");
  const { isLoading, stats } = useOracleStats();

  if (isLoading || !stats) {
    return (
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  const up = stats.vsHistoricPct >= 0;

  return (
    <div className="space-y-4">
      <Card className="border-primary/40">
        <CardContent className="space-y-1.5">
          <div className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {t("expectedPeak")}
          </div>
          <div className="text-2xl font-semibold tabular-nums">
            {formatFlow(stats.peak)}
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
              up ? "bg-status-ok/15 text-status-ok" : "bg-destructive/15 text-destructive",
            )}
          >
            <TrendingUp className="size-3" />
            {up ? "+" : ""}
            {stats.vsHistoricPct}% {t("vsHistoric")}
          </span>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2">
          <div className="text-muted-foreground flex items-center gap-2 text-xs font-medium tracking-wide uppercase">
            <Waves className="size-3.5 text-chart-1" />
            {t("cumulativeVolume")}
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-semibold tabular-nums">
              {stats.cumKm3.toFixed(1)} km³
            </span>
            <span className="text-primary text-sm font-medium tabular-nums">
              {stats.capacityPct}%
            </span>
          </div>
          <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
            <div
              className="bg-chart-1 h-full rounded-full"
              style={{ width: `${Math.min(stats.capacityPct, 100)}%` }}
            />
          </div>
          <p className="text-muted-foreground text-[11px]">
            {t("ofCapacityProjected")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center gap-3">
          <span className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-lg">
            <FlaskConical className="size-4" />
          </span>
          <div>
            <div className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              {t("confidence")}
            </div>
            <div className="text-sm font-semibold">
              {stats.confidence}% {t("reliability")}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function OracleDeltaCard() {
  const t = useTranslations("oracle");
  const { isLoading, stats } = useOracleStats();

  if (isLoading || !stats) return <Skeleton className="h-32 w-full" />;
  const neg = stats.deltaPct < 0;

  return (
    <Card>
      <CardContent className="space-y-1.5">
        <div className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          {t("deltaShift")}
        </div>
        <div
          className={cn(
            "text-3xl font-semibold tabular-nums",
            neg ? "text-destructive" : "text-status-ok",
          )}
        >
          {neg ? "" : "+"}
          {stats.deltaPct}%
        </div>
        <p className="text-muted-foreground text-xs">{t("deviation")}</p>
        <p className="text-muted-foreground text-[11px]">
          {t("lastRecalc")} : {t("hoursAgo", { h: 4 })}
        </p>
      </CardContent>
    </Card>
  );
}
