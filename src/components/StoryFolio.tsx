import { useEffect, useMemo, useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Locale } from "@/lib/types";
import { hasSite, type Site } from "@/lib/regional-atlas";
import RegionalMap from "./RegionalMap";
import type { MapPin, MapTradition } from "./WorldMap";
import styles from "./StoryFolio.module.css";

interface FolioProps {
  locale: Locale;
  active: MapTradition;
  traditions: MapTradition[];
  stories: MapPin[];
  pin: string | null;
  returnTo: string;
  choose: (realm?: string, pin?: string) => void;
}

export default function StoryFolio({
  locale,
  active,
  traditions,
  stories,
  pin,
  returnTo,
  choose,
}: FolioProps) {
  const zh = locale === "zh";

  const entry = stories.find((s) => s.id === pin);
  const sites = useMemo(() => stories.filter(hasSite), [stories]);
  const [hover, setHover] = useState<string>();
  const [group, setGroup] = useState<Site[]>([]);
  const folio = useRef<HTMLElement>(null);
  const back = `?returnTo=${encodeURIComponent(returnTo)}`;
  const indexTitle = zh ? "故事目录" : "Story index";
  function open(id: string, nearby: Site[] = []) {
    setGroup(nearby);
    setHover(undefined);
    choose(active.id, id);
    if (folio.current && folio.current.getBoundingClientRect().top < 0)
      document
        .getElementById("atlas")
        ?.scrollIntoView({ block: "start", behavior: "instant" });
  }
  useEffect(() => {
    if (!entry) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") choose(active.id);
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [active.id, entry, choose]);
  return (
    <section ref={folio} className={styles.folio} aria-label={active.name}>
      <header className={styles.header}>
        <button type="button" onClick={() => choose()}>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <ellipse cx="12" cy="12" rx="4.6" ry="10" />
            <path d="M2 12h20M4 6.5Q12 10 20 6.5M4 17.5Q12 14 20 17.5" />
          </svg>
          {zh ? "返回世界地图" : "World map"}
        </button>
        <div className={styles.picker}>
          <h1 tabIndex={-1}>{active.name}</h1>
          <select
            id="atlas-realm"
            value={active.id}
            aria-label={zh ? "切换神话体系" : "Change tradition"}
            onChange={(e) => choose(e.target.value)}
          >
            {traditions.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <Link
          prefetch={false}
          href={`/${locale}/tradition/${active.id}${back}`}
        >
          {zh
            ? `全部 ${active.entryCount} 个条目`
            : `All ${active.entryCount} entries`}
        </Link>
      </header>

      <div className={styles.layout} data-mapped={!!sites.length}>
        {sites.length > 0 && (
          <div className={styles.chart}>
            <RegionalMap
              active={active}
              sites={sites}
              zh={zh}
              highlight={hover ?? entry?.id}
              selectedId={entry?.id}
              open={open}
              preview={setHover}
            />
            <div className={styles.caption}>
              <span>{active.region}</span>
              <span>
                {zh ? "点选标记阅读故事" : "Select a marker to read its story"}
              </span>
            </div>
          </div>
        )}
        {entry ? (
          <article key={entry.id} aria-live="polite" className={styles.detail}>
            <button
              type="button"
              onClick={() => choose(active.id)}
              className={styles.close}
              aria-label={zh ? "返回故事目录" : "Back to story index"}
            >
              <span>{indexTitle}</span>
              <svg
                width="19"
                height="19"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.45"
                aria-hidden="true"
              >
                <path d="M3 3L17 17M17 3L3 17" />
              </svg>
            </button>
            {group.length > 1 && group.some((s) => s.id === entry.id) && (
              <div className={styles.nearby}>
                <span>{zh ? "这一带的故事" : "In this area"}</span>
                {group.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    aria-pressed={entry.id === s.id}
                    onClick={() => open(s.id, group)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
            {entry.image && (
              <div className={styles.plate} data-art={entry.id}>
                <Image
                  key={entry.id}
                  src={entry.image}
                  alt={entry.label}
                  fill
                  loading="eager"
                  sizes="(max-width: 740px) 112px, 320px"
                />
              </div>
            )}
            <div className={styles.headline}>
              <h2>{entry.label}</h2>
              <p>{entry.place?.label ?? entry.title}</p>
            </div>
            <p className={styles.summary}>{entry.summary}</p>

            <div className={styles.actions}>
              <Link
                className={styles.read}
                prefetch={false}
                href={`/${locale}/entry/${entry.id}${back}`}
              >
                {zh ? "阅读全文" : "Read the story"}
              </Link>
              {entry.id === "da-yu" ? (
                <Link
                  prefetch={false}
                  href={`/${locale}/compare?step=refuge&traditions=yu,noah,utnapishtim,deucalion#narratives`}
                >
                  {zh ? "对照洪水神话" : "Compare flood myths"}
                </Link>
              ) : entry.id === "ragnarok" ? (
                <Link
                  prefetch={false}
                  href={`/${locale}/compare?topic=renewal#narratives`}
                >
                  {zh ? "对照世界重生的故事" : "Compare stories of renewal"}
                </Link>
              ) : ["shanhaijing", "japanese", "korean"].includes(active.id) ? (
                <Link prefetch={false} href={`/${locale}/themes/foxes${back}`}>
                  {zh ? "东亚狐传说" : "Foxes of East Asia"}
                </Link>
              ) : (
                active.hasCosmogony && (
                  <Link
                    prefetch={false}
                    href={`/${locale}/cosmogony?story=${active.id}`}
                  >
                    {zh ? "创世故事" : "Creation myth"}
                  </Link>
                )
              )}
            </div>
          </article>
        ) : (
          <aside className={styles.index}>
            <h2>{indexTitle}</h2>
            <div className={styles.list}>
              {stories.map((story) => (
                <button
                  key={story.id}
                  type="button"
                  aria-label={story.label}
                  data-preview={hover === story.id}
                  onFocus={() => setHover(story.id)}
                  onBlur={() => setHover(undefined)}
                  onMouseEnter={() => setHover(story.id)}
                  onMouseLeave={() => setHover(undefined)}
                  onClick={() => open(story.id)}
                >
                  {story.image && (
                    <Image src={story.image} alt="" width={52} height={52} />
                  )}
                  <span>
                    <strong>{story.label}</strong>
                    <span>{story.place?.label ?? story.title}</span>
                  </span>
                </button>
              ))}
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
