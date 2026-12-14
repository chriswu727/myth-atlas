import ComparisonReader from "./ComparisonReader";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import flood from "../../../../data/comparisons/flood.json";
import renewal from "../../../../data/comparisons/renewal.json";
import type { ComparisonTopic } from "@/lib/comparison";
import { isLocale } from "@/lib/i18n";
import styles from "@/components/NarrativeCompare.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === "zh"
        ? "神话对照 · 洪水与世界的重生"
        : "Myths compared · Floods and worlds reborn",
  };
}

export default async function ComparePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const zh = locale === "zh";
  return (
    <div className={`site-shell ${styles.page}`}>
      <ComparisonReader
        topic={flood as ComparisonTopic}
        alternate={renewal as ComparisonTopic}
        locale={locale}
      />
      <footer className={styles.footer}>
        <p>
          {zh
            ? "这里并读的是具体篇章中的相似情节。要判断故事是否相传，还需要年代与交流史的证据。"
            : "These parallels belong to particular texts. Establishing how a story travelled also takes evidence of dates and contact."}
        </p>
        <Link href={`/${locale}/cosmogony#compare`}>
          {zh ? "并读创世故事" : "Compare creation stories"}
        </Link>
      </footer>
    </div>
  );
}
