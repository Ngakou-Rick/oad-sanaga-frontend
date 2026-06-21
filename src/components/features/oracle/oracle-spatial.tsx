import { useTranslations } from "next-intl";

import { Card } from "@/components/ui/card";

export function SpatialOutlook() {
  const t = useTranslations("oracle");

  return (
    <Card className="overflow-hidden p-0">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sanaga-basin.jpg"
          alt="Bassin versant de la Sanaga"
          className="h-56 w-full object-cover sm:h-72"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 max-w-lg p-5 text-white">
          <h3 className="text-lg font-semibold">{t("spatialTitle")}</h3>
          <p className="mt-1 text-sm text-white/85">{t("spatialBody")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs backdrop-blur">
              {t("spatialTagLocation")}
            </span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs backdrop-blur">
              {t("spatialTagSync")}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
