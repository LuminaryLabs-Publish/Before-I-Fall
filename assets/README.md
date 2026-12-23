# BEFORE I FALL — Asset Batch 01

This repository asset family covers B001–B009: Cliffside Watchtower, Rope Bridge, Waterfall Aqueduct, Guardian Gatehouse, Cloud Spire, Alpine Pine, Grapple Anchor, Checkpoint Shrine and Traversal Props.

## Production state

- B001: existing Blender source, five LOD exports and dedicated simplified collision.
- B002–B009: Blender-authored LOD0 candidates, companion source scene, early LOD/collision candidates and single-view review renders.
- B002–B009 are **not AAA-final or gameplay-qualified**. The original LOD1/LOD2 files are candidates and must be reviewed; their names alone do not establish useful geometric reduction. Collision blockouts are not route-specific colliders.
- The supplied batch ZIP is retained as the source delivery record; the repo does not claim those binary assets have been integrated into the runtime.

## Finish pass

`tools/finish_asset_batch.blender.py` is the reproducible Blender 5.3 finishing pass. It imports each B002–B009 LOD0 GLB, creates editable per-asset .blend sources, applies a UV candidate where missing, creates true decimated LOD1–LOD4 candidates, produces separate convex-hull collision candidates and can render eight inspection views.

Example:

```bash
blender --background --python tools/finish_asset_batch.blender.py -- \
  --input /path/to/asset-batch/exports \
  --output assets/production \
  --render
```

The output still requires review in the target NexusEngine scene. In particular, bridge plank gaps, aqueduct walk surfaces, gate opening clearance, spire landing geometry, pine silhouette, grapple socket orientation, shrine interaction clearance and prop collision must be tested at player scale.

## Acceptance gates

1. Reopen each saved .blend.
2. Inspect three-quarter, front, rear, left, right, top, underside and player-scale views.
3. Verify UV coverage, normals, material slots and texture export.
4. Confirm each LOD has lower triangle count and retains silhouette.
5. Confirm collision is appropriate to gameplay; replace generic convex hulls with route-specific colliders where needed.
6. Import GLBs into NexusEngine 0.0.5 and validate rendering, collision and route reachability.
7. Promote only after human visual acceptance and runtime evidence.

No game release or AAA certification is implied by generation alone.
