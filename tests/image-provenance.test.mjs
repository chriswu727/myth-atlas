import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { galleryPlates, isEditorialImage } from "../src/lib/image-provenance.ts";

function entry(path) {
  const url = new URL(`../data/entries/${path}.json`, import.meta.url);
  return JSON.parse(readFileSync(url));
}

test("a Creative Commons license does not turn a generated illustration into a reference", () => {
  for (const id of ["cthulhu/cthulhu", "scp/scp-049"]) {
    const record = entry(id);
    const [plate] = galleryPlates(record, "en");
    assert.equal(isEditorialImage(record.image), true);
    assert.equal(plate.label, "AI-generated illustration");
    assert.equal(plate.sourceUrl, undefined);
    assert.equal(plate.credit, `${record.image.artist} · ${record.image.license}`);
  }
});

test("the SCP-173 editorial graphic has no AI attribution or circular source link", () => {
  const [plate] = galleryPlates(entry("scp/scp-173"), "zh");
  assert.equal(plate.label, "原创图版");
  assert.equal(plate.credit, "Myth Atlas editorial · CC BY-SA 3.0");
  assert.equal(plate.sourceUrl, undefined);
});

test("two modern illustrations have distinct choices in both languages", () => {
  const record = entry("shanhaijing/di-jun");
  for (const [locale, cover, other, label] of [
    ["zh", "封面插画", "另一幅插画", "AI 生成插画"],
    ["en", "Cover illustration", "Alternate illustration", "AI-generated illustration"],
  ]) {
    const plates = galleryPlates(record, locale);
    assert.deepEqual(plates.map((p) => p.choice), [cover, other]);
    assert.ok(plates.every((p) => p.label === label && !p.sourceUrl));
  }
});

test("a sourced image retains its external link alongside an editorial cover", () => {
  const record = entry("shanhaijing/jiu-wei-hu");
  const [cover, source] = galleryPlates(record, "zh");
  assert.equal(cover.editorial, true);
  assert.equal(source.choice, "资料图");
  assert.equal(source.sourceUrl, record.image.sourceUrl);
  assert.equal(isEditorialImage(record.image), false);
});
