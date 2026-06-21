import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Pointe explicitement vers la configuration de requete next-intl.
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Place ici les options Next.js (images distantes, headers, etc.).
};

export default withNextIntl(nextConfig);
