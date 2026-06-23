"use client";

import { Download, History } from "lucide-react";
import { useTranslations } from "next-intl";

import { BARRAGES } from "@/config/barrages";
import type { BarrageId } from "@/types/barrage";
import type { ForecastHorizon } from "@/types/forecast";
import { useBasinStore } from "@/stores/basin-store";
import { useOracleStore } from "@/stores/oracle-store";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const HORIZONS: ForecastHorizon[] = [
  "weekly",
  "monthly",
  "semi-monthly",
  "seasonal",
  "semi-seasonal",
];

export function OracleToolbar() {
  const t = useTranslations("oracle");

  const reservoirId =
    useBasinStore((s) => s.selectedReservoirId) ?? "lom-pangar";
  const setReservoir = useBasinStore((s) => s.setSelectedReservoir);
  const horizon = useOracleStore((s) => s.horizon);
  const setHorizon = useOracleStore((s) => s.setHorizon);
  const historicalOverlay = useOracleStore((s) => s.historicalOverlay);
  const toggleOverlay = useOracleStore((s) => s.toggleHistoricalOverlay);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={reservoirId}
          onValueChange={(v) => setReservoir(v as BarrageId)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {BARRAGES.map((b) => (
              <SelectItem key={b.id} value={b.id}>
                {b.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={horizon}
          onValueChange={(v) => setHorizon(v as ForecastHorizon)}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {HORIZONS.map((h) => (
              <SelectItem key={h} value={h}>
                {t(`horizons.${h}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap items-center gap-2">

        <Button
          variant={historicalOverlay ? "default" : "outline"}
          size="sm"
          onClick={toggleOverlay}
        >
          <History className="size-4" />
          {t("historicalOverlay")}
        </Button>

        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Download className="size-4" />
          {t("export")}
        </Button>
      </div>
    </div>
  );
}
