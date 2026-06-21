import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-primary text-6xl font-bold">404</p>
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <p className="text-muted-foreground max-w-md text-sm">
        {t("description")}
      </p>
      <Button asChild>
        <Link href="/supervision">{t("cta")}</Link>
      </Button>
    </div>
  );
}
