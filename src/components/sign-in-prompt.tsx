"use client";

import { useTranslations } from "next-intl";
import { LogIn, MousePointerClick } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

// Экран «войдите, чтобы увидеть статистику» — общий для дашборда и
// страницы аналитики ссылки.
export function SignInPrompt() {
  const { loginUrl } = useAuth();
  const t = useTranslations("dashboard");

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
        <MousePointerClick className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">
        {t("anonymous.title")}
      </h1>
      <p className="mt-2 max-w-sm text-muted">{t("anonymous.subtitle")}</p>
      <a
        href={loginUrl}
        className="mt-6 flex items-center gap-2 rounded-full bg-gradient-to-br from-accent to-accent-2 px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-transform hover:scale-[1.03] active:scale-[0.98]"
      >
        <LogIn className="h-4 w-4" />
        {t("anonymous.cta")}
      </a>
    </div>
  );
}
