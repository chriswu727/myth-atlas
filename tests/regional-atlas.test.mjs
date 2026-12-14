import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  decode,
  focusSite,
  locate,
  placeNames,
  regionalProjection,
} from "../src/lib/regional-atlas.ts";
import world from "world-atlas/countries-50m.json" with { type: "json" };

const read = (path) =>
  JSON.parse(readFileSync(new URL("../data/" + path, import.meta.url)));
const china = read("traditions.json").find((t) => t.id === "chinese");
const sites = [
  "nuwa",
  "da-yu",
  "kunlun",
  "xiwangmu",
  "fuxi",
  "chiyou",
  "huangdi",
  "yandi",
  "zhurong",
].map((id) => {
  const entry = read(`entries/chinese/${id}.json`);
  return { id, label: entry.name.en, place: entry.geo };
});
const worldMap = decode(world);
const fit = { x: 0, y: 0, k: 1 };

test("the regional map ships its river geometry before prebuild", () => {
  const rivers = JSON.parse(
    readFileSync(new URL("../public/map/rivers.json", import.meta.url), "utf8"),
  );
  assert.equal(rivers.type, "FeatureCollection");
  for (const name of ["Yangtze", "Yellow"]) {
    const river = rivers.features.find((f) => f.properties.name === name);
    assert.ok(river?.geometry.coordinates.length, name);
  }
});

test("the overview preserves individual dots and only withholds crowded labels", () => {
  for (const [w, h] of [
    [276, 318],
    [342, 318],
    [920, 565],
  ]) {
    const { projection } = regionalProjection(china, sites, worldMap, w, h);
    const locations = locate(sites, projection);
    const markers = placeNames(locations, fit, w, h, false);
    assert.equal(markers.length, sites.length);
    assert.equal(markers.filter((m) => m.label).length, w < 400 ? 4 : 9);
    for (const marker of markers) {
      assert.doesNotMatch(marker.label?.name ?? "", /\+\d/);
      assert.equal(marker.dense, !marker.label);
    }
    if (w > 400) continue;
    for (const group of [
      ["xiwangmu", "fuxi", "huangdi"],
      ["yandi", "zhurong"],
    ]) {
      const targets = group.map((id) => {
        const site = locations.find((s) => s.stories[0].id === id);
        return focusSite(site, locations, fit, w, h);
      });
      const view = targets[0];
      assert.ok(view.k > 1);
      for (const target of targets) {
        for (const key of ["x", "y", "k"])
          assert.ok(Math.abs(target[key] - view[key]) < 1e-6);
      }
      const detail = placeNames(locations, view, w, h, false);
      for (const id of group) {
        const marker = detail.find((m) => m.site.stories[0].id === id);
        assert.ok(marker.label);
        assert.equal(focusSite(marker.site, locations, view, w, h), null);
      }
    }
  }
});

test("stories sharing a site stay selectable together instead of zooming forever", () => {
  const stories = [sites[0], { ...sites[0], id: "another" }];
  const locations = locate(stories, () => [100, 100]);
  assert.equal(locations.length, 1);
  assert.deepEqual(locations[0].stories, stories);
  assert.equal(focusSite(locations[0], locations, fit, 342, 318), null);
  assert.equal(
    placeNames(locations, fit, 342, 318, false)[0].label.name,
    sites[0].label,
  );
});
