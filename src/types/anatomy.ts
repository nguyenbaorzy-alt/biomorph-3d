export type OrganSystemId =
  | 'integument'
  | 'skeletal'
  | 'connective'
  | 'muscular'
  | 'cardiac'
  | 'arterial'
  | 'venous'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'nervous'
  | 'endocrine_repro'
  | 'custom';

export interface OrganSystemMeta {
  id: OrganSystemId;
  name: string;
  latinName: string;
  color: string;
  description: string;
}

export type SpecimenCategory = 'human' | 'animal' | 'imported';

export type BuiltinSpecimenId =
  | 'human_atlas'
  | 'human_juvenile'
  | 'vet_dog'
  | 'vet_cat'
  | 'vet_cow'
  | 'vet_horse'
  | 'avian'
  | 'amphibian_frog'
  | 'reptile_lizard'
  | 'teleost_fish';

export type SpecimenId = BuiltinSpecimenId | (string & {});

export type PostureMode = 'supine' | 'standing';

export interface MorphParamDef {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit?: string;
  description: string;
}

export type HomologyGroup =
  | 'integument'
  | 'cranium'
  | 'spine'
  | 'ribcage'
  | 'pelvis'
  | 'forelimb'
  | 'hindlimb'
  | 'musculature'
  | 'heart'
  | 'vascular'
  | 'respiratory'
  | 'digestive'
  | 'nervous'
  | 'specialized'
  | 'custom';

export interface AnatomicalPartMeta {
  id: string;
  homologyGroup: HomologyGroup;
  name: string;
  latinName: string;
  system: OrganSystemId;
  summary: string;
  structureDetails: string;
  speciesNotes: string;
  pathologyOrVariation: string;
  metrics: { label: string; value: string }[];
}

export interface SpecimenDefinition {
  id: SpecimenId;
  name: string;
  scientificName: string;
  category: SpecimenCategory;
  badge: string;
  description: string;
  morphologySummary: string;
  morphParams: MorphParamDef[];
  parts: Record<string, AnatomicalPartMeta>;
  defaultCamera: {
    position: [number, number, number];
    target: [number, number, number];
  };
  supineCamera: {
    position: [number, number, number];
    target: [number, number, number];
  };
}

export type RenderMode = 'shaded' | 'xray' | 'wireframe';

export type ClipAxis = 'none' | 'x' | 'y' | 'z';

export interface LayerSetting {
  visible: boolean;
  opacity: number;
}

export type LayerState = Record<OrganSystemId, LayerSetting>;

export interface AnnotationPin {
  id: string;
  specimenId: string;
  partId: string;
  label: string;
  note: string;
  position: [number, number, number];
  normal: [number, number, number];
  author: 'preset' | 'user';
}

export interface ViewportDiagnostics {
  meshCount: number;
  triangleCount: number;
  activePartCount: number;
  fps: number;
}

export interface RaycastHitLayer {
  partId: string;
  distance: number;
}
