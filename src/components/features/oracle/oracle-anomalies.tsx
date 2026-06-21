import { AlertTriangle, Info } from "lucide-react";
import { useTranslations } from "next-intl";

import type { Anomaly } from "@/types/prescription";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function AnomalyList({ anomalies }: { anomalies: Anomaly[] }) {
  const t = useTranslations("oracle");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-destructive flex items-center gap-2 text-base">
          <AlertTriangle className="size-4" />
          {t("anomaliesTitle")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {anomalies.map((a) => {
          const Icon = a.severity === "warning" ? AlertTriangle : Info;
          return (
            <div key={a.id} className="flex items-start gap-2.5">
              <Icon
                className={cn(
                  "mt-0.5 size-4 shrink-0",
                  a.severity === "warning"
                    ? "text-destructive"
                    : "text-muted-foreground",
                )}
              />
              <div>
                <p className="text-sm font-medium">{a.title}</p>
                <p className="text-muted-foreground text-xs">{a.detail}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
