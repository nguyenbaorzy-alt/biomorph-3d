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

export function buildHumanSpecimen(
  variant: 'adult' | 'juvenile',
  clippingPlanes: THREE.Plane[]
): BuiltSpecimen {
  const isJuv = variant === 'juvenile';
  const root = new THREE.Group();

  const bodyScaleY = isJuv ? 0.78 : 1.0;
  const headBaseY = isJuv ? 1.32 : 1.62;
  const headScaleBase = isJuv ? 1.15 : 1.0;
  const shoulderW = isJuv ? 0.165 : 0.22;
  const hipW = isJuv ? 0.085 : 0.105;
  const legLenFactor = isJuv ? 0.72 : 1.0;

  const skinMat = () => createAnatomyMaterial('integument', clippingPlanes);
  const boneMat = () => createAnatomyMaterial('bone', clippingPlanes);
  const cartMat = () => createAnatomyMaterial('cartilage', clippingPlanes);
  const eyeSocketMat = () => createAnatomyMaterial('eye_socket', clippingPlanes);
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

  // Morphable pivots
  const integumentPivot = new THREE.Group();
  const craniumPivot = new THREE.Group();
  craniumPivot.position.set(0, headBaseY, 0);
  const spinePivot = new THREE.Group();
  const ribPivot = new THREE.Group();
  const pelvisPivot = new THREE.Group();
  const forelimbPivot = new THREE.Group();
  const hindlimbPivot = new THREE.Group();
  const musclePivot = new THREE.Group();
  const heartPivot = new THREE.Group();
  heartPivot.position.set(0.024, 1.24 * bodyScaleY, 0.032);
  const vascularPivot = new THREE.Group();
  const respPivot = new THREE.Group();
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

  // 0. INTEGUMENTARY BODY SHELL (Translucent Human Form Silhouette)
  {
    const sMat = skinMat();
    const headShell = new THREE.Mesh(
      createOrganBlob(0.106, 0.132, 0.126, 22, (v) => {
        if (v.y < -0.02) v.x *= 0.82;
        if (v.z > 0.09 && v.y < 0.02 && v.y > -0.03) v.z += 0.015; // nose silhouette
      }),
      sMat
    );
    headShell.position.set(0, headBaseY + 0.03, 0.005);
    headShell.scale.setScalar(headScaleBase);

    const neckShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.068, 0.14 * bodyScaleY, 18),
      sMat
    );
    neckShell.position.set(0, headBaseY - 0.11 * bodyScaleY, -0.005);

    const torsoShell = new THREE.Mesh(
      createOrganBlob(shoulderW * 0.94, 0.31 * bodyScaleY, 0.135, 24, (v) => {
        // Taper waist, broaden chest/shoulders
        const normY = v.y / (0.31 * bodyScaleY);
        if (normY < 0 && normY > -0.6) v.x *= 0.84;
        if (normY > 0.3) v.x *= 1.06;
      }),
      sMat
    );
    torsoShell.position.set(0, 1.15 * bodyScaleY, 0.015);

    integumentPivot.add(headShell, neckShell, torsoShell);

    for (const side of [-1, 1]) {
      const armUpper = new THREE.Mesh(
        createTaperedTube(
          [
            [side * shoulderW, 1.39 * bodyScaleY, -0.01],
            [side * (shoulderW + 0.045), 1.11 * bodyScaleY, -0.015],
            [side * (shoulderW + 0.065), 0.85 * bodyScaleY, 0.035],
            [side * (shoulderW + 0.072), 0.72 * bodyScaleY, 0.055],
          ],
          (t) => THREE.MathUtils.lerp(0.054, 0.026, t),
          18,
          12
        ),
        sMat
      );
      const legShell = new THREE.Mesh(
        createTaperedTube(
          [
            [side * hipW, 0.86 * bodyScaleY, 0.0],
            [side * (hipW * 0.9), 0.46 * legLenFactor, 0.015],
            [side * (hipW * 0.84), 0.09, -0.01],
          ],
          (t) => THREE.MathUtils.lerp(0.086, 0.038, t) + Math.sin(t * Math.PI * 2.2) * 0.008,
          20,
          12
        ),
        sMat
      );
      integumentPivot.add(armUpper, legShell);
    }
    tagGroupMeshes(integumentPivot, 'cranium', 'integument', new THREE.Vector3(0, 0.15, 0.55));
  }

  // 1. SCULPTED CRANIUM, EYE ORBITS, CHEEKBONES & MANDIBLE
  {
    const bMat = boneMat();
    const cranium = new THREE.Mesh(
      createOrganBlob(0.093, 0.108, 0.114, 28, (v) => {
        if (v.y < -0.02) {
          v.z += 0.014 * (1 - Math.abs(v.x) * 8);
          v.x *= 0.84;
        }
        // Brow ridge + cheekbones
        if (v.z > 0.06 && v.y > 0.015 && v.y < 0.035) v.z += 0.01;
        if (v.z > 0.05 && v.y > -0.025 && v.y < 0.018 && Math.abs(v.x) > 0.022 && Math.abs(v.x) < 0.058) {
          v.z -= 0.02;
        }
        // Nasal bridge protrusion
        if (v.z > 0.075 && Math.abs(v.x) < 0.014 && v.y > -0.022 && v.y < 0.02) {
          v.z += 0.018;
        }
      }),
      bMat
    );
    cranium.position.set(0, 0.04, -0.005);
    craniumPivot.add(cranium);

    // Dark recessed eye sockets for unmistakable facial realism
    const orbitMat = eyeSocketMat();
    for (const side of [-1, 1]) {
      const orbit = new THREE.Mesh(createOrganBlob(0.018, 0.016, 0.012, 12), orbitMat);
      orbit.position.set(side * 0.034, 0.032, 0.088);
      craniumPivot.add(orbit);
    }

    // Zygomatic arches
    for (const side of [-1, 1]) {
      const zygo = new THREE.Mesh(
        createTubeFromPoints(
          [
            [side * 0.052, 0.01, 0.07],
            [side * 0.074, 0.005, 0.03],
            [side * 0.072, 0.012, -0.015],
          ],
          0.007,
          10,
          6
        ),
        bMat
      );
      craniumPivot.add(zygo);
    }

    // Mandible with ramus & chin
    const jaw = new THREE.Mesh(
      createTaperedTube(
        [
          [-0.064, 0.008, -0.015],
          [-0.055, -0.058, 0.02],
          [-0.035, -0.074, 0.068],
          [0, -0.078, 0.086],
          [0.035, -0.074, 0.068],
          [0.055, -0.058, 0.02],
          [0.064, 0.008, -0.015],
        ],
        (t) => 0.011 + Math.sin(t * Math.PI) * 0.005,
        24,
        8
      ),
      bMat
    );
    craniumPivot.add(jaw);
    tagGroupMeshes(craniumPivot, 'cranium', 'skeletal', new THREE.Vector3(0, 0.45, 0.08));
  }

  // 2. VERTEBRAL COLUMN
  const spineSegments: { obj: THREE.Object3D; baseX: number; normY: number }[] = [];
  {
    const spineCurvePts: [number, number, number][] = [
      [0, headBaseY - 0.06, -0.015],
      [0, 1.42 * bodyScaleY, -0.025],
      [0, 1.24 * bodyScaleY, -0.055],
      [0, 1.02 * bodyScaleY, -0.025],
      [0, 0.88 * bodyScaleY, -0.045],
    ];
    const tmpGroup = new THREE.Group();
    addVertebraeAlongCurve(
      tmpGroup,
      spineCurvePts,
      24,
      (t) => (0.017 + t * 0.011) * (isJuv ? 0.86 : 1),
      new THREE.Vector3(0, 0, -1),
      boneMat()
    );
    while (tmpGroup.children.length > 0) {
      const child = tmpGroup.children[0];
      spinePivot.add(child);
      const normY = THREE.MathUtils.clamp(
        (child.position.y - 0.88 * bodyScaleY) / (headBaseY - 0.88 * bodyScaleY),
        0,
        1
      );
      spineSegments.push({ obj: child, baseX: child.position.x, normY });
    }
    tagGroupMeshes(spinePivot, 'spine', 'skeletal', new THREE.Vector3(0, 0, -0.55));
  }

  // 3. RIBCAGE, COSTAL CARTILAGE & STERNUM
  {
    const chestTop = 1.38 * bodyScaleY;
    const chestBottom = 1.1 * bodyScaleY;
    const rMat = boneMat();
    const cMat = cartMat();

    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const y = THREE.MathUtils.lerp(chestTop, chestBottom, t);
      const width = THREE.MathUtils.lerp(0.105, 0.162, Math.sin(t * Math.PI * 0.82)) * (isJuv ? 0.88 : 1);
      const depth = THREE.MathUtils.lerp(0.082, 0.118, Math.sin(t * Math.PI * 0.85)) * (isJuv ? 0.96 : 1);
      const drop = isJuv ? 0.014 : 0.032;

      for (const side of [-1, 1]) {
        const rib = new THREE.Mesh(
          createTaperedTube(
            [
              [side * 0.02, y, -0.05],
              [side * width, y - drop * 0.5, 0.0],
              [side * width * 0.62, y - drop, depth * 0.82],
              ...(i < 9 ? ([[side * 0.02, y - drop * 0.92, depth]] as [number, number, number][]) : []),
            ],
            () => 0.0075,
            20,
            7
          ),
          i < 7 ? rMat : cMat
        );
        rib.scale.y = 1.15;
        ribPivot.add(rib);
      }
    }

    // Manubrium + Body of Sternum
    const manubrium = new THREE.Mesh(createOrganBlob(0.03, 0.028, 0.01, 12), rMat);
    manubrium.position.set(0, chestTop - 0.02, 0.086);
    const bodySternum = new THREE.Mesh(
      createTaperedTube(
        [
          [0, chestTop - 0.04, 0.095],
          [0, (chestTop + chestBottom) * 0.5, 0.116],
          [0, chestBottom + 0.03, 0.106],
        ],
        (t) => THREE.MathUtils.lerp(0.02, 0.009, t),
        12,
        8
      ),
      cMat
    );
    ribPivot.add(manubrium, bodySternum);

    // Clavicles + Scapulae
    for (const side of [-1, 1]) {
      const clav = new THREE.Mesh(
        createTubeFromPoints(
          [
            [side * 0.022, chestTop + 0.005, 0.082],
            [side * shoulderW * 0.52, chestTop + 0.026, 0.052],
            [side * shoulderW, chestTop + 0.015, -0.01],
          ],
          0.0095,
          14,
          8
        ),
        rMat
      );
      const scapula = new THREE.Mesh(createOrganBlob(0.055, 0.075, 0.012, 12), rMat);
      scapula.position.set(side * (shoulderW * 0.62), chestTop - 0.06, -0.078);
      scapula.rotation.y = side * 0.25;
      ribPivot.add(clav, scapula);
    }

    tagGroupMeshes(ribPivot, 'ribcage', 'skeletal', new THREE.Vector3(0, 0.05, 0.42));
  }

  // 4. SCULPTED PELVIS
  {
    const pelY = 0.88 * bodyScaleY;
    const pMat = boneMat();
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(
        createOrganBlob(0.068, 0.075, 0.048, 18, (v) => {
          v.x *= 0.86;
          if (v.y > 0) v.z -= 0.016;
        }),
        pMat
      );
      wing.position.set(side * hipW * 0.94, pelY + 0.02, 0.0);
      wing.rotation.z = side * -0.35;
      wing.rotation.y = side * 0.45;
      pelvisPivot.add(wing);
    }
    const pubis = new THREE.Mesh(
      createTubeFromPoints(
        [
          [-hipW, pelY - 0.04, 0.01],
          [0, pelY - 0.05, 0.056],
          [hipW, pelY - 0.04, 0.01],
        ],
        0.014,
        14,
        8
      ),
      pMat
    );
    pelvisPivot.add(pubis);
    tagGroupMeshes(pelvisPivot, 'pelvis', 'skeletal', new THREE.Vector3(0, -0.1, 0.35));
  }

  // 5. FORELIMBS (Humerus + Paired Radius/Ulna + Hand Rays)
  {
    const shY = 1.39 * bodyScaleY;
    const fMat = boneMat();
    for (const side of [-1, 1]) {
      const sh = new THREE.Vector3(side * shoulderW, shY, -0.01);
      const elbow = new THREE.Vector3(side * (shoulderW + 0.045), shY - 0.28 * bodyScaleY, -0.02);
      const wrist = new THREE.Vector3(side * (shoulderW + 0.065), shY - 0.54 * bodyScaleY, 0.03);

      addBoneSegment(forelimbPivot, sh, elbow, 0.015, 0.022, fMat);
      // Radius & Ulna pair
      addBoneSegment(
        forelimbPivot,
        elbow.clone().add(new THREE.Vector3(side * 0.009, 0, 0)),
        wrist.clone().add(new THREE.Vector3(side * 0.01, 0, 0)),
        0.0085,
        0.011,
        fMat
      );
      addBoneSegment(
        forelimbPivot,
        elbow.clone().add(new THREE.Vector3(-side * 0.009, 0, -0.005)),
        wrist.clone().add(new THREE.Vector3(-side * 0.009, 0, -0.005)),
        0.0085,
        0.011,
        fMat
      );

      // 5 Finger metacarpals/phalanges
      for (let fg = -2; fg <= 2; fg++) {
        const tip = wrist
          .clone()
          .add(new THREE.Vector3(side * fg * 0.008, -0.11 + Math.abs(fg) * 0.014, 0.02 + fg * 0.006));
        addBoneSegment(forelimbPivot, wrist, tip, 0.0045, 0.0045, fMat);
      }
    }
    tagGroupMeshes(forelimbPivot, 'forelimb', 'skeletal', new THREE.Vector3(0.45, 0, 0.1));
  }

  // 6. HINDLIMBS (Femur + Patella + Tibia/Fibula + Foot Toes)
  {
    const hipY = 0.85 * bodyScaleY;
    const kneeY = hipY - 0.42 * legLenFactor;
    const ankleY = Math.max(0.06, kneeY - 0.4 * legLenFactor);
    const hMat = boneMat();
    for (const side of [-1, 1]) {
      const hip = new THREE.Vector3(side * hipW, hipY, 0.0);
      const knee = new THREE.Vector3(side * (hipW * 0.86), kneeY, 0.015);
      const ankle = new THREE.Vector3(side * (hipW * 0.84), ankleY, -0.01);

      addBoneSegment(hindlimbPivot, hip, knee, 0.02, 0.028, hMat);
      const patella = new THREE.Mesh(createOrganBlob(0.018, 0.018, 0.01, 12), hMat);
      patella.position.copy(knee).add(new THREE.Vector3(0, 0.005, 0.028));
      hindlimbPivot.add(patella);

      // Tibia & Fibula
      addBoneSegment(hindlimbPivot, knee, ankle, 0.015, 0.02, hMat);
      addBoneSegment(
        hindlimbPivot,
        knee.clone().add(new THREE.Vector3(side * 0.015, -0.02, -0.008)),
        ankle.clone().add(new THREE.Vector3(side * 0.014, 0, -0.008)),
        0.007,
        0.009,
        hMat
      );

      for (let toe = -1; toe <= 2; toe++) {
        const toeEnd = ankle
          .clone()
          .add(new THREE.Vector3(side * toe * 0.012, -0.045, 0.11 - Math.abs(toe) * 0.012));
        addBoneSegment(hindlimbPivot, ankle, toeEnd, 0.007, 0.006, hMat);
      }
    }
    tagGroupMeshes(hindlimbPivot, 'hindlimb', 'skeletal', new THREE.Vector3(0, -0.42, 0.12));
  }

  // 7. STRIATED MUSCULATURE (SCM, Pectorals, Serratus, 6-pack Abs, Deltoid, Biceps, Quads, Calves)
  {
    const mMat = muscleMat();
    const mDeep = muscleDeepMat();
    for (const side of [-1, 1]) {
      // Sternocleidomastoid (neck V-muscles)
      const scm = new THREE.Mesh(
        createTaperedTube(
          [
            [side * 0.05, headBaseY - 0.03, -0.025],
            [side * 0.032, headBaseY - 0.12, 0.03],
            [side * 0.015, 1.38 * bodyScaleY, 0.085],
          ],
          () => 0.015,
          12,
          8
        ),
        mDeep
      );
      musclePivot.add(scm);

      // Pectoralis Major
      const pec = new THREE.Mesh(createOrganBlob(0.09, 0.068, 0.036, 20), mMat);
      pec.position.set(side * 0.092, 1.31 * bodyScaleY, 0.105);
      pec.rotation.y = side * -0.22;
      musclePivot.add(pec);

      // External Obliques
      const obliq = new THREE.Mesh(createOrganBlob(0.04, 0.13 * bodyScaleY, 0.072, 16), mDeep);
      obliq.position.set(side * 0.125, 1.03 * bodyScaleY, 0.025);
      musclePivot.add(obliq);

      // Deltoid
      const delt = new THREE.Mesh(createOrganBlob(0.048, 0.065, 0.048, 18), mMat);
      delt.position.set(side * (shoulderW + 0.01), 1.37 * bodyScaleY, -0.005);
      musclePivot.add(delt);

      // Bicep + Forearm belly
      const bicep = new THREE.Mesh(createOrganBlob(0.034, 0.11, 0.036, 16), mMat);
      bicep.position.set(side * (shoulderW + 0.026), 1.24 * bodyScaleY, 0.005);
      const forearmM = new THREE.Mesh(createOrganBlob(0.026, 0.1, 0.028, 14), mDeep);
      forearmM.position.set(side * (shoulderW + 0.055), 1.01 * bodyScaleY, 0.01);
      musclePivot.add(bicep, forearmM);

      // Quadriceps (Rectus Femoris + Vastus Lateralis)
      const rectFem = new THREE.Mesh(createOrganBlob(0.046, 0.18 * legLenFactor, 0.05, 18), mMat);
      rectFem.position.set(side * (hipW * 0.9), (0.85 * bodyScaleY + 0.44 * bodyScaleY) * 0.52, 0.02);
      const vastLat = new THREE.Mesh(createOrganBlob(0.036, 0.17 * legLenFactor, 0.046, 16), mDeep);
      vastLat.position.set(side * (hipW * 1.15), (0.85 * bodyScaleY + 0.44 * bodyScaleY) * 0.52, 0.0);
      musclePivot.add(rectFem, vastLat);

      // Gastrocnemius
      const calf = new THREE.Mesh(createOrganBlob(0.04, 0.135 * legLenFactor, 0.044, 16), mDeep);
      calf.position.set(side * (hipW * 0.85), 0.27 * legLenFactor, -0.028);
      musclePivot.add(calf);
    }

    // Segmented 6-pack Rectus Abdominis
    for (let row = 0; row < 3; row++) {
      for (const side of [-1, 1]) {
        const abSeg = new THREE.Mesh(createOrganBlob(0.032, 0.042 * bodyScaleY, 0.024, 14), mMat);
        abSeg.position.set(side * 0.036, (1.13 - row * 0.092) * bodyScaleY, 0.098);
        musclePivot.add(abSeg);
      }
    }

    tagGroupMeshes(musclePivot, 'musculature', 'muscular', new THREE.Vector3(0.32, 0.08, 0.36));
  }

  // 8. GLOSSY CHAMBERED HEART + CORONARY VESSELS
  {
    const hMesh = new THREE.Mesh(
      createOrganBlob(0.044, 0.058, 0.042, 24, (v) => {
        if (v.y < 0) {
          v.x += -v.y * 0.26;
          v.z += -v.y * 0.12;
          v.x *= 1 + v.y * 4.5;
        }
      }),
      heartMat()
    );
    hMesh.rotation.z = 0.28;
    const rightAtrium = new THREE.Mesh(createOrganBlob(0.024, 0.026, 0.024, 14), heartMat());
    rightAtrium.position.set(-0.026, 0.028, 0.01);
    const pulmTrunk = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, 0.02, 0.018],
          [0.01, 0.058, 0.008],
          [0.036, 0.064, -0.01],
        ],
        0.01,
        10,
        8
      ),
      veinMat()
    );
    heartPivot.add(hMesh, rightAtrium, pulmTrunk);
    tagGroupMeshes(heartPivot, 'heart', 'circulatory', new THREE.Vector3(0.18, 0.1, 0.52));
  }

  // 9. VASCULAR SYSTEM
  {
    const aMat = arteryMat();
    const vMat = veinMat();
    const aorta = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0.015, 1.27 * bodyScaleY, 0.04],
          [0.0, 1.36 * bodyScaleY, 0.03],
          [0.025, 1.38 * bodyScaleY, -0.01],
          [0.02, 1.15 * bodyScaleY, -0.02],
          [0.01, 0.89 * bodyScaleY, -0.015],
        ],
        0.012,
        24,
        10
      ),
      aMat
    );
    vascularPivot.add(aorta);

    for (const side of [-1, 1]) {
      const car = new THREE.Mesh(
        createTubeFromPoints(
          [
            [0.01, 1.36 * bodyScaleY, 0.02],
            [side * 0.024, 1.48 * bodyScaleY, 0.01],
            [side * 0.028, headBaseY, 0.005],
          ],
          0.0055,
          12,
          8
        ),
        aMat
      );
      const iliac = new THREE.Mesh(
        createTubeFromPoints(
          [
            [0.01, 0.89 * bodyScaleY, -0.015],
            [side * hipW * 0.78, 0.78 * bodyScaleY, 0.005],
            [side * hipW * 0.82, 0.45 * legLenFactor, 0.005],
          ],
          0.006,
          12,
          8
        ),
        aMat
      );
      vascularPivot.add(car, iliac);
    }

    const vc = new THREE.Mesh(
      createTubeFromPoints(
        [
          [-0.022, 1.42 * bodyScaleY, 0.025],
          [-0.02, 1.25 * bodyScaleY, 0.025],
          [-0.018, 0.9 * bodyScaleY, -0.005],
        ],
        0.011,
        18,
        8
      ),
      vMat
    );
    vascularPivot.add(vc);
    tagGroupMeshes(vascularPivot, 'vascular', 'circulatory', new THREE.Vector3(-0.22, 0.08, 0.42));
  }

  // 10. LOBULAR LUNGS & TRACHEA
  const lungMeshes: THREE.Mesh[] = [];
  {
    const lMat = lungMat();
    const tMat = cartMat();
    const trachea = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, headBaseY - 0.1, 0.025],
          [0, 1.38 * bodyScaleY, 0.022],
          [0, 1.3 * bodyScaleY, 0.015],
        ],
        0.011,
        12,
        10
      ),
      tMat
    );
    respPivot.add(trachea);

    for (const side of [-1, 1]) {
      const lung = new THREE.Mesh(
        createOrganBlob(side === 1 ? 0.058 : 0.066, 0.118 * bodyScaleY, 0.068, 22, (v) => {
          if (v.y < -0.04) v.x *= 1.15;
          if (side === 1 && v.x < 0 && v.y < 0.02) v.x *= 0.68;
        }),
        lMat
      );
      lung.position.set(side * 0.072, 1.26 * bodyScaleY, 0.01);
      respPivot.add(lung);
      lungMeshes.push(lung);
    }
    tagGroupMeshes(respPivot, 'respiratory', 'respiratory_visceral', new THREE.Vector3(0.32, 0.16, 0.3));
  }

  // 11. GLOSSY LIVER, STOMACH & INTESTINE
  {
    const liv = new THREE.Mesh(
      createOrganBlob(0.082, 0.048, 0.056, 20, (v) => {
        if (v.x > 0) v.y *= 0.62;
      }),
      liverMat()
    );
    liv.position.set(-0.044, 1.1 * bodyScaleY, 0.036);
    digestPivot.add(liv);

    const stomach = new THREE.Mesh(
      createOrganBlob(0.045, 0.056, 0.042, 20, (v) => {
        v.x += Math.sin(v.y * 20) * 0.012;
      }),
      digestMat()
    );
    stomach.position.set(0.05, 1.07 * bodyScaleY, 0.028);
    stomach.rotation.z = -0.35;
    digestPivot.add(stomach);

    const gut = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0.03, 1.01 * bodyScaleY, 0.03],
          [-0.055, 0.99 * bodyScaleY, 0.045],
          [0.055, 0.95 * bodyScaleY, 0.045],
          [-0.05, 0.91 * bodyScaleY, 0.04],
          [0.04, 0.88 * bodyScaleY, 0.02],
          [0, 0.84 * bodyScaleY, 0.0],
        ],
        0.019,
        40,
        10
      ),
      digestMat()
    );
    digestPivot.add(gut);
    tagGroupMeshes(digestPivot, 'digestive', 'respiratory_visceral', new THREE.Vector3(-0.28, -0.05, 0.4));
  }

  // 12. FOLDED CORTICAL BRAIN, CEREBELLUM & NERVE TRUNKS
  {
    const bMat = brainMat();
    const cMat = nerveMat();
    for (const side of [-1, 1]) {
      const hemi = new THREE.Mesh(createOrganBlob(0.04, 0.064, 0.078, 22), bMat);
      hemi.position.set(side * 0.038, headBaseY + 0.052, -0.005);
      const cereb = new THREE.Mesh(createOrganBlob(0.03, 0.024, 0.028, 14), bMat);
      cereb.position.set(side * 0.026, headBaseY + 0.005, -0.052);
      nervousPivot.add(hemi, cereb);
    }

    const spinalCord = new THREE.Mesh(
      createTubeFromPoints(
        [
          [0, headBaseY + 0.01, -0.012],
          [0, 1.38 * bodyScaleY, -0.025],
          [0, 1.2 * bodyScaleY, -0.05],
          [0, 0.96 * bodyScaleY, -0.022],
        ],
        0.0085,
        24,
        8
      ),
      cMat
    );
    nervousPivot.add(spinalCord);

    for (const side of [-1, 1]) {
      const brachial = new THREE.Mesh(
        createTubeFromPoints(
          [
            [0, 1.41 * bodyScaleY, -0.02],
            [side * shoulderW, 1.37 * bodyScaleY, -0.01],
            [side * (shoulderW + 0.05), 1.0 * bodyScaleY, 0.01],
          ],
          0.0038,
          14,
          6
        ),
        cMat
      );
      const sciatic = new THREE.Mesh(
        createTubeFromPoints(
          [
            [0, 0.92 * bodyScaleY, -0.02],
            [side * hipW * 0.9, 0.82 * bodyScaleY, -0.015],
            [side * hipW * 0.85, 0.35 * legLenFactor, -0.01],
          ],
          0.0045,
          14,
          6
        ),
        cMat
      );
      nervousPivot.add(brachial, sciatic);
    }
    tagGroupMeshes(nervousPivot, 'nervous', 'nervous', new THREE.Vector3(0, 0.3, -0.45));
  }

  let currentHeartScale = 1.0;

  return {
    root,
    applyMorph: (morphs) => {
      const muscleMass = morphs.muscleMass ?? 1.0;
      const cranialScale = morphs.cranialScale ?? headScaleBase;
      const scoliosis = morphs.scoliosis ?? 0.0;
      const heartHyp = morphs.heartHypertrophy ?? 1.0;

      const relCranium = cranialScale / headScaleBase;
      craniumPivot.scale.setScalar(cranialScale);
      musclePivot.scale.set(muscleMass, 1.0, 0.85 + muscleMass * 0.15);

      for (const seg of spineSegments) {
        const lateral = Math.sin(seg.normY * Math.PI * 2.0) * scoliosis * 0.16;
        const ud = seg.obj.userData as { basePosition?: THREE.Vector3 };
        if (ud.basePosition) {
          ud.basePosition.x = seg.baseX + lateral;
          seg.obj.position.x = seg.baseX + lateral;
        }
      }
      ribPivot.rotation.z = scoliosis * 0.25;
      ribPivot.scale.x = 0.92 + muscleMass * 0.08;
      nervousPivot.scale.set(0.95 + (relCranium - 1) * 0.35, 1, 0.95 + (relCranium - 1) * 0.35);

      currentHeartScale = heartHyp;
    },
    animate: (timeSec) => {
      const hrHz = isJuv ? 1.75 : 1.2;
      const beat = 1.0 + 0.065 * Math.pow(Math.max(0, Math.sin(timeSec * Math.PI * 2 * hrHz)), 4);
      heartPivot.scale.setScalar(currentHeartScale * beat);

      const breath = 1.0 + 0.045 * Math.sin(timeSec * 1.5);
      for (const lm of lungMeshes) {
        lm.scale.set(breath, 1.0 + (breath - 1) * 0.4, breath);
      }
    },
  };
}
