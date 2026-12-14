import { Suspense } from "react";
import NarrativeCompare from "@/components/NarrativeCompare";
import styles from "@/components/NarrativeCompare.module.css";
import { getEntry } from "@/lib/data";
import type { ComparisonTopic } from "@/lib/comparison";
import type { Locale } from "@/lib/types";

export default function ComparisonReader({
  topic,
  alternate,
  locale,
}: {
  topic: ComparisonTopic;
  alternate?: ComparisonTopic;
  locale: Locale;
}) {
  const stories = [...topic.stories, ...(alternate?.stories ?? [])];
  const artwork = Object.fromEntries(
    stories.flatMap((story) => {
      const entry = getEntry(
        story.id === "deucalion" ? "zeus" : story.entries[0],
      );
      if (!entry?.image) return [];
      const { file, license, sourceUrl, artist } = entry.image;
      return [
        [
          story.id,
          {
            file,
            license,
            sourceUrl,
            name: entry.name[locale],
            artist: story.id === "noah" ? "Edward Hicks" : artist,
          },
        ],
      ];
    }),
  );
  return (
    <div id="narratives" className={styles.anchor}>
      <Suspense
        fallback={
          <p>{locale === "zh" ? "正在展开对照…" : "Opening the comparison…"}</p>
        }
      >
        <NarrativeCompare
          topic={topic}
          alternate={alternate}
          locale={locale}
          artwork={artwork}
        />
      </Suspense>
    </div>
  );
}
