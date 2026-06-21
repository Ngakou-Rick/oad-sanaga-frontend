import { getTranslations, setRequestLocale } from "next-intl/server";

import { BARRAGES } from "@/config/barrages";
import { getBasinSnapshotSync, getReservoirSnapshotSync } from "@/lib/api/barrages";
import { HM3_PER_M3S_MONTH } from "@/lib/api/client";
import type { BarrageId } from "@/types/barrage";
import {
  opStatusToken,
  reservoirOpStatus,
  type StatusToken,
} from "@/lib/status";
import { BasinTopology } from "@/components/features/supervision/basin-topology";
import {
  ReservoirStatusRail,
  type ReservoirStatusItem,
} from "@/components/features/supervision/reservoir-status-rail";
import { SupervisionKpis } from "@/components/features/supervision/supervision-kpis";

const MW_PER_M3S = 0.46;

type Props = { params: Promise<{ locale: string }> };

export default async function SupervisionPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("supervision");

  const basin = getBasinSnapshotSync();

  const reservoirs: ReservoirStatusItem[] = BARRAGES.map((b) => {
    const s = getReservoirSnapshotSync(b.id);
    const trendPct =
      ((s.qe - s.ql) * HM3_PER_M3S_MONTH * 100) / b.capacityHm3;
    return {
      id: b.id,
      name: b.name,
      river: b.river,
      vol: s.vol,
      capacityHm3: b.capacityHm3,
      fillRatio: s.fillRatio,
      op: reservoirOpStatus(s.fillRatio, trendPct),
    };
  });

  const statusByDam = reservoirs.reduce(
    (acc, r) => {
      acc[r.id as BarrageId] = opStatusToken(r.op);
      return acc;
    },
    {} as Partial<Record<BarrageId, StatusToken>>,
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground text-sm">{t("subtitle")}</p>
      </header>

      <SupervisionKpis
        edeaFlow={basin.totalRelease}
        generationMW={Math.round(basin.totalRelease * MW_PER_M3S)}
        saturationPct={Math.round(basin.fillRatio * 100)}
        status={basin.status}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <BasinTopology statusByDam={statusByDam} />
        <ReservoirStatusRail reservoirs={reservoirs} />
      </div>
    </div>
  );
}
