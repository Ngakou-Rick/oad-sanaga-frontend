"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { EChartsOption } from "echarts";

import { useSimulatorStore } from "@/stores/simulator-store";
import { useChartTheme } from "@/hooks/use-chart-theme";
import { EChart } from "@/components/charts/echart";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
export function SimulatorProjection() {
  const t = useTranslations("simulator");
  const theme = useChartTheme();
  const result = useSimulatorStore((s) => s.result);
  const isRunning = useSimulatorStore((s) => s.isRunning);

  const option = React.useMemo<EChartsOption | null>(() => {
    if (!result) return null;
    const factor = 1;
    const unit = "m3/s";
    const labels = result.projection.map((p) => `T+${p.t}h`);

    return {
      animation: true,
      grid: { left: 8, right: 16, top: 16, bottom: 24, containLabel: true },
      tooltip: {
        trigger: "axis",
        backgroundColor: theme.popover,
        borderColor: theme.border,
        borderWidth: 1,
        textStyle: { color: theme.popoverFg, fontSize: 12 },
        valueFormatter: (v) => `${Math.round(Number(v))} ${unit}`,
      },
      xAxis: {
        type: "category",
        data: labels,
        boundaryGap: false,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: theme.border } },
        axisLabel: { color: theme.mutedFg, fontSize: 11 },
      },
      yAxis: {
        type: "value",
        splitLine: { lineStyle: { color: theme.border, type: "dashed" } },
        axisLabel: { color: theme.mutedFg, fontSize: 11 },
      },
      series: [
        {
          name: "oracle",
          type: "line",
          smooth: true,
          symbol: "none",
          data: result.projection.map((p) => Math.round(p.oracle * factor)),
          lineStyle: { color: theme.mutedFg, width: 2, type: "dashed" },
          itemStyle: { color: theme.mutedFg },
          z: 2,
        },
        {
          name: "simulated",
          type: "line",
          smooth: true,
          symbol: "none",
          data: result.projection.map((p) => Math.round(p.simulated * factor)),
          lineStyle: { color: theme.chart1, width: 2.5 },
          itemStyle: { color: theme.chart1 },
          areaStyle: { color: theme.chart1, opacity: 0.08 },
          z: 3,
        },
      ] as EChartsOption["series"],
    };
  }, [result, theme]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>{t("projectionTitle")}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {isRunning || !option ? (
          <Skeleton className="h-[320px] w-full" />
        ) : (
          <>
            <EChart option={option} className="h-[320px] w-full" />
            <div className="flex flex-wrap gap-4">
              <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
                <span
                  className="h-0.5 w-4 rounded"
                  style={{ backgroundColor: theme.mutedFg }}
                />
                {t("oracleLabel")}
              </span>
              <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
                <span
                  className="h-0.5 w-4 rounded"
                  style={{ backgroundColor: theme.chart1 }}
                />
                {t("simulatedLabel")}
              </span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
