"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { dict, SITE_NAME } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import LocaleSwitch from "./LocaleSwitch";
import styles from "./SiteHeader.module.css";

export default function SiteHeader({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const home = `/${locale}`;
  const reading = pathname.startsWith(home + "/compare");
  const inLibrary = [
    "/dex",
    "/entry/",
    "/tradition/",
    "/themes/",
    "/cosmogony",
    "/earth",
  ].some((prefix) => pathname.startsWith(home + prefix));
  const links = (
    [
      [home + "/wheel", dict.nav.wheel[locale], reading],
      [home, dict.nav.atlas[locale], false],
      [home + "/dex", dict.nav.dex[locale], inLibrary],
    ] as const
  ).map(([path, label, active]) => (
    <Link
      key={path}
      href={path === home ? `${path}#atlas` : path}
      prefetch={false}
      aria-current={active || pathname === path ? "page" : undefined}
    >
      {label}
    </Link>
  ));

  return (
    <header className={styles.header}>
      <nav
        className={styles.bar}
        aria-label={locale === "zh" ? "主导航" : "Main navigation"}
      >
        <Link href={home + "/wheel"} prefetch={false} className={styles.brand}>
          <span className={styles.seal} aria-hidden="true">
            志
          </span>
          {SITE_NAME[locale]}
        </Link>
        <div className={styles.links}>{links}</div>
        <div className={styles.tools}>
          <Link
            href={`${home}/dex#dex-search`}
            prefetch={false}
            className={styles.search}
            onNavigate={(event) => {
              const input = document.getElementById("dex-search");
              if (input && pathname === `${home}/dex`) {
                event.preventDefault();
                input.focus();
                input.scrollIntoView({ block: "nearest" });
              }
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7.25" />
              <path d="m15.25 15.25 6 6" strokeLinecap="round" />
            </svg>
            {dict.nav.search[locale]}
          </Link>
          <Suspense
            fallback={
              <span className={styles.languages}>
                <span aria-current={locale === "en" ? "true" : undefined}>
                  EN
                </span>
                <span aria-current={locale === "zh" ? "true" : undefined}>
                  中文
                </span>
              </span>
            }
          >
            <LocaleSwitch locale={locale} />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}
