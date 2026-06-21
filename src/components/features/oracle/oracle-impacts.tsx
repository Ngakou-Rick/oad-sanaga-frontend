import { Building2, Sprout, Zap } from "lucide-react";
import { useTranslations } from "next-intl";

import type {
  DownstreamImpact,
  ImpactKind,
  ImpactStatus,
} from "@/types/prescription";
import type { StatusToken } from "@/lib/status";
import { StatusPill } from "@/components/status-pill";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const TOKEN: Record<ImpactStatus, StatusToken> = {
  nominal: "ok",
  optimizing: "info",
  watch: "watch",
  critical: "critical",
};

const ICON: Record<ImpactKind, typeof Zap> = {
  hydro: Zap,
  agriculture: Sprout,
  city: Building2,
};

export function DownstreamImpacts({ impacts }: { impacts: DownstreamImpact[] }) {
  const t = useTranslations("oracle");
  const ti = useTranslations("impactStatus");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("impactsTitle")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {impacts.map((im) => {
          const Icon = ICON[im.kind];
          return (
            <div key={im.id} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Icon className="text-muted-foreground size-4" />
                <span className="text-sm font-medium">{im.label}</span>
              </div>
              <StatusPill token={TOKEN[im.status]}>
                {ti(im.status)}
              </StatusPill>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
