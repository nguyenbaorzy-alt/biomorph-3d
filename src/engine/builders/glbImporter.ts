import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  AnatomicalPartMeta,
  OrganSystemId,
  SpecimenDefinition,
} from '../../types/anatomy';
import { tagAnatomyMesh } from '../materials';
import { BuiltSpecimen } from './types';

function inferSystemFromMeshName(name: string): OrganSystemId {
  const n = name.toLowerCase();
  if (/(bone|skull|cranium|rib|spine|vertebra|pelvis|femur|humerus|jaw|skeleton|clavicle)/.test(n)) {
    return 'skeletal';
  }
  if (/(muscle|musc|bicep|pectoral|deltoid|quad|glute|tendon|flesh)/.test(n)) {
    return 'muscular';
  }
  if (/(heart|cor\b|ventricle|atrium|valve|myocard)/.test(n)) {
    return 'cardiac';
  }
  if (/(aorta|artery|arterial|carotid|coronary)/.test(n)) {
    return 'arterial';
  }
  if (/(vein|venous|vena|jugular|saphenous)/.test(n)) {
    return 'venous';
  }
  if (/(lung|trachea|bronch|gill|pleura|diaphragm)/.test(n)) {
    return 'respiratory';
  }
  if (/(liver|stomach|gut|intestine|colon|esophag|pancreas|spleen)/.test(n)) {
    return 'digestive';
  }
  if (/(kidney|ureter|bladder|urethra|renal)/.test(n)) {
    return 'urinary';
  }
  if (/(brain|nerve|spinal|neuron|cereb|cortex|optic)/.test(n)) {
    return 'nervous';
  }
  return 'custom';
}

export interface ImportedSpecimenPackage {
  definition: SpecimenDefinition;
  build: (clippingPlanes: THREE.Plane[]) => BuiltSpecimen;
}

export async function loadGlbSpecimen(file: File): Promise<ImportedSpecimenPackage> {
  const buffer = await file.arrayBuffer();
  const loader = new GLTFLoader();

  const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
    loader.parse(buffer, '', resolve, reject);
  });

  // Compute bounding box & normalize model to ~1.65 units tall centered at origin base
  const rawScene = gltf.scene;
  const box = new THREE.Box3().setFromObject(rawScene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const normScale = 1.6 / maxDim;

  const parts: Record<string, AnatomicalPartMeta> = {};
  let meshIdx = 0;

  rawScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      meshIdx += 1;
      const rawName = obj.name?.trim() || `Mesh_${meshIdx}`;
      const partId = `imp_${rawName.replace(/[^a-zA-Z0-9_]/g, '_')}_${meshIdx}`;
      const system = inferSystemFromMeshName(rawName);

      if (!parts[partId]) {
        parts[partId] = {
          id: partId,
          homologyGroup: 'custom',
          name: rawName,
          latinName: `Imported · ${system}`,
          system,
          summary: `Khối lưới giải phẫu "${rawName}" được nạp từ tệp ${file.name}.`,
          structureDetails: `Tự động ánh xạ vào nhóm hệ cơ quan (${system}) dựa trên tên node trong cảnh 3D.`,
          speciesNotes: 'Hỗ trợ đầy đủ mặt cắt 3D, tách rời (Exploded View), X-Ray, Wireframe và ghim chú thích.',
          pathologyOrVariation: 'Có thể điều chỉnh tỷ lệ hình thái qua thanh trượt tham số.',
          metrics: [
            { label: 'Nguồn tệp', value: file.name },
            { label: 'Hệ phân loại', value: system },
          ],
        };
      }
      obj.userData.__importPartId = partId;
      obj.userData.__importSystem = system;
    }
  });

  const cleanName = file.name.replace(/\.(glb|gltf)$/i, '');
  const id = `imported_${Date.now()}`;

  const definition: SpecimenDefinition = {
    id,
    name: `${cleanName} (Nạp ngoài)`,
    scientificName: file.name,
    category: 'imported',
    badge: 'GLB / GLTF · Tùy chỉnh',
    description: `Mô hình 3D ngoài nạp từ tệp "${file.name}" với ${meshIdx} khối lưới được tự động phân tích & ánh xạ hệ cơ quan.`,
    morphologySummary: `${meshIdx} meshes · Chuẩn hóa kích thước tự động · Tương thích mọi công cụ bóc tách.`,
    morphParams: [
      {
        id: 'uniformScale',
        label: 'Tỷ lệ tổng thể',
        min: 0.5,
        max: 1.6,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Điều chỉnh kích thước tổng thể của mô hình nạp ngoài.',
      },
    ],
    parts,
    defaultCamera: {
      position: [2.0, 1.25, 2.6],
      target: [0, 0.8, 0],
    },
    supineCamera: {
      position: [1.45, 2.0, 1.4],
      target: [0, 0.9, 0],
    },
  };

  return {
    definition,
    build: (clippingPlanes: THREE.Plane[]): BuiltSpecimen => {
      const root = new THREE.Group();
      const scaleGroup = new THREE.Group();
      const clone = rawScene.clone(true);

      clone.scale.setScalar(normScale);
      clone.position.set(
        -center.x * normScale,
        -box.min.y * normScale,
        -center.z * normScale
      );

      // Compute explode directions outward from model center
      clone.updateMatrixWorld(true);
      const modelCenterWorld = new THREE.Vector3(0, (size.y * normScale) * 0.5, 0);

      clone.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          const partId = (obj.userData.__importPartId as string) || 'custom_part';
          const system = (obj.userData.__importSystem as OrganSystemId) || 'custom';

          // Clone material so clipping/opacity doesn't mutate shared cached assets
          const oldMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
          const clonedMat = oldMat
            ? oldMat.clone()
            : new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.5 });

          if ('side' in clonedMat) clonedMat.side = THREE.DoubleSide;
          if ('clippingPlanes' in clonedMat) clonedMat.clippingPlanes = clippingPlanes;
          if ('clipShadows' in clonedMat) clonedMat.clipShadows = true;
          obj.material = clonedMat;

          const worldPos = new THREE.Vector3();
          obj.getWorldPosition(worldPos);
          const explodeDir = worldPos.sub(modelCenterWorld);
          if (explodeDir.lengthSq() < 0.0001) {
            explodeDir.set(0, 0.5, 0.3);
          } else {
            explodeDir.normalize().multiplyScalar(0.5);
          }

          tagAnatomyMesh(obj, partId, system, explodeDir);
        }
      });

      scaleGroup.add(clone);
      root.add(scaleGroup);

      return {
        root,
        applyMorph: (morphs) => {
          const s = morphs.uniformScale ?? 1.0;
          scaleGroup.scale.setScalar(s);
        },
        animate: () => {
          // Static imported mesh
        },
      };
    },
  };
}
