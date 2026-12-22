# BEFORE I FALL

A toon-shaded 3D climbing and parkour adventure built as a game project on **NexusEngine 0.0.5**.

This repository is the authoritative game project. NexusEngine remains an external, pinned dependency; no engine source or GitHub Actions workflows are modified here.

## Current delivery

The first commit establishes the native game-factory architecture, seven scene definitions, a reproducible SceneProject generator, the configured-scene runtime host, and validation scripts. The previous standalone browser prototype is retained as a design reference only; it is not the authoritative runtime.

## Requirements

- Node.js 20+
- npm
- NexusEngine 0.0.5 (pinned Git dependency)
- Three.js 0.186.1

## Bootstrap

```bash
npm install
npm run factory:build
npm run validate
npm run dev
```

## Game architecture

- `factory/before-i-fall.nexus`: campaign producer and scene dependency graph.
- `factory/scenes/*.nexus`: seven independently authored scene recipes.
- `src/factory/build-project.mjs`: builds a native `nexusengine.studio-project/2` Authoring Project with SceneProject APIs.
- `src/runtime/`: browser host and game-specific parkour extension boundary.
- `src/game/`: grip climbing, rewards, enemies, progression and campaign state.
- `tests/`: factory, scene, movement and campaign contract tests.

## Important engine boundary

NexusEngine 0.0.5's Configured Scene Runtime provides authored-scene play, player locomotion, contact, checkpoints, collectibles, finish state, pause/reset and snapshots. It does **not** provide a complete climbing controller, grapple, combat AI or campaign scene manager. Those are game-owned systems in this repository and must not be represented as built-in engine features.

The initial implementation uses the real Engine SceneProject and Configured Scene Runtime APIs. Native import, browser GPU rendering and full parkour acceptance are gated by the validation report; they are not assumed to pass merely because the project generator succeeds.

## Controls

WASD move · Space jump · F grip/climb · Shift sprint · Q dash · E grapple · mouse look · Escape pause.

## Delivery policy

No NexusEngine repository changes, no GitHub Actions changes, and no public deployment are part of this repository bootstrap.
