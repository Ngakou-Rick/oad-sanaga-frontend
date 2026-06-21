"use client";

import { Bell, HelpCircle, LogOut, Menu, Radio, Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";
import { useBasinStore } from "@/stores/basin-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { SidebarNavItems } from "@/components/layout/app-sidebar";
import { EdcMark } from "@/components/layout/logo";
import * as React from "react";

export function AppTopbar() {
  const t = useTranslations();
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const liveSync = useBasinStore((s) => s.liveSync);
  const toggleLiveSync = useBasinStore((s) => s.toggleLiveSync);

  return (
    <header className="bg-background/80 sticky top-0 z-30 flex h-16 items-center gap-3 border-b px-4 backdrop-blur">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={t("common.menu")}
          >
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="border-b">
            <SheetTitle className="flex items-center gap-2">
              <EdcMark className="size-7" />
              {siteConfig.name}
            </SheetTitle>
          </SheetHeader>
          <div className="p-3">
            <SidebarNavItems onNavigate={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <span className="text-primary hidden text-sm font-semibold lg:block">
        Sanaga Basin Command
      </span>

      <div className="relative mx-auto hidden w-full max-w-md sm:block">
        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <input
          type="search"
          placeholder={t("common.search")}
          className="bg-muted/60 focus-visible:ring-ring h-9 w-full rounded-full border-0 pl-9 text-sm outline-none focus-visible:ring-2"
        />
      </div>

      <div className="ml-auto flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleLiveSync}
          aria-label={t("common.liveSync")}
          title={t("common.liveSync")}
        >
          <Radio className={cn("size-4", liveSync ? "text-primary" : "text-muted-foreground")} />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          aria-label={t("common.notifications")}
          className="relative"
        >
          <Bell className="size-4" />
          <span className="bg-destructive absolute top-2 right-2 size-1.5 rounded-full" />
        </Button>

        <a
          href="mailto:support@edc-cameroon.com"
          aria-label={t("common.help")}
          className="text-muted-foreground hover:text-foreground hover:bg-muted inline-flex size-9 items-center justify-center rounded-md transition-colors"
        >
          <HelpCircle className="size-4" />
        </a>

        <LocaleSwitcher />
        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={t("common.account")}>
              <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-full text-xs font-semibold">
                OE
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="text-sm font-medium">Operateur EDC</span>
                <span className="text-muted-foreground text-xs">Duty Officer</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => router.push("/login")}
            >
              <LogOut className="size-4" />
              {t("nav.logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
