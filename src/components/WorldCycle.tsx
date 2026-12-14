"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useRef } from "react";
import { worlds, present, sources } from "../../data/five-suns.json";
import ages from "../../data/wheel-ages.json";
import type { Locale } from "@/lib/types";
import WorldDial, { roman } from "./WorldDial";
import styles from "./WorldCycle.module.css";

type Parallel = (typeof worlds)[number]["echoes"][number];
type Comparison = { question: Parallel["title"]; rows: Parallel[] };
type Chapter = Comparison & {
  id: string;
  title: Parallel["title"];
  followUp?: Comparison;
};
const ageReadings: Record<string, Comparison> = ages;
const chapters: Chapter[] = [
  ...worlds.flatMap((world) => [
    { id: world.id, title: world.name, ...ageReadings[world.id] },
    {
      id: world.endingId,
      title: world.ending,
      question: world.question,
      rows: world.echoes,
      followUp: world.followUp,
    },
  ]),
  { id: "movement", title: present.name, ...ages.movement },
];

const flood = chapters.findIndex((chapter) => chapter.id === "flood");

function Parallels({ rows, locale }: { rows: Parallel[]; locale: Locale }) {
  return (
    <ul className={styles.parallels}>
      {rows.map((row) => (
        <li key={row.url}>
          <a
            className={styles.tradition}
            href={row.url}
            target="_blank"
            rel="noreferrer"
            title={row.source[locale]}
            aria-label={row.name[locale] + " · " + row.source[locale]}
          >
            {row.name[locale]} <span aria-hidden="true">↗</span>
          </a>
          <div>
            <h3>{row.title[locale]}</h3>
            <p>{row.text[locale]}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function WorldCycle({ locale }: { locale: Locale }) {
  return (
    <Suspense fallback={<Reading locale={locale} step={flood} />}>
      <CurrentReading locale={locale} />
    </Suspense>
  );
}

function CurrentReading({ locale }: { locale: Locale }) {
  const id = useSearchParams().get("chapter");
  const selected = chapters.findIndex((chapter) => chapter.id === id);
  return <Reading locale={locale} step={selected < 0 ? flood : selected} />;
}

function Reading({ locale, step }: { locale: Locale; step: number }) {
  const top = useRef<HTMLDivElement>(null);
  const zh = locale === "zh";
  const chapter = chapters[step];
  const { rows, followUp } = chapter;
  const age = Math.floor(step / 2);
  const world = worlds[age];
  const now = chapter.id === "movement";
  const previous = chapters[step - 1];
  const next = chapters[step + 1];

  function select(index: number) {
    if (index !== step) {
      const url = new URL(window.location.href);
      url.searchParams.set("chapter", chapters[index].id);
      url.hash = "";
      window.history.pushState(null, "", url);
    }
    top.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div className={styles.page} ref={top}>
      <section className={styles.spread}>
        <figure className={styles.figure}>
          <WorldDial step={step} select={select} locale={locale} />
          <figcaption>
            {zh
              ? "点选纪元或灾变，对照各地神话。"
              : "Choose an age or a disaster to compare myths."}
          </figcaption>
        </figure>
        <article className={styles.article} aria-live="polite">
          <header className={styles.head}>
            <p className={styles.kicker}>
              {zh ? "神话对照" : "Myths compared"}{" "}
              <span aria-hidden="true">·</span>{" "}
              {zh ? rows.length + " 个神话传统" : rows.length + " traditions"}
            </p>
            <h1>{chapter.title[locale]}</h1>
          </header>
          <section className={styles.body} key={chapter.id}>
            <h2>{chapter.question[locale]}</h2>
            <Parallels rows={rows} locale={locale} />
            {followUp && (
              <details className={styles.follow}>
                <summary>{followUp.question[locale]}</summary>
                <Parallels rows={followUp.rows} locale={locale} />
                <Link
                  className={styles.more}
                  prefetch={false}
                  href={`/${locale}/compare?step=recede&via=flood`}
                >
                  {zh
                    ? "逐幕对照洪水故事"
                    : "Read the flood stories side by side"}{" "}
                  →
                </Link>
              </details>
            )}
            {now && (
              <Link
                className={styles.more}
                prefetch={false}
                href={`/${locale}/compare?topic=renewal&via=movement`}
              >
                {zh ? "对照各地的世界重生故事" : "Compare stories of renewal"} →
              </Link>
            )}
          </section>
          <nav
            className={styles.pager}
            aria-label={zh ? "沿轮盘阅读" : "Follow the wheel"}
          >
            {previous && (
              <button type="button" onClick={() => select(step - 1)}>
                ← {previous.title[locale]}
              </button>
            )}
            {next ? (
              <button type="button" onClick={() => select(step + 1)}>
                {next.title[locale]} →
              </button>
            ) : (
              <button type="button" onClick={() => select(flood)}>
                {zh ? "回到洪水" : "Back to the flood"} ↺
              </button>
            )}
          </nav>
        </article>
      </section>
      <aside className={styles.notes}>
        <details key={chapter.id}>
          <summary>
            {zh
              ? "五个太阳 · 版本与出处"
              : "The Five Suns · Sources & editions"}
          </summary>
          <div>
            <h2>
              {now ? present.name[locale] : world.name[locale]} ·{" "}
              {zh ? "纪元 " : "Age "}
              {roman[age]}
              {!now &&
                (zh
                  ? " · " + world.years + " 年"
                  : " · " + world.years + " years")}
            </h2>
            <p>
              {now ? present.description[locale] : world.description[locale]}
            </p>
            <p>{now ? present.note[locale] : world.event[locale]}</p>
            <p>
              {zh
                ? "轮盘沿用 1558 年纳瓦《诸太阳传说》的顺序和年数。其他传统按相似情节并列，并不共用一条年表。插图由 AI 生成，并非太阳石拓本。"
                : "The wheel follows the five ages in the Nahua Legend of the Suns (1558). Stories from other traditions are paired by theme, not by date. The illustrations are AI-generated, not reproductions of the Sun Stone."}
            </p>
            {sources.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noreferrer">
                {s.title[locale]} ↗
              </a>
            ))}
          </div>
        </details>
        <Link prefetch={false} href={`/${locale}?realm=aztec#atlas`}>
          {zh ? "在地图上看墨西哥谷地" : "Valley of Mexico on the map"} →
        </Link>
      </aside>
    </div>
  );
}
