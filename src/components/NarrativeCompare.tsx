"use client";

import Image from "next/image";
import { useRef } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  comparisonSelection,
  comparisonStep,
  stageHeading,
  type ComparisonEvent,
  type ComparisonStory,
  type ComparisonTopic,
} from "@/lib/comparison";
import type { Locale, EntryImage } from "@/lib/types";
import styles from "./NarrativeCompare.module.css";

type Artwork = Pick<EntryImage, "file" | "license" | "sourceUrl" | "artist"> & {
  name: string;
};

const numerals = ["I", "II", "III", "IV"];
const topics = [
  { id: "flood", path: "", zh: "大洪水", en: "The flood" },
  {
    id: "renewal",
    path: "?topic=renewal",
    zh: "世界重生",
    en: "Worlds reborn",
  },
  {
    id: "sunken-worlds",
    path: "/sunken-worlds",
    zh: "沉没的世界",
    en: "Sunken worlds",
  },
];

export default function NarrativeCompare({
  topic: primary,
  alternate,
  locale,
  artwork,
}: {
  topic: ComparisonTopic;
  alternate?: ComparisonTopic;
  locale: Locale;
  artwork: Record<string, Artwork>;
}) {
  const zh = locale === "zh";
  const settings = useRef<HTMLDetailsElement>(null);
  const params = useSearchParams();
  const pathname = usePathname();
  const topic =
    alternate && alternate.id === params.get("topic") ? alternate : primary;
  const ids = comparisonSelection(topic, params.get("traditions"));
  const stories = ids.map((id) =>
    topic.stories.find((story) => story.id === id)!,
  );
  const index = comparisonStep(topic, params.get("step"));
  const current = topic.steps[index];
  const ageIndex = topic.ages.findIndex((age) =>
    age.steps.includes(current.id),
  );
  const age = topic.ages[ageIndex];
  const byStory = params.get("view") === "stories";
  const all = params.get("view") === "all";
  const returnTo = `${pathname}${params.size ? `?${params}` : ""}#narratives`;

  function update(
    key: string,
    value: string | null,
    returnToTop = key === "view",
  ) {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}#narratives`,
    );
    if (key !== "traditions") {
      if (settings.current) settings.current.open = false;
      const section = document.getElementById("narratives");
      if (returnToTop && section && section.getBoundingClientRect().top < 0) {
        section.scrollIntoView({ block: "start" });
      }
    }
  }

  function eventText(
    story: ComparisonStory,
    event: ComparisonEvent,
    illustrated: boolean,
  ) {
    const source = topic.sources.find((s) => s.id === event.source)!;
    const plate = illustrated && artwork[story.id];
    return (
      <div key={event.id} className={styles.event} data-status={event.status}>
        <h3>{event.title[locale]}</h3>
        <p>{event.text[locale]}</p>
        <details className={styles.citation}>
          <summary>{zh ? "查看出处" : "Source notes"}</summary>
          <div>
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.title[locale]} ↗
            </a>
            <p>{event.locator[locale]}</p>
            <p>{story.note[locale]}</p>
            {plate && (
              <p>
                {zh ? "插图局部：" : "Image detail: "}
                <a href={plate.sourceUrl} target="_blank" rel="noreferrer">
                  {plate.name}
                  {plate.artist && ` · ${plate.artist}`}
                </a>
                {" · "}
                {plate.license === "CC BY-SA 2.0" ? (
                  <a
                    href="https://creativecommons.org/licenses/by-sa/2.0/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {plate.license}
                  </a>
                ) : (
                  plate.license
                )}
              </p>
            )}
            <div className={styles.links}>
              <Link
                prefetch={false}
                href={`/${locale}/entry/${story.entries[0]}?returnTo=${encodeURIComponent(returnTo)}`}
              >
                {zh ? "阅读相关条目" : "Related record"}
              </Link>
              <Link
                prefetch={false}
                href={`/${locale}?realm=${story.tradition}&pin=${story.entries[0]}#atlas`}
              >
                {zh ? "在地图上查看" : "View on map"}
              </Link>
            </div>
          </div>
        </details>
      </div>
    );
  }

  function illustration(story: ComparisonStory) {
    const plate = artwork[story.id];
    if (!plate) return null;
    return (
      <div
        className={styles.plate}
        data-story={story.id}
        style={{ position: "relative" }}
      >
        <Image
          src={plate.file}
          alt=""
          fill
          loading="eager"
          sizes={`(max-width: 820px) 49vw, ${stories.length === 2 ? "550px" : "370px"}`}
        />
      </div>
    );
  }

  function renderStage(step: ComparisonTopic["steps"][number]) {
    const { question, lead } = stageHeading(topic, step, stories, locale);
    return (
      <section
        key={step.id}
        className={styles.stage}
        aria-label={step.title[locale]}
      >
        <header className={styles.spread}>
          <span className={styles.label}>
            {all
              ? step.title[locale]
              : (zh ? "篇章 " : "Part ") +
                numerals[ageIndex] +
                " · " +
                age.title[locale]}
          </span>
          <h2>{question}</h2>
          {lead && <p>{lead}</p>}
        </header>
        <div className={styles.columns} data-count={stories.length}>
          {stories.map((story) => (
            <article key={story.id}>
              {!all && illustration(story)}
              <p className={styles.label}>{story.name[locale]}</p>
              {eventText(
                story,
                story.events.find((event) => event.step === step.id)!,
                !all,
              )}
            </article>
          ))}
        </div>
      </section>
    );
  }

  const via = params.get("via");
  const wheel =
    `/${locale}/wheel` +
    (via === "flood" || via === "movement" ? `?chapter=${via}` : "");
  const single = !all && !byStory;
  const first = topic.steps[0];
  const previous = topic.steps[index - 1];
  const next = topic.steps[index + 1];

  return (
    <section className={styles.reader} data-topic={topic.id}>
      <Link className={styles.toWheel} prefetch={false} href={wheel}>
        ← {zh ? "返回轮盘" : "Back to the wheel"}
      </Link>
      <header className={styles.masthead}>
        <h1>{zh ? "神话对照" : "Myths compared"}</h1>
        <nav aria-label={zh ? "对照专题" : "Comparison topics"}>
          {topics.map((item) => (
            <Link
              key={item.id}
              href={`/${locale}/compare${item.path}`}
              aria-current={topic.id === item.id ? "page" : undefined}
            >
              {item[locale]}
            </Link>
          ))}
        </nav>
        <details ref={settings} className={styles.settings} key={topic.id}>
          <summary
            aria-label={zh ? "阅读设置" : "Reading options"}
            title={zh ? "阅读设置" : "Reading options"}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M2 7h4m5 0h11M2 17h11m5 0h4" />
              <circle cx="8.5" cy="7" r="2.5" />
              <circle cx="15.5" cy="17" r="2.5" />
            </svg>
            <span>{zh ? "阅读设置" : "Reading options"}</span>
          </summary>
          <div className={styles.tools}>
            {topic.stories.length > 2 && (
              <fieldset>
                <legend>{zh ? "至少选择两则" : "Select at least two"}</legend>
                {topic.stories.map((story) => (
                  <label key={story.id}>
                    <input
                      type="checkbox"
                      checked={ids.includes(story.id)}
                      disabled={ids.length === 2 && ids.includes(story.id)}
                      onChange={() =>
                        update(
                          "traditions",
                          (ids.includes(story.id)
                            ? ids.filter((id) => id !== story.id)
                            : [...ids, story.id]
                          ).join(","),
                        )
                      }
                    />
                    {story.name[locale]}
                  </label>
                ))}
              </fieldset>
            )}
            {single && previous && (
              <button onClick={() => update("step", first.id)}>
                {zh ? "从第一幕读起" : "Read from the start"}
              </button>
            )}
            {!all && (
              <button onClick={() => update("view", "all")}>
                {zh ? "完整过程" : "All stages"}
              </button>
            )}
            {!byStory && (
              <button onClick={() => update("view", "stories")}>
                {zh ? "按故事读" : "Read each story"}
              </button>
            )}
          </div>
        </details>
      </header>
      <div className={single ? styles.openBook : undefined}>
        {single ? (
          <div className={styles.instrument}>
            <nav
              className={styles.steps}
              aria-label={zh ? "叙事环节" : "Story stages"}
            >
              {topic.steps.map((step) => (
                <button
                  key={step.id}
                  className={styles.tab}
                  aria-label={step.title[locale]}
                  aria-current={step.id === current.id ? "step" : undefined}
                  onClick={() => update("step", step.id)}
                >
                  <span aria-hidden="true" />
                  <strong>{step.title[locale]}</strong>
                </button>
              ))}
            </nav>
          </div>
        ) : (
          <button className={styles.back} onClick={() => update("view", null)}>
            ← {zh ? "逐幕对照" : "Compare stages"}
          </button>
        )}
        <div aria-live="polite">
          {byStory ? (
            <div className={styles.columns} data-count={stories.length}>
              {stories.map((story) => (
                <article key={story.id}>
                  {illustration(story)}
                  <h2 className={styles.label}>{story.account[locale]}</h2>
                  {story.events
                    .filter((event) => event.status === "attested")
                    .map((event) => eventText(story, event, true))}
                  {story.events
                    .filter((event) => event.status === "not-stated")
                    .map((event) => eventText(story, event, true))}
                </article>
              ))}
            </div>
          ) : all ? (
            topic.steps.map(renderStage)
          ) : (
            renderStage(current)
          )}
        </div>
      </div>
      {single && (
        <nav
          className={styles.pager}
          aria-label={zh ? "翻页" : "Turn the page"}
        >
          {previous && (
            <button onClick={() => update("step", previous.id, true)}>
              ← {previous.title[locale]}
            </button>
          )}
          <button onClick={() => update("step", (next ?? first).id, true)}>
            {next
              ? next.title[locale]
              : zh
                ? "从头读起"
                : "Read from the start"}{" "}
            →
          </button>
        </nav>
      )}
    </section>
  );
}
