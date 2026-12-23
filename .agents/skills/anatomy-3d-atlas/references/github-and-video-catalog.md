# GitHub & Reference Video Study Catalog

## 1. Open-Source 3D Human Anatomy Repositories

| Project | License | Core Assets & Architecture | Applied in BioMorph 3D |
|---|---|---|---|
| `ashemag/human-atlas` | MIT (code) / CC BY 4.0 (BodyParts3D) | 2,234 selectable meshes, 15 systems, 3,432 concepts; chunked `.bin.gz` buffers + `DataTexture` GPU visibility/explosion/selection shader + AABB picking | Integrated as high-fidelity real Human Atlas (`public/models/human/`) with search, 15-system layers, GPU explode, and part picking |
| `Z-Anatomy/Models-of-human-anatomy` | CC BY-SA 4.0 | Blender full male anatomy template (BodyParts3D + Brainder + Univ. Dundee cranial nerves & inner ear) | Reference taxonomy for nervous/cranial/visceral grouping and dissection layer hierarchy |
| `naver/anny` | Apache 2.0 | PyTorch parametric human body (infants to elders), 104–163 bone rig, phenotype & facial action blendshapes | Informed parametric human variation (adult vs juvenile proportions, muscle mass, cranial scale) |
| `google/gnm` | Apache 2.0 | Statistical GNM Head & GNM Body (eyes, teeth, tongue, hands, decoupled skeletal & soft-tissue identity) | Informed facial/skeletal separation and anatomical landmark detailing |

## 2. Open-Source 3D Animal Anatomy Repositories

| Project | License | Core Assets & Architecture | Applied in BioMorph 3D |
|---|---|---|---|
| `Ketbome/vet-atlas` | MIT (code) / CC BY-SA 4.0 (content) | 4 real species (`dog`, `cat`, `cow`, `horse`), 4 GLB layers per species (`integumentary`, `muscular`, `skeletal`, `visceral`), ~340 structures with NAV Latin names & ~125 pathologies | Integrated real GLB layers (`public/models/vet/`), `vet-catalog.json` NAV metadata, Fresnel ghost shader, `_fibre` muscle shader, and dissection-room PBR finishes |
| `3DAnimals/3DAnimals` | MIT | MagicPony, 3D-Fauna, Ponymation articulated quadruped/bird SDF-mesh reconstruction & motion | Reference for articulated animal pose variation and comparative quadruped/avian morphology |

## 3. Educational 3D Video References & Features Mapped

- **Human Physiological Motion** (*SciePro — The Movements Inside the Body*): Continuous cardiac systole/diastole pulsation, pulmonary expansion, and visceral motion simulation toggle.
- **Layer Peeling & Camera Control** (*Human Anatomy Atlas*, *Brahmarsive Digital Anatomy*, *Gale Interactive*): Progressive skin-to-bone layer slider, X-Ray Fresnel ghosting, isolate & focus-camera framing, and searchable structure tree.
- **Life-Sized Virtual Dissection Tables** (*Virtual Human Anatomy Table*, *Vetty Table*): Stainless-steel surgical/veterinary dissection table (`TABLE_TOP_Y = 0.82`) with sterile drape, headrest, side Mayo instrument tray, overhead surgical lighting, and 3-axis cross-section clipping plane.
- **UGA Glass Dog Anatomy & Equine/Bovine Studies**: Translucent glass/Fresnel thoracic & abdominal inspection (`Chế độ X-Ray` / `Da & Hình thể ngoài` ghosting) and side-by-side multi-species comparative mode.

## 4. Web Interactive Platforms, Sketchfab Real Scans & CT/MRI Pipelines

- **BioDigital Human** (`https://human.biodigital.com/index.html`): Cloud WebGL anatomy platform ("Google Earth of the human body"), 20+ organ systems, 600+ clinical conditions, 360° orbit, drawing/annotation, and smooth layer dissection.
- **AnatomyTOOL – Open 3D Viewer** (`https://caskanatomy.info/open3dviewer/` · `repos/open3dviewer`): Open-source Three.js `.glb` viewer separating regional muscles, bones, and vessels cleanly.
- **Sketchfab Real Photogrammetry & Comparative Collections**:
  - *Human & Animal Anatomy Figures (SA Anatomy)*: 30+ rotatable 3D figures across humans and diverse animals (dog, cat, horse, pig, rabbit, elephant, giraffe, crocodile, bird, rhino).
  - *Animal Anatomy 3D Scan (SGU MedArt)*: Real specimen photogrammetry scans (cow skull, wild boar, dog, goat, shark jaw, bovine heart conduction system, horse scapula). Any downloaded `.glb`/`.gltf` from these collections can be dragged directly into BioMorph 3D onto the surgical table.
- **Visible Human Project & 3D Slicer CT/MRI Ecosystem** (`repos/awesome-medical-edtech`): Reference pipelines using `3D Slicer`, `VTK`, `ITK`, `OABrowser`, `OPANEX` (surface-scanned specimens), and `BodyParts3D` FMA-mapped meshes.
- **Real Cadaver Dissection & Z-Anatomy Blender Workflows**:
  - *Institute of Human Anatomy* (Head layers, Abdominal wall layers, Internal organs, Abdominal cavity, Torn ACL knee dissection): Emphasizes true anatomical layering from skin -> superficial fascia -> muscle -> peritoneum/viscera -> deep ligaments/joints.
  - *Z-Anatomy Blender Tutorials* (askNK, Munish Kumar, Appending Z-Anatomy): Exporting or appending individual anatomical collections from Blender to `.glb` for real-time WebGL study.
