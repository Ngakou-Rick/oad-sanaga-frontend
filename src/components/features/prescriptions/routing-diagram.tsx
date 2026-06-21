"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { EChartsOption } from "echarts";

import { BASIN_GRAPH, getBasinNode } from "@/config/basin-graph";
import { useChartTheme } from "@/hooks/use-chart-theme";
import { EChart } from "@/components/charts/echart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const MAX_LAG_H = 184;

// Axe horizontal = delai d'acheminement : amont a gauche, Edea (lag 0) a droite.
function rx(lagH: number): number {
  return 6 + (1 - lagH / MAX_LAG_H) * 88;
}

export function RoutingDiagram() {
  const t = useTranslations("prescriptions");
  const theme = useChartTheme();

  const option = React.useMemo<EChartsOption>(() => {
    const nodeColor = (kind: string): string =>
      kind === "dam"
        ? theme.chart1
        : kind === "target"
          ? theme.chart4
          : kind === "plant"
            ? theme.chart3
            : theme.mutedFg;

    const lines = BASIN_GRAPH.edges.map((e) => {
      const a = getBasinNode(e.from)!;
      const b = getBasinNode(e.to)!;
      return { coords: [[rx(a.lagToEdeaH), a.x], [rx(b.lagToEdeaH), b.x]] };
    });

    const nodes = BASIN_GRAPH.nodes.map((n) => ({
      name: n.label,
      value: [rx(n.lagToEdeaH), n.x],
      symbolSize: n.kind === "dam" ? 20 : n.kind === "target" ? 18 : 11,
      itemStyle: { color: nodeColor(n.kind), borderColor: theme.card, borderWidth: 2 },
      label: {
        show: true,
        position: n.kind === "dam" ? ("top" as const) : ("bottom" as const),
        formatter: `{a|${n.label}}\n{b|${n.jLabel}}`,
        rich: {
          a: { fontSize: 10, fontWeight: "bold" as const, color: theme.foreground, lineHeight: 13 },
          b: { fontSize: 9, color: theme.mutedFg },
        },
      },
    }));

    return {
      animation: true,
      grid: { left: 12, right: 12, top: 28, bottom: 28 },
      xAxis: { type: "value", min: 0, max: 100, show: false },
      yAxis: { type: "value", min: 0, max: 100, show: false },
      tooltip: { show: false },
      series: [
        {
          type: "lines",
          coordinateSystem: "cartesian2d",
          data: lines,
          lineStyle: { color: theme.chart3, width: 2, opacity: 0.45 },
          effect: {
            show: true,
            period: 6,
            trailLength: 0.6,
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
  }, [theme]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("routingTitle")}</CardTitle>
        <CardDescription>{t("routingSubtitle")}</CardDescription>
      </CardHeader>
      <CardContent>
        <EChart option={option} className="h-[360px] w-full" />
      </CardContent>
    </Card>
  );
}
