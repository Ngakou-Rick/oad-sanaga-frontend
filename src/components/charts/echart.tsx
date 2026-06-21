"use client";

import * as React from "react";
import * as echarts from "echarts/core";
import {
  BarChart,
  CustomChart,
  GaugeChart,
  GraphChart,
  LineChart,
  LinesChart,
  ScatterChart,
} from "echarts/charts";
import {
  DataZoomComponent,
  GraphicComponent,
  GridComponent,
  LegendComponent,
  MarkAreaComponent,
  MarkLineComponent,
  TooltipComponent,
  VisualMapComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsOption } from "echarts";

// Enregistrement tree-shake (une seule fois).
echarts.use([
  LineChart,
  LinesChart,
  ScatterChart,
  BarChart,
  GraphChart,
  GaugeChart,
  CustomChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  MarkAreaComponent,
  MarkLineComponent,
  VisualMapComponent,
  GraphicComponent,
  CanvasRenderer,
]);

export type EChartsInstance = ReturnType<typeof echarts.init>;

interface EChartProps {
  option: EChartsOption;
  className?: string;
  style?: React.CSSProperties;
  /** Groupe de connexion (curseurs/zoom synchronises via echarts.connect). */
  group?: string;
  notMerge?: boolean;
  onReady?: (instance: EChartsInstance) => void;
}

/**
 * Conteneur ECharts client : init sur ref, setOption reactif, redimensionnement
 * automatique (ResizeObserver) et liberation a l'unmount.
 */
export function EChart({
  option,
  className,
  style,
  group,
  notMerge = true,
  onReady,
}: EChartProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const chartRef = React.useRef<EChartsInstance | null>(null);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = echarts.init(el);
    chartRef.current = chart;
    if (group) chart.group = group;
    onReady?.(chart);

    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
    // Init unique au montage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    chartRef.current?.setOption(option, { notMerge, lazyUpdate: true });
  }, [option, notMerge]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width: "100%", height: "100%", ...style }}
    />
  );
}
