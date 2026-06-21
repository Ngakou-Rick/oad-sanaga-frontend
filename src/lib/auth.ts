// Couche d'authentification (stub).
//
// POINT D'INTEGRATION : remplacer par Auth.js (NextAuth v5).
//   import NextAuth from "next-auth";
//   import Credentials from "next-auth/providers/credentials";
//   export const { handlers, auth, signIn, signOut } = NextAuth({
//     providers: [Credentials({ ... authorize() ... })],
//     pages: { signIn: "/login" },
//   });
//
// La fonction `auth()` serait ensuite utilisee dans le layout (protected) et
// dans le middleware pour garder les routes sensibles.

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "operator" | "engineer" | "admin";
}

/** Stub : retourne un utilisateur de demonstration. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  return {
    id: "demo",
    name: "Operateur EDC",
    email: "operateur@edc-cameroon.com",
    role: "engineer",
  };
}
