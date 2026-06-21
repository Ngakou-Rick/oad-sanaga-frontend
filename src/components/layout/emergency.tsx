"use client";

import { AlertOctagon } from "lucide-react";
import { useTranslations } from "next-intl";

import { useUiStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";

/**
 * Controleur d'arret d'urgence (monte une fois dans le shell).
 * Palier "confirm" -> modale ; palier "armed" -> banniere persistante.
 */
export function EmergencyController() {
  const t = useTranslations("emergency");
  const stage = useUiStore((s) => s.emergencyStage);
  const cancel = useUiStore((s) => s.cancelEmergency);
  const arm = useUiStore((s) => s.armEmergency);

  return (
    <>
      {stage === "armed" ? (
        <div className="bg-destructive fixed inset-x-0 top-0 z-[60] flex items-center justify-center gap-3 px-4 py-2 text-sm text-white">
          <AlertOctagon className="size-4 shrink-0" />
          <span>
            <strong>{t("armedTitle")}</strong> — {t("armedDescription")}
          </span>
          <Button
            size="sm"
            variant="secondary"
            className="ml-2 h-7"
            onClick={cancel}
          >
            {t("lift")}
          </Button>
        </div>
      ) : null}

      {stage === "confirm" ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-card w-full max-w-md rounded-xl border p-6 shadow-lg">
            <div className="flex items-start gap-3">
              <span className="bg-destructive/10 text-destructive flex size-10 shrink-0 items-center justify-center rounded-full">
                <AlertOctagon className="size-5" />
              </span>
              <div className="space-y-1">
                <h2 className="text-lg font-semibold">{t("title")}</h2>
                <p className="text-muted-foreground text-sm">
                  {t("description")}
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={cancel}>
                {t("cancel")}
              </Button>
              <Button variant="destructive" onClick={arm}>
                {t("confirm")}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
