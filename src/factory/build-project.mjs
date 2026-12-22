import { mkdir, writeFile, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { SceneProject, newBinding } from "nexusengine/kits/simulation/configured-scene-runtime/project";
import { assembleSceneAssets } from "./scene-assets.js";

const manifest = JSON.parse(await readFile("factory/before-i-fall.nexus", "utf8"));
const p = new SceneProject();
p.create("BEFORE I FALL");
const packets = {};
const sceneStats = {};

const primitiveMeshes = new Map();
function object(type, name, pos, scale, binding = {}, material = "slate") {
  let id;
  if (primitiveMeshes.has(type)) {
    // Reuse one authored primitive mesh document for repeated instances.
    id = p.addObject("asset", primitiveMeshes.get(type), {
      name,
      material,
      binding: { ...newBinding(), ...binding }
    });
  } else {
    id = p.addObject(type, null, {
      name,
      material,
      binding: { ...newBinding(), ...binding }
    });
    const node = p.nodes().find((item) => item.id === id);
    if (node?.meshId) primitiveMeshes.set(type, node.meshId);
  }
  p.editNode(id, {
    transform: {
      translation: pos,
      rotation: [0, 0, 0, 1],
      scale
    }
  });
  return id;
}

for (let i = 0; i < manifest.campaign.length; i++) {
  const scene = manifest.campaign[i];
  if (i) p.addScene(scene.name);
  const sid = p.sceneId;
  primitiveMeshes.clear();

  // Compose actual named 3D environment assets from the scene's production brief.
  assembleSceneAssets({ p, object, scene, sceneIndex: i });

  const player = object(
    "sphere", "Player",
    [0, 1.5, 12], [0.45, 0.9, 0.45],
    { player: true, identity: true, character: true }, "blue"
  );

  const camera = p.addObject("camera", null, { name: "Third-person follow camera" });
  p.editNode(camera, {
    transform: {
      translation: [9, 9, 18],
      rotation: [0, 0, 0, 1],
      scale: [1, 1, 1]
    }
  });
  p.editNode(camera, {}, { ...newBinding(), camera: true, fov: 62 });

  const shardCount = scene.id === "valley" ? 8 : 10;
  for (let n = 0; n < shardCount; n++) {
    object(
      "sphere", `Sky shard ${n + 1}`,
      [-5 + (n % 5) * 2.5, 4 + Math.floor(n / 5) * 4, -8 - Math.floor(n / 5) * 8],
      [0.24, 0.24, 0.24],
      { collectible: true, points: 10 },
      "blue"
    );
  }

  // Scene exit is placed beyond the landmark, on the intended ascent line.
  object("box", "Scene exit", [0, 27, -69], [2.2, 3.2, 2.2], {
    finish: true,
    collider: true
  }, "blue");

  p.updateMeta((m) => {
    const target = m.scenes.find((s) => s.id === sid);
    if (target) target.name = scene.name;
    m.settings[sid] = {
      seconds: 600,
      goal: 1,
      mode: "proximity",
      bounds: 100,
      rolling: true,
      jumping: true,
      gravity: 18,
      jumpSpeed: 8,
      killY: -32,
      followCamera: true
    };
    m.world = { id: "before-i-fall-world", name: "Before I Fall" };
  });

  const nodes = p.nodes(sid);
  sceneStats[scene.id] = {
    name: scene.name,
    authoredMeshObjects: nodes.filter((node) => node.meshId).length,
    gameplayBindings: Object.keys(p.meta.bindings[sid] ?? {}).length,
    player: Boolean(p.meta.bindings[sid]?.[player]?.player)
  };
  packets[scene.id] = { ...scene, engineData: p.gameData(sid) };
}

const validation = p.validate();
if (validation.errors) throw new Error(JSON.stringify(validation));

await mkdir("build", { recursive: true });
await mkdir("public", { recursive: true });
await writeFile(
  resolve("build/before-i-fall.studio-project.nexus"),
  JSON.stringify(p.snapshot(), null, 2)
);
await writeFile("public/campaign-scenes.json", JSON.stringify(packets));
await writeFile("public/campaign-manifest.json", JSON.stringify(manifest));
await writeFile("public/asset-build-report.json", JSON.stringify({
  engine: "NexusEngine 0.0.5",
  projectSchema: p.snapshot().schema,
  scenes: sceneStats,
  totalAuthoredMeshObjects: Object.values(sceneStats).reduce((sum, item) => sum + item.authoredMeshObjects, 0),
  note: "These are native editable Nexus primitive assemblies. They are detailed scene blockout assets, not Blender hero-quality final art."
}, null, 2));
console.log("Native Nexus Authoring Project generated", p.snapshot().schema, p.meta.scenes.length, "scenes", sceneStats);
