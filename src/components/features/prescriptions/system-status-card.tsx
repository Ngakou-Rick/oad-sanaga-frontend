import { Activity } from "lucide-react";
import { useTranslations } from "next-intl";

import type { SystemStatus } from "@/types/prescription";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function SystemStatusCard({ status }: { status: SystemStatus }) {
  const t = useTranslations("prescriptions");

  const demandKey =
    status.networkDemand === "high"
      ? "demandHigh"
      : status.networkDemand === "moderate"
        ? "demandModerate"
        : "demandLow";

  const rows = [
    {
      label: t("gridFrequency"),
      value: `${status.gridFrequencyHz.toFixed(2)} Hz`,
      bar: 0.92,
      ok: true,
    },
    {
      label: t("reservoirCapacityLabel"),
      value: `${status.reservoirCapacityPct}% ${t("overall")}`,
      bar: status.reservoirCapacityPct / 100,
      ok: false,
    },
    {
      label: t("networkDemand"),
      value: t(demandKey),
      bar:
        status.networkDemand === "high"
          ? 0.85
          : status.networkDemand === "moderate"
            ? 0.55
            : 0.3,
      ok: false,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="text-primary size-4" />
          {t("systemStatus")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {rows.map((r, i) => (
          <div key={i} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{r.label}</span>
              <span
                className={cn(
                  "font-medium tabular-nums",
                  r.ok && "text-status-ok",
                )}
              >
                {r.value}
              </span>
            </div>
            <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
              <div
                className="bg-primary h-full rounded-full"
                style={{ width: `${Math.round(r.bar * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
