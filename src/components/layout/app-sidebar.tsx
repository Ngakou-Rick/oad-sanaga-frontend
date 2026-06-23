"use client";

import { AlertOctagon, LifeBuoy, Settings } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import { MAIN_NAV } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";
import { EdcMark } from "@/components/layout/logo";

/** Liste de navigation partagee (sidebar desktop + sheet mobile). */
export function SidebarNavItems({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {MAIN_NAV.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className={cn("size-[18px] shrink-0", active && "text-primary")} />
            <span>{t(item.labelKey)}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Barre laterale fixe (>= lg). */
export function AppSidebar() {
  const t = useTranslations();
  const openEmergency = useUiStore((s) => s.openEmergency);

  return (
    <aside className="bg-sidebar text-sidebar-foreground sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r lg:flex">
      <div className="flex h-16 items-center gap-2.5 border-b px-5">
        <EdcMark className="size-8" />
        <div className="leading-tight">
          <div className="text-sm font-semibold">{siteConfig.name}</div>
          <div className="text-muted-foreground text-[10px] font-medium tracking-wide uppercase">
            {siteConfig.orgShort}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <SidebarNavItems />
      </div>

      <div className="space-y-3 border-t p-3">
        <button
          type="button"
          onClick={openEmergency}
          className="bg-destructive text-white hover:bg-destructive/90 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors"
        >
          <AlertOctagon className="size-4" />
          {t("emergency.button")}
        </button>

        <div className="flex flex-col gap-1">
          <Link
            href="/parametres"
            className="text-muted-foreground hover:text-foreground flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors"
          >
            <Settings className="size-[18px]" />
            {t("nav.settings")}
          </Link>
          <a
            href="mailto:support@edc-cameroon.com"
            className="text-muted-foreground hover:text-foreground flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors"
          >
            <LifeBuoy className="size-[18px]" />
            {t("nav.support")}
          </a>
        </div>
      </div>
    </aside>
  );
}
