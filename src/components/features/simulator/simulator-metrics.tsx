"use client";

import { AlertTriangle, TrendingUp, Zap } from "lucide-react";
import { useTranslations } from "next-intl";

import type { RiskLevel } from "@/types/simulation";
import { useSimulatorStore } from "@/stores/simulator-store";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatFlow, formatNumber } from "@/lib/utils";

const RISK_CLS: Record<RiskLevel, string> = {
  low: "bg-status-ok/15 text-status-ok",
  medium: "bg-status-watch/15 text-status-watch",
  high: "bg-destructive/15 text-destructive",
};

export function SimulatorMetrics() {
  const t = useTranslations("simulator");
  const tr = useTranslations("whatif");
  const result = useSimulatorStore((s) => s.result);
  const isRunning = useSimulatorStore((s) => s.isRunning);

  if (isRunning || !result) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  const up = result.peakDeltaVsOraclePct >= 0;
  const high = result.risk === "high";

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card>
        <CardContent className="space-y-1.5">
          <div className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {t("peakDischarge")}
          </div>
          <div className="text-2xl font-semibold tabular-nums">
            {formatFlow(result.peakDischargeM3s)}
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-medium",
              up ? "text-status-ok" : "text-destructive",
            )}
          >
            <TrendingUp className="size-3" />
            {up ? "+" : ""}
            {result.peakDeltaVsOraclePct}% {t("vsOracle")}
          </span>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-1.5">
          <div className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {t("powerCapacity")}
          </div>
          <div className="text-2xl font-semibold tabular-nums">
            {formatNumber(result.powerCapacityMW)} MW
          </div>
          <span className="text-primary inline-flex items-center gap-1 text-xs font-medium">
            <Zap className="size-3" />
            {t("optimumEfficiency")}
          </span>
        </CardContent>
      </Card>

      <Card className={cn(high && "border-destructive/40")}>
        <CardContent className="space-y-2">
          <div className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {t("riskProfile")}
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold",
              RISK_CLS[result.risk],
            )}
          >
            {high ? <AlertTriangle className="size-3.5" /> : null}
            {tr(`risks.${result.risk}`)}
          </span>
        </CardContent>
      </Card>
    </div>
  );
}
