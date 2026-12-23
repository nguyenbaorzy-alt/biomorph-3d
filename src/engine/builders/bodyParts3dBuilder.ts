import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  AnatomicalPartMeta,
  HomologyGroup,
  OrganSystemId,
  RaycastHitLayer,
} from '../../types/anatomy';
import { DEFAULT_LAYER_STATE } from '../../data/specimens';
import { createAnatomyMaterial } from '../materials';
import { createOrganBlob } from './geometryHelpers';
import { BuiltSpecimen, RaycastPickResult, VisualStateParams } from './types';

type BpSystemId =
  | 'skeletal'
  | 'muscular'
  | 'arterial'
  | 'venous'
  | 'nervous'
  | 'digestive'
  | 'respiratory'
  | 'urinary'
  | 'reproductive'
  | 'lymphatic'
  | 'endocrine'
  | 'integumentary'
  | 'connective'
  | 'sensory'
  | 'cardiac';

interface BpPart {
  id: string;
  name: string;
  conceptId: string;
  system: BpSystemId;
  chunk: number;
  positions: number;
  normals: number;
  indices: number;
  vertexCount: number;
  indexCount: number;
  bounds: [number[], number[]];
}

interface BpAtlas {
  version: string;
  parts: BpPart[];
  concepts: { id: string; name: string; elements: string[] }[];
  chunks: { url: string; bytes: number; gzip?: string; gzipBytes?: number }[];
  triangles: number;
}

const BP_SYSTEM_COLORS: Record<BpSystemId, string> = {
  skeletal: '#ebe3d3',
  muscular: '#b33f46',
  cardiac: '#cf2338',
  sensory: '#b0c8ce',
  arterial: '#db2b39',
  venous: '#336db5',
  nervous: '#e3bb4f',
  respiratory: '#df9199',
  digestive: '#c47b60',
  urinary: '#b47158',
  lymphatic: '#87a87c',
  endocrine: '#c99b94',
  reproductive: '#bd9a92',
  integumentary: '#d6b09a',
  connective: '#9dc2b5',
};

const BP_SYSTEM_FINISH: Record<BpSystemId, { roughness: number; clearcoat: number; sheen: number }> = {
  skeletal: { roughness: 0.78, clearcoat: 0.06, sheen: 0 },
  connective: { roughness: 0.65, clearcoat: 0.12, sheen: 0.15 },
  muscular: { roughness: 0.56, clearcoat: 0.25, sheen: 0.3 },
  cardiac: { roughness: 0.24, clearcoat: 0.82, sheen: 0 },
  arterial: { roughness: 0.32, clearcoat: 0.55, sheen: 0 },
  venous: { roughness: 0.34, clearcoat: 0.5, sheen: 0 },
  nervous: { roughness: 0.44, clearcoat: 0.35, sheen: 0 },
  respiratory: { roughness: 0.44, clearcoat: 0.42, sheen: 0 },
  digestive: { roughness: 0.36, clearcoat: 0.65, sheen: 0 },
  urinary: { roughness: 0.36, clearcoat: 0.6, sheen: 0 },
  lymphatic: { roughness: 0.52, clearcoat: 0.22, sheen: 0 },
  endocrine: { roughness: 0.42, clearcoat: 0.45, sheen: 0 },
  reproductive: { roughness: 0.45, clearcoat: 0.4, sheen: 0 },
  sensory: { roughness: 0.32, clearcoat: 0.6, sheen: 0 },
  integumentary: { roughness: 0.84, clearcoat: 0.05, sheen: 0.35 },
};

const BP_TO_APP_SYSTEM: Record<BpSystemId, OrganSystemId> = {
  integumentary: 'integument',
  skeletal: 'skeletal',
  connective: 'connective',
  muscular: 'muscular',
  cardiac: 'cardiac',
  arterial: 'arterial',
  venous: 'venous',
  respiratory: 'respiratory',
  digestive: 'digestive',
  urinary: 'urinary',
  nervous: 'nervous',
  sensory: 'nervous',
  lymphatic: 'endocrine_repro',
  endocrine: 'endocrine_repro',
  reproductive: 'endocrine_repro',
};

// Reclassify parts misassigned in upstream atlas.json (brain ventricles & heart papillary muscles)
const BRAIN_VENTRICLE_IDS = new Set(['FJ1730', 'FJ1731', 'FJ1752', 'FJ1767', 'FJ1814']);
const PAPILLARY_HEART_IDS = new Set(['FJ2418', 'FJ2419', 'FJ2429', 'FJ2430', 'FJ2437']);

function resolveTrueBpSystem(p: BpPart): BpSystemId {
  if (BRAIN_VENTRICLE_IDS.has(p.id)) return 'nervous';
  if (PAPILLARY_HEART_IDS.has(p.id)) return 'cardiac';
  return p.system;
}

const BP_SYSTEM_VI_DESC: Record<BpSystemId, string> = {
  skeletal: 'Hệ xương (BodyParts3D)',
  muscular: 'Hệ cơ vân (BodyParts3D)',
  cardiac: 'Tim, Van tim & Cơ nhú (BodyParts3D)',
  arterial: 'Hệ động mạch (BodyParts3D)',
  venous: 'Hệ tĩnh mạch (BodyParts3D)',
  nervous: 'Hệ thần kinh (BodyParts3D)',
  respiratory: 'Hệ hô hấp (BodyParts3D)',
  digestive: 'Hệ tiêu hóa (BodyParts3D)',
  urinary: 'Hệ tiết niệu (BodyParts3D)',
  reproductive: 'Hệ sinh dục (BodyParts3D)',
  lymphatic: 'Hệ bạch huyết (BodyParts3D)',
  endocrine: 'Hệ nội tiết (BodyParts3D)',
  integumentary: 'Bề mặt da ngoài (BodyParts3D)',
  connective: 'Mô liên kết, sụn & dây chằng (BodyParts3D)',
  sensory: 'Cơ quan giác quan (BodyParts3D)',
};

function inferHomology(name: string, sys: BpSystemId): HomologyGroup {
  const n = name.toLowerCase();
  if (sys === 'integumentary') return 'integument';
  if (sys === 'cardiac' || n.includes('heart') || n.includes('mitral') || n.includes('tricuspid') || n.includes('aortic valve') || n.includes('pulmonary valve')) return 'heart';
  if (sys === 'arterial' || sys === 'venous' || n.includes('aorta') || n.includes('vena cava')) return 'vascular';
  if (sys === 'respiratory' || n.includes('lung') || n.includes('trachea') || n.includes('bronch')) return 'respiratory';
  if (sys === 'digestive' || n.includes('liver') || n.includes('stomach') || n.includes('intestin')) return 'digestive';
  if (sys === 'nervous' || sys === 'sensory' || n.includes('brain') || n.includes('nerve') || n.includes('spinal')) return 'nervous';
  if (sys === 'muscular') return 'musculature';
  if (n.includes('skull') || n.includes('cranium') || n.includes('mandible') || n.includes('maxilla')) return 'cranium';
  if (n.includes('vertebra') || n.includes('sacrum') || n.includes('coccyx') || n.includes('spine')) return 'spine';
  if (n.includes('rib') || n.includes('sternum') || n.includes('clavicle')) return 'ribcage';
  if (n.includes('pelvis') || n.includes('ilium') || n.includes('ischium') || n.includes('pubis') || n.includes('hip')) return 'pelvis';
  if (n.includes('humerus') || n.includes('radius') || n.includes('ulna') || n.includes('hand') || n.includes('scapula')) return 'forelimb';
  if (n.includes('femur') || n.includes('tibia') || n.includes('fibula') || n.includes('foot') || n.includes('patella')) return 'hindlimb';
  return 'specialized';
}

async function decodeChunkResponse(
  response: Response,
  expectedBytes: number,
  compressed: boolean
): Promise<ArrayBuffer> {
  if (!response.ok) throw new Error(`HTTP ${response.status} khi tải dữ liệu giải phẫu.`);
  const payload = await response.arrayBuffer();
  const sig = new Uint8Array(payload, 0, Math.min(2, payload.byteLength));
  const isGzip = compressed && sig[0] === 0x1f && sig[1] === 0x8b;
  const buf = isGzip
    ? await new Response(new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    : payload;
  if (buf.byteLength !== expectedBytes) {
    throw new Error('Dữ liệu chunk giải phẫu bị thiếu byte.');
  }
  return buf;
}

let cachedAtlasPromise: Promise<BpAtlas> | null = null;
function loadAtlasJson(): Promise<BpAtlas> {
  if (!cachedAtlasPromise) {
    const base = import.meta.env.BASE_URL || '/';
    cachedAtlasPromise = fetch(`${base}models/human/atlas.json`).then((r) => {
      if (!r.ok) throw new Error('Không thể tải atlas.json');
      return r.json() as Promise<BpAtlas>;
    });
  }
  return cachedAtlasPromise;
}

export function pediatricTransformPoint(x: number, y: number, z: number): [number, number, number] {
  const nx = y >= 1.48 ? x * 1.16 : y >= 0.85 ? x * 0.86 : x * 0.84;
  let ny: number;
  if (y < 0.85) ny = y * 0.635;
  else if (y < 1.48) ny = 0.54 + (y - 0.85) * 0.68;
  else ny = 0.968 + (y - 1.48) * 0.86;
  const nz = y >= 1.48 ? z * 1.16 : y >= 0.85 ? z * 0.92 : z * 0.86;
  return [nx, ny, nz];
}

// Shared DoubleSide pick material so thin valves/vessels/inner chambers ALWAYS hit cleanly
const SHARED_PICK_MAT = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });

interface ParenchymaItem {
  id: string;
  system: OrganSystemId;
  mesh: THREE.Mesh;
  basePos: THREE.Vector3;
  baseScale: THREE.Vector3;
  explodeDir: THREE.Vector3;
  baseOpacity: number;
  bounds: THREE.Box3;
  kind: 'lung' | 'liver';
}

export function buildBodyParts3DSpecimen(
  clippingPlanes: THREE.Plane[],
  variant: 'adult' | 'juvenile' = 'adult'
): BuiltSpecimen {
  const isJuv = variant === 'juvenile';
  const root = new THREE.Group();
  const scaleGroup = new THREE.Group();
  root.add(scaleGroup);

  const abort = new AbortController();
  let disposed = false;

  const callbacks: {
    onParts?: (parts: Record<string, AnatomicalPartMeta>) => void;
    onProgress?: (pct: number) => void;
  } = {};

  let atlasData: BpAtlas | null = null;
  let partTexture: THREE.DataTexture | null = null;
  let selectionTexture: THREE.DataTexture | null = null;
  let partData: Float32Array | null = null;
  let selectedData: Uint8Array | null = null;

  const partIdToIndex = new Map<string, number>();
  const trueSystemByIdx: BpSystemId[] = [];
  const centers: THREE.Vector3[] = [];
  const bounds: THREE.Box3[] = [];
  const pickers: (THREE.Mesh | undefined)[] = [];
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsBySystem = new Map<BpSystemId, THREE.MeshPhysicalMaterial>();

  const uTime = { value: 0 };
  const heartCenterPt = isJuv
    ? pediatricTransformPoint(0.021, 1.305, 0.024)
    : [0.021, 1.305, 0.024];
  const chestCenterPt = isJuv
    ? pediatricTransformPoint(0.004, 1.26, 0.0)
    : [0.004, 1.26, 0.0];
  const uHeartCenter = { value: new THREE.Vector3(...heartCenterPt) };
  const uChestCenter = { value: new THREE.Vector3(...chestCenterPt) };
  const uHeartHz = { value: isJuv ? 1.75 : 1.2 };

  // Sculpted Lung & Liver Parenchyma Envelopes (filling anatomical gaps in BodyParts3D)
  const parenchymaItems: ParenchymaItem[] = [];
  const createParenchymaShells = () => {
    const lungMatR = createAnatomyMaterial('lung', clippingPlanes);
    lungMatR.opacity = 0.52;
    lungMatR.transparent = true;
    lungMatR.depthWrite = false;
    const lungMatL = createAnatomyMaterial('lung', clippingPlanes);
    lungMatL.opacity = 0.52;
    lungMatL.transparent = true;
    lungMatL.depthWrite = false;
    const liverMat = createAnatomyMaterial('liver', clippingPlanes);
    liverMat.opacity = 0.62;
    liverMat.transparent = true;
    liverMat.depthWrite = false;

    const rCenter = isJuv ? pediatricTransformPoint(-0.062, 1.26, -0.002) : [-0.062, 1.26, -0.002];
    const lCenter = isJuv ? pediatricTransformPoint(0.072, 1.31, -0.001) : [0.072, 1.31, -0.001];
    const livCenter = isJuv ? pediatricTransformPoint(-0.032, 1.18, 0.022) : [-0.032, 1.18, 0.022];

    const lungRGeo = createOrganBlob(
      isJuv ? 0.056 : 0.066,
      isJuv ? 0.11 : 0.165,
      isJuv ? 0.068 : 0.076,
      24,
      (v) => {
        if (v.y < -0.04) v.x *= 1.14;
        if (v.y > 0.06) v.x *= 0.72;
      }
    );
    const lungLGeo = createOrganBlob(
      isJuv ? 0.05 : 0.058,
      isJuv ? 0.092 : 0.135,
      isJuv ? 0.066 : 0.074,
      24,
      (v) => {
        if (v.x < 0 && v.y < 0.02) v.x *= 0.62; // cardiac notch for heart
        if (v.y > 0.05) v.x *= 0.74;
      }
    );
    const liverGeo = createOrganBlob(
      isJuv ? 0.088 : 0.104,
      isJuv ? 0.052 : 0.074,
      isJuv ? 0.064 : 0.076,
      24,
      (v) => {
        if (v.x > 0) v.y *= 0.58; // tapers across left lobe
        if (v.y < 0) v.z *= 0.88;
      }
    );

    const meshR = new THREE.Mesh(lungRGeo, lungMatR);
    meshR.position.set(rCenter[0], rCenter[1], rCenter[2]);
    const meshL = new THREE.Mesh(lungLGeo, lungMatL);
    meshL.position.set(lCenter[0], lCenter[1], lCenter[2]);
    const meshLiv = new THREE.Mesh(liverGeo, liverMat);
    meshLiv.position.set(livCenter[0], livCenter[1], livCenter[2]);

    scaleGroup.add(meshR, meshL, meshLiv);
    geometriesToDispose.push(lungRGeo, lungLGeo, liverGeo);

    const register = (
      id: string,
      system: OrganSystemId,
      mesh: THREE.Mesh,
      explodeDir: THREE.Vector3,
      baseOpacity: number,
      kind: 'lung' | 'liver'
    ) => {
      mesh.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(mesh);
      parenchymaItems.push({
        id,
        system,
        mesh,
        basePos: mesh.position.clone(),
        baseScale: mesh.scale.clone(),
        explodeDir,
        baseOpacity,
        bounds: b,
        kind,
      });
    };

    register('SYN_RIGHT_LUNG', 'respiratory', meshR, new THREE.Vector3(-0.35, 0.1, 0.25), 0.52, 'lung');
    register('SYN_LEFT_LUNG', 'respiratory', meshL, new THREE.Vector3(0.35, 0.1, 0.25), 0.52, 'lung');
    register('SYN_LIVER_PARENCHYMA', 'digestive', meshLiv, new THREE.Vector3(-0.28, -0.05, 0.35), 0.62, 'liver');
  };
  createParenchymaShells();

  let lastVisualParams: VisualStateParams = {
    layers: DEFAULT_LAYER_STATE(),
    renderMode: 'shaded',
    explodeAmount: 0,
    selectedPartId: null,
    hoveredPartId: null,
    isolatedPartId: null,
    hiddenPartIds: new Set<string>(),
    passThroughTranslucent: true,
    clippingPlanes,
  };

  const applyCurrentState = (params: VisualStateParams) => {
    lastVisualParams = params;
    const {
      layers,
      renderMode,
      explodeAmount,
      selectedPartId,
      hoveredPartId,
      isolatedPartId,
      hiddenPartIds,
      clippingPlanes: planes,
    } = params;

    // Update synthetic lung & liver parenchyma shells
    for (const item of parenchymaItems) {
      const layer = layers[item.system] ?? { visible: true, opacity: 1 };
      const isSelected = selectedPartId === item.id;
      const isHovered = hoveredPartId === item.id;
      const isIsoOut = isolatedPartId !== null && isolatedPartId !== item.id;
      const isPeeled = hiddenPartIds.has(item.id);

      item.mesh.visible = layer.visible && !isIsoOut && !isPeeled;
      item.mesh.position.copy(item.basePos).addScaledVector(item.explodeDir, explodeAmount * 0.65);

      const mat = item.mesh.material as THREE.MeshPhysicalMaterial;
      mat.clippingPlanes = planes;
      mat.wireframe = renderMode === 'wireframe';
      let eff = layer.opacity * item.baseOpacity;
      if (renderMode === 'xray') eff = Math.min(eff, 0.24);
      if (isSelected) eff = Math.max(eff, 0.78);
      mat.opacity = Math.max(0.05, Math.min(0.95, eff));
      mat.transparent = mat.opacity < 0.98;
      mat.emissive.setHex(isSelected ? 0xd97706 : isHovered ? 0x0284c7 : 0x000000);
      mat.emissiveIntensity = isSelected ? 0.45 : isHovered ? 0.3 : 0;
      mat.needsUpdate = true;
    }

    if (!atlasData || !partTexture || !selectionTexture || !partData || !selectedData) return;

    // Update per-system materials
    materialsBySystem.forEach((mat, bpSys) => {
      const appSys = BP_TO_APP_SYSTEM[bpSys];
      const layer = layers[appSys] ?? { visible: true, opacity: 1 };
      let effOpacity = layer.opacity;
      if (renderMode === 'xray') {
        effOpacity = Math.min(effOpacity, bpSys === 'cardiac' || bpSys === 'arterial' ? 0.72 : 0.24);
      }
      if (bpSys === 'integumentary') {
        effOpacity = Math.min(effOpacity, layer.opacity);
      }
      mat.wireframe = renderMode === 'wireframe';
      mat.opacity = Math.max(0.03, Math.min(1, effOpacity));
      mat.transparent = mat.opacity < 0.99;
      mat.depthWrite = mat.opacity >= 0.96 && renderMode !== 'xray';
      mat.clippingPlanes = planes;
      const ghostUni = mat.userData.ghost as { value: number } | undefined;
      if (ghostUni) ghostUni.value = mat.opacity < 0.99 ? 1 : 0;
      mat.needsUpdate = true;
    });

    const systemList = Object.keys(BP_SYSTEM_COLORS) as BpSystemId[];
    const bodyCenter = isJuv ? new THREE.Vector3(0, 0.62, 0) : new THREE.Vector3(0, 0.88, 0);

    for (let i = 0; i < atlasData.parts.length; i++) {
      const p = atlasData.parts[i];
      const trueSys = trueSystemByIdx[i] ?? p.system;
      const appSys = BP_TO_APP_SYSTEM[trueSys];
      const layer = layers[appSys] ?? { visible: true, opacity: 1 };
      const isSelected = selectedPartId === p.id;
      const isHovered = hoveredPartId === p.id;

      let isVisible = layer.visible && !hiddenPartIds.has(p.id);
      if (isolatedPartId !== null && isolatedPartId !== p.id) {
        isVisible = false;
      }

      let dx = 0;
      let dy = 0;
      let dz = 0;
      if (explodeAmount > 0.001) {
        const sysIdx = systemList.indexOf(trueSys);
        const angle = (sysIdx / systemList.length) * Math.PI * 2;
        const c = centers[i];
        dx = ((c.x - bodyCenter.x) * 1.4 + Math.sin(angle) * 0.42) * explodeAmount;
        dy = (c.y - bodyCenter.y) * 0.35 * explodeAmount;
        dz = ((c.z - bodyCenter.z) * 1.4 + Math.cos(angle) * 0.42) * explodeAmount;
      }

      partData[i * 4 + 0] = dx;
      partData[i * 4 + 1] = dy;
      partData[i * 4 + 2] = dz;
      partData[i * 4 + 3] = isVisible ? 1 : 0;

      selectedData[i * 4 + 0] = isSelected ? 255 : isHovered ? 140 : 0;
      selectedData[i * 4 + 1] = isHovered && !isSelected ? 255 : 0;

      const picker = pickers[i];
      if (picker) {
        picker.position.set(dx, dy, dz);
        picker.updateMatrix();
        picker.updateMatrixWorld(true);
      }
    }

    partTexture.needsUpdate = true;
    selectionTexture.needsUpdate = true;
  };

  // Stream BodyParts3D chunks
  (async () => {
    try {
      const atlas = await loadAtlasJson();
      if (disposed) return;
      atlasData = atlas;

      const width = THREE.MathUtils.ceilPowerOfTwo(atlas.parts.length);
      partData = new Float32Array(width * 4);
      selectedData = new Uint8Array(width * 4);

      partTexture = new THREE.DataTexture(partData, width, 1, THREE.RGBAFormat, THREE.FloatType);
      partTexture.minFilter = THREE.NearestFilter;
      partTexture.magFilter = THREE.NearestFilter;
      partTexture.needsUpdate = true;

      selectionTexture = new THREE.DataTexture(selectedData, width, 1);
      selectionTexture.minFilter = THREE.NearestFilter;
      selectionTexture.magFilter = THREE.NearestFilter;
      selectionTexture.needsUpdate = true;

      const builtPartsMeta: Record<string, AnatomicalPartMeta> = {
        SYN_RIGHT_LUNG: {
          id: 'SYN_RIGHT_LUNG',
          homologyGroup: 'respiratory',
          name: 'Nhu mô Phổi phải (3 thùy — Right lung)',
          latinName: 'Pulmo dexter (Lobus superior, medius, inferior)',
          system: 'respiratory',
          summary:
            'Phổi phải gồm 3 thùy (trên, giữa, dưới) bao bọc cây phế quản phân thùy và động/tĩnh mạch phổi BodyParts3D bên trong.',
          structureDetails:
            'Hiển thị bán trong suốt để quan sát đồng thời nhu mô phổi và cây phế quản bên trong; bấm "Bóc ra" để bóc lớp nhu mô lộ toàn bộ cây phế quản.',
          speciesNotes: 'Bổ sung nhu mô bao bọc hoàn chỉnh dữ liệu cây phế quản BodyParts3D.',
          pathologyOrVariation: 'Hỗ trợ mặt cắt 3D, bóc tách riêng lẻ và hô hấp giãn nở theo thời gian thực.',
          metrics: [
            { label: 'Phân thùy', value: '3 thùy (Trên · Giữa · Dưới)' },
            { label: 'Cây phế quản', value: '10 phân thùy bên trong' },
          ],
        },
        SYN_LEFT_LUNG: {
          id: 'SYN_LEFT_LUNG',
          homologyGroup: 'respiratory',
          name: 'Nhu mô Phổi trái (2 thùy & Khuyết tim — Left lung)',
          latinName: 'Pulmo sinister (Incisura cardiaca)',
          system: 'respiratory',
          summary:
            'Phổi trái gồm 2 thùy (trên, dưới) có khuyết tim ôm lấy thất trái và mỏm tim.',
          structureDetails:
            'Có thể làm mờ hoặc dùng Dao mổ bóc tách rời để quan sát tim, van tim và phế quản gốc trái.',
          speciesNotes: 'Thể tích nhỏ hơn phổi phải ~10% để nhường chỗ cho tim lệch trái.',
          pathologyOrVariation: 'Giãn nở đồng bộ với nhịp thở sinh lý.',
          metrics: [
            { label: 'Phân thùy', value: '2 thùy + Lưỡi phổi (Lingula)' },
            { label: 'Đặc điểm', value: 'Khuyết tim (Cardiac notch)' },
          ],
        },
        SYN_LIVER_PARENCHYMA: {
          id: 'SYN_LIVER_PARENCHYMA',
          homologyGroup: 'digestive',
          name: 'Nhu mô Gan toàn phần (Thùy phải & Trái — Liver)',
          latinName: 'Hepar (Lobus dexter et sinister)',
          system: 'digestive',
          summary:
            'Nhu mô gan đầy đủ nằm dưới vòm hoành phải, bao bọc hệ đường mật trong gan và tĩnh mạch cửa BodyParts3D.',
          structureDetails:
            'Bán trong suốt để thấy cây đường mật và túi mật bên trong; dùng Dao mổ bóc tách để xem trực tiếp hệ mạch cửa gan.',
          speciesNotes: 'Tạng đặc lớn nhất trong khoang bụng.',
          pathologyOrVariation: 'Có thể bóc rời hoặc cắt lát theo 3 mặt phẳng.',
          metrics: [
            { label: 'Phân thùy chính', value: 'Thùy phải · Thùy trái · Thùy đuôi' },
            { label: 'Khối lượng', value: isJuv ? '~550–750 g' : '~1.400–1.600 g' },
          ],
        },
      };

      atlas.parts.forEach((p, idx) => {
        const trueSys = resolveTrueBpSystem(p);
        trueSystemByIdx[idx] = trueSys;

        const minPt = isJuv
          ? pediatricTransformPoint(p.bounds[0][0], p.bounds[0][1], p.bounds[0][2])
          : p.bounds[0];
        const maxPt = isJuv
          ? pediatricTransformPoint(p.bounds[1][0], p.bounds[1][1], p.bounds[1][2])
          : p.bounds[1];
        partIdToIndex.set(p.id, idx);
        const b = new THREE.Box3(
          new THREE.Vector3(
            Math.min(minPt[0], maxPt[0]),
            Math.min(minPt[1], maxPt[1]),
            Math.min(minPt[2], maxPt[2])
          ),
          new THREE.Vector3(
            Math.max(minPt[0], maxPt[0]),
            Math.max(minPt[1], maxPt[1]),
            Math.max(minPt[2], maxPt[2])
          )
        );
        bounds[idx] = b;
        centers[idx] = b.getCenter(new THREE.Vector3());

        const appSys = BP_TO_APP_SYSTEM[trueSys];
        const sizeVec = b.getSize(new THREE.Vector3());
        builtPartsMeta[p.id] = {
          id: p.id,
          homologyGroup: inferHomology(p.name, trueSys),
          name: p.name,
          latinName: `${p.conceptId} · ${trueSys}`,
          system: appSys,
          summary: `Cấu trúc giải phẫu "${p.name}" thuộc ${BP_SYSTEM_VI_DESC[trueSys]}.`,
          structureDetails: `Dữ liệu lưới quét y khoa BodyParts3D 4.0 (${Math.round(p.indexCount / 3).toLocaleString()} tam giác, ${p.vertexCount.toLocaleString()} đỉnh).`,
          speciesNotes:
            isJuv
              ? 'Biến thể giải phẫu Nhi khoa biến đổi tỷ lệ từ bộ BodyParts3D 4.0.'
              : 'Mô hình người trưởng thành chuẩn giải phẫu BodyParts3D 4.0 (CC BY 4.0).',
          pathologyOrVariation:
            'Hỗ trợ bóc tách riêng từng bộ phận, cô lập khối, cắt lớp 3D và kiểm tra độ sâu nhiều lớp.',
          metrics: [
            { label: 'Mã BodyParts3D', value: p.conceptId },
            { label: 'Hệ giải phẫu', value: trueSys },
            { label: 'Số tam giác', value: Math.round(p.indexCount / 3).toLocaleString() },
            {
              label: 'Kích thước hộp (cm)',
              value: `${(sizeVec.x * 100).toFixed(1)} × ${(sizeVec.y * 100).toFixed(1)} × ${(sizeVec.z * 100).toFixed(1)}`,
            },
          ],
        };
      });

      (Object.keys(BP_SYSTEM_COLORS) as BpSystemId[]).forEach((sys) => {
        const fin = BP_SYSTEM_FINISH[sys];
        const mat = new THREE.MeshPhysicalMaterial({
          color: BP_SYSTEM_COLORS[sys],
          roughness: fin.roughness,
          metalness: 0.04,
          clearcoat: fin.clearcoat,
          clearcoatRoughness: 0.25,
          sheen: fin.sheen,
          sheenColor: new THREE.Color('#ffd8d8'),
          side: THREE.DoubleSide,
          transparent: sys === 'integumentary',
          opacity: sys === 'integumentary' ? 0.2 : 1,
          depthWrite: sys !== 'integumentary',
          clippingPlanes,
          clipShadows: true,
        });
        const ghost = { value: sys === 'integumentary' ? 1 : 0 };
        mat.userData.ghost = ghost;
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.partState = { value: partTexture };
          shader.uniforms.selectionState = { value: selectionTexture };
          shader.uniforms.stateWidth = { value: width };
          shader.uniforms.ghost = ghost;
          shader.uniforms.uTime = uTime;
          shader.uniforms.uHeartCenter = uHeartCenter;
          shader.uniforms.uChestCenter = uChestCenter;
          shader.uniforms.uHeartHz = uHeartHz;
          shader.vertexShader =
            'attribute float partIndex; attribute float physioType; uniform sampler2D partState; uniform sampler2D selectionState; uniform float stateWidth; uniform float uTime; uniform vec3 uHeartCenter; uniform vec3 uChestCenter; uniform float uHeartHz; varying float partVisible; varying float partSelected; varying float partHovered;\n' +
            shader.vertexShader;
          shader.vertexShader = shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             vec2 stateUv = vec2((partIndex + 0.5) / stateWidth, 0.5);
             vec4 st = texture2D(partState, stateUv);
             if (physioType > 0.5 && physioType < 1.5) {
               float beat = pow(max(0.0, sin(uTime * 6.28318 * uHeartHz)), 4.0) * 0.075;
               transformed = uHeartCenter + (transformed - uHeartCenter) * (1.0 + beat);
             } else if (physioType >= 1.5 && physioType < 2.5) {
               float pulse = pow(max(0.0, sin(uTime * 6.28318 * uHeartHz - transformed.y * 3.5)), 4.0) * 0.0028;
               transformed += normalize(objectNormal) * pulse;
             } else if (physioType >= 2.5 && physioType < 3.5) {
               float breath = sin(uTime * 1.65) * 0.042;
               vec3 d = transformed - uChestCenter;
               transformed += vec3(d.x * breath, d.y * breath * 0.45, d.z * breath);
             } else if (physioType >= 3.5) {
               float wave = sin(uTime * 2.4 + transformed.y * 18.0 + transformed.x * 14.0) * 0.0025;
               transformed += normalize(objectNormal) * wave;
             }
             transformed += st.xyz;
             partVisible = st.w;
             vec4 sel = texture2D(selectionState, stateUv);
             partSelected = sel.r;
             partHovered = sel.g;`
          );
          shader.fragmentShader =
            'varying float partVisible; varying float partSelected; varying float partHovered; uniform float ghost;\n' +
            shader.fragmentShader;
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <clipping_planes_fragment>',
            '#include <clipping_planes_fragment>\nif (partVisible < 0.5) discard;'
          );
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
             diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.08, 0.72, 0.96), partHovered * 0.48);
             diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.58, 0.08), partSelected * 0.75);`
          );
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
             if (ghost > 0.5) {
               diffuseColor.a *= mix(1.0, 0.2, pow(facing, 1.4));
             }
             outgoingLight = mix(outgoingLight, vec3(0.15, 0.75, 1.0), partSelected * pow(1.0 - facing, 2.2) * 0.7);
             #include <opaque_fragment>`
          );
        };
        materialsBySystem.set(sys, mat);
      });

      callbacks.onParts?.(builtPartsMeta);
      applyCurrentState(lastVisualParams);

      let loaded = 0;
      let cursor = 0;
      const loadChunk = async (ci: number) => {
        const chunk = atlas.chunks[ci];
        const hasGzip = Boolean(chunk.gzip && typeof DecompressionStream !== 'undefined');
        const base = import.meta.env.BASE_URL || '/';
        const rawUrl = (hasGzip ? chunk.gzip! : chunk.url).replace('/models/', `${base}models/human/`);
        const res = await fetch(rawUrl, { signal: abort.signal });
        const buf = await decodeChunkResponse(res, chunk.bytes, hasGzip);
        if (disposed) return;

        const groups = new Map<BpSystemId, THREE.BufferGeometry[]>();

        atlas.parts.forEach((p, i) => {
          if (p.chunk !== ci) return;
          const trueSys = trueSystemByIdx[i] ?? p.system;
          const rawPos = new Float32Array(buf, p.positions, p.vertexCount * 3);
          const posAttr = isJuv ? new Float32Array(rawPos.length) : rawPos;
          if (isJuv) {
            for (let vi = 0; vi < p.vertexCount; vi++) {
              const [tx, ty, tz] = pediatricTransformPoint(
                rawPos[vi * 3],
                rawPos[vi * 3 + 1],
                rawPos[vi * 3 + 2]
              );
              posAttr[vi * 3] = tx;
              posAttr[vi * 3 + 1] = ty;
              posAttr[vi * 3 + 2] = tz;
            }
          }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.BufferAttribute(posAttr, 3));
          g.setAttribute(
            'normal',
            new THREE.BufferAttribute(new Int16Array(buf, p.normals, p.vertexCount * 3), 3, true)
          );
          g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, p.indices, p.indexCount), 1));
          g.boundingBox = bounds[i].clone();
          g.computeBoundingSphere();

          const pickMesh = new THREE.Mesh(g, SHARED_PICK_MAT);
          pickMesh.matrixAutoUpdate = false;
          pickers[i] = pickMesh;
          geometriesToDispose.push(g);

          g.setAttribute(
            'partIndex',
            new THREE.BufferAttribute(new Float32Array(p.vertexCount).fill(i), 1)
          );
          const pName = p.name.toLowerCase();
          let pType = 0;
          if (
            trueSys === 'cardiac' ||
            pName.includes('heart') ||
            pName.includes('pericardi') ||
            pName.includes('myocardi')
          ) {
            pType = 1;
          } else if (trueSys === 'arterial') {
            pType = 2;
          } else if (trueSys === 'respiratory') {
            pType = 3;
          } else if (trueSys === 'digestive') {
            pType = 4;
          }
          g.setAttribute(
            'physioType',
            new THREE.BufferAttribute(new Float32Array(p.vertexCount).fill(pType), 1)
          );

          const list = groups.get(trueSys) ?? [];
          list.push(g);
          groups.set(trueSys, list);
        });

        groups.forEach((gs, sys) => {
          const merged = mergeGeometries(gs, false);
          if (!merged) return;
          geometriesToDispose.push(merged);
          const mesh = new THREE.Mesh(merged, materialsBySystem.get(sys));
          mesh.frustumCulled = false;
          mesh.castShadow = sys !== 'integumentary';
          mesh.receiveShadow = true;
          scaleGroup.add(mesh);
        });

        loaded += 1;
        callbacks.onProgress?.(Math.round((loaded / atlas.chunks.length) * 100));
      };

      await Promise.all(
        Array.from({ length: 3 }, async () => {
          while (cursor < atlas.chunks.length && !disposed) {
            const idx = cursor++;
            await loadChunk(idx);
          }
        })
      );
    } catch (err) {
      if (!disposed) {
        console.warn('BodyParts3D load warning:', err);
      }
    }
  })();

  const worldBox = new THREE.Box3();
  const hitTmp = new THREE.Vector3();

  return {
    root,
    applyMorph: (morphs) => {
      const s = morphs.uniformScale ?? 1.0;
      scaleGroup.scale.setScalar(s);
    },
    animate: (timeSec) => {
      uTime.value = timeSec;
      const breath = 1.0 + 0.045 * Math.sin(timeSec * 1.65);
      for (const item of parenchymaItems) {
        if (item.kind === 'lung') {
          item.mesh.scale.set(
            item.baseScale.x * breath,
            item.baseScale.y * (1 + (breath - 1) * 0.45),
            item.baseScale.z * breath
          );
        }
      }
    },
    applyVisualState: applyCurrentState,
    raycastPick: (raycaster, clipActive, clipPlane): RaycastPickResult | null => {
      if (!atlasData || !partData) return null;
      const localRaycaster = new THREE.Raycaster(
        raycaster.ray.origin.clone(),
        raycaster.ray.direction.clone(),
        raycaster.near,
        raycaster.far
      );
      const invMat = new THREE.Matrix4().copy(scaleGroup.matrixWorld).invert();
      localRaycaster.ray.applyMatrix4(invMat);

      interface RawHit {
        partId: string;
        distance: number;
        opacity: number;
        point: THREE.Vector3;
        normal: THREE.Vector3;
      }
      const rawHits: RawHit[] = [];

      // Check BodyParts3D 2,234 pickers
      for (let i = 0; i < atlasData.parts.length; i++) {
        if ((partData[i * 4 + 3] ?? 0) < 0.5) continue;
        const mesh = pickers[i];
        if (!mesh) continue;

        worldBox.copy(bounds[i]).translate(mesh.position);
        if (!localRaycaster.ray.intersectBox(worldBox, hitTmp)) continue;

        const hits = localRaycaster.intersectObject(mesh, false);
        for (const h of hits) {
          const worldPt = h.point.clone().applyMatrix4(scaleGroup.matrixWorld);
          if (clipActive && clipPlane.distanceToPoint(worldPt) < -0.001) continue;
          const trueSys = trueSystemByIdx[i] ?? atlasData.parts[i].system;
          const mat = materialsBySystem.get(trueSys);
          const effOp = mat ? mat.opacity : 1;
          const worldNorm = h.face
            ? h.face.normal.clone().transformDirection(scaleGroup.matrixWorld).normalize()
            : new THREE.Vector3(0, 1, 0);
          rawHits.push({
            partId: atlasData.parts[i].id,
            distance: h.distance,
            opacity: effOp,
            point: worldPt,
            normal: worldNorm,
          });
          break;
        }
      }

      // Check Lung/Liver Parenchyma shells too
      for (const item of parenchymaItems) {
        if (!item.mesh.visible) continue;
        const hits = raycaster.intersectObject(item.mesh, false);
        for (const h of hits) {
          if (clipActive && clipPlane.distanceToPoint(h.point) < -0.001) continue;
          const mat = item.mesh.material as THREE.MeshPhysicalMaterial;
          const worldNorm = h.face
            ? h.face.normal.clone().transformDirection(item.mesh.matrixWorld).normalize()
            : new THREE.Vector3(0, 1, 0);
          rawHits.push({
            partId: item.id,
            distance: h.distance,
            opacity: mat.opacity,
            point: h.point.clone(),
            normal: worldNorm,
          });
          break;
        }
      }

      if (rawHits.length === 0) return null;

      rawHits.sort((a, b) => a.distance - b.distance);
      const seen = new Set<string>();
      const uniqueHits: RawHit[] = [];
      for (const h of rawHits) {
        if (seen.has(h.partId)) continue;
        seen.add(h.partId);
        uniqueHits.push(h);
      }

      const passThrough = lastVisualParams.passThroughTranslucent;
      const chosen = passThrough
        ? uniqueHits.find((h) => h.opacity >= 0.58) ?? uniqueHits[0]
        : uniqueHits[0];

      const allHits: RaycastHitLayer[] = uniqueHits.slice(0, 12).map((h) => ({
        partId: h.partId,
        distance: h.distance,
      }));

      return {
        partId: chosen.partId,
        point: chosen.point,
        normal: chosen.normal,
        allHits,
      };
    },
    getPartBox: (partId) => {
      const paren = parenchymaItems.find((x) => x.id === partId);
      if (paren) {
        return new THREE.Box3().setFromObject(paren.mesh);
      }
      const idx = partIdToIndex.get(partId);
      if (idx === undefined || !bounds[idx]) return null;
      const offset = partData
        ? new THREE.Vector3(partData[idx * 4], partData[idx * 4 + 1], partData[idx * 4 + 2])
        : new THREE.Vector3();
      const box = bounds[idx].clone().translate(offset);
      box.applyMatrix4(scaleGroup.matrixWorld);
      return box;
    },
    getStats: () => ({
      meshCount: (atlasData?.parts.length ?? 0) + parenchymaItems.length,
      triangleCount: (atlasData?.triangles ?? 0) + 3456,
    }),
    setOnPartsReady: (cb) => {
      callbacks.onParts = cb;
    },
    setOnLoadProgress: (cb) => {
      callbacks.onProgress = cb;
    },
    dispose: () => {
      disposed = true;
      abort.abort();
      geometriesToDispose.forEach((g) => g.dispose());
      materialsBySystem.forEach((m) => m.dispose());
      parenchymaItems.forEach((p) => (p.mesh.material as THREE.Material).dispose());
      partTexture?.dispose();
      selectionTexture?.dispose();
    },
  };
}
