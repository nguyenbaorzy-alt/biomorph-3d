---
name: anatomy-3d-atlas
description: >-
  Workspace-scoped guide and asset pipeline for high-fidelity 3D interactive human and animal anatomy modeling in this folder.
  Use when working on 3D anatomical models, BodyParts3D binary atlases, Vet-Atlas multi-layer GLB specimens, dissection shaders,
  parametric human/animal variations, or adding new species and anatomical metadata in this project.
---

# Anatomy 3D Atlas (Workspace-Scoped Skill)

This skill applies strictly to the current project workspace (`phanloai`). It packages the architecture, shaders, data formats, and downloaded open-source repositories studied for realistic interactive 3D human and animal anatomy.

## Local Downloaded Repositories (`./repos/`)

All reference repositories are cloned locally inside `.agents/skills/anatomy-3d-atlas/repos/`:

1. **`human-atlas`** ([ashemag/human-atlas](https://github.com/ashemag/human-atlas), MIT code + BodyParts3D 4.0 CC BY 4.0)
   - **Real Model Assets**: 2,234 individually selectable human meshes across 15 systems in `public/models/human/` (`atlas.json` + `body-0.bin.gz` .. `body-14.bin.gz`, ~2.29M triangles).
   - **Key Architecture**: Merges geometries per system per chunk with an `attribute float partIndex`, driving visibility, exploded layout offsets, and selection highlights at 60 FPS via `DataTexture` (`partTexture`, `selectionTexture`) in `onBeforeCompile` shaders + AABB `Box3` pre-filtered raycasting.
2. **`vet-atlas`** ([Ketbome/vet-atlas](https://github.com/Ketbome/vet-atlas), MIT code + CC BY-SA 4.0 content)
   - **Real Model Assets**: 4 veterinary species (`dog`, `cat`, `cow`, `horse`), each stacked into 4 `.glb` layers (`integumentary.glb`, `muscular.glb`, `skeletal.glb`, `visceral.glb`) in `public/models/vet/<species>/` plus NAV Latin metadata in `public/models/vet/vet-catalog.json`.
   - **Key Shaders**:
     - Procedural GLSL muscle fascicle shader using `_fibre` vertex attribute (xyz fiber direction + w tendon/aponeurosis weight).
     - View-angle Fresnel ghost shader (`pow(facing, 1.5)`) so translucent skin/muscle silhouettes keep crisp outlines without muddy alpha stacking.
     - Ochre Fresnel rim highlight for selected structures + dissection-room lighting (matte dry bone `roughness: 0.86`, fibrous muscle sheen, moist viscera `clearcoat`, baked vertex occlusion).
3. **`Z-Anatomy`** ([Z-Anatomy/Models-of-human-anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy), CC BY-SA 4.0)
   - Blender human anatomy template combining BodyParts3D, Brainder/White matter, and University of Dundee cranial nerves/inner ear.
4. **`anny`** ([naver/anny](https://github.com/naver/anny), Apache 2.0)
   - Differentiable PyTorch human parametric mesh (MakeHuman-derived, 104–163 bone rig, infant-to-elder phenotype blendshapes, facial actions).
5. **`gnm`** ([google/gnm](https://github.com/google/gnm), Apache 2.0)
   - Google Generative Anthropometric Model (`GNM Head` + `GNM Body`): unified statistical 3D human body/head/hands/eyes/teeth/tongue model.
6. **`3DAnimals`** ([3DAnimals/3DAnimals](https://github.com/3DAnimals/3DAnimals), MIT)
   - Articulated 3D animal reconstruction & motion framework (MagicPony, 3D-Fauna, Ponymation) using hybrid DMTet SDF-meshes.
7. **`open3dviewer`** ([djansma/open3dviewer](https://github.com/djansma/open3dviewer) / AnatomyTOOL)
   - Lightweight open-source `.glb` anatomical viewer separating regional muscle, bone, and vascular groups (e.g. `upper-limb`).
8. **`awesome-medical-edtech`** ([ishandutta2007/Awesome-Medical-Edtech-3D-Anatomy-Visualization](https://github.com/ishandutta2007/Awesome-Medical-Edtech-3D-Anatomy-Visualization), MIT)
   - Curated ecosystem index of clinical 3D anatomy tools, Visible Human Project / 3D Slicer CT/MRI segmentation pipelines, VTK, OABrowser, and Open-Twin-XR.

For full catalog notes including web platforms (`BioDigital Human`, `AnatomyTOOL`), Sketchfab photogrammetry collections (`SA Anatomy`, `SGU MedArt`), cadaver dissection layer workflows (*Institute of Human Anatomy*, *Z-Anatomy* Blender), and the 9+ educational 3D anatomy videos, see [references/github-and-video-catalog.md](./references/github-and-video-catalog.md).

## Runtime Asset Sync & Verification

1. **Rebuild Vet-Atlas Metadata Catalog**:
   Run `node .agents/skills/anatomy-3d-atlas/scripts/sync-vet-catalog.mjs` whenever updating `vet-atlas` content to regenerate `public/models/vet/vet-catalog.json`.
2. **BodyParts3D Streaming**:
   `atlas.json` chunk URLs (`/models/body-*.bin.gz`) resolve against `public/models/human/body-*.bin.gz` and decompress client-side via `DecompressionStream('gzip')` (checking `0x1f 0x8b` header first so double-decompression never happens).
3. **Dissection Room & Surgical Table Standard**:
   - Render specimens on the stainless-steel dissection table (`TABLE_TOP_Y = 0.82`) by default (`supine` / lateral veterinary dissection pose) with a 1-click toggle to standing anatomical posture.
   - Apply `RoomEnvironment` PMREM + matte/moist biological PBR finishes (`roughness`, `sheen`, `clearcoat`, Fresnel ghost) and 3-axis clipping planes for cross-section study.
4. **Verify**:
   Run `npm.cmd run build` (`tsc -b && vite build`) and inspect the live WebGL viewport in a browser for zero console/fetch errors.
