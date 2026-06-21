import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // Langues supportees par l'OAD.
  locales: ["fr", "en"],
  // Le francais est la langue par defaut (contexte EDC / Cameroun).
  defaultLocale: "fr",
  // Prefixe de locale toujours present dans l'URL (/fr/..., /en/...).
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
