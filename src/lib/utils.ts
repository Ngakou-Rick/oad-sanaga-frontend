import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Fusionne des classes Tailwind en resolvant les conflits. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Volume en hectometres cubes : "6 200 hm3". */
export function formatVolume(hm3: number, locale = "fr-FR"): string {
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(
    hm3,
  )} hm3`;
}

/** Debit en metres cubes par seconde : "342 m3/s". */
export function formatFlow(m3s: number, locale = "fr-FR"): string {
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(
    m3s,
  )} m3/s`;
}

/** Pourcentage : "78 %". */
export function formatPercent(ratio: number, locale = "fr-FR"): string {
  return new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(ratio);
}

/** Nombre simple avec separateur de milliers. */
export function formatNumber(value: number, locale = "fr-FR"): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(
    value,
  );
}
