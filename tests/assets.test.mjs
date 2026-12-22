import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const factory = JSON.parse(await readFile("factory/before-i-fall-assets.nexus", "utf8"));
const campaign = JSON.parse(await readFile("factory/before-i-fall.nexus", "utf8"));

test("asset factory targets the pinned NexusEngine project format", () => {
  assert.equal(factory.kind, "producer");
  assert.equal(factory.engine.version, "0.0.5");
  assert.equal(factory.engine.projectFormat, "nexusengine.studio-project/2");
  assert.equal(factory.regions.length, 7);
});

test("every campaign scene has a matching regional asset inventory", () => {
  assert.deepEqual(
    factory.regions.map((region) => region.id),
    campaign.campaign.map((scene) => scene.id)
  );
  for (const region of factory.regions) {
    assert.ok(region.assets.length >= 9, `${region.id} has too few authored asset families`);
    assert.ok(region.assets.every((asset) => typeof asset === "string" && asset.length > 4));
  }
});

test("asset acceptance requires source, LOD, collision and actual evidence", () => {
  assert.ok(factory.assetStandard.requiredRepresentations.includes("hero LOD0"));
  assert.ok(factory.assetStandard.requiredRepresentations.includes("collision"));
  assert.ok(factory.assetStandard.requiredEvidence.includes("native source reopen"));
  assert.ok(factory.assetStandard.requiredEvidence.includes("multiview renders"));
  assert.match(factory.assetStandard.rule, /Do not mark a primitive assembly as final hero art/);
});

test("producer operations are dependency ordered", () => {
  const completed = new Set();
  for (const step of factory.steps) {
    assert.ok(step.after.every((dependency) => completed.has(dependency)), step.id);
    completed.add(step.id);
  }
});
