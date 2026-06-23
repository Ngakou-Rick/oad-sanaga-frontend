"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { getBarrage } from "@/config/barrages";
import type { Prescription, PrescriptionAction } from "@/types/prescription";
import { usePrescriptionStore } from "@/stores/prescription-store";
import type { StatusToken } from "@/lib/status";
import { StatusPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatFlow } from "@/lib/utils";

const ACTION_TOKEN: Record<PrescriptionAction, StatusToken> = {
  maintenir: "ok",
  ouvrir: "watch",
  reduire: "info",
};

function PrescriptionCard({ p }: { p: Prescription }) {
  const t = useTranslations("prescriptions");
  const ta = useTranslations("prescriptionAction");
  const ts = useTranslations("prescriptionStatus");
  const validate = usePrescriptionStore((s) => s.validate);
  const apply = usePrescriptionStore((s) => s.apply);

  const meta = getBarrage(p.barrageId);
  const isMaintain = p.action === "maintenir";
  const adjStr =
    p.adjustmentM3s === 0
      ? "—"
      : `${p.adjustmentM3s > 0 ? "+" : ""}${p.adjustmentM3s} m3/s`;

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">
              {meta?.name ?? p.barrageId}
            </p>
            <p className="text-muted-foreground text-xs">
              {t("stationId")} : {p.stationId}
            </p>
          </div>
          <StatusPill token={ACTION_TOKEN[p.action]}>
            {ts(p.action)}
          </StatusPill>
        </div>

        <div className="bg-muted/50 flex items-center justify-between gap-3 rounded-lg p-3">
          <div>
            <div className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
              {t("recommendedAction")}
            </div>
            <div className="text-primary text-xl font-bold">
              {ta(p.action)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
              {isMaintain ? t("targetFlow") : t("adjustment")}
            </div>
            <div className="text-xl font-semibold tabular-nums">
              {isMaintain ? formatFlow(p.targetFlowM3s) : adjStr}
            </div>
          </div>
        </div>

        <p className="text-muted-foreground text-xs">{p.rationale}</p>

        {p.status === "pending" ? (
          <Button className="w-full" onClick={() => validate(p.barrageId)}>
            {t("validate")}
          </Button>
        ) : p.status === "validated" ? (
          <Button
            variant="outline"
            className="w-full"
            onClick={() => apply(p.barrageId)}
          >
            {t("apply")}
          </Button>
        ) : (
          <Button variant="secondary" className="w-full" disabled>
            <Check className="size-4" />
            {t("applied")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export function PrescriptionCards() {
  const t = useTranslations("prescriptionAction");
  const items = usePrescriptionStore((s) => s.items);
  const isLoading = usePrescriptionStore((s) => s.isLoading);
  const load = usePrescriptionStore((s) => s.load);

  React.useEffect(() => {
    load();
  }, [load]);

  if (isLoading && items.length === 0) {
    return (
      <div className="grid gap-6">
        <div className="space-y-4">
          <Skeleton className="h-6 w-48" />
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1].map((i) => (
              <Skeleton key={i} className="h-56 w-full" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-6 w-48" />
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1].map((i) => (
              <Skeleton key={i} className="h-56 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const lac1 = items.filter(
    (p) => p.barrageId === "lom-pangar" || p.barrageId === "mbakaou",
  );
  const lac2 = items.filter(
    (p) => p.barrageId === "mape" || p.barrageId === "bamendjin",
  );

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h3 className="text-sm font-bold tracking-tight text-muted-foreground uppercase">
          {t("groupLac1")}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {lac1.map((p) => (
            <PrescriptionCard key={p.barrageId} p={p} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-bold tracking-tight text-muted-foreground uppercase">
          {t("groupLac2")}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {lac2.map((p) => (
            <PrescriptionCard key={p.barrageId} p={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
