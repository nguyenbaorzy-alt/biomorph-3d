import * as THREE from 'three';
import { OrganSystemId } from '../../types/anatomy';
import { createAnatomyMaterial, tagAnatomyMesh } from '../materials';
import {
  addBoneSegment,
  addVertebraeAlongCurve,
  createOrganBlob,
  createTaperedTube,
  createTubeFromPoints,
} from './geometryHelpers';
import { BuiltSpecimen } from './types';

function tagGroupMeshes(
  group: THREE.Object3D,
  partId: string,
  systemId: OrganSystemId,
  explodeDir: THREE.Vector3
): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      tagAnatomyMesh(obj, partId, systemId, explodeDir);
    }
  });
}

// ============================================================================
// 1. CANINE SPECIMEN (Quadruped Mammal)
// ============================================================================
export function buildCanineSpecimen(clippingPlanes: THREE.Plane[]): BuiltSpecimen {
  const root = new THREE.Group();

  const furMat = () => createAnatomyMaterial('integument_fur', clippingPlanes);
  const boneMat = () => createAnatomyMaterial('bone', clippingPlanes);
  const eyeSocketMat = () => createAnatomyMaterial('eye_socket', clippingPlanes);
  const cartMat = () => createAnatomyMaterial('cartilage', clippingPlanes);
  const muscleMat = () => createAnatomyMaterial('muscle', clippingPlanes);
  const muscleDeepMat = () => createAnatomyMaterial('muscle_deep', clippingPlanes);
  const heartMat = () => createAnatomyMaterial('heart', clippingPlanes);
  const arteryMat = () => createAnatomyMaterial('artery', clippingPlanes);
  const veinMat = () => createAnatomyMaterial('vein', clippingPlanes);
  const lungMat = () => createAnatomyMaterial('lung', clippingPlanes);
  const liverMat = () => createAnatomyMaterial('liver', clippingPlanes);
  const digestMat = () => createAnatomyMaterial('digestive', clippingPlanes);
  const brainMat = () => createAnatomyMaterial('nervous', clippingPlanes);
  const nerveMat = () => createAnatomyMaterial('nerve_cord', clippingPlanes);

  // Body aligned along Z (+Z is anterior/head, -Z is posterior/tail, +Y is dorsal/up)
  const integumentPivot = new THREE.Group();
  root.add(integumentPivot);

  const craniumPivot = new THREE.Group();
  craniumPivot.position.set(0, 0.92, 0.62);
  root.add(craniumPivot);

  const snoutPivot = new THREE.Group();
  snoutPivot.position.set(0, -0.015, 0.08);
  craniumPivot.add(snoutPivot);

  const bodyStretchPivot = new THREE.Group();
  root.add(bodyStretchPivot);

  const spinePivot = new THREE.Group();
  const ribPivot = new THREE.Group();
  const pelvisPivot = new THREE.Group();
  const forelimbPivot = new THREE.Group();
  const hindlimbPivot = new THREE.Group();
  const musclePivot = new THREE.Group();
  const heartPivot = new THREE.Group();
  heartPivot.position.set(0.015, 0.62, 0.2);
  const vascularPivot = new THREE.Group();
  const respPivot = new THREE.Group();
  const digestPivot = new THREE.Group();
  const nervousPivot = new THREE.Group();

  bodyStretchPivot.add(
    spinePivot,
    ribPivot,
    pelvisPivot,
    forelimbPivot,
    hindlimbPivot,
    musclePivot,
    heartPivot,
    vascularPivot,
    respPivot,
    digestPivot,
    nervousPivot
  );

  // 0. Canine Outer Silhouette Shell
  {
    const fMat = furMat();
    const torsoSkin = new THREE.Mesh(createOrganBlob(0.16, 0.19, 0.48, 20), fMat);
    torsoSkin.position.set(0, 0.72, -0.04);
    const neckSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.125, 0.28, 16), fMat);
    neckSkin.position.set(0, 0.84, 0.46);
    neckSkin.rotation.x = 0.85;
    const headSkin = new THREE.Mesh(createOrganBlob(0.105, 0.098, 0.145, 16), fMat);
    headSkin.position.set(0, 0.92, 0.66);
    integumentPivot.add(torsoSkin, neckSkin, headSkin);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(createOrganBlob(0.025, 0.065, 0.045, 12), fMat);
      ear.position.set(side * 0.088, 0.97, 0.59);
      ear.rotation.z = side * -0.35;
      integumentPivot.add(ear);
    }
    tagGroupMeshes(integumentPivot, 'cranium', 'integument', new THREE.Vector3(0, 0.45, 0.25));
  }

  // Cranium + eye orbits + adjustable snout
  {
    const bMat = boneMat();
    const brainCase = new THREE.Mesh(
      createOrganBlob(0.088, 0.084, 0.11, 20),
      bMat
    );
    craniumPivot.add(brainCase);
    for (const side of [-1, 1]) {
      const orb = new THREE.Mesh(createOrganBlob(0.018, 0.018, 0.014, 12), eyeSocketMat());
      orb.position.set(side * 0.048, 0.018, 0.075);
      craniumPivot.add(orb);
    }

    const snout = new THREE.Mesh(
      createTaperedTube(
        [
          [0, 0.0, 0.0],
          [0, -0.01, 0.1],
          [0, -0.018, 0.2],
        ],
        (t) => THREE.MathUtils.lerp(0.055, 0.028, t),
        14,
        10
      ),
      bMat
    );
    const mandible = new THREE.Mesh(
      createTaperedTube(
        [
          [0, -0.04, -0.03],
          [0, -0.055, 0.08],
          [0, -0.045, 0.18],
        ],
        (t) => THREE.MathUtils.lerp(0.038, 0.018, t),
        12,
        8
      ),
      bMat
    );
    snoutPivot.add(snout, mandible);
    tagGroupMeshes(craniumPivot, 'cranium', 'skeletal', new THREE.Vector3(0, 0.35, 0.45));
  }

  // Spine (cervical -> thoracic -> lumbar -> tail)
  {
    const sMat = boneMat();
    addVertebraeAlongCurve(
      spinePivot,
      [
        [0, 0.9, 0.56],
        [0, 0.84, 0.38],
        [0, 0.83, 0.1],
        [0, 0.84, -0.25],
        [0, 0.78, -0.48],
        [0, 0.82, -0.68],
        [0, 0.93, -0.84],
      ],
      28,
      (t) => (t > 0.72 ? THREE.MathUtils.lerp(0.022, 0.008, (t - 0.72) / 0.28) : 0.024),
      new THREE.Vector3(0, 1, 0),
      sMat
    );
    tagGroupMeshes(spinePivot, 'spine', 'skeletal', new THREE.Vector3(0, 0.45, -0.15));
  }

  // Deep narrow ribcage + sternebrae
  {
    const rMat = boneMat();
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const z = THREE.MathUtils.lerp(0.32, -0.08, t);
      const halfW = THREE.MathUtils.lerp(0.085, 0.125, Math.sin(t * Math.PI * 0.82));
      const depth = THREE.MathUtils.lerp(0.16, 0.26, Math.sin(t * Math.PI * 0.85));
      for (const side of [-1, 1]) {
        const rib = new THREE.Mesh(
          createTubeFromPoints(
            [
              [side * 0.02, 0.82, z],
              [side * halfW, 0.72, z - 0.01],
              [side * halfW * 0.85, 0.82 - depth * 0.7, z],
              [side * 0.016, 0.82 - depth, z + 0.015],
            ],
            0.008,
            16,
            7
          ),
          rMat
        );
        ribPivot.add(rib);
      }
    }
    const sternum = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.59, 0.33],
          [0, 0.56, 0.14],
          [0, 0.59, -0.06],
        ],
        0.014,
        12,
        8
      ),
      cartMat()
    );
    ribPivot.add(sternum);
    tagGroupMeshes(ribPivot, 'ribcage', 'skeletal', new THREE.Vector3(0, -0.22, 0.25));
  }

  // Inclined narrow pelvis
  {
    const pMat = boneMat();
    for (const side of [-1, 1]) {
      const ilium = new THREE.Mesh(createOrganBlob(0.028, 0.055, 0.11, 14), pMat);
      ilium.position.set(side * 0.065, 0.74, -0.4);
      ilium.rotation.x = 0.55;
      pelvisPivot.add(ilium);
    }
    tagGroupMeshes(pelvisPivot, 'pelvis', 'skeletal', new THREE.Vector3(0, 0.1, -0.4));
  }

  // Forelimbs (Scapula + humerus + radius/ulna + digitigrade paw — NO clavicle!)
  {
    const fMat = boneMat();
    for (const side of [-1, 1]) {
      const scapTop = new THREE.Vector3(side * 0.095, 0.84, 0.24);
      const shoulder = new THREE.Vector3(side * 0.11, 0.63, 0.31);
      const elbow = new THREE.Vector3(side * 0.11, 0.44, 0.21);
      const wrist = new THREE.Vector3(side * 0.105, 0.16, 0.25);
      const paw = new THREE.Vector3(side * 0.105, 0.04, 0.31);

      addBoneSegment(forelimbPivot, scapTop, shoulder, 0.018, 0.022, fMat);
      addBoneSegment(forelimbPivot, shoulder, elbow, 0.017, 0.021, fMat);
      addBoneSegment(forelimbPivot, elbow, wrist, 0.014, 0.017, fMat);
      addBoneSegment(forelimbPivot, wrist, paw, 0.013, 0.014, fMat);
    }
    tagGroupMeshes(forelimbPivot, 'forelimb', 'skeletal', new THREE.Vector3(0.42, -0.25, 0.25));
  }

  // Hindlimbs (Z-shaped digitigrade)
  {
    const hMat = boneMat();
    for (const side of [-1, 1]) {
      const hip = new THREE.Vector3(side * 0.085, 0.7, -0.42);
      const stifle = new THREE.Vector3(side * 0.1, 0.48, -0.32);
      const hock = new THREE.Vector3(side * 0.095, 0.23, -0.48);
      const paw = new THREE.Vector3(side * 0.095, 0.04, -0.4);

      addBoneSegment(hindlimbPivot, hip, stifle, 0.02, 0.024, hMat);
      addBoneSegment(hindlimbPivot, stifle, hock, 0.016, 0.02, hMat);
      addBoneSegment(hindlimbPivot, hock, paw, 0.013, 0.014, hMat);
    }
    tagGroupMeshes(hindlimbPivot, 'hindlimb', 'skeletal', new THREE.Vector3(-0.35, -0.25, -0.35));
  }

  // Musculature
  {
    const mMat = muscleMat();
    const mDeep = muscleDeepMat();
    for (const side of [-1, 1]) {
      const shoulderM = new THREE.Mesh(createOrganBlob(0.048, 0.14, 0.095, 16), mMat);
      shoulderM.position.set(side * 0.115, 0.68, 0.25);
      shoulderM.rotation.x = 0.35;

      const thighM = new THREE.Mesh(createOrganBlob(0.055, 0.15, 0.1, 16), mMat);
      thighM.position.set(side * 0.1, 0.56, -0.39);
      thighM.rotation.x = -0.3;

      const backM = new THREE.Mesh(createOrganBlob(0.052, 0.06, 0.32, 16), mDeep);
      backM.position.set(side * 0.045, 0.79, -0.05);

      musclePivot.add(shoulderM, thighM, backM);
    }
    tagGroupMeshes(musclePivot, 'musculature', 'muscular', new THREE.Vector3(0.4, 0.2, 0));
  }

  // Heart (angled in narrow thorax)
  {
    const hMesh = new THREE.Mesh(createOrganBlob(0.048, 0.056, 0.065, 20), heartMat());
    hMesh.rotation.x = 0.45;
    heartPivot.add(hMesh);
    tagGroupMeshes(heartPivot, 'heart', 'circulatory', new THREE.Vector3(0.28, -0.2, 0.25));
  }

  // Vascular (Horizontal thoracic/abdominal aorta + vena cava)
  {
    const aorta = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0.01, 0.65, 0.22],
          [0.01, 0.76, 0.16],
          [0.01, 0.77, -0.1],
          [0.01, 0.73, -0.4],
        ],
        0.011,
        22,
        8
      ),
      arteryMat()
    );
    const vc = new THREE.Mesh(
      createTubeFromPoints(
        [
          [-0.018, 0.65, 0.24],
          [-0.018, 0.68, -0.05],
          [-0.018, 0.7, -0.38],
        ],
        0.01,
        18,
        8
      ),
      veinMat()
    );
    vascularPivot.add(aorta, vc);
    tagGroupMeshes(vascularPivot, 'vascular', 'circulatory', new THREE.Vector3(-0.25, 0.22, 0));
  }

  // Respiratory (Long trachea + multi-lobe lungs)
  const lungMeshes: THREE.Mesh[] = [];
  {
    const trachea = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.87, 0.56],
          [0, 0.74, 0.36],
          [0, 0.69, 0.18],
        ],
        0.013,
        14,
        8
      ),
      cartMat()
    );
    respPivot.add(trachea);

    for (const side of [-1, 1]) {
      const lung = new THREE.Mesh(createOrganBlob(0.055, 0.085, 0.155, 18), lungMat());
      lung.position.set(side * 0.055, 0.69, 0.12);
      respPivot.add(lung);
      lungMeshes.push(lung);
    }
    tagGroupMeshes(respPivot, 'respiratory', 'respiratory_visceral', new THREE.Vector3(0.32, 0.15, 0.15));
  }

  // Digestive (6-lobe liver, stomach, short carnivore gut)
  {
    const liver = new THREE.Mesh(createOrganBlob(0.075, 0.072, 0.055, 16), liverMat());
    liver.position.set(0, 0.65, -0.05);
    const stomach = new THREE.Mesh(createOrganBlob(0.052, 0.058, 0.068, 16), digestMat());
    stomach.position.set(0.032, 0.64, -0.14);
    const gut = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0.02, 0.63, -0.18],
          [-0.04, 0.6, -0.25],
          [0.04, 0.62, -0.32],
          [0, 0.68, -0.44],
        ],
        0.022,
        22,
        9
      ),
      digestMat()
    );
    digestPivot.add(liver, stomach, gut);
    tagGroupMeshes(digestPivot, 'digestive', 'respiratory_visceral', new THREE.Vector3(-0.32, -0.15, -0.2));
  }

  // Nervous (Brain with large olfactory bulb + horizontal spinal cord)
  {
    const bMat = brainMat();
    const nMat = nerveMat();
    const brain = new THREE.Mesh(createOrganBlob(0.048, 0.044, 0.068, 18), bMat);
    brain.position.set(0, 0.925, 0.63);
    const olfactory = new THREE.Mesh(createOrganBlob(0.026, 0.022, 0.042, 12), bMat);
    olfactory.position.set(0, 0.92, 0.705);
    const cord = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.91, 0.57],
          [0, 0.84, 0.35],
          [0, 0.83, 0.05],
          [0, 0.82, -0.38],
        ],
        0.009,
        22,
        8
      ),
      nMat
    );
    nervousPivot.add(brain, olfactory, cord);
    tagGroupMeshes(nervousPivot, 'nervous', 'nervous', new THREE.Vector3(0, 0.42, 0.1));
  }

  let currentHeartScale = 1.0;

  return {
    root,
    applyMorph: (morphs) => {
      const muscleMass = morphs.muscleMass ?? 1.0;
      const snoutLen = morphs.snoutLength ?? 1.0;
      const bodyLen = morphs.bodyLength ?? 1.0;
      const heartScale = morphs.heartHypertrophy ?? 1.0;

      snoutPivot.scale.set(1, 1, snoutLen);
      bodyStretchPivot.scale.set(1, 1, bodyLen);
      integumentPivot.scale.set(1, 1, bodyLen);
      craniumPivot.position.z = 0.62 * bodyLen;
      musclePivot.scale.set(muscleMass, 0.95 + muscleMass * 0.05, 1.0);
      currentHeartScale = heartScale;
    },
    animate: (timeSec) => {
      const beat = 1.0 + 0.065 * Math.pow(Math.max(0, Math.sin(timeSec * Math.PI * 2 * 1.5)), 4);
      heartPivot.scale.setScalar(currentHeartScale * beat);
      const breath = 1.0 + 0.05 * Math.sin(timeSec * 1.8);
      for (const lm of lungMeshes) lm.scale.set(breath, breath, 1.0 + (breath - 1) * 0.3);
    },
  };
}

// ============================================================================
// 2. AVIAN SPECIMEN (Pigeon / Flying Bird)
// ============================================================================
export function buildAvianSpecimen(clippingPlanes: THREE.Plane[]): BuiltSpecimen {
  const root = new THREE.Group();

  const featherSkinMat = () => createAnatomyMaterial('integument_feather', clippingPlanes);
  const boneMat = () => createAnatomyMaterial('bone', clippingPlanes);
  const eyeSocketMat = () => createAnatomyMaterial('eye_socket', clippingPlanes);
  const keratinMat = () => createAnatomyMaterial('keratin', clippingPlanes);
  const muscleMat = () => createAnatomyMaterial('muscle', clippingPlanes);
  const heartMat = () => createAnatomyMaterial('heart', clippingPlanes);
  const arteryMat = () => createAnatomyMaterial('artery', clippingPlanes);
  const lungMat = () => createAnatomyMaterial('lung', clippingPlanes);
  const airSacMat = () => createAnatomyMaterial('air_sac', clippingPlanes);
  const liverMat = () => createAnatomyMaterial('liver', clippingPlanes);
  const digestMat = () => createAnatomyMaterial('digestive', clippingPlanes);
  const brainMat = () => createAnatomyMaterial('nervous', clippingPlanes);
  const nerveMat = () => createAnatomyMaterial('nerve_cord', clippingPlanes);

  const integumentPivot = new THREE.Group();
  const craniumPivot = new THREE.Group();
  const spinePivot = new THREE.Group();
  const ribPivot = new THREE.Group();
  const keelPivot = new THREE.Group();
  ribPivot.add(keelPivot);

  const pelvisPivot = new THREE.Group();
  const forelimbPivot = new THREE.Group();
  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(0.08, 0.56, 0.12);
  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(-0.08, 0.56, 0.12);
  forelimbPivot.add(leftWingPivot, rightWingPivot);

  const hindlimbPivot = new THREE.Group();
  const musclePivot = new THREE.Group();
  const heartPivot = new THREE.Group();
  heartPivot.position.set(0, 0.45, 0.14);
  const vascularPivot = new THREE.Group();
  const respPivot = new THREE.Group();
  const airSacPivot = new THREE.Group();
  respPivot.add(airSacPivot);
  const digestPivot = new THREE.Group();
  const nervousPivot = new THREE.Group();

  root.add(
    integumentPivot,
    craniumPivot,
    spinePivot,
    ribPivot,
    pelvisPivot,
    forelimbPivot,
    hindlimbPivot,
    musclePivot,
    heartPivot,
    vascularPivot,
    respPivot,
    digestPivot,
    nervousPivot
  );

  // 0. Avian Body Silhouette Shell
  {
    const fMat = featherSkinMat();
    const bodyShell = new THREE.Mesh(createOrganBlob(0.115, 0.145, 0.24, 20), fMat);
    bodyShell.position.set(0, 0.46, 0.01);
    const neckShell = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.068, 0.22, 14), fMat);
    neckShell.position.set(0, 0.67, 0.19);
    neckShell.rotation.x = 0.28;
    const headShell = new THREE.Mesh(createOrganBlob(0.064, 0.062, 0.075, 16), fMat);
    headShell.position.set(0, 0.8, 0.25);
    const tailFan = new THREE.Mesh(createOrganBlob(0.08, 0.012, 0.15, 12), fMat);
    tailFan.position.set(0, 0.42, -0.32);
    tailFan.rotation.x = -0.18;
    integumentPivot.add(bodyShell, neckShell, headShell, tailFan);
    tagGroupMeshes(integumentPivot, 'cranium', 'integument', new THREE.Vector3(0, 0.35, 0.25));
  }

  // Cranium + Eye Orbits + Beak
  {
    const skull = new THREE.Mesh(createOrganBlob(0.056, 0.055, 0.068, 18), boneMat());
    skull.position.set(0, 0.8, 0.25);
    for (const side of [-1, 1]) {
      const orb = new THREE.Mesh(createOrganBlob(0.012, 0.018, 0.018, 10), eyeSocketMat());
      orb.position.set(side * 0.046, 0.808, 0.265);
      craniumPivot.add(orb);
    }
    const beak = new THREE.Mesh(
      createTaperedTube(
        [
          [0, 0.79, 0.3],
          [0, 0.78, 0.36],
          [0, 0.765, 0.41],
        ],
        (t) => THREE.MathUtils.lerp(0.024, 0.004, t),
        10,
        8
      ),
      keratinMat()
    );
    craniumPivot.add(skull, beak);
    tagGroupMeshes(craniumPivot, 'cranium', 'skeletal', new THREE.Vector3(0, 0.35, 0.35));
  }

  // S-curved neck + fused synsacrum + pygostyle
  {
    const sMat = boneMat();
    addVertebraeAlongCurve(
      spinePivot,
      [
        [0, 0.77, 0.22],
        [0, 0.67, 0.16],
        [0, 0.56, 0.21],
        [0, 0.54, 0.05],
        [0, 0.48, -0.15],
        [0, 0.43, -0.28],
      ],
      20,
      (t) => (t < 0.45 ? 0.013 : 0.019),
      new THREE.Vector3(0, 1, 0),
      sMat
    );
    tagGroupMeshes(spinePivot, 'spine', 'skeletal', new THREE.Vector3(0, 0.35, -0.2));
  }

  // Ribcage + Furcula + Keel Sternum
  {
    const rMat = boneMat();
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const z = THREE.MathUtils.lerp(0.14, -0.06, t);
      const w = THREE.MathUtils.lerp(0.07, 0.095, Math.sin(t * Math.PI * 0.85));
      for (const side of [-1, 1]) {
        const rib = new THREE.Mesh(
          createTubeFromPoints(
            [
              [side * 0.015, 0.54, z],
              [side * w, 0.46, z],
              [side * 0.015, 0.36, z + 0.02],
            ],
            0.006,
            12,
            6
          ),
          rMat
        );
        ribPivot.add(rib);
      }
    }
    // Furcula (wishbone)
    const furcula = new THREE.Mesh(
      createTubeFromPoints(
        [
          [-0.065, 0.56, 0.13],
          [0, 0.42, 0.22],
          [0.065, 0.56, 0.13],
        ],
        0.007,
        14,
        7
      ),
      rMat
    );
    ribPivot.add(furcula);

    // Keel sternum (carina)
    const keel = new THREE.Mesh(
      createOrganBlob(0.014, 0.085, 0.135, 16, (v) => {
        if (v.y < 0) v.z += 0.02;
      }),
      rMat
    );
    keel.position.set(0, 0.33, 0.07);
    keelPivot.add(keel);
    tagGroupMeshes(ribPivot, 'ribcage', 'skeletal', new THREE.Vector3(0, -0.25, 0.25));
  }

  // Open avian pelvis
  {
    const pMat = boneMat();
    for (const side of [-1, 1]) {
      const pel = new THREE.Mesh(createOrganBlob(0.024, 0.036, 0.1, 12), pMat);
      pel.position.set(side * 0.055, 0.47, -0.14);
      pelvisPivot.add(pel);
    }
    tagGroupMeshes(pelvisPivot, 'pelvis', 'skeletal', new THREE.Vector3(0, 0.15, -0.35));
  }

  // Wings (Homologous forelimb: humerus -> radius/ulna -> carpometacarpus + feather silhouette)
  {
    const wMat = boneMat();
    const featherMat = keratinMat();
    const buildWingSide = (pivot: THREE.Group, dir: number) => {
      const p0 = new THREE.Vector3(0, 0, 0);
      const p1 = new THREE.Vector3(dir * 0.18, 0.05, -0.04);
      const p2 = new THREE.Vector3(dir * 0.38, 0.02, 0.04);
      const p3 = new THREE.Vector3(dir * 0.56, -0.02, -0.03);
      addBoneSegment(pivot, p0, p1, 0.013, 0.016, wMat);
      addBoneSegment(pivot, p1, p2, 0.01, 0.013, wMat);
      addBoneSegment(pivot, p2, p3, 0.008, 0.009, wMat);

      // Primary/secondary flight feather guides (translucent keratin blades)
      for (let f = 0; f < 6; f++) {
        const ft = f / 5;
        const fx = THREE.MathUtils.lerp(0.12, 0.54, ft) * dir;
        const blade = new THREE.Mesh(
          createOrganBlob(0.024, 0.005, 0.11 + ft * 0.04, 10),
          featherMat
        );
        blade.position.set(fx, 0.0, -0.11);
        blade.rotation.y = dir * -0.18;
        pivot.add(blade);
      }
    };
    buildWingSide(leftWingPivot, 1);
    buildWingSide(rightWingPivot, -1);
    tagGroupMeshes(forelimbPivot, 'forelimb', 'skeletal', new THREE.Vector3(0.45, 0.25, 0));
  }

  // Avian hindlimbs (Femur -> Tibiotarsus -> Tarsometatarsus -> 3+1 toes)
  {
    const hMat = boneMat();
    for (const side of [-1, 1]) {
      const hip = new THREE.Vector3(side * 0.058, 0.44, -0.12);
      const knee = new THREE.Vector3(side * 0.068, 0.34, -0.04);
      const ankle = new THREE.Vector3(side * 0.062, 0.17, -0.14);
      const toes = new THREE.Vector3(side * 0.062, 0.04, -0.07);
      const footTip = new THREE.Vector3(side * 0.062, 0.03, 0.02);

      addBoneSegment(hindlimbPivot, hip, knee, 0.013, 0.015, hMat);
      addBoneSegment(hindlimbPivot, knee, ankle, 0.01, 0.012, hMat);
      addBoneSegment(hindlimbPivot, ankle, toes, 0.008, 0.01, hMat);
      addBoneSegment(hindlimbPivot, toes, footTip, 0.006, 0.007, hMat);
    }
    tagGroupMeshes(hindlimbPivot, 'hindlimb', 'skeletal', new THREE.Vector3(0, -0.35, -0.15));
  }

  // Massive pectoral flight muscles embracing the keel
  {
    const mMat = muscleMat();
    for (const side of [-1, 1]) {
      const pec = new THREE.Mesh(createOrganBlob(0.062, 0.088, 0.15, 18), mMat);
      pec.position.set(side * 0.046, 0.37, 0.08);
      pec.rotation.z = side * -0.25;
      musclePivot.add(pec);
    }
    tagGroupMeshes(musclePivot, 'musculature', 'muscular', new THREE.Vector3(0.35, -0.3, 0.2));
  }

  // Heart + RIGHT-curving Aortic Arch
  {
    const hMesh = new THREE.Mesh(createOrganBlob(0.042, 0.048, 0.052, 18), heartMat());
    heartPivot.add(hMesh);
    tagGroupMeshes(heartPivot, 'heart', 'circulatory', new THREE.Vector3(0.25, -0.15, 0.35));

    const aortaRight = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.48, 0.15],
          [-0.025, 0.54, 0.14], // arches to avian RIGHT (-X in our front-facing coord)
          [-0.015, 0.53, 0.05],
          [0, 0.48, -0.16],
        ],
        0.009,
        20,
        8
      ),
      arteryMat()
    );
    vascularPivot.add(aortaRight);
    tagGroupMeshes(vascularPivot, 'vascular', 'circulatory', new THREE.Vector3(-0.3, 0.15, 0.15));
  }

  // Rigid Lungs + 9 Pneumatic Air Sacs
  const airSacs: THREE.Mesh[] = [];
  {
    const trachea = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.76, 0.22],
          [0, 0.62, 0.16],
          [0, 0.52, 0.12],
        ],
        0.009,
        14,
        8
      ),
      boneMat()
    );
    respPivot.add(trachea);

    for (const side of [-1, 1]) {
      const lung = new THREE.Mesh(createOrganBlob(0.036, 0.034, 0.068, 14), lungMat());
      lung.position.set(side * 0.04, 0.51, 0.04);
      respPivot.add(lung);

      const antSac = new THREE.Mesh(createOrganBlob(0.042, 0.038, 0.058, 14), airSacMat());
      antSac.position.set(side * 0.045, 0.46, 0.1);
      const postSac = new THREE.Mesh(createOrganBlob(0.048, 0.045, 0.085, 14), airSacMat());
      postSac.position.set(side * 0.048, 0.45, -0.09);
      airSacPivot.add(antSac, postSac);
      airSacs.push(antSac, postSac);
    }
    tagGroupMeshes(respPivot, 'respiratory', 'respiratory_visceral', new THREE.Vector3(0.32, 0.18, 0));
  }

  // Digestive (Crop + Proventriculus + Muscular Gizzard)
  {
    const crop = new THREE.Mesh(createOrganBlob(0.042, 0.044, 0.045, 14), digestMat());
    crop.position.set(0, 0.58, 0.2);
    const liver = new THREE.Mesh(createOrganBlob(0.048, 0.036, 0.048, 14), liverMat());
    liver.position.set(0, 0.41, 0.05);
    const gizzard = new THREE.Mesh(createOrganBlob(0.045, 0.042, 0.048, 16), digestMat());
    gizzard.position.set(0.015, 0.41, -0.05);
    digestPivot.add(crop, liver, gizzard);
    tagGroupMeshes(digestPivot, 'digestive', 'respiratory_visceral', new THREE.Vector3(-0.3, -0.15, 0.1));
  }

  // Nervous (Optic-lobe brain + spinal cord)
  {
    const bMat = brainMat();
    const nMat = nerveMat();
    const brain = new THREE.Mesh(createOrganBlob(0.036, 0.034, 0.042, 16), bMat);
    brain.position.set(0, 0.805, 0.245);
    const cord = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.78, 0.22],
          [0, 0.66, 0.16],
          [0, 0.55, 0.18],
          [0, 0.52, 0.0],
          [0, 0.46, -0.2],
        ],
        0.007,
        20,
        8
      ),
      nMat
    );
    nervousPivot.add(brain, cord);
    tagGroupMeshes(nervousPivot, 'nervous', 'nervous', new THREE.Vector3(0, 0.45, 0));
  }

  let currentAirSacScale = 1.0;

  return {
    root,
    applyMorph: (morphs) => {
      const wingSpread = morphs.wingSpread ?? 0.9;
      const muscleMass = morphs.muscleMass ?? 1.0;
      const keelDepth = morphs.keelDepth ?? 1.0;
      const airSacInf = morphs.airSacInflation ?? 1.0;

      // Fold or extend wings dynamically
      const foldAngle = (1.0 - wingSpread) * 1.15;
      leftWingPivot.rotation.y = -foldAngle;
      leftWingPivot.rotation.z = -(1.0 - wingSpread) * 0.35;
      rightWingPivot.rotation.y = foldAngle;
      rightWingPivot.rotation.z = (1.0 - wingSpread) * 0.35;

      musclePivot.scale.set(muscleMass, 0.9 + muscleMass * 0.1, 1.0);
      keelPivot.scale.set(1.0, keelDepth, 1.0);
      currentAirSacScale = airSacInf;
    },
    animate: (timeSec) => {
      const beat = 1.0 + 0.075 * Math.pow(Math.max(0, Math.sin(timeSec * Math.PI * 2 * 2.4)), 4);
      heartPivot.scale.setScalar(beat);
      const sacPump = 1.0 + 0.08 * Math.sin(timeSec * 2.4);
      airSacPivot.scale.setScalar(currentAirSacScale * sacPump);
    },
  };
}

// ============================================================================
// 3. TELEOST FISH SPECIMEN (Aquatic Vertebrate)
// ============================================================================
export function buildFishSpecimen(clippingPlanes: THREE.Plane[]): BuiltSpecimen {
  const root = new THREE.Group();

  const fishSkinMat = () => createAnatomyMaterial('integument_fish', clippingPlanes);
  const boneMat = () => createAnatomyMaterial('bone', clippingPlanes);
  const eyeSocketMat = () => createAnatomyMaterial('eye_socket', clippingPlanes);
  const finMat = () => createAnatomyMaterial('fin', clippingPlanes);
  const muscleMat = () => createAnatomyMaterial('muscle', clippingPlanes);
  const heartMat = () => createAnatomyMaterial('heart', clippingPlanes);
  const arteryMat = () => createAnatomyMaterial('artery', clippingPlanes);
  const veinMat = () => createAnatomyMaterial('vein', clippingPlanes);
  const gillMat = () => createAnatomyMaterial('gill', clippingPlanes);
  const bladderMat = () => createAnatomyMaterial('swim_bladder', clippingPlanes);
  const liverMat = () => createAnatomyMaterial('liver', clippingPlanes);
  const digestMat = () => createAnatomyMaterial('digestive', clippingPlanes);
  const brainMat = () => createAnatomyMaterial('nervous', clippingPlanes);
  const nerveMat = () => createAnatomyMaterial('nerve_cord', clippingPlanes);

  const depthWrap = new THREE.Group();
  root.add(depthWrap);

  const integumentPivot = new THREE.Group();
  const craniumPivot = new THREE.Group();
  const spinePivot = new THREE.Group();
  const finRaysPivot = new THREE.Group();
  spinePivot.add(finRaysPivot);

  const ribPivot = new THREE.Group();
  const forelimbPivot = new THREE.Group();
  const hindlimbPivot = new THREE.Group();
  const musclePivot = new THREE.Group();
  const heartPivot = new THREE.Group();
  heartPivot.position.set(0, 0.42, 0.36);
  const vascularPivot = new THREE.Group();
  const respPivot = new THREE.Group();
  const bladderPivot = new THREE.Group();
  const digestPivot = new THREE.Group();
  const nervousPivot = new THREE.Group();

  depthWrap.add(
    integumentPivot,
    craniumPivot,
    spinePivot,
    ribPivot,
    forelimbPivot,
    hindlimbPivot,
    musclePivot,
    heartPivot,
    vascularPivot,
    respPivot,
    bladderPivot,
    digestPivot,
    nervousPivot
  );

  // 0. Sleek Fusiform Fish Skin Shell
  {
    const bodyShell = new THREE.Mesh(
      createOrganBlob(0.112, 0.195, 0.62, 24, (v) => {
        if (v.z < -0.15) {
          const t = (-0.15 - v.z) / 0.47;
          v.x *= 1 - t * 0.72;
          v.y *= 1 - t * 0.68;
        }
        if (v.z > 0.25) {
          const t = (v.z - 0.25) / 0.37;
          v.x *= 1 - t * 0.55;
          v.y *= 1 - t * 0.5;
        }
      }),
      fishSkinMat()
    );
    bodyShell.position.set(0, 0.5, 0.02);
    integumentPivot.add(bodyShell);
    tagGroupMeshes(integumentPivot, 'cranium', 'integument', new THREE.Vector3(0, 0.3, 0));
  }

  // Streamlined skull + eye lens + operculum
  {
    const bMat = boneMat();
    const skull = new THREE.Mesh(
      createOrganBlob(0.085, 0.11, 0.16, 18, (v) => {
        if (v.z > 0.04) {
          v.x *= 0.65;
          v.y *= 0.72;
        }
      }),
      bMat
    );
    skull.position.set(0, 0.52, 0.48);
    craniumPivot.add(skull);
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(createOrganBlob(0.012, 0.022, 0.022, 12), eyeSocketMat());
      eye.position.set(side * 0.062, 0.54, 0.53);
      craniumPivot.add(eye);
    }

    for (const side of [-1, 1]) {
      const operc = new THREE.Mesh(createOrganBlob(0.015, 0.088, 0.068, 14), bMat);
      operc.position.set(side * 0.088, 0.49, 0.38);
      operc.rotation.y = side * -0.25;
      craniumPivot.add(operc);
    }
    tagGroupMeshes(craniumPivot, 'cranium', 'skeletal', new THREE.Vector3(0, 0.18, 0.45));
  }

  // Vertebral column + Dorsal / Caudal fin rays
  {
    const sMat = boneMat();
    const fMat = finMat();
    addVertebraeAlongCurve(
      spinePivot,
      [
        [0, 0.54, 0.36],
        [0, 0.55, 0.05],
        [0, 0.53, -0.32],
        [0, 0.52, -0.62],
      ],
      26,
      (t) => THREE.MathUtils.lerp(0.022, 0.01, t),
      new THREE.Vector3(0, 1, 0),
      sMat
    );

    // Dorsal fin rays
    for (let i = 0; i < 8; i++) {
      const z = THREE.MathUtils.lerp(0.14, -0.18, i / 7);
      const ray = new THREE.Mesh(
        createTubeFromPoints(
          [
            [0, 0.58, z],
            [0, 0.75 - i * 0.012, z - 0.05],
          ],
          0.0045,
          6,
          6
        ),
        sMat
      );
      finRaysPivot.add(ray);
    }
    const dorsalWeb = new THREE.Mesh(createOrganBlob(0.006, 0.11, 0.17, 12), fMat);
    dorsalWeb.position.set(0, 0.68, -0.04);
    finRaysPivot.add(dorsalWeb);

    // Homocercal Caudal fin
    const tailUpper = new THREE.Mesh(createOrganBlob(0.007, 0.14, 0.14, 14), fMat);
    tailUpper.position.set(0, 0.6, -0.73);
    tailUpper.rotation.x = 0.5;
    const tailLower = new THREE.Mesh(createOrganBlob(0.007, 0.14, 0.14, 14), fMat);
    tailLower.position.set(0, 0.44, -0.73);
    tailLower.rotation.x = -0.5;
    finRaysPivot.add(tailUpper, tailLower);

    tagGroupMeshes(spinePivot, 'spine', 'skeletal', new THREE.Vector3(0, 0.35, -0.2));
  }

  // Free abdominal ribs (no sternum)
  {
    const rMat = boneMat();
    for (let i = 0; i < 9; i++) {
      const z = THREE.MathUtils.lerp(0.28, -0.14, i / 8);
      const w = THREE.MathUtils.lerp(0.088, 0.058, i / 8);
      for (const side of [-1, 1]) {
        const rib = new THREE.Mesh(
          createTubeFromPoints(
            [
              [side * 0.014, 0.54, z],
              [side * w, 0.44, z - 0.02],
              [side * w * 0.6, 0.33, z - 0.03],
            ],
            0.0055,
            10,
            6
          ),
          rMat
        );
        ribPivot.add(rib);
      }
    }
    tagGroupMeshes(ribPivot, 'ribcage', 'skeletal', new THREE.Vector3(0, -0.22, 0.15));
  }

  // Pectoral fins (homologous forelimb)
  {
    const fMat = finMat();
    for (const side of [-1, 1]) {
      const pecFin = new THREE.Mesh(createOrganBlob(0.075, 0.045, 0.007, 12), fMat);
      pecFin.position.set(side * 0.125, 0.42, 0.28);
      pecFin.rotation.y = side * 0.65;
      forelimbPivot.add(pecFin);
    }
    tagGroupMeshes(forelimbPivot, 'forelimb', 'skeletal', new THREE.Vector3(0.42, 0, 0.25));
  }

  // Pelvic fins (homologous hindlimb)
  {
    const fMat = finMat();
    for (const side of [-1, 1]) {
      const pelFin = new THREE.Mesh(createOrganBlob(0.045, 0.032, 0.006, 10), fMat);
      pelFin.position.set(side * 0.055, 0.3, 0.04);
      pelFin.rotation.x = 0.4;
      pelFin.rotation.y = side * 0.4;
      hindlimbPivot.add(pelFin);
    }
    tagGroupMeshes(hindlimbPivot, 'hindlimb', 'skeletal', new THREE.Vector3(0, -0.35, 0));
  }

  // Segmented Myomere Musculature
  {
    const mMat = muscleMat();
    for (let seg = 0; seg < 6; seg++) {
      const t = seg / 5;
      const z = THREE.MathUtils.lerp(0.24, -0.45, t);
      const w = THREE.MathUtils.lerp(0.088, 0.028, t);
      const h = THREE.MathUtils.lerp(0.145, 0.055, t);
      for (const side of [-1, 1]) {
        const myo = new THREE.Mesh(createOrganBlob(w * 0.55, h, 0.07, 14), mMat);
        myo.position.set(side * w * 0.58, 0.51, z);
        musclePivot.add(myo);
      }
    }
    tagGroupMeshes(musclePivot, 'musculature', 'muscular', new THREE.Vector3(0.38, 0.12, 0));
  }

  // 2-chamber Heart (behind gills)
  {
    const hMesh = new THREE.Mesh(createOrganBlob(0.026, 0.028, 0.036, 16), heartMat());
    heartPivot.add(hMesh);
    tagGroupMeshes(heartPivot, 'heart', 'circulatory', new THREE.Vector3(0.22, -0.25, 0.35));
  }

  // Single-loop Vascular (Ventral aorta -> gill loops -> Dorsal aorta + Cardinal vein)
  {
    const ventAorta = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.42, 0.36],
          [0, 0.43, 0.46],
        ],
        0.007,
        8,
        8
      ),
      arteryMat()
    );
    const dorsAorta = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.51, 0.4],
          [0, 0.51, 0.05],
          [0, 0.5, -0.5],
        ],
        0.009,
        20,
        8
      ),
      arteryMat()
    );
    const cardVein = new THREE.Mesh(
      createTubeFromPoints(
        [
          [-0.015, 0.49, -0.45],
          [-0.015, 0.49, 0.05],
          [-0.012, 0.44, 0.34],
        ],
        0.008,
        18,
        8
      ),
      veinMat()
    );
    vascularPivot.add(ventAorta, dorsAorta, cardVein);
    tagGroupMeshes(vascularPivot, 'vascular', 'circulatory', new THREE.Vector3(-0.25, 0.18, 0.1));
  }

  // 4 pairs of Gill Arches
  {
    const gMat = gillMat();
    for (const side of [-1, 1]) {
      for (let g = 0; g < 4; g++) {
        const arch = new THREE.Mesh(
          createTubeFromPoints(
            [
              [side * 0.02, 0.52, 0.43 - g * 0.022],
              [side * 0.068, 0.47, 0.42 - g * 0.022],
              [side * 0.02, 0.42, 0.41 - g * 0.022],
            ],
            0.0075,
            10,
            6
          ),
          gMat
        );
        respPivot.add(arch);
      }
    }
    tagGroupMeshes(respPivot, 'respiratory', 'respiratory_visceral', new THREE.Vector3(0.32, 0.05, 0.32));
  }

  // Swim Bladder (Pearlescent dorsal air sac)
  {
    const bladder = new THREE.Mesh(createOrganBlob(0.044, 0.042, 0.18, 18), bladderMat());
    bladder.position.set(0, 0.47, 0.06);
    bladderPivot.add(bladder);
    tagGroupMeshes(bladderPivot, 'specialized', 'respiratory_visceral', new THREE.Vector3(0, 0.3, 0));
  }

  // Digestive (Liver + Gut)
  {
    const liver = new THREE.Mesh(createOrganBlob(0.038, 0.032, 0.055, 14), liverMat());
    liver.position.set(0, 0.39, 0.22);
    const gut = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.4, 0.25],
          [0.02, 0.37, 0.1],
          [-0.015, 0.36, -0.02],
          [0, 0.35, -0.14],
        ],
        0.018,
        16,
        8
      ),
      digestMat()
    );
    digestPivot.add(liver, gut);
    tagGroupMeshes(digestPivot, 'digestive', 'respiratory_visceral', new THREE.Vector3(-0.25, -0.25, 0.1));
  }

  // Nervous (Fish brain + Lateral line nerve + Spinal cord)
  {
    const bMat = brainMat();
    const nMat = nerveMat();
    const brain = new THREE.Mesh(createOrganBlob(0.028, 0.022, 0.048, 14), bMat);
    brain.position.set(0, 0.56, 0.46);
    const cord = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.555, 0.42],
          [0, 0.55, 0.05],
          [0, 0.53, -0.52],
        ],
        0.007,
        18,
        6
      ),
      nMat
    );
    nervousPivot.add(brain, cord);
    for (const side of [-1, 1]) {
      const latLine = new THREE.Mesh(
        createTubeFromPoints(
          [
            [side * 0.072, 0.54, 0.38],
            [side * 0.092, 0.53, 0.1],
            [side * 0.045, 0.52, -0.3],
            [side * 0.02, 0.52, -0.58],
          ],
          0.0038,
          16,
          6
        ),
        nMat
      );
      nervousPivot.add(latLine);
    }
    tagGroupMeshes(nervousPivot, 'nervous', 'nervous', new THREE.Vector3(0, 0.4, 0.1));
  }

  return {
    root,
    applyMorph: (morphs) => {
      const bodyDepth = morphs.bodyDepth ?? 1.0;
      const muscleMass = morphs.muscleMass ?? 1.0;
      const bladderSize = morphs.swimBladderSize ?? 1.0;
      const finSpan = morphs.finSpan ?? 1.0;

      depthWrap.scale.set(1.0, bodyDepth, 1.0);
      musclePivot.scale.set(muscleMass, 1.0, 1.0);
      bladderPivot.scale.set(bladderSize, bladderSize, 0.8 + bladderSize * 0.2);
      finRaysPivot.scale.set(1.0, finSpan, 1.0);
    },
    animate: (timeSec) => {
      const beat = 1.0 + 0.07 * Math.pow(Math.max(0, Math.sin(timeSec * Math.PI * 2 * 1.1)), 4);
      heartPivot.scale.setScalar(beat);
      // Gentle swimming tail undulation
      root.rotation.y = Math.sin(timeSec * 2.2) * 0.035;
    },
  };
}

// ============================================================================
// 4. AMPHIBIAN SPECIMEN (Frog / Ếch đồng — 3-chamber heart, urostyle, jumping legs)
// ============================================================================
export function buildFrogSpecimen(clippingPlanes: THREE.Plane[]): BuiltSpecimen {
  const root = new THREE.Group();

  const skinMat = () => createAnatomyMaterial('integument_fish', clippingPlanes);
  const boneMat = () => createAnatomyMaterial('bone', clippingPlanes);
  const eyeMat = () => createAnatomyMaterial('eye_socket', clippingPlanes);
  const muscleMat = () => createAnatomyMaterial('muscle', clippingPlanes);
  const heartMat = () => createAnatomyMaterial('heart', clippingPlanes);
  const arteryMat = () => createAnatomyMaterial('artery', clippingPlanes);
  const lungMat = () => createAnatomyMaterial('lung', clippingPlanes);
  const liverMat = () => createAnatomyMaterial('liver', clippingPlanes);
  const digestMat = () => createAnatomyMaterial('digestive', clippingPlanes);
  const brainMat = () => createAnatomyMaterial('nervous', clippingPlanes);
  const nerveMat = () => createAnatomyMaterial('nerve_cord', clippingPlanes);

  const integumentPivot = new THREE.Group();
  const craniumPivot = new THREE.Group();
  const spinePivot = new THREE.Group();
  const forelimbPivot = new THREE.Group();
  const hindlimbPivot = new THREE.Group();
  const musclePivot = new THREE.Group();
  const heartPivot = new THREE.Group();
  heartPivot.position.set(0, 0.25, 0.14);
  const vascularPivot = new THREE.Group();
  const respPivot = new THREE.Group();
  const digestPivot = new THREE.Group();
  const nervousPivot = new THREE.Group();

  root.add(
    integumentPivot,
    craniumPivot,
    spinePivot,
    forelimbPivot,
    hindlimbPivot,
    musclePivot,
    heartPivot,
    vascularPivot,
    respPivot,
    digestPivot,
    nervousPivot
  );

  // Outer amphibian skin shell
  {
    const sMat = skinMat();
    const body = new THREE.Mesh(createOrganBlob(0.16, 0.11, 0.24, 20), sMat);
    body.position.set(0, 0.24, 0.02);
    const head = new THREE.Mesh(createOrganBlob(0.13, 0.075, 0.13, 16), sMat);
    head.position.set(0, 0.27, 0.28);
    integumentPivot.add(body, head);
    tagGroupMeshes(integumentPivot, 'cranium', 'integument', new THREE.Vector3(0, 0.3, 0.1));
  }

  // Broad flat fenestrated skull + prominent dorsal eyes
  {
    const bMat = boneMat();
    const skull = new THREE.Mesh(
      createOrganBlob(0.115, 0.048, 0.11, 18, (v) => {
        if (v.z > 0.02) v.x *= 0.78;
      }),
      bMat
    );
    skull.position.set(0, 0.27, 0.27);
    craniumPivot.add(skull);
    for (const side of [-1, 1]) {
      const orb = new THREE.Mesh(createOrganBlob(0.024, 0.024, 0.024, 12), eyeMat());
      orb.position.set(side * 0.068, 0.305, 0.28);
      craniumPivot.add(orb);
    }
    tagGroupMeshes(craniumPivot, 'cranium', 'skeletal', new THREE.Vector3(0, 0.3, 0.35));
  }

  // Short 9-vertebra spine + fused Urostyle + Ilia
  {
    const sMat = boneMat();
    addVertebraeAlongCurve(
      spinePivot,
      [
        [0, 0.27, 0.18],
        [0, 0.28, 0.04],
        [0, 0.25, -0.09],
      ],
      9,
      () => 0.015,
      new THREE.Vector3(0, 1, 0),
      sMat
    );
    const urostyle = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.25, -0.09],
          [0, 0.21, -0.22],
        ],
        0.0085,
        8,
        6
      ),
      sMat
    );
    spinePivot.add(urostyle);
    for (const side of [-1, 1]) {
      const ilium = new THREE.Mesh(
        createTubeFromPoints(
          [
            [side * 0.04, 0.26, -0.06],
            [side * 0.045, 0.21, -0.21],
          ],
          0.009,
          8,
          6
        ),
        sMat
      );
      spinePivot.add(ilium);
    }
    tagGroupMeshes(spinePivot, 'spine', 'skeletal', new THREE.Vector3(0, 0.35, -0.2));
  }

  // Forelimbs (short shock-absorbing)
  {
    const fMat = boneMat();
    for (const side of [-1, 1]) {
      const sh = new THREE.Vector3(side * 0.12, 0.23, 0.14);
      const elb = new THREE.Vector3(side * 0.18, 0.14, 0.15);
      const hand = new THREE.Vector3(side * 0.15, 0.04, 0.22);
      addBoneSegment(forelimbPivot, sh, elb, 0.012, 0.015, fMat);
      addBoneSegment(forelimbPivot, elb, hand, 0.01, 0.012, fMat);
    }
    tagGroupMeshes(forelimbPivot, 'forelimb', 'skeletal', new THREE.Vector3(0.35, -0.1, 0.2));
  }

  // Jumping Hindlimbs (Z-folded long femur + fused tibiofibula + elongated tarsals)
  {
    const hMat = boneMat();
    for (const side of [-1, 1]) {
      const hip = new THREE.Vector3(side * 0.05, 0.21, -0.21);
      const knee = new THREE.Vector3(side * 0.17, 0.24, -0.04);
      const ankle = new THREE.Vector3(side * 0.14, 0.07, -0.22);
      const foot = new THREE.Vector3(side * 0.18, 0.03, -0.04);
      addBoneSegment(hindlimbPivot, hip, knee, 0.015, 0.018, hMat);
      addBoneSegment(hindlimbPivot, knee, ankle, 0.013, 0.016, hMat);
      addBoneSegment(hindlimbPivot, ankle, foot, 0.01, 0.01, hMat);
    }
    tagGroupMeshes(hindlimbPivot, 'hindlimb', 'skeletal', new THREE.Vector3(0, -0.2, -0.35));
  }

  // Powerful Thigh Jumping Musculature
  {
    const mMat = muscleMat();
    for (const side of [-1, 1]) {
      const thigh = new THREE.Mesh(createOrganBlob(0.055, 0.06, 0.125, 16), mMat);
      thigh.position.set(side * 0.115, 0.22, -0.12);
      thigh.rotation.y = side * -0.55;
      musclePivot.add(thigh);
    }
    tagGroupMeshes(musclePivot, 'musculature', 'muscular', new THREE.Vector3(0.3, 0.15, -0.2));
  }

  // 3-Chamber Heart + Conus Arteriosus
  {
    const hMesh = new THREE.Mesh(createOrganBlob(0.032, 0.034, 0.036, 16), heartMat());
    heartPivot.add(hMesh);
    tagGroupMeshes(heartPivot, 'heart', 'circulatory', new THREE.Vector3(0.2, 0.25, 0.2));
    const aorta = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.26, 0.14],
          [0, 0.27, 0.0],
          [0, 0.23, -0.16],
        ],
        0.008,
        12,
        6
      ),
      arteryMat()
    );
    vascularPivot.add(aorta);
    tagGroupMeshes(vascularPivot, 'vascular', 'circulatory', new THREE.Vector3(-0.2, 0.2, 0));
  }

  // Simple Sac-like Lungs
  const lungMeshes: THREE.Mesh[] = [];
  {
    const lMat = lungMat();
    for (const side of [-1, 1]) {
      const lung = new THREE.Mesh(createOrganBlob(0.038, 0.038, 0.065, 14), lMat);
      lung.position.set(side * 0.055, 0.25, 0.07);
      respPivot.add(lung);
      lungMeshes.push(lung);
    }
    tagGroupMeshes(respPivot, 'respiratory', 'respiratory_visceral', new THREE.Vector3(0.3, 0.2, 0));
  }

  // 3-lobe Liver + Stomach + Gut
  {
    const liver = new THREE.Mesh(createOrganBlob(0.065, 0.036, 0.05, 14), liverMat());
    liver.position.set(0, 0.21, 0.06);
    const gut = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0.02, 0.21, 0.02],
          [-0.04, 0.19, -0.04],
          [0.03, 0.19, -0.1],
          [0, 0.2, -0.17],
        ],
        0.016,
        16,
        8
      ),
      digestMat()
    );
    digestPivot.add(liver, gut);
    tagGroupMeshes(digestPivot, 'digestive', 'respiratory_visceral', new THREE.Vector3(-0.25, -0.15, 0));
  }

  // Brain & Spinal Cord
  {
    const brain = new THREE.Mesh(createOrganBlob(0.028, 0.018, 0.042, 12), brainMat());
    brain.position.set(0, 0.28, 0.27);
    const cord = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.275, 0.22],
          [0, 0.27, 0.04],
          [0, 0.24, -0.11],
        ],
        0.007,
        12,
        6
      ),
      nerveMat()
    );
    nervousPivot.add(brain, cord);
    tagGroupMeshes(nervousPivot, 'nervous', 'nervous', new THREE.Vector3(0, 0.35, 0.1));
  }

  return {
    root,
    applyMorph: (morphs) => {
      const s = morphs.uniformScale ?? 1.0;
      root.scale.setScalar(s);
    },
    animate: (timeSec) => {
      const beat = 1.0 + 0.07 * Math.pow(Math.max(0, Math.sin(timeSec * Math.PI * 2 * 0.9)), 4);
      heartPivot.scale.setScalar(beat);
      const breath = 1.0 + 0.06 * Math.sin(timeSec * 1.4);
      for (const lm of lungMeshes) lm.scale.setScalar(breath);
    },
  };
}

// ============================================================================
// 5. REPTILE SPECIMEN (Lizard / Bò sát 4 chân — sprawling posture, long tail, 3-chamber heart)
// ============================================================================
export function buildReptileSpecimen(clippingPlanes: THREE.Plane[]): BuiltSpecimen {
  const root = new THREE.Group();

  const skinMat = () => createAnatomyMaterial('integument_feather', clippingPlanes);
  const boneMat = () => createAnatomyMaterial('bone', clippingPlanes);
  const eyeMat = () => createAnatomyMaterial('eye_socket', clippingPlanes);
  const muscleMat = () => createAnatomyMaterial('muscle', clippingPlanes);
  const heartMat = () => createAnatomyMaterial('heart', clippingPlanes);
  const arteryMat = () => createAnatomyMaterial('artery', clippingPlanes);
  const lungMat = () => createAnatomyMaterial('lung', clippingPlanes);
  const liverMat = () => createAnatomyMaterial('liver', clippingPlanes);
  const digestMat = () => createAnatomyMaterial('digestive', clippingPlanes);
  const brainMat = () => createAnatomyMaterial('nervous', clippingPlanes);
  const nerveMat = () => createAnatomyMaterial('nerve_cord', clippingPlanes);

  const integumentPivot = new THREE.Group();
  const craniumPivot = new THREE.Group();
  const spinePivot = new THREE.Group();
  const ribPivot = new THREE.Group();
  const forelimbPivot = new THREE.Group();
  const hindlimbPivot = new THREE.Group();
  const musclePivot = new THREE.Group();
  const heartPivot = new THREE.Group();
  heartPivot.position.set(0, 0.22, 0.26);
  const vascularPivot = new THREE.Group();
  const respPivot = new THREE.Group();
  const digestPivot = new THREE.Group();
  const nervousPivot = new THREE.Group();

  root.add(
    integumentPivot,
    craniumPivot,
    spinePivot,
    ribPivot,
    forelimbPivot,
    hindlimbPivot,
    musclePivot,
    heartPivot,
    vascularPivot,
    respPivot,
    digestPivot,
    nervousPivot
  );

  // Outer scaly reptile silhouette
  {
    const sMat = skinMat();
    const torso = new THREE.Mesh(createOrganBlob(0.115, 0.085, 0.36, 18), sMat);
    torso.position.set(0, 0.22, 0.06);
    const head = new THREE.Mesh(createOrganBlob(0.065, 0.048, 0.125, 16), sMat);
    head.position.set(0, 0.26, 0.5);
    const tail = new THREE.Mesh(
      createTaperedTube(
        [
          [0, 0.21, -0.26],
          [0, 0.18, -0.55],
          [0, 0.15, -0.88],
        ],
        (t) => THREE.MathUtils.lerp(0.055, 0.008, t),
        16,
        10
      ),
      sMat
    );
    integumentPivot.add(torso, head, tail);
    tagGroupMeshes(integumentPivot, 'cranium', 'integument', new THREE.Vector3(0, 0.3, 0.1));
  }

  // Diapsid Skull
  {
    const bMat = boneMat();
    const skull = new THREE.Mesh(createOrganBlob(0.055, 0.04, 0.115, 16), bMat);
    skull.position.set(0, 0.26, 0.5);
    craniumPivot.add(skull);
    for (const side of [-1, 1]) {
      const orb = new THREE.Mesh(createOrganBlob(0.014, 0.014, 0.016, 10), eyeMat());
      orb.position.set(side * 0.042, 0.275, 0.51);
      craniumPivot.add(orb);
    }
    tagGroupMeshes(craniumPivot, 'cranium', 'skeletal', new THREE.Vector3(0, 0.3, 0.4));
  }

  // Long Spine + Caudal Tail Vertebrae
  {
    addVertebraeAlongCurve(
      spinePivot,
      [
        [0, 0.26, 0.42],
        [0, 0.25, 0.15],
        [0, 0.24, -0.2],
        [0, 0.19, -0.52],
        [0, 0.15, -0.85],
      ],
      30,
      (t) => (t > 0.55 ? THREE.MathUtils.lerp(0.016, 0.005, (t - 0.55) / 0.45) : 0.017),
      new THREE.Vector3(0, 1, 0),
      boneMat()
    );
    tagGroupMeshes(spinePivot, 'spine', 'skeletal', new THREE.Vector3(0, 0.35, -0.2));
  }

  // Elongated Ribcage
  {
    const rMat = boneMat();
    for (let i = 0; i < 10; i++) {
      const z = THREE.MathUtils.lerp(0.32, -0.1, i / 9);
      const w = THREE.MathUtils.lerp(0.075, 0.095, Math.sin((i / 9) * Math.PI));
      for (const side of [-1, 1]) {
        const rib = new THREE.Mesh(
          createTubeFromPoints(
            [
              [side * 0.012, 0.24, z],
              [side * w, 0.2, z],
              [side * 0.02, 0.15, z],
            ],
            0.005,
            10,
            6
          ),
          rMat
        );
        ribPivot.add(rib);
      }
    }
    tagGroupMeshes(ribPivot, 'ribcage', 'skeletal', new THREE.Vector3(0, -0.2, 0.2));
  }

  // Sprawling Forelimbs & Hindlimbs
  {
    const fMat = boneMat();
    for (const side of [-1, 1]) {
      const sh = new THREE.Vector3(side * 0.08, 0.22, 0.28);
      const elb = new THREE.Vector3(side * 0.19, 0.19, 0.28);
      const paw = new THREE.Vector3(side * 0.21, 0.04, 0.33);
      addBoneSegment(forelimbPivot, sh, elb, 0.011, 0.014, fMat);
      addBoneSegment(forelimbPivot, elb, paw, 0.009, 0.011, fMat);

      const hip = new THREE.Vector3(side * 0.07, 0.22, -0.2);
      const knee = new THREE.Vector3(side * 0.21, 0.2, -0.18);
      const hpaw = new THREE.Vector3(side * 0.23, 0.04, -0.12);
      addBoneSegment(hindlimbPivot, hip, knee, 0.013, 0.016, fMat);
      addBoneSegment(hindlimbPivot, knee, hpaw, 0.01, 0.012, fMat);
    }
    tagGroupMeshes(forelimbPivot, 'forelimb', 'skeletal', new THREE.Vector3(0.35, 0, 0.2));
    tagGroupMeshes(hindlimbPivot, 'hindlimb', 'skeletal', new THREE.Vector3(0.35, 0, -0.2));
  }

  // Tail-base & Body Musculature
  {
    const mMat = muscleMat();
    for (const side of [-1, 1]) {
      const tailM = new THREE.Mesh(createOrganBlob(0.035, 0.035, 0.22, 14), mMat);
      tailM.position.set(side * 0.03, 0.2, -0.35);
      musclePivot.add(tailM);
    }
    tagGroupMeshes(musclePivot, 'musculature', 'muscular', new THREE.Vector3(0.3, 0.15, -0.2));
  }

  // 3-Chamber Heart (Partial Ventricular Septum) + Dual Aortic Arches
  {
    const hMesh = new THREE.Mesh(createOrganBlob(0.028, 0.03, 0.038, 16), heartMat());
    heartPivot.add(hMesh);
    tagGroupMeshes(heartPivot, 'heart', 'circulatory', new THREE.Vector3(0.2, 0.25, 0.2));
    const aorta = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.23, 0.25],
          [0, 0.24, 0.0],
          [0, 0.22, -0.22],
        ],
        0.007,
        14,
        6
      ),
      arteryMat()
    );
    vascularPivot.add(aorta);
    tagGroupMeshes(vascularPivot, 'vascular', 'circulatory', new THREE.Vector3(-0.2, 0.2, 0));
  }

  // Elongated Septated Lungs
  {
    const lMat = lungMat();
    for (const side of [-1, 1]) {
      const lung = new THREE.Mesh(createOrganBlob(0.032, 0.032, 0.09, 14), lMat);
      lung.position.set(side * 0.04, 0.23, 0.16);
      respPivot.add(lung);
    }
    tagGroupMeshes(respPivot, 'respiratory', 'respiratory_visceral', new THREE.Vector3(0.3, 0.2, 0));
  }

  // Elongated Liver & Gut
  {
    const liver = new THREE.Mesh(createOrganBlob(0.038, 0.03, 0.09, 14), liverMat());
    liver.position.set(0, 0.2, 0.12);
    const gut = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.2, 0.04],
          [0.03, 0.19, -0.05],
          [-0.02, 0.19, -0.14],
          [0, 0.2, -0.21],
        ],
        0.016,
        14,
        8
      ),
      digestMat()
    );
    digestPivot.add(liver, gut);
    tagGroupMeshes(digestPivot, 'digestive', 'respiratory_visceral', new THREE.Vector3(-0.25, -0.15, 0));
  }

  // Brain & Spinal Cord
  {
    const brain = new THREE.Mesh(createOrganBlob(0.024, 0.016, 0.04, 12), brainMat());
    brain.position.set(0, 0.27, 0.49);
    const cord = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.26, 0.44],
          [0, 0.24, 0.0],
          [0, 0.18, -0.6],
        ],
        0.0065,
        16,
        6
      ),
      nerveMat()
    );
    nervousPivot.add(brain, cord);
    tagGroupMeshes(nervousPivot, 'nervous', 'nervous', new THREE.Vector3(0, 0.35, 0.1));
  }

  return {
    root,
    applyMorph: (morphs) => {
      const s = morphs.uniformScale ?? 1.0;
      root.scale.setScalar(s);
    },
    animate: (timeSec) => {
      const beat = 1.0 + 0.065 * Math.pow(Math.max(0, Math.sin(timeSec * Math.PI * 2 * 0.85)), 4);
      heartPivot.scale.setScalar(beat);
    },
  };
}
