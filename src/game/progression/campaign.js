export function createCampaign(scenes, storage = globalThis.localStorage) {
  const key = "before-i-fall-campaign-v1";
  const sceneIds = new Set(scenes.map((scene) => scene.id));
  const initialState = () => ({
    unlocked: [scenes[0]?.id].filter(Boolean),
    completed: [],
    score: 0,
    shards: 0,
    checkpoint: null
  });

  let save = initialState();
  try {
    const stored = JSON.parse(storage?.getItem(key) || "null");
    if (stored && typeof stored === "object") {
      save = {
        ...save,
        ...stored,
        unlocked: Array.isArray(stored.unlocked)
          ? stored.unlocked.filter((id) => sceneIds.has(id))
          : save.unlocked,
        completed: Array.isArray(stored.completed)
          ? stored.completed.filter((id) => sceneIds.has(id))
          : [],
        score: Number.isFinite(stored.score) ? stored.score : 0,
        shards: Number.isFinite(stored.shards) ? stored.shards : 0
      };
      if (scenes.length && !save.unlocked.length) {
        save.unlocked = [scenes[0].id];
      }
    }
  } catch {
    save = initialState();
  }

  const persist = () => storage?.setItem(key, JSON.stringify(save));

  return {
    get state() {
      return structuredClone(save);
    },

    // Select the first unlocked scene the player has not completed.
    // If the campaign is finished, keep the final scene selected.
    current() {
      return scenes.find(
        (scene) =>
          save.unlocked.includes(scene.id) &&
          !save.completed.includes(scene.id)
      ) || scenes.at(-1);
    },

    complete(id, reward = {}) {
      const index = scenes.findIndex((scene) => scene.id === id);
      if (index < 0) {
        throw new RangeError(`Unknown campaign scene: ${id}`);
      }

      const alreadyCompleted = save.completed.includes(id);
      const next = scenes[index + 1];

      if (!alreadyCompleted) {
        save.completed.push(id);
        if (next && !save.unlocked.includes(next.id)) {
          save.unlocked.push(next.id);
        }
        save.score += Number.isFinite(reward.score) ? reward.score : 0;
        save.shards += Number.isFinite(reward.shards) ? reward.shards : 0;
        persist();
      }

      return next || null;
    },

    checkpoint(sceneId, id) {
      if (!sceneIds.has(sceneId)) {
        throw new RangeError(`Unknown checkpoint scene: ${sceneId}`);
      }
      save.checkpoint = { sceneId, id };
      persist();
    },

    reset() {
      save = initialState();
      storage?.removeItem(key);
    }
  };
}
