import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";
import { EmergencyController } from "@/components/layout/emergency";

export default async function ProtectedLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // POINT D'EXTENSION AUTH :
  //   const user = await getCurrentUser();
  //   if (!user) redirect({ href: "/login", locale });

  return (
    <div className="flex min-h-svh">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopbar />
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
      <EmergencyController />
    </div>
  );
}
