"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import type { EChartsOption } from "echarts";

import { getBarrage } from "@/config/barrages";
import { useForecast } from "@/hooks/use-forecast";
import { useBasinStore } from "@/stores/basin-store";
import { useOracleStore } from "@/stores/oracle-store";
import { useChartTheme } from "@/hooks/use-chart-theme";
import { EChart } from "@/components/charts/echart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
      <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

export function OracleForecastChart() {
  const t = useTranslations("oracle");
  const tf = useTranslations("forecast");
  const locale = useLocale();
  const theme = useChartTheme();

  const reservoirId = useBasinStore((s) => s.selectedReservoirId) ?? "lom-pangar";
  const model = useOracleStore((s) => s.model);
  const regime = useOracleStore((s) => s.regime);
  const historicalOverlay = useOracleStore((s) => s.historicalOverlay);

  const { data, isLoading } = useForecast(reservoirId, model, regime);
  const meta = getBarrage(reservoirId);

  const fmtMonth = React.useCallback(
    (iso: string) =>
      new Date(iso).toLocaleDateString(locale, {
        month: "short",
        year: "2-digit",
      }),
    [locale],
  );

  const option = React.useMemo<EChartsOption | null>(() => {
    if (!data) return null;
    const pts = data.points;
    const labels = pts.map((p) => fmtMonth(p.date));
    const lastObsIdx = pts.reduce(
      (acc, p, i) => (typeof p.observed === "number" ? i : acc),
      -1,
    );
    const boundaryLabel = lastObsIdx >= 0 ? labels[lastObsIdx] : undefined;

    return {
      animation: true,
      grid: { left: 8, right: 16, top: 16, bottom: 24, containLabel: true },
      tooltip: {
        trigger: "axis",
        backgroundColor: theme.popover,
        borderColor: theme.border,
        borderWidth: 1,
        textStyle: { color: theme.popoverFg, fontSize: 12 },
        formatter: (raw: unknown) => {
          const params = raw as Array<{ dataIndex: number }>;
          const i = params[0]?.dataIndex ?? 0;
          const p = pts[i];
          const obs =
            typeof p.observed === "number"
              ? `<div>${tf("observed")} : <b>${Math.round(p.observed)}</b> m3/s</div>`
              : "";
          return `<div style="font-weight:600;margin-bottom:2px">${labels[i]}</div>
            <div>P50 : <b>${Math.round(p.p50)}</b> m3/s</div>
            <div style="opacity:.7">P10-P90 : ${Math.round(p.p10)}-${Math.round(p.p90)} m3/s</div>${obs}`;
        },
      },
      xAxis: {
        type: "category",
        data: labels,
        boundaryGap: false,
        axisLine: { lineStyle: { color: theme.border } },
        axisTick: { show: false },
        axisLabel: { color: theme.mutedFg, fontSize: 11 },
      },
      yAxis: {
        type: "value",
        splitLine: { lineStyle: { color: theme.border, type: "dashed" } },
        axisLabel: { color: theme.mutedFg, fontSize: 11 },
      },
      series: [
        {
          name: "p10",
          type: "line",
          stack: "band",
          data: pts.map((p) => p.p10),
          lineStyle: { width: 0 },
          areaStyle: { color: "transparent" },
          symbol: "none",
          silent: true,
          z: 1,
        },
        {
          name: "band",
          type: "line",
          stack: "band",
          data: pts.map((p) => p.bandWidth),
          lineStyle: { width: 0 },
          areaStyle: { color: theme.chart1, opacity: 0.16 },
          symbol: "none",
          silent: true,
          z: 1,
        },
        {
          name: "p50",
          type: "line",
          smooth: true,
          data: pts.map((p) => p.p50),
          lineStyle: { color: theme.chart1, width: 2.5 },
          itemStyle: { color: theme.chart1 },
          symbol: "none",
          z: 3,
          markLine: boundaryLabel
            ? {
                silent: true,
                symbol: "none",
                lineStyle: { color: theme.mutedFg, type: "dashed" },
                label: {
                  formatter: tf("boundary"),
                  color: theme.mutedFg,
                  fontSize: 10,
                  position: "insideEndTop",
                },
                data: [{ xAxis: boundaryLabel }],
              }
            : undefined,
        },
        ...(historicalOverlay
          ? [
              {
                name: "observed",
                type: "line" as const,
                smooth: true,
                connectNulls: false,
                data: pts.map((p) =>
                  typeof p.observed === "number" ? p.observed : null,
                ),
                lineStyle: { color: theme.chart5, width: 2, type: "dashed" as const },
                itemStyle: { color: theme.chart5 },
                symbol: "none" as const,
                z: 2,
              },
            ]
          : []),
      ] as EChartsOption["series"],
    };
  }, [data, historicalOverlay, theme, fmtMonth, tf]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("projectionTitle")}</CardTitle>
        {meta ? <CardDescription>{meta.name}</CardDescription> : null}
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading || !option ? (
          <Skeleton className="h-[340px] w-full" />
        ) : (
          <>
            <EChart option={option} className="h-[340px] w-full" />
            <div className="flex flex-wrap gap-4">
              {historicalOverlay ? (
                <LegendDot color={theme.chart5} label={tf("observed")} />
              ) : null}
              <LegendDot color={theme.chart1} label={tf("median")} />
              <LegendDot color={theme.chart1} label={tf("band")} />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
