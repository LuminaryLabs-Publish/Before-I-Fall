# BEFORE I FALL

A toon-shaded third-person climbing adventure built as a game project on NexusEngine 0.0.5.

## Repository contract
This is the authoritative game repository. NexusEngine is an external pinned dependency. Game-specific mechanics and content live here; no engine source is copied or modified.

## Bootstrap
Requires Node.js 20+.

```bash
npm install
npm run factory:build
npm run validate
npm run dev
```

## Architecture
- `factory/before-i-fall.nexus`: campaign factory and seven-scene graph.
- `factory/scenes/*.nexus`: scene-specific design and traversal contracts.
- `src/factory/build-project.mjs`: creates a native `nexusengine.studio-project/2` project through `SceneProject`.
- `src/runtime/campaign-host.js`: loads scene game-data through the Configured Scene Runtime browser host.
- `src/game/`: game-owned grip, encounter and progression systems.
- `tests/`: factory-contract and game-system tests.

## Engine boundary
NexusEngine 0.0.5 supplies SceneProject, composition resolution, player locomotion, world contact, checkpoint/collectible/finish progression and the Configured Scene Runtime. It is not a complete parkour preset. Grip climbing, ledge resting, wall-running, grapple, combat, enemy AI, boss behavior and campaign transitions are game-owned systems.

The first delivery establishes the native project/factory and engine-backed scene runtime. Full physical traversal, GPU browser rendering and human gameplay acceptance remain qualification gates; they are not claimed as passed.

## Controls
WASD move · Space jump · Escape pause. Parkour-specific controls are declared by the game contract and are being integrated as game-owned extensions.

No NexusEngine repository writes, GitHub Actions changes or public deployment are included.
