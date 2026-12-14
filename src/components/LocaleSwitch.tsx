"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { localizedUrl } from "@/lib/navigation";
import { LOCALE_KEY } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import styles from "./SiteHeader.module.css";

export default function LocaleSwitch({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? `/${locale}`;
  const search = useSearchParams().toString();
  return (
    <span className={styles.languages}>
      {(["en", "zh"] as const).map((language) => (
        <Link
          key={language}
          lang={language === "zh" ? "zh-CN" : "en"}
          prefetch={false}
          href={localizedUrl(pathname, search, language)}
          aria-current={locale === language ? "true" : undefined}
          onNavigate={(event) => {
            try {
              window.localStorage.setItem(LOCALE_KEY, language);
            } catch {
              // A blocked storage write must not prevent switching languages.
            }
            if (language === locale) {
              event.preventDefault();
            } else if (window.location.hash) {
              event.preventDefault();
              window.location.assign(
                localizedUrl(pathname, search, language, window.location.hash),
              );
            }
          }}
        >
          {language === "zh" ? "中文" : "EN"}
        </Link>
      ))}
    </span>
  );
}
