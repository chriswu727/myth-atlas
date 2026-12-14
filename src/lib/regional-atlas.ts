import {
  geoAzimuthalEquidistant,
  geoGraticule,
  geoPath,
  type GeoProjection,
} from "d3-geo";
import type { FeatureCollection, MultiLineString, MultiPoint } from "geojson";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import type { MapPin, MapTradition } from "@/components/WorldMap";

export type BaseMap = ReturnType<typeof decode>;
export type Rivers = FeatureCollection<
  MultiLineString,
  { scalerank: number; name: string }
>;

export function decode(data: Topology) {
  const countries = data.objects.countries;
  if (countries.type !== "GeometryCollection")
    throw new Error("Invalid country geometry");
  return {
    countries: feature(data, countries),
    land: feature(data, data.objects.land),
  };
}

export type Site = MapPin & { place: NonNullable<MapPin["place"]> };
export const hasSite = (story: MapPin): story is Site => !!story.place;
type Point = [number, number];

// A world-spanning modern border is a poor frame for a local tradition.
const windows: Record<string, [number, number, number, number]> = {
  norse: [-24, 54, 32, 71],
  slavic: [12, 41, 43, 60],
  "native-american": [-136, 29, -68, 60],
  inuit: [-115, 57, -29, 77],
  guarani: [-64, -31, -50, -19],
  maya: [-93, 13, -83, 22],
  polynesian: [163, -47, -137, 22],
  "american-folklore": [-125, 25, -65, 50],
  japanese: [129, 31, 146, 45],
  kaidan: [129, 31, 146, 45],
  shanhaijing: [74, 19, 135, 53],
  cthulhu: [-80, 40, -67, 45],
};

export function regionalProjection(
  active: MapTradition,
  sites: Site[],
  map: BaseMap,
  width: number,
  height: number,
) {
  const center = active.anchor ?? sites[0].place;
  const projection = geoAzimuthalEquidistant()
    .rotate([-center.lon, -center.lat])
    .clipAngle(150);
  const countries = map.countries.features.filter((f) =>
    active.countries.includes(Number(f.id)),
  );
  const points: MultiPoint = {
    type: "MultiPoint",
    coordinates: sites.map((s) => [s.place.lon, s.place.lat]),
  };
  const bounds = windows[active.id];
  if (bounds) {
    const [w, s, e, n] = bounds;
    points.coordinates.push([w, s], [w, n], [e, s], [e, n]);
  }
  const padding = width < 510 ? 18 : 38;
  const fit = (right: number) =>
    projection.fitExtent(
      [
        [padding, padding],
        [width - right, height - padding],
      ],
      {
        type: "GeometryCollection",
        geometries: bounds
          ? [points]
          : [points, ...countries.map((f) => f.geometry)],
      },
    );
  fit(padding);
  if (
    sites.some(({ place }) => {
      const p = projection([place.lon, place.lat]);
      return p && p[0] > width - 64 && p[1] < 145;
    })
  )
    fit(66);
  projection.clipExtent([
    [-8, -8],
    [width + 8, height + 8],
  ]);
  const path = geoPath(projection).digits(1);
  const gridStep =
    projection.scale() > 2000 ? 2 : projection.scale() > 800 ? 5 : 10;
  return {
    projection,
    path,
    grid: path(geoGraticule().step([gridStep, gridStep])()),
    countries: path(map.countries),
    coast: path(map.land),
    focus: path({ type: "FeatureCollection", features: countries }),
  };
}

export const MAX_ZOOM = 8;
const DETAIL_GAP = 16;
type Location = { x: number; y: number; stories: Site[] };
export type MapSite = Location & { gap: number };
type View = { k: number; x: number; y: number };
const crowded = (site: MapSite, k: number) => site.gap * k < DETAIL_GAP;
const behindControls = (x: number, y: number, width: number) =>
  x > width - 51 && y < 122;
const distance = (a: Location, b: Location) => Math.hypot(a.x - b.x, a.y - b.y);
type Box = { x: number; y: number; w: number; h: number };
const overlaps = (a: Box, b: Box) =>
  Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;
const directions: Record<string, Point> = {
  nuwa: [1, -0.42],
  "da-yu": [1, 0.12],
  chiyou: [1, -0.9],
  fuxi: [-1, 0],
  huangdi: [-0.6, -1],
  kunlun: [-0.2, -1],
  xiwangmu: [-1, 0.8],
  zhurong: [-0.9, 0.6],
  yandi: [1, 0.65],
};

export function locate(sites: Site[], project: GeoProjection) {
  const result: Location[] = [];
  for (const story of sites) {
    const p = project([story.place.lon, story.place.lat]);
    if (!p) continue;
    const site = { x: p[0], y: p[1], stories: [story] };
    // Only share a marker when even maximum zoom cannot separate the sites.
    const match = result.find(
      (loc) => distance(loc, site) * MAX_ZOOM < DETAIL_GAP,
    );
    if (match) match.stories.push(story);
    else result.push(site);
  }
  return result.map((site) => ({
    ...site,
    gap: Math.min(
      ...result.map((s) => (s === site ? Infinity : distance(s, site))),
    ),
  }));
}

export function focusSite(
  site: MapSite,
  locations: MapSite[],
  view: View,
  width: number,
  height: number,
) {
  const x = site.x * view.k + view.x,
    y = site.y * view.k + view.y;
  const area = new Set([site]);
  if (crowded(site, view.k)) {
    for (const point of area)
      for (const other of locations)
        if (distance(point, other) * view.k < DETAIL_GAP) area.add(other);
  } else if (
    x >= 12 &&
    x <= width - 12 &&
    y >= 12 &&
    y <= height - 12 &&
    !behindControls(x, y, width)
  )
    return null;

  const points = [...area];
  const gap = Math.min(...points.map((p) => p.gap));
  const k = area.size > 1 ? Math.min(MAX_ZOOM, 40 / gap) : view.k;
  const mean = (key: "x" | "y") =>
    points.reduce((sum, p) => sum + p[key], 0) / points.length;
  const center = (value: number, size: number) =>
    Math.min(0, Math.max(size * (1 - k), size / 2 - value * k));
  return { k, x: center(mean("x"), width), y: center(mean("y"), height) };
}

const shortNames: Record<string, string> = {
  xiwangmu: "Xiwangmu",
  huangdi: "Huangdi",
  yandi: "Yandi",
};

export function placeNames(
  locations: MapSite[],
  view: View,
  width: number,
  height: number,
  zh: boolean,
  selectedId?: string,
) {
  const compact = width < 620;
  const markers = locations
    .map((site) => ({
      site,
      x: site.x * view.k + view.x,
      y: site.y * view.k + view.y,
      dense: crowded(site, view.k),
    }))
    .filter(
      ({ x, y }) =>
        x >= 0 &&
        y >= 0 &&
        x <= width &&
        y <= height &&
        !behindControls(x, y, width),
    );
  const obstacles: Box[] = markers.map(({ x, y, dense }) => ({
    x,
    y,
    w: dense ? 16 : 22,
    h: dense ? 16 : 22,
  }));
  obstacles.push({ x: width - 28, y: 72, w: 54, h: 144 });
  const choices = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8];
  return markers.map((loc) => {
    const { x, y, site } = loc;
    if (loc.dense) return { ...loc, label: null };
    const first =
      site.stories.find((story) => story.id === selectedId) ?? site.stories[0];
    const short = zh ? first.label : (shortNames[first.id] ?? first.label);
    const name =
      short.length > 24 && compact ? short.slice(0, 21) + "…" : short;
    const font = compact ? 14 : 17;
    const w = Math.min(
      width * 0.45,
      Math.ceil(
        [...name].reduce(
          (sum, c) =>
            sum +
            (/[^\x00-\xff]/.test(c)
              ? 1
              : /[ilI .’,'-]/.test(c)
                ? 0.3
                : /[MWQm]/.test(c)
                  ? 0.88
                  : /[A-Z]/.test(c)
                    ? 0.7
                    : 0.5),
          0,
        ) * font,
      ) + 10,
    );
    const h = compact ? 28 : 31;
    const [u, v] = directions[first.id] ?? [
      x < width * 0.5 ? -1 : 1,
      (y / height - 0.5) * 2,
    ];
    const angle = Math.atan2(v, u);
    for (
      let r = compact ? 18 : 22;
      r < Math.max(width, height) * 0.52;
      r += 12
    ) {
      for (const step of choices) {
        const a = angle + (step * Math.PI) / 8;
        const c = Math.cos(a),
          s = Math.sin(a);
        const tx =
          x + c * r + (Math.abs(c) < 0.3 ? 0 : Math.sign(c) * (w / 2 - 3));
        const ty = y + s * r + (Math.abs(s) > 0.65 ? Math.sign(s) * 7 : 0);
        if (
          tx - w / 2 < 4 ||
          tx + w / 2 > width - 4 ||
          ty - h / 2 < 3 ||
          ty + h / 2 > height - 3
        )
          continue;
        const box = { x: tx, y: ty, w, h };
        if (obstacles.some((b) => overlaps(b, box))) continue;
        obstacles.push(box);
        return { ...loc, label: { name, ...box, font } };
      }
    }
    return { ...loc, label: null };
  });
}
