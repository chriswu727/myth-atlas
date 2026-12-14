import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import DexBrowser, { type DexTradition } from "@/components/DexBrowser";
import { getAllCardData, getTraditions } from "@/lib/data";
import { dict, isLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: dict.nav.dex[locale] };
}

export default async function DexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const zh = locale === "zh";
  const entries = getAllCardData(locale);
  const collections = getTraditions();
  const traditions: DexTradition[] = collections
    .filter((t) => t.entryCount > 0)
    .map((t) => ({
      id: t.id,
      name: t.name[locale],
      shortName: t.shortName[locale],
      color: t.color,
      count: t.entryCount,
    }));

  const paths = [
    ["cosmogony", zh ? "创世神话" : "Creation stories"],
    ["compare?topic=flood", zh ? "大洪水" : "The great flood"],
    ["compare?topic=renewal", zh ? "世界重生" : "Worlds reborn"],
    ["compare/sunken-worlds", zh ? "沉没的世界" : "Sunken worlds"],
    ["themes/foxes", zh ? "东亚狐传说" : "Foxes of East Asia"],
    ["earth", zh ? "地球往事" : "Earth history"],
  ];

  return (
    <div className="site-shell pt-6 sm:pt-10">
      <header className="mb-5 flow-root sm:mb-8">
        <h1 className="float-left text-5xl leading-none sm:text-7xl">
          {dict.nav.dex[locale]}
        </h1>
        <details className="group">
          <summary className="ml-auto flex min-h-12 w-fit cursor-pointer items-center gap-2 text-lg text-brass hover:underline sm:min-h-18 [&::-webkit-details-marker]:hidden">
            {zh ? "馆藏目录" : "Collections"}
            <span aria-hidden="true" className="text-2xl group-open:hidden">
              +
            </span>
            <span
              aria-hidden="true"
              className="hidden text-2xl group-open:inline"
            >
              −
            </span>
          </summary>
          <nav
            className="clear-both mt-5 border-t border-[var(--line)] pt-5"
            aria-label={zh ? "馆藏目录" : "Collections"}
          >
            <h2 className="catalog-no">{zh ? "专题阅读" : "Reading paths"}</h2>
            <div className="mt-2 mb-6 flex flex-wrap gap-x-6 gap-y-2 text-brass">
              {paths.map(([path, name]) => (
                <Link
                  key={path}
                  href={`/${locale}/${path}`}
                  prefetch={false}
                  className="hover:underline"
                >
                  {name}
                </Link>
              ))}
            </div>
            <h2 className="catalog-no">
              {zh ? "神话体系与典籍" : "Traditions and texts"}
            </h2>
            <div className="mt-2 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {collections.map((collection) => (
                <Link
                  key={collection.id}
                  href={`/${locale}/tradition/${collection.id}`}
                  prefetch={false}
                  className="flex items-baseline justify-between gap-2 border-b border-[var(--line)] py-2 leading-snug hover:text-brass"
                >
                  {collection.name[locale]}
                  <small className="text-vellum-dim">
                    {collection.entryCount}
                  </small>
                </Link>
              ))}
            </div>
          </nav>
        </details>
      </header>
      <Suspense fallback={null}>
        <DexBrowser entries={entries} traditions={traditions} locale={locale} />
      </Suspense>
    </div>
  );
}
