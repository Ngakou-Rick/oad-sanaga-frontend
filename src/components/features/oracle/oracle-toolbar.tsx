"use client";

import { Download, History } from "lucide-react";
import { useTranslations } from "next-intl";

import { BARRAGES } from "@/config/barrages";
import type { BarrageId, } from "@/types/barrage";
import type { ForecastModel } from "@/types/forecast";
import type { OracleRegime } from "@/types/prescription";
import { useBasinStore } from "@/stores/basin-store";
import { useOracleStore } from "@/stores/oracle-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const REGIMES: { value: OracleRegime; key: string }[] = [
  { value: "average", key: "regimeAverage" },
  { value: "dry", key: "regimeDry" },
  { value: "wet", key: "regimeWet" },
];
const MODELS: ForecastModel[] = ["sarimax", "prophet", "cnn-bilstm"];
const MODEL_KEY: Record<ForecastModel, string> = {
  sarimax: "sarimax",
  prophet: "prophet",
  "cnn-bilstm": "cnnbilstm",
};

export function OracleToolbar() {
  const t = useTranslations("oracle");
  const tf = useTranslations("forecast");

  const reservoirId = useBasinStore((s) => s.selectedReservoirId) ?? "lom-pangar";
  const setReservoir = useBasinStore((s) => s.setSelectedReservoir);
  const regime = useOracleStore((s) => s.regime);
  const setRegime = useOracleStore((s) => s.setRegime);
  const model = useOracleStore((s) => s.model);
  const setModel = useOracleStore((s) => s.setModel);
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

        <Select value={model} onValueChange={(v) => setModel(v as ForecastModel)}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MODELS.map((m) => (
              <SelectItem key={m} value={m}>
                {tf(`models.${MODEL_KEY[m]}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="bg-muted text-muted-foreground inline-flex h-9 items-center rounded-lg p-[3px]">
          {REGIMES.map((r) => {
            const active = regime === r.value;
            return (
              <button
                key={r.value}
                type="button"
                onClick={() => setRegime(r.value)}
                className={cn(
                  "inline-flex h-full items-center rounded-md px-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "hover:text-foreground",
                )}
              >
                {t(r.key)}
              </button>
            );
          })}
        </div>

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
