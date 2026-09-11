import { Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";

const FEEDBACK_EMAIL = "feedback@tiniq.cc";

// Серверный компонент (в отличие от Header — там нужны pathname/тема на
// клиенте) — тут только статичный текст + mailto-ссылка, getTranslations
// работает и без "use client".
export async function Footer() {
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-surface-border/80">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:justify-between sm:px-6">
        <span>© {year} tiniq</span>
        <a
          href={`mailto:${FEEDBACK_EMAIL}`}
          className="flex items-center gap-1.5 transition-colors hover:text-accent"
        >
          <Mail className="h-3.5 w-3.5" />
          {t("feedback")}: {FEEDBACK_EMAIL}
        </a>
      </div>
    </footer>
  );
}
