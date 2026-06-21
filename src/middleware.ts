import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Middleware i18n : detection/redirection de locale.
//
// POINT D'EXTENSION AUTH :
// pour proteger le groupe (protected), composer ce middleware avec une garde
// de session (ex. verification du token Auth.js) AVANT de retourner la reponse
// next-intl, puis rediriger vers /login si non authentifie.
export default createMiddleware(routing);

export const config = {
  // Exclut l'API, les assets _next et tout fichier avec extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
