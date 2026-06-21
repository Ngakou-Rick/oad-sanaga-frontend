"use client";

import { Play, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

import { BARRAGES } from "@/config/barrages";
import type { BarrageId } from "@/types/barrage";
import { useSimulatorStore } from "@/stores/simulator-store";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const MAX: Record<BarrageId, number> = {
  "lom-pangar": 1000,
  mbakaou: 600,
  mape: 600,
  bamendjin: 400,
};

export function OutflowControls() {
  const t = useTranslations("simulator");
  const outflows = useSimulatorStore((s) => s.outflows);
  const setOutflow = useSimulatorStore((s) => s.setOutflow);
  const run = useSimulatorStore((s) => s.run);
  const reset = useSimulatorStore((s) => s.reset);
  const isRunning = useSimulatorStore((s) => s.isRunning);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("controls")}</CardTitle>
        <CardDescription>{t("outflowSubtitle")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {BARRAGES.map((b) => (
          <div key={b.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{b.name}</span>
              <span className="bg-primary/10 text-primary rounded-md px-2 py-0.5 text-sm font-semibold tabular-nums">
                {outflows[b.id]} m³/s
              </span>
            </div>
            <Slider
              min={0}
              max={MAX[b.id]}
              step={10}
              value={[outflows[b.id]]}
              onValueChange={([v]) => setOutflow(b.id, v)}
            />
          </div>
        ))}
        <div className="flex gap-2 pt-1">
          <Button className="flex-1" onClick={run} disabled={isRunning}>
            <Play className="size-4" />
            {isRunning ? t("running") : t("run")}
          </Button>
          <Button variant="outline" onClick={reset} disabled={isRunning}>
            <RotateCcw className="size-4" />
            {t("reset")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
