// src/app/[locale]/(auth)/login/showcase-carousel.tsx
//
// Vitrine EDC — Client Component.
// shadcn Carousel + embla-carousel-autoplay. Le contenu (titres/descriptions) est
// piloté par next-intl ; seules les icônes restent côté code.
// Carte "glassmorphism" + indicateurs (dots) synchronisés à l'API embla.

"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Autoplay from "embla-carousel-autoplay";
import {
  Droplets,
  Waves,
  LineChart,
  Network,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

// Volets de la vitrine. `key` pointe vers le namespace de traduction
// login.showcase.<key>.{title,description}.
const SLIDES: { key: string; icon: LucideIcon }[] = [
  { key: "etiage", icon: Droplets },
  { key: "lompangar", icon: Waves },
  { key: "forecast", icon: LineChart },
  { key: "coordination", icon: Network },
  { key: "whatif", icon: SlidersHorizontal },
];

export function ShowcaseCarousel() {
  const t = useTranslations("login");
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <div className="flex h-full flex-col justify-between p-12">
      {/* Eyebrow */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium uppercase tracking-widest text-white/60">
          {t("eyebrow")}
        </span>
      </div>

      {/* Carrousel */}
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        plugins={[
          Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true }),
        ]}
        className="w-full"
      >
        <CarouselContent>
          {SLIDES.map(({ key, icon: Icon }) => (
            <CarouselItem key={key}>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-8 shadow-2xl backdrop-blur-xl">
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                  <Icon className="h-6 w-6 text-sky-300" />
                </div>
                <h2 className="text-2xl font-semibold leading-tight text-white">
                  {t(`showcase.${key}.title`)}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/70">
                  {t(`showcase.${key}.description`)}
                </p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {/* Indicateurs (dots) */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {SLIDES.map((s, i) => (
            <button
              key={s.key}
              type="button"
              onClick={() => api?.scrollTo(i)}
              aria-label={`${t("eyebrow")} ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === current ? "w-8 bg-sky-300" : "w-4 bg-white/25 hover:bg-white/40"
              }`}
            />
          ))}
        </div>
        <span className="text-xs text-white/40">{t("foot")}</span>
      </div>
    </div>
  );
}
