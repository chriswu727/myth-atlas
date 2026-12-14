import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { worlds, present, sources } = JSON.parse(
  readFileSync(new URL("../data/five-suns.json", import.meta.url)),
);

function bilingual(record, keys) {
  for (const key of keys) {
    for (const lang of ["en", "zh"]) {
      assert.ok(record[key][lang].trim(), key + "." + lang);
    }
  }
}

test("the four quadrants match the woodcut and the 1558 sequence", () => {
  assert.deepEqual(
    worlds.map((w) => [w.id, w.endingId, w.years]),
    [
      ["jaguar", "jaguars", 676],
      ["wind", "hurricane", 364],
      ["rain", "fire", 312],
      ["water", "flood", 676],
    ],
  );
  bilingual(present, ["name", "description", "note"]);
});

const ages = JSON.parse(
  readFileSync(new URL("../data/wheel-ages.json", import.meta.url)),
);

function checkComparison(question, rows) {
  bilingual({ question }, ["question"]);
  assert.ok(rows.length >= 3);
  for (const lang of ["zh", "en"]) {
    assert.equal(new Set(rows.map((row) => row.name[lang])).size, rows.length);
  }
  for (const row of rows) {
    bilingual(row, ["name", "title", "text", "source"]);
    assert.equal(new URL(row.url).protocol, "https:");
  }
}

test("each age, ending and the center compare distinct traditions with bilingual sources", () => {
  for (const id of [...worlds.map((world) => world.id), "movement"]) {
    checkComparison(ages[id].question, ages[id].rows);
  }
  for (const world of worlds) {
    bilingual(world, ["name", "description", "ending", "event"]);
    checkComparison(world.question, world.echoes);
    assert.notEqual(ages[world.id].question.en, world.question.en);
  }
  assert.ok(sources.length);
  for (const source of sources) {
    bilingual(source, ["title"]);
    assert.equal(new URL(source.url).protocol, "https:");
  }
});

test("the flood opens with four shelters and keeps the bird stories separate", () => {
  const flood = worlds.find((world) => world.endingId === "flood");
  assert.deepEqual(
    flood.echoes.map((row) => row.name.en),
    ["Nahua", "Hopi", "Mesopotamia", "Hebrew Bible"],
  );
  checkComparison(flood.followUp.question, flood.followUp.rows);
  assert.equal(flood.followUp.rows.length, 3);
});
