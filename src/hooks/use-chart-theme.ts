"use client";

import * as React from "react";

// ECharts dessine sur canvas et ne resout pas les variables CSS : on lit donc
// les tokens du :root au runtime et on re-lit au changement de theme (.dark).

const VARS = {
  primary: "--primary",
  primaryFg: "--primary-foreground",
  chart1: "--chart-1",
  chart2: "--chart-2",
  chart3: "--chart-3",
  chart4: "--chart-4",
  chart5: "--chart-5",
  statusOk: "--status-ok",
  statusInfo: "--status-info",
  statusWatch: "--status-watch",
  statusCritical: "--status-critical",
  statusSpilling: "--status-spilling",
  border: "--border",
  mutedFg: "--muted-foreground",
  foreground: "--foreground",
  card: "--card",
  popover: "--popover",
  popoverFg: "--popover-foreground",
  destructive: "--destructive",
} as const;

export type ChartTheme = Record<keyof typeof VARS, string>;

// Valeurs de repli (theme clair) tant que le runtime n'a pas lu le :root.
const DEFAULTS: ChartTheme = {
  primary: "#2563eb",
  primaryFg: "#ffffff",
  chart1: "#2563eb",
  chart2: "#16a34a",
  chart3: "#0ea5e9",
  chart4: "#f59e0b",
  chart5: "#64748b",
  statusOk: "#16a34a",
  statusInfo: "#2563eb",
  statusWatch: "#d97706",
  statusCritical: "#dc2626",
  statusSpilling: "#6366f1",
  border: "#e2e8f0",
  mutedFg: "#64748b",
  foreground: "#0f172a",
  card: "#ffffff",
  popover: "#ffffff",
  popoverFg: "#0f172a",
  destructive: "#dc2626",
};

function readTheme(): ChartTheme {
  const cs = getComputedStyle(document.documentElement);
  const out = { ...DEFAULTS };
  for (const [key, cssVar] of Object.entries(VARS)) {
    const v = cs.getPropertyValue(cssVar).trim();
    if (v) out[key as keyof typeof VARS] = v;
  }
  return out;
}

export function useChartTheme(): ChartTheme {
  const [theme, setTheme] = React.useState<ChartTheme>(DEFAULTS);

  React.useEffect(() => {
    setTheme(readTheme());
    const observer = new MutationObserver(() => setTheme(readTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return theme;
}
