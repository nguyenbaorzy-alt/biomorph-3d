import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  AnatomicalPartMeta,
  HomologyGroup,
  OrganSystemId,
} from '../../types/anatomy';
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
  muscular: '#a84042',
  cardiac: '#bd2634',
  sensory: '#b0c8ce',
  arterial: '#cc3538',
  venous: '#3c6ea8',
  nervous: '#e2bd56',
  respiratory: '#d48d96',
  digestive: '#bd7c63',
  urinary: '#b47961',
  lymphatic: '#879f7c',
  endocrine: '#c5a09a',
  reproductive: '#bda098',
  integumentary: '#d4ad96',
  connective: '#aec3bb',
};

const BP_SYSTEM_FINISH: Record<BpSystemId, { roughness: number; clearcoat: number; sheen: number }> = {
  skeletal: { roughness: 0.78, clearcoat: 0.06, sheen: 0 },
  connective: { roughness: 0.65, clearcoat: 0.12, sheen: 0.15 },
  muscular: { roughness: 0.58, clearcoat: 0.25, sheen: 0.3 },
  cardiac: { roughness: 0.26, clearcoat: 0.78, sheen: 0 },
  arterial: { roughness: 0.34, clearcoat: 0.55, sheen: 0 },
  venous: { roughness: 0.36, clearcoat: 0.5, sheen: 0 },
  nervous: { roughness: 0.45, clearcoat: 0.32, sheen: 0 },
  respiratory: { roughness: 0.46, clearcoat: 0.4, sheen: 0 },
  digestive: { roughness: 0.38, clearcoat: 0.62, sheen: 0 },
  urinary: { roughness: 0.36, clearcoat: 0.58, sheen: 0 },
  lymphatic: { roughness: 0.52, clearcoat: 0.22, sheen: 0 },
  endocrine: { roughness: 0.42, clearcoat: 0.45, sheen: 0 },
  reproductive: { roughness: 0.45, clearcoat: 0.4, sheen: 0 },
  sensory: { roughness: 0.32, clearcoat: 0.6, sheen: 0 },
  integumentary: { roughness: 0.85, clearcoat: 0.05, sheen: 0.35 },
};

const BP_TO_APP_SYSTEM: Record<BpSystemId, OrganSystemId> = {
  integumentary: 'integument',
  skeletal: 'skeletal',
  connective: 'skeletal',
  muscular: 'muscular',
  cardiac: 'circulatory',
  arterial: 'circulatory',
  venous: 'circulatory',
  lymphatic: 'circulatory',
  respiratory: 'respiratory_visceral',
  digestive: 'respiratory_visceral',
  urinary: 'respiratory_visceral',
  reproductive: 'respiratory_visceral',
  endocrine: 'respiratory_visceral',
  nervous: 'nervous',
  sensory: 'nervous',
};

const BP_SYSTEM_VI_DESC: Record<BpSystemId, string> = {
  skeletal: 'Hệ xương (BodyParts3D)',
  muscular: 'Hệ cơ vân (BodyParts3D)',
  cardiac: 'Tim & màng tim (BodyParts3D)',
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
  if (sys === 'cardiac' || n.includes('heart') || n.includes('ventricle') || n.includes('atrium')) return 'heart';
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

function pediatricTransformPoint(x: number, y: number, z: number): [number, number, number] {
  // Anatomically accurate pediatric transformation on BodyParts3D coordinates (adult height ~1.73m -> child ~1.18m):
  // - Larger head/cranium relative to body (~1:4.3 vs 1:7.5)
  // - Shorter legs (0.64x) & slightly narrower pelvis/shoulders
  const nx =
    y >= 1.48
      ? x * 1.16
      : y >= 0.85
      ? x * 0.86
      : x * 0.84;

  let ny: number;
  if (y < 0.85) {
    ny = y * 0.635; // 0 -> 0.54
  } else if (y < 1.48) {
    ny = 0.54 + (y - 0.85) * 0.68; // 0.54 -> 0.968
  } else {
    ny = 0.968 + (y - 1.48) * 0.86; // 0.968 -> 1.183
  }

  const nz =
    y >= 1.48
      ? z * 1.16
      : y >= 0.85
      ? z * 0.92
      : z * 0.86;

  return [nx, ny, nz];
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
  const centers: THREE.Vector3[] = [];
  const bounds: THREE.Box3[] = [];
  const pickers: (THREE.Mesh | undefined)[] = [];
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsBySystem = new Map<BpSystemId, THREE.MeshPhysicalMaterial>();

  const uTime = { value: 0 };
  const heartCenterPt = isJuv
    ? pediatricTransformPoint(0.02, 1.24, 0.03)
    : [0.02, 1.24, 0.03];
  const chestCenterPt = isJuv
    ? pediatricTransformPoint(0.0, 1.26, 0.0)
    : [0.0, 1.26, 0.0];
  const uHeartCenter = { value: new THREE.Vector3(...heartCenterPt) };
  const uChestCenter = { value: new THREE.Vector3(...chestCenterPt) };
  const uHeartHz = { value: isJuv ? 1.75 : 1.2 };

  let lastVisualParams: VisualStateParams = {
    layers: {
      integument: { visible: true, opacity: 0.22 },
      skeletal: { visible: true, opacity: 1 },
      muscular: { visible: true, opacity: 0.45 },
      circulatory: { visible: true, opacity: 1 },
      respiratory_visceral: { visible: true, opacity: 0.92 },
      nervous: { visible: true, opacity: 1 },
      custom: { visible: true, opacity: 1 },
    },
    renderMode: 'shaded',
    explodeAmount: 0,
    selectedPartId: null,
    hoveredPartId: null,
    isolatedPartId: null,
    hiddenPartIds: new Set<string>(),
    clippingPlanes,
  };

  const applyCurrentState = (params: VisualStateParams) => {
    lastVisualParams = params;
    if (!atlasData || !partTexture || !selectionTexture || !partData || !selectedData) return;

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

    // Update per-system materials (opacity, wireframe, ghost, clippingPlanes)
    materialsBySystem.forEach((mat, bpSys) => {
      const appSys = BP_TO_APP_SYSTEM[bpSys];
      const layer = layers[appSys] ?? { visible: true, opacity: 1 };
      let effOpacity = layer.opacity;
      if (renderMode === 'xray') {
        effOpacity = Math.min(effOpacity, bpSys === 'cardiac' || bpSys === 'arterial' ? 0.65 : 0.24);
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
    const bodyCenter = new THREE.Vector3(0, 0.88, 0);

    for (let i = 0; i < atlasData.parts.length; i++) {
      const p = atlasData.parts[i];
      const appSys = BP_TO_APP_SYSTEM[p.system];
      const layer = layers[appSys] ?? { visible: true, opacity: 1 };
      const isSelected = selectedPartId === p.id;
      const isHovered = hoveredPartId === p.id;

      let isVisible = layer.visible && !hiddenPartIds.has(p.id);
      if (isolatedPartId !== null && isolatedPartId !== p.id) {
        isVisible = false;
      }

      // Smooth radial + anatomical-system explosion offset
      let dx = 0;
      let dy = 0;
      let dz = 0;
      if (explodeAmount > 0.001) {
        const sysIdx = systemList.indexOf(p.system);
        const angle = (sysIdx / systemList.length) * Math.PI * 2;
        const c = centers[i];
        const radialX = (c.x - bodyCenter.x) * 1.4 + Math.sin(angle) * 0.42;
        const radialY = (c.y - bodyCenter.y) * 0.35;
        const radialZ = (c.z - bodyCenter.z) * 1.4 + Math.cos(angle) * 0.42;
        dx = radialX * explodeAmount;
        dy = radialY * explodeAmount;
        dz = radialZ * explodeAmount;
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

  // Start streaming BodyParts3D chunks asynchronously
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

      const builtPartsMeta: Record<string, AnatomicalPartMeta> = {};

      atlas.parts.forEach((p, idx) => {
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

        const appSys = BP_TO_APP_SYSTEM[p.system];
        const sizeVec = b.getSize(new THREE.Vector3());
        builtPartsMeta[p.id] = {
          id: p.id,
          homologyGroup: inferHomology(p.name, p.system),
          name: p.name,
          latinName: `${p.conceptId} · ${p.system}`,
          system: appSys,
          summary: `Cấu trúc giải phẫu thực tế "${p.name}" thuộc ${BP_SYSTEM_VI_DESC[p.system]}.`,
          structureDetails: `Dữ liệu lưới quét y khoa BodyParts3D 4.0 (${(p.indexCount / 3).toLocaleString()} tam giác, ${p.vertexCount.toLocaleString()} đỉnh).`,
          speciesNotes:
            'Mô hình người trưởng thành chuẩn giải phẫu từ dự án BodyParts3D / human-atlas (CC BY 4.0).',
          pathologyOrVariation:
            'Hỗ trợ bóc tách riêng lẻ, cô lập khối, mặt cắt 3D và tách rời từng cấu trúc trong tổng số 2.234 bộ phận.',
          metrics: [
            { label: 'Mã BodyParts3D', value: p.conceptId },
            { label: 'Hệ chi tiết', value: p.system },
            { label: 'Số tam giác', value: Math.round(p.indexCount / 3).toLocaleString() },
            {
              label: 'Kích thước hộp (cm)',
              value: `${(sizeVec.x * 100).toFixed(1)} × ${(sizeVec.y * 100).toFixed(1)} × ${(sizeVec.z * 100).toFixed(1)}`,
            },
          ],
        };
      });

      // Create batched shader material per BodyParts3D system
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
          opacity: sys === 'integumentary' ? 0.22 : 1,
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
             diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.22, 0.78, 0.96), partHovered * 0.45);
             diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.65, 0.16), partSelected * 0.72);`
          );
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
             if (ghost > 0.5) {
               diffuseColor.a *= mix(1.0, 0.2, pow(facing, 1.4));
             }
             outgoingLight = mix(outgoingLight, vec3(0.25, 0.85, 1.0), partSelected * pow(1.0 - facing, 2.2) * 0.65);
             #include <opaque_fragment>`
          );
        };
        materialsBySystem.set(sys, mat);
      });

      // Notify UI of all 2,234 parts
      callbacks.onParts?.(builtPartsMeta);
      applyCurrentState(lastVisualParams);

      // Stream all 15 chunks concurrently (3 workers)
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

          const pickMesh = new THREE.Mesh(g);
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
            (p.system === 'cardiac' && p.bounds[1][1] < 1.48) ||
            pName.includes('heart') ||
            pName.includes('pericardi') ||
            pName.includes('myocardi')
          ) {
            pType = 1;
          } else if (p.system === 'arterial') {
            pType = 2;
          } else if (p.system === 'respiratory') {
            pType = 3;
          } else if (p.system === 'digestive') {
            pType = 4;
          }
          g.setAttribute(
            'physioType',
            new THREE.BufferAttribute(new Float32Array(p.vertexCount).fill(pType), 1)
          );
          const list = groups.get(p.system) ?? [];
          list.push(g);
          groups.set(p.system, list);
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

      let bestDist = Infinity;
      let bestIdx = -1;
      let bestPoint = new THREE.Vector3();
      let bestNormal = new THREE.Vector3(0, 1, 0);

      const hasSolidVisible = atlasData.parts.some(
        (p, i) => p.system !== 'integumentary' && (partData![i * 4 + 3] ?? 0) > 0.5
      );

      for (let i = 0; i < atlasData.parts.length; i++) {
        if ((partData[i * 4 + 3] ?? 0) < 0.5) continue;
        const p = atlasData.parts[i];
        if (hasSolidVisible && p.system === 'integumentary') continue;
        const mesh = pickers[i];
        if (!mesh) continue;

        worldBox.copy(bounds[i]).translate(mesh.position);
        if (!localRaycaster.ray.intersectBox(worldBox, hitTmp)) continue;

        const hits = localRaycaster.intersectObject(mesh, false);
        for (const h of hits) {
          const worldPt = h.point.clone().applyMatrix4(scaleGroup.matrixWorld);
          if (clipActive && clipPlane.distanceToPoint(worldPt) < -0.001) continue;
          if (h.distance < bestDist) {
            bestDist = h.distance;
            bestIdx = i;
            bestPoint = worldPt;
            if (h.face) {
              bestNormal = h.face.normal
                .clone()
                .transformDirection(scaleGroup.matrixWorld)
                .normalize();
            }
          }
          break;
        }
      }

      if (bestIdx < 0) return null;
      return {
        partId: atlasData.parts[bestIdx].id,
        point: bestPoint,
        normal: bestNormal,
      };
    },
    getPartBox: (partId) => {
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
      meshCount: atlasData?.parts.length ?? 0,
      triangleCount: atlasData?.triangles ?? 0,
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
      partTexture?.dispose();
      selectionTexture?.dispose();
    },
  };
}
