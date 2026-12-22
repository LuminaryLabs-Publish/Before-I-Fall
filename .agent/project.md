# Project contract

- Game: BEFORE I FALL, third-person climbing adventure.
- Engine: NexusEngine 0.0.5, pinned external dependency.
- Repository owns game-specific systems, scenes, UI and factory.
- Engine source remains read-only.
- Do not change GitHub Actions.
- Parkour, combat, enemy AI, boss and campaign systems are game-owned extensions, not assumed Core features.
- Report actual validation separately from pending browser and gameplay acceptance.
