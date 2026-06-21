"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { EChartsOption } from "echarts";

import { BASIN_GRAPH, getBasinNode } from "@/config/basin-graph";
import type { BarrageId } from "@/types/barrage";
import type { ChartTheme } from "@/hooks/use-chart-theme";
import type { StatusToken } from "@/lib/status";
import { useBasinStore } from "@/stores/basin-store";
import { useChartTheme } from "@/hooks/use-chart-theme";
import { EChart } from "@/components/charts/echart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const TOKEN_KEY: Record<StatusToken, keyof ChartTheme> = {
  ok: "statusOk",
  info: "statusInfo",
  watch: "statusWatch",
  critical: "statusCritical",
  spilling: "statusSpilling",
};

export function BasinTopology({
  statusByDam,
}: {
  statusByDam: Partial<Record<BarrageId, StatusToken>>;
}) {
  const t = useTranslations("supervision");
  const tc = useTranslations("common");
  const liveSync = useBasinStore((s) => s.liveSync);
  const theme = useChartTheme();

  const option = React.useMemo<EChartsOption>(() => {
    const nodeColor = (id: string): string => {
      const n = getBasinNode(id);
      if (!n) return theme.mutedFg;
      if (n.kind === "dam" && n.barrageId) {
        const tok = statusByDam[n.barrageId];
        return tok ? theme[TOKEN_KEY[tok]] : theme.chart1;
      }
      if (n.kind === "target") return theme.chart4;
      if (n.kind === "plant") return theme.chart3;
      return theme.mutedFg;
    };

    const lines = BASIN_GRAPH.edges.map((e) => {
      const a = getBasinNode(e.from)!;
      const b = getBasinNode(e.to)!;
      return { coords: [[a.x, a.y], [b.x, b.y]] };
    });

    const nodes = BASIN_GRAPH.nodes.map((n) => ({
      name: n.label,
      value: [n.x, n.y],
      symbolSize: n.kind === "dam" ? 22 : n.kind === "target" ? 20 : 12,
      itemStyle: { color: nodeColor(n.id), borderColor: theme.card, borderWidth: 2 },
      label: {
        show: true,
        position: n.x > 62 ? ("left" as const) : ("right" as const),
        formatter: `{a|${n.label}}\n{b|${n.jLabel}}`,
        rich: {
          a: { fontSize: 11, fontWeight: "bold" as const, color: theme.foreground, lineHeight: 14 },
          b: { fontSize: 9, color: theme.mutedFg },
        },
      },
    }));

    return {
      animation: true,
      grid: { left: 10, right: 10, top: 10, bottom: 10 },
      xAxis: { type: "value", min: 0, max: 100, show: false },
      yAxis: { type: "value", min: 0, max: 100, inverse: true, show: false },
      tooltip: { show: false },
      series: [
        {
          type: "lines",
          coordinateSystem: "cartesian2d",
          data: lines,
          lineStyle: { color: theme.chart3, width: 2, opacity: 0.45, curveness: 0 },
          effect: {
            show: liveSync,
            period: 5,
            trailLength: 0.5,
            symbol: "arrow",
            symbolSize: 6,
            color: theme.chart1,
          },
          z: 1,
        },
        {
          type: "scatter",
          coordinateSystem: "cartesian2d",
          data: nodes,
          emphasis: { scale: 1.2 },
          z: 5,
        },
      ] as EChartsOption["series"],
    };
  }, [statusByDam, liveSync, theme]);

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <CardTitle>{t("topologyTitle")}</CardTitle>
            <CardDescription>{t("topologySubtitle")}</CardDescription>
          </div>
          {liveSync ? (
            <span className="bg-status-ok/15 text-status-ok inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium">
              <span className="bg-status-ok size-1.5 animate-pulse rounded-full" />
              {tc("liveSync")}
            </span>
          ) : null}
        </div>
      </CardHeader>
      <CardContent>
        <EChart option={option} className="h-[420px] w-full" />
      </CardContent>
    </Card>
  );
}
