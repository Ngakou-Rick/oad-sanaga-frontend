import { useTranslations } from "next-intl";

import type { ReservoirOpStatus } from "@/lib/status";
import { opStatusToken } from "@/lib/status";
import { StatusPill } from "@/components/status-pill";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface ReservoirStatusItem {
  id: string;
  name: string;
  river: string;
  qe: number;
  op: ReservoirOpStatus;
}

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
                  {r.qe}
                </span>
                <span className="text-muted-foreground text-xs">
                  m³/s ({t("supervision.predictedFlow")})
                </span>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
