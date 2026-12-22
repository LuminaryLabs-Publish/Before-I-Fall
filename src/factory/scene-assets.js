// BEFORE I FALL — authored scene asset assembly for NexusEngine 0.0.5.
// Named component meshes remain independently editable and carry gameplay bindings.
export function assembleSceneAssets({ object, scene }) {
  const box = (name, pos, size, binding = {}, material = "slate") =>
    object("box", name, pos, size, binding, material);
  const cyl = (name, pos, radius, height, binding = {}, material = "slate") =>
    object("cylinder", name, pos, [radius, height, radius], binding, material);
  const cone = (name, pos, radius, height, binding = {}, material = "slate") =>
    object("cone", name, pos, [radius, height, radius], binding, material);
  const sphere = (name, pos, radius, binding = {}, material = "blue") =>
    object("sphere", name, pos, [radius, radius, radius], binding, material);
  const platform = (name, pos, size, checkpoint = false) =>
    box(name, pos, size, { collider: true, checkpoint }, "slate");

  platform("Lower valley floor", [0, -1.2, 2], [64, 2, 70]);
  platform("Foothill shelf west", [-17, 1, 9], [24, 2, 28]);
  platform("Foothill shelf east", [18, 2, -7], [22, 2, 24]);
  platform("First handhold ledge", [0, 3, -7], [9, 1.2, 5], true);
  platform("Upper approach shelf", [0, 8, -16], [12, 1.4, 7]);
  platform("High recovery shelf", [4, 15, -25], [11, 1.4, 7], true);

  // Climbable rock masses and deliberate route ribs.
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    const y = 2 + Math.floor(i / 2) * 2.7;
    const z = -11 - Math.floor(i / 2) * 2.6;
    box(`Cliff buttress ${i + 1}`, [side * (7 + (i % 3) * 1.4), y, z],
      [3.2 + (i % 3), 5.5 + (i % 2), 4.2]);
    box(`Climbing rib ${i + 1}`, [side * (4.7 + (i % 3) * 1.1), y + 1.3, z - 1.8],
      [0.9, 3.6, 1.0], { collider: true }, "blue");
  }

  // Regional vegetation: trunks, layered crowns and rock dressing.
  const treeCount = scene.id === "cloud-spires" ? 5 : 12;
  for (let i = 0; i < treeCount; i++) {
    const x = -27 + (i * 11 % 55), z = 22 - (i * 13 % 48), h = 4.5 + (i % 4) * 1.4;
    cyl(`Pine trunk ${i + 1}`, [x, h / 2, z], 0.34, h);
    for (let tier = 0; tier < 3; tier++)
      cone(`Pine crown ${i + 1} tier ${tier + 1}`, [x, h * 0.66 + tier * 1.05, z],
        1.8 - tier * 0.32, 2.5, {}, "blue");
  }
  for (let i = 0; i < 22; i++) {
    const x = Math.sin(i * 17.1) * 28, z = Math.cos(i * 9.7) * 27;
    sphere(`Talus boulder ${i + 1}`, [x, 0.5 + (i % 3) * 0.2, z], 0.8 + (i % 4) * 0.35, {}, "slate");
  }

  // B001-inspired watchtower with layered architecture and traversal components.
  if (scene.id === "valley" || scene.id === "old-watch") {
    const cx = 0, cz = -32;
    box("Watchtower foundation", [cx, 0.8, cz], [13, 1.6, 13], { collider: true });
    box("Watchtower lower hall", [cx, 5, cz], [10, 8, 10], { collider: true });
    box("Watchtower middle hall", [cx, 12.3, cz], [9, 7, 9], { collider: true });
    box("Watchtower upper hall", [cx, 19, cz], [8, 7, 8], { collider: true });
    for (const x of [-4.2, 4.2]) for (const z of [-4.2, 4.2]) {
      box("Watchtower corner pier", [cx + x, 12.1, cz + z], [1.2, 23, 1.2], { collider: true });
      cone("Corner turret cap", [cx + x, 25.4, cz + z], 0.95, 2.4);
    }
    for (let level = 0; level < 5; level++) {
      const y = 3 + level * 4.2;
      box("Watchtower front stringcourse", [cx, y, cz + 5.15], [10.8, 0.34, 0.48]);
      box("Watchtower side stringcourse", [cx + 5.15, y, cz], [0.48, 0.34, 10.8]);
      for (const x of [-2.1, 2.1]) {
        box("Arched window jamb", [cx + x, y + 1, cz + 5.2], [0.28, 2.2, 0.35]);
        box("Arched window lintel", [cx + x, y + 2.15, cz + 5.2], [1.8, 0.3, 0.4]);
      }
    }
    for (const [y, side] of [[5, "south"], [10, "east"], [15, "north"], [20, "west"]]) {
      const pos = side === "south" ? [cx, y, cz + 7.1] : side === "north" ? [cx, y, cz - 7.1] :
        side === "east" ? [cx + 7.1, y, cz] : [cx - 7.1, y, cz];
      platform("Watchtower parkour balcony", pos,
        side === "east" || side === "west" ? [2.6, 0.5, 5.4] : [5.4, 0.5, 2.6], true);
      for (let n = -2; n <= 2; n++) {
        const railPos = side === "east" || side === "west"
          ? [pos[0] + (side === "east" ? 1.2 : -1.2), y + 0.75, pos[2] + n]
          : [pos[0] + n, y + 0.75, pos[2] + (side === "south" ? 1.2 : -1.2)];
        box("Balcony baluster", railPos, [0.18, 1.2, 0.18]);
      }
    }
    for (let n = 0; n < 7; n++) {
      box("Scaffold climbing deck", [cx - 7.4, 2.5 + n * 3.1, cz + 1], [2.8, 0.28, 6.2], { collider: true });
      box("Scaffold upright", [cx - 8.5, 3.8 + n * 3.1, cz - 1.3], [0.22, 3.1, 0.22]);
    }
    for (let n = 0; n < 16; n++)
      box("Exterior ladder rung", [cx + 5.5, 1.8 + n * 1.35, cz + (n % 2) * 0.15],
        [0.16, 0.12, 1.7], { collider: true }, "blue");
    for (let n = 0; n < 8; n++)
      box("Roof merlon", [cx - 3.3 + n * 0.95, 23.1, cz + 4.2], [0.62, 1.1, 0.7]);
    cone("Turquoise roof pavilion", [cx, 25.2, cz], 4.6, 4.4, {}, "blue");
    cone("Watchtower finial", [cx, 28.0, cz], 0.45, 1.6);
    for (const x of [-2.8, 2.8])
      box("Crimson tower banner", [cx + x, 19.4, cz + 5.8], [0.12, 3.2, 1.4], {}, "blue");
    platform("Watchtower bridge deck", [0, 9.2, -44], [5.5, 0.45, 14], true);
    for (const x of [-2.6, 2.6]) {
      for (let n = 0; n < 6; n++)
        box("Bridge suspension post", [x, 10.3, -38 - n * 2.2], [0.18, 2.2, 0.18]);
      box("Bridge handrail", [x, 11.2, -44], [0.16, 0.16, 14]);
    }
  }

  if (scene.id === "broken-cliffs") {
    for (let i = 0; i < 8; i++) {
      const x = -18 + i * 5, y = 4 + (i % 3) * 3, z = -29 - (i % 2) * 4;
      cyl("Basalt climbing column", [x, y, z], 1.4 + (i % 3) * 0.3, 8 + (i % 3) * 3, { collider: true });
      platform("Broken cliff landing", [x + 2, y + 2, z - 4], [4.5, 0.7, 4.2], i % 3 === 0);
    }
    platform("Suspended broken bridge", [0, 15, -48], [5, 0.55, 18], true);
    for (let i = 0; i < 12; i++)
      box("Bridge broken rail", [-2.6 + (i % 2) * 5.2, 16.1, -40 - i * 1.35], [0.2, 1.4, 0.2]);
  }

  if (scene.id === "waterfall-ruins") {
    for (let i = 0; i < 6; i++) {
      const x = -15 + i * 6;
      box("Aqueduct pier", [x, 8, -35], [1.4, 16, 1.4], { collider: true });
      box("Aqueduct channel", [x + 3, 16.2, -35], [6.4, 0.9, 2.4], { collider: true });
      box("Waterfall spillway", [x + 3, 7, -36.1], [4.4, 13, 0.18], {}, "blue");
    }
    for (let i = 0; i < 4; i++)
      platform("Misty ruin landing", [-12 + i * 8, 3 + i * 3, -24 - i * 6], [5, 0.7, 5], true);
  }

  if (scene.id === "guardian-fortress") {
    box("Fortress gatehouse", [0, 11, -37], [18, 22, 7], { collider: true });
    box("Fortress gate opening lintel", [0, 7, -32.8], [8, 2, 0.8]);
    for (const x of [-7, 7]) {
      box("Fortress gate tower", [x, 16, -37], [5, 32, 5], { collider: true });
      cone("Fortress tower roof", [x, 33, -37], 3.1, 4.5);
      for (let n = 0; n < 6; n++)
        box("Fortress crenellation", [x - 2 + n * 0.8, 33, -34.1], [0.5, 1.2, 0.6]);
    }
    for (let i = 0; i < 5; i++)
      platform("Fortress battlement traverse", [-13 + i * 6.5, 5 + i * 4, -47], [5, 0.7, 4.5], i === 2);
  }

  if (scene.id === "cloud-spires") {
    for (let i = 0; i < 9; i++) {
      const x = Math.sin(i * 2.1) * 18, z = -26 - i * 3.4, h = 15 + (i % 4) * 6;
      cone("Cloud spire monolith", [x, h / 2, z], 3.0 + (i % 3), h, { collider: true }, "blue");
      platform("Cloud spire landing", [x + 3.5, h * 0.65, z - 2], [4.2, 0.7, 4.2], true);
    }
    platform("Wind bridge", [0, 24, -61], [4.8, 0.45, 18], true);
  }

  if (scene.id === "last-ridge") {
    box("Summit citadel keep", [0, 15, -42], [18, 30, 18], { collider: true });
    for (const x of [-8, 8]) for (const z of [-50, -34]) {
      box("Summit citadel tower", [x, 20, z], [4.5, 40, 4.5], { collider: true });
      cone("Citadel tower crown", [x, 42, z], 3.0, 5.0);
    }
    platform("Summit boss arena", [0, 2, -62], [25, 1.2, 20], true);
    sphere("Sky Titan body", [0, 8, -62], 4.5, { collider: true }, "blue");
    sphere("Sky Titan shoulder left", [-4, 10, -62], 2.2, {}, "slate");
    sphere("Sky Titan shoulder right", [4, 10, -62], 2.2, {}, "slate");
    for (const x of [-2, 2]) sphere("Sky Titan eye", [x, 9, -57.9], 0.45, {}, "blue");
  }
}
