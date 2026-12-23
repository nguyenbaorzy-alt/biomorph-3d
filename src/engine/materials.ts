import * as THREE from 'three';
import { LayerState, OrganSystemId, RenderMode } from '../types/anatomy';
import { getBioTextures } from './proceduralTextures';

export interface AnatomyMeshUserData {
  partId: string;
  systemId: OrganSystemId;
  basePosition: THREE.Vector3;
  explodeDir: THREE.Vector3;
  baseColor: THREE.Color;
  baseEmissive: THREE.Color;
  baseRoughness: number;
  baseMetalness: number;
  baseOpacity: number;
  isTranslucentNative?: boolean;
}

export interface MaterialPreset {
  color: number;
  roughness: number;
  metalness?: number;
  opacity?: number;
  emissive?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  sheen?: number;
  sheenColor?: number;
  textureKind?: 'bone' | 'muscle' | 'brain' | 'lung' | 'organ';
  bumpScale?: number;
}

export const ANATOMY_MATERIAL_PRESETS: Record<string, MaterialPreset> = {
  integument: {
    color: 0xd9b39b,
    roughness: 0.45,
    metalness: 0.02,
    opacity: 0.24,
    clearcoat: 0.18,
    sheen: 0.35,
    sheenColor: 0xffe4d6,
  },
  integument_fur: {
    color: 0xb88b68,
    roughness: 0.65,
    metalness: 0.01,
    opacity: 0.24,
  },
  integument_feather: {
    color: 0x9aa8b8,
    roughness: 0.55,
    metalness: 0.04,
    opacity: 0.24,
  },
  integument_fish: {
    color: 0x6ea8c4,
    roughness: 0.22,
    metalness: 0.22,
    opacity: 0.28,
    clearcoat: 0.85,
  },
  bone: {
    color: 0xefe7d6,
    roughness: 0.54,
    metalness: 0.03,
    clearcoat: 0.08,
    textureKind: 'bone',
    bumpScale: 0.008,
  },
  cartilage: {
    color: 0xb7d4dc,
    roughness: 0.28,
    metalness: 0.02,
    opacity: 0.88,
    clearcoat: 0.45,
  },
  muscle: {
    color: 0xc9424b,
    roughness: 0.44,
    metalness: 0.03,
    clearcoat: 0.48,
    clearcoatRoughness: 0.24,
    sheen: 0.25,
    sheenColor: 0xff8a8a,
    textureKind: 'muscle',
    bumpScale: 0.014,
  },
  muscle_deep: {
    color: 0x9e2b36,
    roughness: 0.46,
    metalness: 0.03,
    clearcoat: 0.5,
    clearcoatRoughness: 0.22,
    textureKind: 'muscle',
    bumpScale: 0.014,
  },
  heart: {
    color: 0xb5182b,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    textureKind: 'organ',
    bumpScale: 0.01,
  },
  artery: {
    color: 0xd92334,
    roughness: 0.26,
    metalness: 0.04,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
  },
  vein: {
    color: 0x2659ad,
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.6,
    clearcoatRoughness: 0.22,
  },
  lung: {
    color: 0xdfa0a5,
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.45,
    clearcoatRoughness: 0.28,
    textureKind: 'lung',
    bumpScale: 0.012,
  },
  air_sac: {
    color: 0x9fdcf2,
    roughness: 0.15,
    metalness: 0.05,
    opacity: 0.42,
    clearcoat: 0.8,
  },
  swim_bladder: {
    color: 0xe6f7ff,
    roughness: 0.14,
    metalness: 0.12,
    opacity: 0.65,
    clearcoat: 0.9,
  },
  liver: {
    color: 0x6e2022,
    roughness: 0.2,
    metalness: 0.04,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    textureKind: 'organ',
    bumpScale: 0.008,
  },
  digestive: {
    color: 0xd17c67,
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.62,
    clearcoatRoughness: 0.2,
    textureKind: 'organ',
    bumpScale: 0.01,
  },
  nervous: {
    color: 0xeec6b5,
    roughness: 0.38,
    metalness: 0.03,
    clearcoat: 0.48,
    clearcoatRoughness: 0.24,
    emissive: 0x2b1c10,
    textureKind: 'brain',
    bumpScale: 0.022,
  },
  nerve_cord: {
    color: 0xf4cf64,
    roughness: 0.36,
    metalness: 0.05,
    clearcoat: 0.35,
    emissive: 0x362600,
  },
  gill: {
    color: 0xc92c46,
    roughness: 0.3,
    metalness: 0.03,
    clearcoat: 0.72,
  },
  keratin: {
    color: 0xd4b276,
    roughness: 0.46,
    metalness: 0.04,
  },
  fin: {
    color: 0x8cc2d4,
    roughness: 0.28,
    metalness: 0.06,
    opacity: 0.72,
    clearcoat: 0.55,
  },
  eye_socket: {
    color: 0x1c1917,
    roughness: 0.85,
  },
};

export function createAnatomyMaterial(
  presetKey: keyof typeof ANATOMY_MATERIAL_PRESETS,
  clippingPlanes: THREE.Plane[]
): THREE.MeshPhysicalMaterial {
  const preset = ANATOMY_MATERIAL_PRESETS[presetKey] ?? ANATOMY_MATERIAL_PRESETS.bone;
  const opacity = preset.opacity ?? 1;
  const textures = getBioTextures();

  let map: THREE.Texture | null = null;
  let bumpMap: THREE.Texture | null = null;

  if (preset.textureKind === 'bone') {
    map = textures.boneColor;
    bumpMap = textures.boneBump;
  } else if (preset.textureKind === 'muscle') {
    map = textures.muscleColor;
    bumpMap = textures.muscleBump;
  } else if (preset.textureKind === 'brain') {
    map = textures.brainColor;
    bumpMap = textures.brainBump;
  } else if (preset.textureKind === 'lung') {
    map = textures.lungColor;
    bumpMap = textures.organBump;
  } else if (preset.textureKind === 'organ') {
    bumpMap = textures.organBump;
  }

  return new THREE.MeshPhysicalMaterial({
    color: preset.color,
    map,
    bumpMap,
    bumpScale: preset.bumpScale ?? 0.008,
    roughness: preset.roughness,
    metalness: preset.metalness ?? 0.03,
    clearcoat: preset.clearcoat ?? 0.18,
    clearcoatRoughness: preset.clearcoatRoughness ?? 0.35,
    sheen: preset.sheen ?? 0,
    sheenColor: preset.sheenColor ? new THREE.Color(preset.sheenColor) : undefined,
    emissive: preset.emissive ?? 0x000000,
    emissiveIntensity: preset.emissive ? 0.28 : 0,
    transparent: opacity < 1,
    opacity,
    side: THREE.DoubleSide,
    clippingPlanes,
    clipShadows: true,
    depthWrite: opacity >= 0.98,
  });
}

export function tagAnatomyMesh(
  mesh: THREE.Mesh,
  partId: string,
  systemId: OrganSystemId,
  explodeDir: THREE.Vector3
): THREE.Mesh {
  const mat = mesh.material as THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
  const baseOpacity = mat.opacity ?? 1;
  const data: AnatomyMeshUserData = {
    partId,
    systemId,
    basePosition: mesh.position.clone(),
    explodeDir: explodeDir.clone(),
    baseColor: mat.color ? mat.color.clone() : new THREE.Color(0xffffff),
    baseEmissive: mat.emissive ? mat.emissive.clone() : new THREE.Color(0x000000),
    baseRoughness: mat.roughness ?? 0.5,
    baseMetalness: mat.metalness ?? 0.04,
    baseOpacity,
    isTranslucentNative: baseOpacity < 0.98,
  };
  mesh.userData = { ...mesh.userData, ...data };
  mesh.castShadow = systemId !== 'integument';
  mesh.receiveShadow = true;
  return mesh;
}

export function applyVisualStateToObject(
  root: THREE.Object3D,
  layers: LayerState,
  renderMode: RenderMode,
  explodeAmount: number,
  selectedPartId: string | null,
  hoveredPartId: string | null,
  isolatedPartId: string | null,
  clippingPlanes: THREE.Plane[],
  hiddenPartIds?: Set<string>
): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const ud = obj.userData as Partial<AnatomyMeshUserData>;
    if (!ud.partId || !ud.systemId) return;

    const layer = layers[ud.systemId] ?? { visible: true, opacity: 1 };
    const isSelected = selectedPartId === ud.partId;
    const isHovered = hoveredPartId === ud.partId;
    const isDimmedByIsolation = isolatedPartId !== null && isolatedPartId !== ud.partId;
    const isPeeled = hiddenPartIds ? hiddenPartIds.has(ud.partId) : false;

    obj.visible = layer.visible && !isPeeled;

    if (ud.basePosition && ud.explodeDir) {
      obj.position.copy(ud.basePosition).addScaledVector(ud.explodeDir, explodeAmount * 0.55);
    }

    const mat = obj.material as THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial;
    if (!mat) return;
    mat.clippingPlanes = clippingPlanes;

    const nativeOpacity = ud.baseOpacity ?? 1;
    let effectiveOpacity = layer.opacity * nativeOpacity;

    if (renderMode === 'xray') {
      effectiveOpacity = Math.min(effectiveOpacity, isSelected || isHovered ? 0.85 : 0.22);
    }
    if (isDimmedByIsolation) {
      effectiveOpacity = Math.min(effectiveOpacity, 0.12);
    }

    mat.wireframe = renderMode === 'wireframe';
    mat.opacity = Math.max(0.02, Math.min(1, effectiveOpacity));
    mat.transparent = mat.opacity < 0.99;
    mat.depthWrite = mat.opacity >= 0.96 && renderMode !== 'xray';

    if (mat.emissive && ud.baseEmissive) {
      if (isSelected) {
        mat.emissive.setHex(0x1f8fff);
        mat.emissiveIntensity = 0.45;
      } else if (isHovered) {
        mat.emissive.setHex(0x38bdf8);
        mat.emissiveIntensity = 0.28;
      } else if (renderMode === 'xray') {
        mat.emissive.copy(ud.baseColor ?? new THREE.Color(0x60a5fa));
        mat.emissiveIntensity = 0.16;
      } else {
        mat.emissive.copy(ud.baseEmissive);
        mat.emissiveIntensity = ud.baseEmissive.getHex() !== 0 ? 0.28 : 0;
      }
    }

    mat.needsUpdate = true;
  });
}
