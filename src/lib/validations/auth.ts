import { z } from "zod";

// Schema de connexion reutilisable cote serveur (Auth.js / route handlers).
// Cote formulaire, un schema localise equivalent est construit dans
// login-form.tsx afin d'injecter les messages traduits via next-intl.
export const loginSchema = z.object({
  email: z.string().min(1).email(),
  password: z.string().min(8),
  remember: z.boolean().default(false),
});

export type LoginInput = z.infer<typeof loginSchema>;
