"use client";

import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { useSimulatorStore } from "@/stores/simulator-store";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function ComplianceWarnings() {
  const t = useTranslations("simulator");
  const compliance = useSimulatorStore((s) => s.compliance);
  const toggle = useSimulatorStore((s) => s.toggleCompliance);
  const result = useSimulatorStore((s) => s.result);

  const rows = [
    { key: "ecoMinFlow" as const, title: t("ecoMinTitle"), desc: t("ecoMinDesc") },
    { key: "floodWarning" as const, title: t("floodTitle"), desc: t("floodDesc") },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("compliance")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {rows.map((r) => (
          <label key={r.key} className="flex cursor-pointer items-start gap-3">
            <Checkbox
              checked={compliance[r.key]}
              onCheckedChange={() => toggle(r.key)}
              className="mt-0.5"
            />
            <div>
              <p className="text-sm font-medium">{r.title}</p>
              <p className="text-muted-foreground text-xs">{r.desc}</p>
            </div>
          </label>
        ))}

        {result ? (
          <div className="space-y-2 border-t pt-3">
            {result.warnings.map((w) => {
              const critical = w.level === "critical";
              const Icon = critical ? AlertTriangle : CheckCircle2;
              return (
                <div
                  key={w.id}
                  className={cn(
                    "flex items-start gap-2 text-xs",
                    critical ? "text-destructive" : "text-status-ok",
                  )}
                >
                  <Icon className="mt-0.5 size-3.5 shrink-0" />
                  <span>{t(w.messageKey, w.params)}</span>
                </div>
              );
            })}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
