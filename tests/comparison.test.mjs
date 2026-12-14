import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { comparisonSelection, comparisonStep, sharedTags, stageHeading } from "../src/lib/comparison.ts";

const topic = JSON.parse(
  readFileSync(new URL("../data/comparisons/flood.json", import.meta.url)),
);
const root = new URL("../data/entries/", import.meta.url);
const entries = new Set(
  readdirSync(root).flatMap((dir) =>
    readdirSync(new URL(dir + "/", root))
      .filter((file) => file.endsWith(".json"))
      .map((file) => file.slice(0, -5)),
  ),
);

test("every comparison event has a unique stable ID, a valid source and bilingual evidence", () => {
  const ids = new Set();
  const directory = new URL("../data/comparisons/", import.meta.url);
  for (const file of readdirSync(directory).filter((file) =>
    file.endsWith(".json"),
  )) {
    const comparison = JSON.parse(readFileSync(new URL(file, directory)));
    for (const source of comparison.sources)
      assert.equal(new URL(source.url).protocol, "https:");
    for (const story of comparison.stories) {
      assert.ok(story.entries.every((id) => entries.has(id)));
      assert.deepEqual(
        story.events.map((event) => event.step).sort(),
        comparison.steps.map((step) => step.id).sort(),
      );
      for (const event of story.events) {
        assert.ok(!ids.has(event.id), event.id);
        ids.add(event.id);
        assert.ok(
          comparison.sources.some((source) => source.id === event.source),
        );
        assert.ok(
          event.tags.every((tag) =>
            comparison.tags.some((item) => item.id === tag),
          ),
        );
        for (const field of ["title", "text", "locator"]) {
          assert.ok(event[field].zh.trim());
          assert.ok(event[field].en.trim());
        }
        if (event.status === "not-stated") assert.equal(event.tags.length, 0);
      }
    }
  }
});

test("four bilingual ages cover every stage exactly once in reading order and preserve deep links", () => {
  const defaults = { flood: "recede", renewal: "ending", "sunken-worlds": "world" };
  for (const [id, start] of Object.entries(defaults)) {
    const comparison = JSON.parse(
      readFileSync(new URL(`../data/comparisons/${id}.json`, import.meta.url)),
    );
    assert.equal(comparison.ages.length, 4, id);
    for (const age of comparison.ages) {
      assert.ok(age.title.zh.trim() && age.title.en.trim(), id);
      assert.ok(age.steps.length > 0, id);
    }
    const steps = comparison.ages.flatMap((age) => age.steps);
    assert.equal(new Set(steps).size, steps.length, id);
    assert.deepEqual(steps, comparison.steps.map((step) => step.id), id);
    for (const [index, step] of steps.entries()) {
      assert.equal(comparisonStep(comparison, step), index, step);
    }
    assert.equal(steps[comparisonStep(comparison, null)], start, id);
    assert.equal(steps[comparisonStep(comparison, "unknown")], start, id);
  }
});

test("untrusted URL selections cannot create duplicate, missing or singleton columns", () => {
  assert.deepEqual(comparisonSelection(topic, "noah,noah,yu,unknown"), [
    "noah",
    "yu",
  ]);
  assert.equal(comparisonSelection(topic, "unknown").length, 4);
  assert.equal(comparisonSelection(topic, "noah").length, 4);
});

test("guided comparisons keep valid deep links and open on a specific parallel", () => {
  assert.equal(topic.steps[comparisonStep(topic, "refuge")].id, "refuge");
  assert.equal(topic.steps[comparisonStep(topic, null)].id, "recede");
  assert.equal(topic.steps[comparisonStep(topic, "unknown")].id, "recede");
  const renewal = JSON.parse(
    readFileSync(new URL("../data/comparisons/renewal.json", import.meta.url)),
  );
  assert.equal(renewal.steps[comparisonStep(renewal, "recede")].id, "ending");
  for (const comparison of [topic, renewal]) {
    for (const step of comparison.steps) {
      assert.ok(step.parallel.zh.trim() && step.parallel.en.trim());
      assert.ok(sharedTags(comparison.stories, step.id).size > 0);
    }
  }
  assert.deepEqual([...sharedTags(renewal.stories, "return")], ["rising"]);
});

test("shared detail highlights follow the selected stories and the current stage", () => {
  const boatStories = topic.stories.filter((story) =>
    ["utnapishtim", "noah"].includes(story.id),
  );
  assert.ok(sharedTags(boatStories, "recede").has("birds"));
  const noahAndYu = topic.stories.filter((story) =>
    ["noah", "yu"].includes(story.id),
  );
  assert.ok(!sharedTags(noahAndYu, "refuge").has("vessel"));
  assert.ok(sharedTags(noahAndYu, "renewal").has("people"));
});

test("landfall asks about birds only when both bird accounts are present", () => {
  const step = topic.steps.find((s) => s.id === "recede");
  for (const locale of ["en", "zh"]) {
    for (let mask = 0; mask < 1 << topic.stories.length; mask++) {
      const stories = topic.stories.filter((_, i) => mask & (1 << i));
      if (stories.length < 2) continue;
      const ids = stories.map((story) => story.id);
      const { question, lead } = stageHeading(topic, step, stories, locale);
      assert.equal(
        question === step.question[locale],
        ids.includes("utnapishtim") && ids.includes("noah"),
      );
      assert.ok(lead.trim());
      if (ids.length === 2 && ids.includes("yu")) {
        assert.match(lead, locale === "en" ? /Yu/ : /禹/);
      }
    }
  }
});

test("comparison alignment leaves Yu's opening disaster and unstated cause intact", () => {
  const story = topic.stories.find((story) => story.id === "yu");
  const narrated = story.events.filter((event) => event.status === "attested");
  assert.equal(narrated[0].step, "deluge");
  assert.equal(
    story.events.find((event) => event.step === "cause").status,
    "not-stated",
  );
  assert.ok(!story.events.some((event) => event.tags.includes("vessel")));
});

test("sunken-world comparison preserves Atlantis’s unstated survival and shares only the sinking motif", () => {
  const sunken = JSON.parse(
    readFileSync(
      new URL("../data/comparisons/sunken-worlds.json", import.meta.url),
    ),
  );
  const atlantis = sunken.stories.find((story) => story.id === "atlantis");
  assert.equal(
    atlantis.events.find((event) => event.step === "survival").status,
    "not-stated",
  );
  assert.deepEqual([...sharedTags(sunken.stories, "loss")], ["engulfed"]);
  assert.equal(sharedTags(sunken.stories, "after").size, 0);
});
