// Metadonnees globales de l'application.
export const siteConfig = {
  name: "OAD Sanaga",
  shortName: "OAD",
  org: "Electricity Development Corporation",
  orgShort: "EDC",
  description:
    "Outil d'Aide a la Decision pour la gestion coordonnee des barrages-reservoirs du bassin de la Sanaga.",
  locales: ["fr", "en"] as const,
};

export type SiteConfig = typeof siteConfig;
