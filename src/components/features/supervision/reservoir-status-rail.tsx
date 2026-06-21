import { useTranslations } from "next-intl";

import type { ReservoirOpStatus, StatusToken } from "@/lib/status";
import { opStatusToken } from "@/lib/status";
import { StatusPill } from "@/components/status-pill";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn, formatVolume } from "@/lib/utils";

export interface ReservoirStatusItem {
  id: string;
  name: string;
  river: string;
  vol: number;
  capacityHm3: number;
  fillRatio: number;
  op: ReservoirOpStatus;
}

const BAR: Record<StatusToken, string> = {
  ok: "bg-status-ok",
  info: "bg-status-info",
  watch: "bg-status-watch",
  critical: "bg-destructive",
  spilling: "bg-status-spilling",
};

export function ReservoirStatusRail({
  reservoirs,
}: {
  reservoirs: ReservoirStatusItem[];
}) {
  const t = useTranslations();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("supervision.reservoirStatus")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {reservoirs.map((r) => {
          const tok = opStatusToken(r.op);
          const pct = Math.round(r.fillRatio * 100);
          return (
            <div key={r.id} className="rounded-lg border p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{r.name}</p>
                  <p className="text-muted-foreground text-xs">{r.river}</p>
                </div>
                <StatusPill token={tok}>{t(`opStatus.${r.op}`)}</StatusPill>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-semibold tabular-nums">
                  {formatVolume(r.vol)}
                </span>
                <span className="text-muted-foreground text-xs">
                  / {formatVolume(r.capacityHm3)}
                </span>
              </div>
              <div className="bg-muted mt-2 h-1.5 w-full overflow-hidden rounded-full">
                <div
                  className={cn("h-full rounded-full", BAR[tok])}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
              <p className="text-muted-foreground mt-1 text-[11px] tabular-nums">
                {pct}%
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
