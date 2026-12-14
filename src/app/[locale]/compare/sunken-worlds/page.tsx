import ComparisonReader from "../ComparisonReader";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import styles from "@/components/NarrativeCompare.module.css";
import topic from "../../../../../data/comparisons/sunken-worlds.json";
import type { ComparisonTopic } from "@/lib/comparison";
import { isLocale } from "@/lib/i18n";
import "../compare.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title:
      locale === "zh"
        ? "沉没的世界 · 姆大陆与亚特兰蒂斯"
        : "Sunken worlds · Mu and Atlantis",
    description:
      locale === "zh"
        ? "沿着繁盛、灾变、沉没与幸存，并读姆大陆和亚特兰蒂斯，辨认相似的过程与不同的结局。"
        : "Compare Mu and Atlantis through prosperity, catastrophe, submergence and survival, with sources for each account.",
  };
}

export default async function SunkenWorldsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const zh = locale === "zh";
  return (
    <div className={`site-shell ${styles.page}`}>
      <ComparisonReader topic={topic as ComparisonTopic} locale={locale} />
      <section
        className="account-dates"
        aria-label={zh ? "版本年代" : "Dates of the accounts"}
      >
        <div>
          <p className="eyebrow">
            {zh ? "谁在什么时候讲述了这些故事？" : "WHO TELLS THE STORY, AND WHEN?"}
          </p>
          <p>
            {zh
              ? "以下是文本写成或出版的年代，故事中的年代则属于传说。"
              : "These dates tell us when the stories were written or published, not when the lands were said to have sunk."}
          </p>
        </div>
        <div>
          <span>{zh ? "公元前 4 世纪" : "4th century BCE"}</span>
          <h2>{zh ? "柏拉图的亚特兰蒂斯" : "Plato’s Atlantis"}</h2>
          <p>
            {zh
              ? "合读《蒂迈欧篇》与《克里提亚篇》。"
              : "Timaeus and Critias, read together."}
          </p>
        </div>
        <div>
          <span>1926 → 1931</span>
          <h2>{zh ? "丘奇沃德的姆大陆" : "Churchward’s Mu"}</h2>
          <p>
            {zh
              ? "1926 年初版；本次对照采用 1931 年版本。近代神秘学叙事。"
              : "First published in 1926; this comparison uses the 1931 account. Modern esoteric writing."}
          </p>
        </div>
      </section>
      <section className="comparison-context">
        <div>
          <p className="eyebrow">
            {zh ? "把问题带回洪水" : "RETURN TO THE FLOOD"}
          </p>
          <h2>
            {zh
              ? "幸存之后，一定是新生吗？"
              : "Does survival always mean renewal?"}
          </h2>
          <p>
            {zh
              ? "洪水退去，诺亚筑起祭坛，丢卡利翁和皮拉把石头抛向身后。在大禹的故事里，人们终于又能耕种了。"
              : "Noah builds an altar. Deucalion and Pyrrha throw stones behind them. In the story of Yu, people can finally farm the land again."}
          </p>
          <Link href={`/${locale}/compare#narratives`}>
            {zh
              ? "继续比较洪水与灾后生活"
              : "Compare floods and life afterwards"}{" "}
            →
          </Link>
        </div>
        <div>
          <p className="eyebrow">
            {zh ? "沿着失落之地继续读" : "MORE LOST LANDS"}
          </p>
          <h2>
            {zh
              ? "一片大陆，一座城"
              : "A continent and a city"}
          </h2>
          <p>
            {zh
              ? "再读两个失落之地的故事：雷姆利亚大陆和布列塔尼传说中的伊斯城。"
              : "Explore two more lost places: the continent of Lemuria and the city of Ys in Breton legend."}
          </p>
          <div className="sunken-related">
            <Link href={`/${locale}/entry/lemuria`}>
              {zh ? "雷姆利亚" : "Lemuria"} →
            </Link>
            <Link href={`/${locale}/entry/ys`}>{zh ? "伊斯城" : "Ys"} →</Link>
            <Link href={`/${locale}/tradition/lost-lands`}>
              {zh ? "全部失落之地" : "All lost lands"} →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
