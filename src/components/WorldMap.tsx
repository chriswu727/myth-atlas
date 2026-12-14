"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/types";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { geoGraticule, geoNaturalEarth1, geoPath } from "d3-geo";
import { select } from "d3-selection";
import {
  zoom,
  zoomIdentity,
  type ZoomBehavior,
  type ZoomTransform,
} from "d3-zoom";
import { decode, type BaseMap } from "@/lib/regional-atlas";
import type { Topology } from "topojson-specification";
import StoryFolio from "./StoryFolio";
import AtlasPlate from "./AtlasPlate";
import styles from "./WorldMap.module.css";

export interface MapPreview {
  id: string;
  label: string;
  title: string;
  summary: string;
  image: string | null;
  traditionId: string;
}

export interface MapTradition {
  id: string;
  label: string;
  name: string;
  anchor: { lat: number; lon: number } | null;
  entryCount: number;
  region: string;
  countries: number[];
  featured: string[];
  hasCosmogony: boolean;
}

export interface MapPin extends MapPreview {
  place?: { lat: number; lon: number; label?: string };
}

const W = 960;
const H = 468;
const projection = geoNaturalEarth1()
  .scale(W / 5.48)
  .translate([480, 272]);
const draw = geoPath(projection).digits(1);
const grid = draw(geoGraticule().step([20, 20])()) ?? "";

const primary = [
  "greek",
  "norse",
  "chinese",
  "egyptian",
  "japanese",
  "hindu",
  "aztec",
  "inca",
  "aboriginal",
  "yoruba",
  "native-american",
  "polynesian",
  "celtic",
  "inuit",
  "guarani",
  "philippine",
  "slavic",
  "maya",
  "mesopotamian",
  "persian",
  "korean",
  "arabian",
  "akan",
  "abrahamic",
];
const left = new Set([
  "greek",
  "celtic",
  "aztec",
  "inca",
  "egyptian",
  "akan",
  "abrahamic",
  "korean",
]);
const above = new Set([
  "norse",
  "chinese",
  "mesopotamian",
  "slavic",
  "persian",
  "inuit",
  "native-american",
]);
const below = new Set([
  "maya",
  "hindu",
  "polynesian",
  "arabian",
  "aboriginal",
  "yoruba",
  "philippine",
]);

// Keep label and hit areas at reading size as the underlying projection scales.
function placeLabels(traditions: MapTradition[], scale: number, zh: boolean) {
  const boxes: number[][] = [];
  return primary.flatMap((id) => {
    const t = traditions.find((item) => item.id === id);
    if (!t?.anchor) return [];
    const p = projection([t.anchor.lon, t.anchor.lat]);
    if (!p) return [];
    const x = p[0] * scale;
    const y = p[1] * scale;
    const width = (zh ? 15 : 7.5) * t.label.length + 5;
    const dx = width / 2 + 10;
    const offset = left.has(id)
      ? [-dx, 1]
      : above.has(id)
        ? [0, -18]
        : below.has(id)
          ? [0, 20]
          : [dx, 1];
    for (const [u, v] of [
      offset,
      [dx, 1],
      [-dx, 1],
      [0, 20],
      [0, -18],
      [0, 0],
    ]) {
      const label = !!(u || v);
      const rect = [
        Math.min(x - 12, x + u - (label ? width / 2 : 0)),
        Math.min(y - 12, y + v - 9),
        Math.max(x + 12, x + u + (label ? width / 2 : 0)),
        Math.max(y + 12, y + v + 9),
      ];
      if (
        rect[0] < 2 ||
        rect[2] > W * scale - 2 ||
        rect[1] < 2 ||
        rect[3] > H * scale - 2
      )
        continue;
      if (
        boxes.some(
          ([l, t, r, b]) =>
            l < rect[2] + 2 &&
            t < rect[3] + 2 &&
            r > rect[0] - 2 &&
            b > rect[1] - 2,
        )
      )
        continue;
      boxes.push(rect);
      return [{ t, point: p, u, v, label }];
    }
    return [];
  });
}

interface AtlasProps {
  traditions: MapTradition[];
  pins: MapPin[];
  locale: Locale;
  entryIds: string[];
  children: ReactNode;
}

export default function WorldMap({
  children,
  traditions,
  pins,
  locale,
  entryIds,
}: AtlasProps) {
  const [coast, setCoast] = useState<BaseMap | null>();
  const params = useSearchParams();
  const active = traditions.find((t) => t.id === params.get("realm"));
  const returnTo = `/${locale}${params.size ? `?${params}` : ""}#atlas`;
  const changedLayer = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/map/countries-110m.json", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then((data: Topology) => setCoast(decode(data)))
      .catch((error) => {
        if (error.name !== "AbortError") setCoast(null);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!changedLayer.current) return;
    changedLayer.current = false;
    const atlas = document.getElementById("atlas");
    atlas?.querySelector("h1")?.focus({ preventScroll: true });
    atlas?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [active]);

  function choose(realm?: string, pin?: string) {
    const url = new URL(window.location.href);
    if (realm) url.searchParams.set("realm", realm);
    else url.searchParams.delete("realm");
    if (pin) url.searchParams.set("pin", pin);
    else url.searchParams.delete("pin");
    changedLayer.current = !!active !== !!realm;
    const path = url.pathname + url.search + "#atlas";
    if ((!active && realm) || (pin && !params.has("pin")))
      window.history.pushState(null, "", path);
    else window.history.replaceState(null, "", path);
  }

  const stories = useMemo(() => {
    if (!active) return [];
    const entries = pins.filter((p) => p.traditionId === active.id);
    return [
      ...active.featured.flatMap(
        (id) => entries.find((p) => p.id === id) ?? [],
      ),
      ...entries.filter((p) => !active.featured.includes(p.id)),
    ];
  }, [active, pins]);
  if (active && stories.length) {
    return (
      <StoryFolio
        key={active.id}
        {...{ active, stories, locale, returnTo, choose, traditions }}
        pin={params.get("pin")}
      />
    );
  }
  return (
    <>
      {children}
      <Overview
        {...{ traditions, entryIds, locale, returnTo, choose, coast }}
        entry={pins.find((p) => p.id === "yggdrasil")}
      />
    </>
  );
}

function Overview({
  traditions,
  locale,
  entryIds,
  entry,
  coast,
  returnTo,
  choose,
}: Pick<AtlasProps, "traditions" | "locale" | "entryIds"> & {
  entry?: MapPin;
  coast?: BaseMap | null;
  returnTo: string;
  choose: (id: string) => void;
}) {
  const zh = locale === "zh";
  const params = useSearchParams();
  const land = useMemo(
    () => (coast === undefined ? null : coast ? (draw(coast.land) ?? "") : ""),
    [coast],
  );
  const regions = useMemo(
    () =>
      coast?.countries.features.flatMap((country) => {
        const matches = traditions.filter(
          (t) => t.anchor && t.countries.includes(Number(country.id)),
        );
        if (matches.length !== 1) return [];
        return [
          { t: matches[0], geometry: draw(country) ?? "", id: country.id },
        ];
      }) ?? [],
    [coast, traditions],
  );
  const svgRef = useRef<SVGSVGElement>(null);
  const contentRef = useRef<SVGGElement>(null);
  const behavior = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [width, setWidth] = useState(W);
  const [hover, setHover] = useState("");
  const [k, setK] = useState(1);
  const [viewport, setViewport] = useState(zoomIdentity);
  const flight = useRef<HTMLDivElement>(null);
  function travel(id: string) {
    const target = traditions.find((t) => t.id === id)?.anchor;
    const point = target && projection([target.lon, target.lat]);
    const layer = flight.current;
    if (
      !layer ||
      !point ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      choose(id);
      return;
    }
    const x = viewport.applyX(point[0]) / W,
      y = viewport.applyY(point[1]) / H;
    for (const current of layer.getAnimations()) current.cancel();
    const animation = layer.animate(
      [
        { transform: "none" },
        {
          transform: `scale(4.8) translate(${(0.5 - x) * 100}%, ${(0.5 - y) * 100}%)`,
          opacity: 0.32,
        },
      ],
      { duration: 480, easing: "cubic-bezier(.55,0,.24,1)", fill: "forwards" },
    );
    animation.onfinish = () => choose(id);
  }
  function visible(x: number, y: number) {
    const px = viewport.applyX(x);
    const py = viewport.applyY(y);
    return px >= 0 && px <= W && py >= 0 && py <= H;
  }
  const initial = useRef({
    z: params.get("z"),
    x: params.get("x"),
    y: params.get("y"),
  });
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const svg = select(el);
    const observer = new ResizeObserver(() => setWidth(el.clientWidth || W));
    observer.observe(el);
    const z = zoom<SVGSVGElement, unknown>()
      .extent([
        [0, 0],
        [W, H],
      ])
      .scaleExtent([1, 9])
      .translateExtent([
        [0, 0],
        [W, H],
      ])
      .filter((event) =>
        event.type === "wheel" ? event.ctrlKey : !event.button,
      )
      .on("zoom", ({ transform }: { transform: ZoomTransform }) => {
        select(contentRef.current).attr("transform", transform.toString());
        setK(transform.k);
      })
      .on("end", ({ transform }: { transform: ZoomTransform }) => {
        setViewport(transform);
        const url = new URL(window.location.href);
        if (transform.k === 1) {
          for (const key of ["x", "y", "z"]) url.searchParams.delete(key);
        } else {
          url.searchParams.set("z", transform.k.toFixed(3));
          url.searchParams.set("x", transform.x.toFixed(1));
          url.searchParams.set("y", transform.y.toFixed(1));
        }
        window.history.replaceState(
          null,
          "",
          url.pathname + url.search + "#atlas",
        );
      });
    behavior.current = z;
    svg.call(z);
    const view = initial.current;
    if (view.z) {
      const k = Math.max(1, Math.min(9, Number(view.z) || 1));
      const x = Math.max(W * (1 - k), Math.min(0, Number(view.x) || 0));
      const y = Math.max(H * (1 - k), Math.min(0, Number(view.y) || 0));
      svg.call(z.transform, zoomIdentity.translate(x, y).scale(k));
    }
    return () => {
      observer.disconnect();
      svg.on(".zoom", null);
      behavior.current = null;
    };
  }, []);

  function reset() {
    if (svgRef.current && behavior.current)
      select(svgRef.current).call(behavior.current.transform, zoomIdentity);
  }

  function zoomBy(factor: number) {
    if (svgRef.current && behavior.current)
      select(svgRef.current).call(behavior.current.scaleBy, factor);
  }

  function surprise() {
    const choices = entryIds.filter((id) => id !== entry?.id);
    const id = choices[Math.floor(Math.random() * choices.length)];
    window.location.href = `/${locale}/entry/${id}?returnTo=${encodeURIComponent(returnTo)}`;
  }

  const scale = (width / W) * k;
  const markers = useMemo(
    () => placeLabels(traditions, scale, zh),
    [traditions, scale, zh],
  );
  return (
    <div className={styles.explorer}>
      <div className={styles.chart}>
        <div className={styles.chartTop}>
          <div className={styles.selectWrap}>
            <select
              id="atlas-realm"
              value=""
              onChange={(event) => travel(event.target.value)}
              aria-label={zh ? "选择神话体系" : "Choose a tradition"}
            >
              <option value="">{zh ? "全部神话体系" : "All traditions"}</option>
              {traditions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.controls}>
            <button
              type="button"
              onClick={() => zoomBy(1 / 1.55)}
              disabled={k <= 1}
              aria-label={zh ? "缩小神话图卷" : "Zoom out"}
            >
              −
            </button>
            <span>{k.toFixed(1)}×</span>
            <button
              type="button"
              onClick={() => zoomBy(1.55)}
              disabled={k >= 9}
              aria-label={zh ? "放大神话图卷" : "Zoom in"}
            >
              +
            </button>
            <button type="button" onClick={reset}>
              {zh ? "归位" : "Reset"}
            </button>
          </div>
        </div>
        <div className={styles.frame}>
          <div className={styles.window}>
            <div ref={flight}>
              <svg
                ref={svgRef}
                viewBox={`0 0 ${W} ${H}`}
                className={styles.map}
                aria-label={
                  zh ? "世界神话地图" : "Interactive world mythology atlas"
                }
                role="group"
              >
                <g ref={contentRef}>
                  {land && (
                    <AtlasPlate land={land} grid={grid} locale={locale} />
                  )}
                  {regions.map(({ t, geometry, id }) => (
                    <path
                      key={id}
                      data-country={id}
                      d={geometry}
                      className={styles.area}
                      aria-hidden="true"
                      fill={hover === t.label ? "#97421c42" : "transparent"}
                      onMouseEnter={() => setHover(t.label)}
                      onMouseLeave={() => setHover("")}
                      onClick={() => travel(t.id)}
                    />
                  ))}
                  {land &&
                    markers.map(({ t, point: [x, y], u, v, label }) => (
                      <g
                        key={t.id}
                        transform={`translate(${x} ${y}) scale(${1 / scale})`}
                        role="button"
                        tabIndex={visible(x, y) ? 0 : -1}
                        data-tradition-id={t.id}
                        aria-label={`${t.label}, ${t.entryCount} ${zh ? "则故事" : "records"}`}
                        className={styles.marker}
                        onClick={() => travel(t.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            travel(t.id);
                          }
                        }}
                        onMouseEnter={() => setHover(t.label)}
                        onMouseLeave={() => setHover("")}
                        onFocus={() => setHover(t.label)}
                        onBlur={() => setHover("")}
                      >
                        <circle r="14" fill="transparent" />
                        <circle
                          r="6.5"
                          fill="#fbf2d6"
                          stroke="#732d19"
                          strokeWidth="1"
                        />
                        <circle r="4.25" fill="#942e19" />
                        {label && (
                          <text
                            x={u}
                            y={v}
                            dominantBaseline="middle"
                            textAnchor="middle"
                          >
                            {t.label}
                          </text>
                        )}
                      </g>
                    ))}
                </g>
              </svg>
            </div>
          </div>
          {land === null && (
            <p className={styles.message}>
              {zh ? "正在展开地图…" : "Opening the atlas…"}
            </p>
          )}
          {land === "" && (
            <p role="alert" className={styles.message}>
              {zh
                ? "地图未加载，请从上方选择体系。"
                : "Map unavailable. Choose a tradition above."}
            </p>
          )}
        </div>
        <div className={styles.caption}>
          <span>
            {hover ||
              (zh
                ? "点选区域或红色标记，阅读当地神话"
                : "Choose a region or a red marker")}
          </span>
          <span>{zh ? "放大查看更多" : "Zoom in for more"}</span>
        </div>
      </div>
      <aside
        className={styles.reader}
        aria-label={zh ? "地图故事预览" : "Map story preview"}
        aria-live="polite"
      >
        {entry ? (
          <div className={styles.spotlight} key={entry.id}>
            <p className={styles.kicker}>
              {zh ? "馆藏选读" : "From the collection"}
            </p>
            {entry.image && (
              <div className={styles.art} data-print={entry.id === "yggdrasil"}>
                <Image
                  src={entry.image}
                  alt=""
                  fill
                  sizes="(max-width: 680px) 108px, 280px"
                  loading="eager"
                />
              </div>
            )}
            <div className={styles.text}>
              <p className={styles.region}>
                {traditions.find((t) => t.id === entry.traditionId)?.label}
              </p>
              <h2>{entry.label}</h2>
              <p className={styles.summary}>
                {zh
                  ? "北欧神话中，世界树有三条根。一条伸向诸神，一条伸向巨人，还有一条深入雾之国。"
                  : "The Norse world tree has three roots. One reaches the gods, another the giants. The third leads down into the mists of Niflheim."}
              </p>
              <div className={styles.actions}>
                <Link
                  prefetch={false}
                  href={`/${locale}/entry/${entry.id}?returnTo=${encodeURIComponent(returnTo)}`}
                >
                  {zh ? "阅读全文" : "Read the story"}
                </Link>
                <button onClick={surprise}>
                  <svg
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                  >
                    <rect x="2" y="2" width="16" height="16" rx="3" />
                    <path
                      strokeWidth="3"
                      strokeLinecap="round"
                      d="M6 6h.01M14 14h.01M10 10h.01M6 14h.01M14 6h.01"
                    />
                  </svg>
                  {zh ? "随机一篇" : "Surprise me"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
