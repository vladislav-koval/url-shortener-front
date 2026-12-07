import { Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

const FEEDBACK_EMAIL = "feedback@tiniq.cc";
const LAUNCH_YEAR = 2026;

// Серверный компонент (в отличие от Header — там нужны pathname/тема на
// клиенте) — тут только статичный текст + ссылки, getTranslations
// работает и без "use client".
export async function Footer() {
  const t = await getTranslations("footer");
  const tNav = await getTranslations("nav");
  // Год — по часам сервера: для копирайта пояс браузера не важен.
  const year = new Date().getFullYear();
  const copyrightYears =
    year > LAUNCH_YEAR ? `${LAUNCH_YEAR}–${year}` : `${LAUNCH_YEAR}`;

  return (
    <footer className="border-t border-surface-border/80">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 py-6 text-sm text-muted sm:flex-row sm:justify-between sm:px-6">
        <span>© {copyrightYears} tiniq</span>
        <nav className="flex items-center gap-5">
          <Link href="/" className="transition-colors hover:text-accent">
            {t("home")}
          </Link>
          <Link href="/qr" className="transition-colors hover:text-accent">
            {tNav("qr")}
          </Link>
        </nav>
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
