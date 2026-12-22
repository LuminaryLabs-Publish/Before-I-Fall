import test from "node:test";
import assert from "node:assert/strict";
import { createCampaign } from "../src/game/progression/campaign.js";

function createStore(initial = null) {
  return {
    value: initial,
    getItem() { return this.value; },
    setItem(_key, value) { this.value = value; },
    removeItem() { this.value = null; }
  };
}

const scenes = [{ id: "valley" }, { id: "watch" }, { id: "cliffs" }];

test("campaign selects the next unlocked, incomplete scene", () => {
  const store = createStore();
  const campaign = createCampaign(scenes, store);

  assert.equal(campaign.current().id, "valley");
  campaign.complete("valley");
  assert.deepEqual(campaign.state.unlocked, ["valley", "watch"]);
  assert.deepEqual(campaign.state.completed, ["valley"]);
  assert.equal(campaign.current().id, "watch");

  campaign.complete("watch");
  assert.equal(campaign.current().id, "cliffs");
});

test("completion rewards are only granted once", () => {
  const campaign = createCampaign(scenes, createStore());
  campaign.complete("valley", { score: 100, shards: 3 });
  campaign.complete("valley", { score: 100, shards: 3 });

  assert.equal(campaign.state.score, 100);
  assert.equal(campaign.state.shards, 3);
  assert.deepEqual(campaign.state.completed, ["valley"]);
});

test("campaign progress restores from storage", () => {
  const store = createStore();
  const campaign = createCampaign(scenes, store);
  campaign.complete("valley", { score: 250, shards: 4 });
  campaign.checkpoint("watch", "upper-ledge");

  const restored = createCampaign(scenes, store);
  assert.equal(restored.current().id, "watch");
  assert.equal(restored.state.score, 250);
  assert.equal(restored.state.shards, 4);
  assert.deepEqual(restored.state.checkpoint, {
    sceneId: "watch",
    id: "upper-ledge"
  });
});

test("reset returns the campaign to the valley", () => {
  const store = createStore();
  const campaign = createCampaign(scenes, store);
  campaign.complete("valley", { score: 50, shards: 1 });
  campaign.reset();

  assert.equal(campaign.current().id, "valley");
  assert.deepEqual(campaign.state.completed, []);
  assert.equal(campaign.state.score, 0);
  assert.equal(campaign.state.shards, 0);
  assert.equal(store.value, null);
});

test("unknown scene completion is rejected without changing progress", () => {
  const campaign = createCampaign(scenes, createStore());
  assert.throws(() => campaign.complete("not-a-scene"), /Unknown campaign scene/);
  assert.deepEqual(campaign.state.completed, []);
});
