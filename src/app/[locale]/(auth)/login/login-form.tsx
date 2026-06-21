// src/app/[locale]/(auth)/login/login-form.tsx
//
// Formulaire de connexion — Client Component.
// react-hook-form + zod (validation) + composants shadcn Form.
// Les messages de validation proviennent de next-intl (t()), d'où le schéma
// construit À L'INTÉRIEUR du composant pour capturer la fonction de traduction.

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { Eye, EyeOff, ShieldCheck, Loader2 } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

export function LoginForm() {
  const t = useTranslations("login");
  const [showPassword, setShowPassword] = useState(false);

  // Schéma localisé : les clés de message sont résolues via next-intl.
  const formSchema = z.object({
    email: z
      .string()
      .min(1, { message: t("validation.emailRequired") })
      .email({ message: t("validation.emailInvalid") }),
    password: z.string().min(8, { message: t("validation.passwordMin") }),
    remember: z.boolean().default(false),
  });

  type LoginValues = z.infer<typeof formSchema>;

  const form = useForm<LoginValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "", remember: false },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: LoginValues) {
    // ─────────────────────────────────────────────────────────────
    // POINT D'INTÉGRATION AUTH.
    // Brancher ici Auth.js (NextAuth) :
    //
    //   const res = await signIn("credentials", {
    //     email: values.email,
    //     password: values.password,
    //     redirect: false,
    //   });
    //   if (res?.error) {
    //     form.setError("root", { message: t("validation.invalidCredentials") });
    //     return;
    //   }
    //   router.push("/dashboard");
    // ─────────────────────────────────────────────────────────────
    console.log("login payload", values);
  }

  return (
    <div className="w-full max-w-sm">
      {/* En-tête */}
      <div className="mb-8 flex items-center gap-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          EDC · OAD Sanaga
        </span>
      </div>

      <div className="mb-1 flex items-center gap-2 text-primary">
        <ShieldCheck className="h-4 w-4" />
        <span className="text-xs font-semibold uppercase tracking-wider">
          {t("badge")}
        </span>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>

      {/* Formulaire */}
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-8 space-y-5"
          noValidate
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("email")}</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="operateur@edc-cameroon.com"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>{t("password")}</FormLabel>
                  <Link
                    href="/forgot-password"
                    className="text-xs text-muted-foreground transition-colors hover:text-primary"
                  >
                    {t("forgot")}
                  </Link>
                </div>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      className="pr-10"
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={
                        showPassword ? t("hidePassword") : t("showPassword")
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-primary"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="remember"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center gap-2 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel className="text-sm font-normal text-muted-foreground">
                  {t("remember")}
                </FormLabel>
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {t("submit")}
          </Button>
        </form>
      </Form>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        {t("restricted")}
      </p>
    </div>
  );
}
