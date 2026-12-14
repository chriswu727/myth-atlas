import { memo, useEffect, useMemo, useRef, useState } from "react";
import { select } from "d3-selection";
import {
  zoom,
  zoomIdentity,
  zoomTransform,
  type ZoomBehavior,
  type ZoomTransform,
} from "d3-zoom";
import type { Topology } from "topojson-specification";
import type { MapTradition } from "./WorldMap";
import {
  decode,
  focusSite,
  locate,
  MAX_ZOOM,
  placeNames,
  regionalProjection,
  type BaseMap,
  type MapSite,
  type Rivers,
  type Site,
} from "@/lib/regional-atlas";
import styles from "./RegionalMap.module.css";
import world from "./WorldMap.module.css";

interface Props {
  active: MapTradition;
  sites: Site[];
  highlight?: string;
  selectedId?: string;
  zh: boolean;
  open: (id: string, group: Site[]) => void;
  preview: (id?: string) => void;
}

const relief = [
  [
    [75, 36],
    [79, 35],
    [85, 33],
    [91, 30],
    [96, 29],
  ],
  [
    [73, 40],
    [81, 42],
    [88, 43],
  ],
  [
    [80, 35],
    [88, 36],
    [94, 36],
  ],
  [
    [99, 25],
    [99, 30],
    [101, 32],
  ],
  [
    [116, 42],
    [119, 46],
    [122, 49],
  ],
  [
    [104, 34],
    [109, 34],
    [112, 33],
  ],
  [
    [136, 36],
    [139, 37],
    [141, 40],
  ],
  [
    [126, 41],
    [128, 39],
    [129, 36],
  ],
  [
    [6, 61],
    [9, 63],
    [14, 66],
    [20, 69],
  ],
  [
    [-10, 52],
    [-9, 53],
  ],
  [
    [-6, 57],
    [-3, 57],
  ],
  [
    [10, 46],
    [14, 47],
    [18, 47],
  ],
  [
    [20, 40],
    [22, 38],
    [22, 37],
  ],
  [
    [39, 43],
    [47, 42],
  ],
  [
    [43, 36],
    [48, 34],
    [52, 30],
    [56, 28],
  ],
  [
    [33, 28],
    [34, 25],
    [36, 23],
    [38, 20],
  ],
  [
    [74, 17],
    [76, 12],
  ],
  [
    [120, 18],
    [121, 16],
  ],
  [
    [-132, 57],
    [-122, 51],
    [-113, 45],
    [-107, 38],
    [-105, 33],
  ],
  [
    [-106, 29],
    [-104, 24],
    [-101, 19],
    [-96, 17],
    [-90, 15],
  ],
  [
    [-78, 0],
    [-77, -10],
    [-72, -15],
    [-68, -20],
    [-70, -35],
  ],
  [
    [145, -17],
    [148, -26],
    [151, -31],
    [149, -36],
  ],
  [
    [168, -45],
    [172, -42],
  ],
];

const Ink = memo(function Ink({
  base,
  rivers,
}: {
  base: ReturnType<typeof regionalProjection>;
  rivers?: Rivers;
}) {
  const { coast, countries, focus, grid, projection, path } = base;
  const hills = relief.flatMap((range, r) =>
    range.slice(1).flatMap((end, i) => {
      const a = projection(range[i] as [number, number]),
        b = projection(end as [number, number]);
      if (!a || !b) return [];
      const dx = b[0] - a[0],
        dy = b[1] - a[1];
      const n = Math.round(Math.hypot(dx, dy) / 19);
      if (n > 32) return [];
      return Array.from({ length: n }, (_, j) => {
        const t = (j + 0.5) / n;
        return (
          <use
            key={r + "-" + i + "-" + j}
            href="#summit"
            transform={`translate(${a[0] + dx * t} ${a[1] + dy * t + (j % 2 ? 3 : -1)}) scale(${0.72 + ((i + j) % 3) * 0.15})`}
          />
        );
      });
    }),
  );
  return (
    <g aria-hidden="true" pointerEvents="none">
      <defs>
        <pattern
          id="tidal"
          width="55"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 2h25m4 0h26M5 6h44M0 10h13m6 0h36"
            stroke="#486b63"
            strokeWidth=".6"
            opacity=".27"
          />
        </pattern>
        <pattern
          id="engraving"
          width="5"
          height="6"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M1 2l.6 -1M3 5l.6 -1"
            stroke="#795328"
            strokeWidth=".7"
            opacity=".35"
          />
        </pattern>
        <linearGradient id="ochre" x2=".34" y2="1">
          <stop stopColor="#caa160" />
          <stop offset=".54" stopColor="#ebca89" />
          <stop offset="1" stopColor="#d6ad67" />
        </linearGradient>
        <path id="regionalLand" d={coast ?? ""} />
        <path id="regionalFocus" d={focus ?? ""} />
        <clipPath id="terrain">
          <use href="#regionalLand" />
        </clipPath>
        <clipPath id="interior">
          <use href="#regionalFocus" />
        </clipPath>
        <g
          id="summit"
          stroke="#735535"
          strokeLinejoin="round"
          strokeWidth="1"
          fill="#f1d498"
        >
          <path d="M-15 5L-8 -2L-5 0L1 -9L7 0L9 -2L15 5" />
          <path
            d="M1 -9L-1 4L-5 0ZM-8 -2L-9 4L-12 2M9 -2L8 4L6 1"
            fill="#936335"
            stroke="none"
          />
          <path
            d="M1 -5L5 3M1 -1L3 4M9 1L11 4M-9 0L-11 4"
            fill="none"
            strokeWidth=".65"
          />
        </g>
      </defs>
      <rect width="100%" height="100%" fill="url(#tidal)" />
      <g strokeLinejoin="round">
        {[12, 7, 3].map((w) => (
          <g key={w}>
            <use href="#regionalLand" stroke="#709187" strokeWidth={w} />
            <use href="#regionalLand" stroke="#c7d1bb" strokeWidth={w - 1} />
          </g>
        ))}
        <use
          href="#regionalLand"
          fill="#eee3c6"
          stroke="#99825f"
          strokeWidth=".9"
        />
        <path
          d={countries ?? ""}
          fill="none"
          stroke="#ac9470"
          opacity=".52"
          strokeWidth=".8"
        />
        <use
          href="#regionalFocus"
          fill="url(#ochre)"
          stroke="#855636"
          strokeWidth="2.1"
        />
        <use
          href="#regionalFocus"
          stroke="#97542e"
          strokeOpacity=".24"
          strokeWidth="12"
          fill="url(#engraving)"
          clipPath="url(#interior)"
        />
      </g>
      <path
        d={grid ?? ""}
        fill="none"
        strokeWidth=".6"
        stroke="#886f46"
        opacity=".32"
      />
      <g clipPath="url(#terrain)">
        {rivers?.features.map(({ geometry, properties }, i) => {
          if (properties.scalerank > 4 && projection.scale() < 1400)
            return null;
          const d = path(geometry);
          return d ? (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="#47777a"
              strokeOpacity={properties.scalerank < 4 ? 0.83 : 0.5}
              strokeWidth={properties.scalerank < 3 ? 1.45 : 0.92}
            />
          ) : null;
        })}
        <g opacity=".63">{hills}</g>
      </g>
    </g>
  );
});

function useGeography() {
  const [map, setMap] = useState<BaseMap | null>();
  const [rivers, setRivers] = useState<Rivers>();
  useEffect(() => {
    const controller = new AbortController();
    const load = (file: string) =>
      fetch(file, { signal: controller.signal }).then((r) => {
        if (!r.ok) throw new Error(r.statusText);
        return r.json();
      });
    import("world-atlas/countries-50m.json")
      .then((m) => m.default)
      .catch(() => load("/map/countries-110m.json"))
      .then((data) => {
        if (!controller.signal.aborted) setMap(decode(data as Topology));
      })
      .catch(() => {
        if (!controller.signal.aborted) setMap(null);
      });
    load("/map/rivers.json")
      .then(setRivers)
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return { map, rivers };
}

function focus(
  el: SVGSVGElement,
  z: ZoomBehavior<SVGSVGElement, unknown>,
  site: MapSite,
  locations: MapSite[],
) {
  const dest = focusSite(
    site,
    locations,
    zoomTransform(el),
    el.clientWidth,
    el.clientHeight,
  );
  if (!dest) return;
  const { x, y, k } = dest;
  const target = zoomIdentity.translate(x, y).scale(k);
  const svg = select(el).interrupt();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    svg.call(z.transform, target);
  else svg.transition().duration(430).call(z.transform, target);
}

export default function RegionalMap({
  active,
  sites,
  highlight,
  selectedId,
  zh,
  open,
  preview,
}: Props) {
  const { map, rivers } = useGeography();
  const svgRef = useRef<SVGSVGElement>(null);
  const behavior = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { width, height } = size;
  const [view, setView] = useState(zoomIdentity);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const next = { width: el.clientWidth, height: el.clientHeight };
      setSize((prev) =>
        prev.width === next.width && prev.height === next.height ? prev : next,
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!svgRef.current || !width) return;
    const svg = select(svgRef.current);
    const z = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, MAX_ZOOM])
      .extent([
        [0, 0],
        [width, height],
      ])
      .translateExtent([
        [0, 0],
        [width, height],
      ])
      .filter((e) => (e.type === "wheel" ? e.ctrlKey : !e.button))
      .on("zoom", ({ transform }: { transform: ZoomTransform }) =>
        setView(transform),
      );
    behavior.current = z;
    svg.call(z).call(z.transform, zoomIdentity);
    return () => {
      svg.interrupt().on(".zoom", null);
      behavior.current = null;
    };
  }, [height, width]);
  function adjust(factor: number) {
    const el = svgRef.current,
      z = behavior.current;
    if (el && z) {
      if (factor) select(el).call(z.scaleBy, factor);
      else select(el).call(z.transform, zoomIdentity);
    }
  }
  const base = useMemo(
    () =>
      map && width
        ? regionalProjection(active, sites, map, width, height)
        : null,
    [map, active, sites, width, height],
  );
  const locations = useMemo(
    () => (base ? locate(sites, base.projection) : []),
    [base, sites],
  );
  const markers = useMemo(
    () => placeNames(locations, view, width, height, zh, selectedId),
    [locations, view, width, height, zh, selectedId],
  );
  useEffect(() => {
    const el = svgRef.current,
      z = behavior.current;
    if (!el || !z || !selectedId) return;
    const site = locations.find((loc) =>
      loc.stories.some((s) => s.id === selectedId),
    );
    if (!site) return;
    focus(el, z, site, locations);
  }, [locations, selectedId]);
  function zoomArea(site: MapSite) {
    preview();
    if (svgRef.current && behavior.current)
      focus(svgRef.current, behavior.current, site, locations);
  }
  return (
    <div className={world.frame}>
      <div className={styles.paper} data-region={active.id}>
        <svg
          ref={svgRef}
          width="100%"
          height="100%"
          role="group"
          aria-label={active.region}
          className={styles.map}
          data-zoom={view.k}
        >
          {base && (
            <g transform={view.toString()}>
              <Ink base={base} rivers={rivers} />
            </g>
          )}
          {markers.map(
            ({ x, y, site, dense }) =>
              dense && (
                <circle
                  key={site.stories[0].id}
                  aria-hidden="true"
                  cx={x}
                  cy={y}
                  r={17}
                  fill="transparent"
                  cursor="zoom-in"
                  onClick={() => zoomArea(site)}
                />
              ),
          )}
          {markers.map(({ x, y, label, site, dense }) => {
            const { stories } = site;
            const story = stories.find((s) => s.id === highlight) ?? stories[0];
            const selected = story.id === highlight;
            const lx = label
              ? Math.max(
                  label.x - label.w / 2 + 5,
                  Math.min(x, label.x + label.w / 2 - 5),
                )
              : x;
            const ly = label
              ? Math.max(label.y - 7, Math.min(y, label.y + 7))
              : y;
            const title = stories
              .map((s) => [s.label, s.place.label].join(", "))
              .join("; ");
            const description = dense
              ? (zh ? "放大查看：" : "Zoom in around ") + title
              : title;
            function activate() {
              if (dense) zoomArea(site);
              else open(story.id, stories);
            }
            return (
              <g
                key={stories[0].id}
                role="button"
                tabIndex={0}
                aria-label={description}
                aria-pressed={selected}
                className={styles.site}
                data-place={stories[0].id}
                data-dense={dense}
                onMouseEnter={() => preview(stories[0].id)}
                onMouseLeave={() => preview()}
                onFocus={() => preview(stories[0].id)}
                onBlur={() => preview()}
                onClick={activate}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    activate();
                  }
                }}
              >
                <title>{description}</title>
                {label && (
                  <g>
                    <path
                      d={`M${x},${y}L${lx},${ly}`}
                      stroke={selected ? "#842818" : "#805930"}
                      strokeWidth={selected ? 1.1 : 0.85}
                      fill="none"
                    />
                    <rect
                      x={label.x - label.w / 2}
                      y={label.y - label.h / 2}
                      width={label.w}
                      height={label.h}
                      fill="transparent"
                    />
                    <text
                      x={label.x}
                      y={label.y}
                      fontSize={label.font}
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {label.name}
                    </text>
                  </g>
                )}
                {!dense && <circle cx={x} cy={y} r="11" fill="transparent" />}
                {selected && !dense && (
                  <circle
                    cx={x}
                    cy={y}
                    r="7.2"
                    fill="#f9e8be"
                    stroke="#842818"
                    strokeWidth="1.2"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={dense ? 3.1 : selected ? 4.8 : 4.2}
                  fill={selected ? "#811c0c" : "#942e1a"}
                  stroke="#ffefc9"
                  strokeWidth="1.2"
                />
              </g>
            );
          })}
        </svg>
        {!base && (
          <span className={styles.loading}>
            {map === null
              ? zh
                ? "地图未能载入，请从目录选读。"
                : "Map unavailable. Choose a story from the index."
              : zh
                ? "正在展开地图…"
                : "Opening the map…"}
          </span>
        )}
        <div className={styles.controls}>
          <button
            type="button"
            disabled={view.k >= MAX_ZOOM}
            aria-label={zh ? "放大" : "Zoom in"}
            onClick={() => adjust(1.6)}
          >
            +
          </button>
          <button
            type="button"
            disabled={view.k <= 1}
            aria-label={zh ? "缩小" : "Zoom out"}
            onClick={() => adjust(1 / 1.6)}
          >
            −
          </button>
          <button
            type="button"
            disabled={view.k <= 1}
            aria-label={zh ? "查看全图" : "Fit region"}
            onClick={() => adjust(0)}
          >
            <svg
              viewBox="0 0 20 20"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.55"
              aria-hidden="true"
            >
              <path d="M2 7V2H7 M13 2H18V7 M18 13V18H13 M7 18H2V13" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
