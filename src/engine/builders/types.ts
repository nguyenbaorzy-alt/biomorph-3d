import * as THREE from 'three';
import {
  AnatomicalPartMeta,
  LayerState,
  RaycastHitLayer,
  RenderMode,
} from '../../types/anatomy';

export interface VisualStateParams {
  layers: LayerState;
  renderMode: RenderMode;
  explodeAmount: number;
  selectedPartId: string | null;
  hoveredPartId: string | null;
  isolatedPartId: string | null;
  hiddenPartIds: Set<string>;
  passThroughTranslucent: boolean;
  clippingPlanes: THREE.Plane[];
}

export interface RaycastPickResult {
  partId: string;
  point: THREE.Vector3;
  normal: THREE.Vector3;
  allHits: RaycastHitLayer[];
}

export interface BuiltSpecimen {
  root: THREE.Group;
  applyMorph: (morphs: Record<string, number>) => void;
  animate: (timeSec: number) => void;
  applyVisualState?: (params: VisualStateParams) => void;
  raycastPick?: (
    raycaster: THREE.Raycaster,
    clipActive: boolean,
    clipPlane: THREE.Plane
  ) => RaycastPickResult | null;
  getPartBox?: (partId: string) => THREE.Box3 | null;
  getStats?: () => { meshCount: number; triangleCount: number };
  setOnPartsReady?: (cb: (parts: Record<string, AnatomicalPartMeta>) => void) => void;
  setOnLoadProgress?: (cb: (pct: number) => void) => void;
  dispose?: () => void;
}
