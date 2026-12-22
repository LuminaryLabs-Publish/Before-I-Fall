# Architecture

Factory -> SceneProject -> Configured Scene Runtime -> Three.js browser host.

Engine-owned: project documents, composition, player authority, action locomotion, world contact, checkpoints, collection, finish state, pause/reset/snapshots.

Game-owned: grip climbing, ledge rest/recovery, wall-running, wall-jumping, grapple, combat, enemy AI, boss, persistent campaign and scene transitions.

The first native bootstrap is a foundation, not proof of full parkour integration. The previous standalone WebGL prototype is reference-only and is not the authoritative runtime.
