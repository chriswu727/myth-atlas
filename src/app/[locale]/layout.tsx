import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SetLang from "@/components/SetLang";
import SiteHeader from "@/components/SiteHeader";
import styles from "@/components/SiteHeader.module.css";
import { getEntries, getTraditions } from "@/lib/data";
import { dict, isLocale, SITE_NAME, SITE_TITLE } from "@/lib/i18n";
import { LOCALES } from "@/lib/types";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const title = SITE_TITLE[locale];
  const description = dict.tagline[locale];
  return {
    title: { default: title, template: `%s · ${SITE_NAME[locale]}` },
    description,
    openGraph: {
      type: "website",
      locale: locale === "zh" ? "zh_CN" : "en_US",
      siteName: SITE_NAME[locale],
      title,
      description,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const entryCount = getEntries().length;
  const traditionCount = getTraditions().filter((t) => t.entryCount > 0).length;

  return (
    <div lang={locale === "zh" ? "zh-CN" : "en"} className="flex min-h-screen flex-col">
      <SetLang locale={locale} />
      <SiteHeader locale={locale} />
      <main className="flex-1">{children}</main>
      <footer className={styles.footer}>
        <div>
          <Link href={`/${locale}/wheel`} prefetch={false} className={styles.brand}>
            {SITE_NAME[locale]}
          </Link>
          <p>
            {locale === "zh"
              ? `${entryCount} 个条目 · ${traditionCount} 个神话传统与专题`
              : `${entryCount} entries · ${traditionCount} traditions and collections`}
          </p>
        </div>
        <nav aria-label={locale === "zh" ? "延伸阅读" : "Further reading"}>
          <Link href={`/${locale}/about`} prefetch={false}>{dict.footer.rights[locale]}</Link>
        </nav>
      </footer>
    </div>
  );
}
