import * as THREE from 'three';
import { getBioTextures } from './proceduralTextures';

export const TABLE_TOP_Y = 0.82;

export function createSurgicalTheater(): THREE.Group {
  const group = new THREE.Group();
  const textures = getBioTextures();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.86,
    roughness: 0.24,
    bumpMap: textures.steelBump,
    bumpScale: 0.002,
  });

  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.78,
    roughness: 0.34,
  });

  const sterilePadMat = new THREE.MeshStandardMaterial({
    color: 0x0f3d4c,
    roughness: 0.82,
    metalness: 0.05,
  });

  const pillowMat = new THREE.MeshStandardMaterial({
    color: 0x164e63,
    roughness: 0.75,
    metalness: 0.04,
  });

  const lampHousingMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.35,
    roughness: 0.28,
  });

  const lampGlowMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
  });

  // 1. Main Stainless Steel Dissection Table Top (0.86m wide x 2.08m long)
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.042, 2.08), steelMat);
  tableTop.position.set(0, TABLE_TOP_Y - 0.021, 0);
  tableTop.receiveShadow = true;
  tableTop.castShadow = true;
  group.add(tableTop);

  // Raised perimeter stainless lip
  const lipLongGeo = new THREE.BoxGeometry(0.025, 0.022, 2.08);
  for (const sx of [-0.418, 0.418]) {
    const lip = new THREE.Mesh(lipLongGeo, steelMat);
    lip.position.set(sx, TABLE_TOP_Y + 0.008, 0);
    lip.receiveShadow = true;
    group.add(lip);
  }
  const lipShortGeo = new THREE.BoxGeometry(0.86, 0.022, 0.025);
  for (const sz of [-1.028, 1.028]) {
    const lip = new THREE.Mesh(lipShortGeo, steelMat);
    lip.position.set(0, TABLE_TOP_Y + 0.008, sz);
    lip.receiveShadow = true;
    group.add(lip);
  }

  // Sterile surgical mat on bed
  const matPad = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.012, 1.92), sterilePadMat);
  matPad.position.set(0, TABLE_TOP_Y + 0.006, 0);
  matPad.receiveShadow = true;
  group.add(matPad);

  // Contoured headrest cushion at head end (-Z)
  const headrest = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.28, 16), pillowMat);
  headrest.rotation.z = Math.PI / 2;
  headrest.scale.set(0.5, 1, 1.1);
  headrest.position.set(0, TABLE_TOP_Y + 0.028, -0.78);
  headrest.receiveShadow = true;
  group.add(headrest);

  // Hydraulic pedestal & heavy floor base
  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, TABLE_TOP_Y - 0.08, 24),
    darkSteelMat
  );
  column.position.set(0, (TABLE_TOP_Y - 0.08) * 0.5 + 0.04, 0);
  column.castShadow = true;
  group.add(column);

  const subFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 1.15), steelMat);
  subFrame.position.set(0, TABLE_TOP_Y - 0.065, 0);
  group.add(subFrame);

  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.045, 1.05), darkSteelMat);
  basePlate.position.set(0, 0.0225, 0);
  basePlate.receiveShadow = true;
  group.add(basePlate);

  // 2. Side Mayo Surgical Instrument Tray
  const trayStand = new THREE.Group();
  trayStand.position.set(0.68, 0, 0.25);

  const trayPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.88, 12), steelMat);
  trayPole.position.set(0, 0.44, 0);
  const trayBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.025, 18), darkSteelMat);
  trayBase.position.set(0, 0.0125, 0);
  const trayTop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.016, 0.46), steelMat);
  trayTop.position.set(-0.04, 0.88, 0);
  trayTop.receiveShadow = true;
  trayTop.castShadow = true;

  // Surgical scalpel + forceps on tray
  const scalpelHandle = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.004, 0.14), steelMat);
  scalpelHandle.position.set(-0.08, 0.892, -0.04);
  scalpelHandle.rotation.y = 0.22;
  const forcepsA = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, 0.16), steelMat);
  forcepsA.position.set(0.01, 0.892, 0.02);
  forcepsA.rotation.y = -0.18;
  const gauze = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.008, 0.09),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 })
  );
  gauze.position.set(-0.02, 0.892, 0.13);

  trayStand.add(trayPole, trayBase, trayTop, scalpelHandle, forcepsA, gauze);
  group.add(trayStand);

  // 3. Overhead Shadowless Surgical Lamp Ring (at y = 2.45m, out of normal framing yet visible on zoom-out)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0, 2.38, 0);
  const lampRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.4, 0.06, 28),
    lampHousingMat
  );
  const lampFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.01, 24),
    lampGlowMat
  );
  lampFace.position.y = -0.031;
  const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 10), darkSteelMat);
  lampArm.position.y = 0.48;
  lampGroup.add(lampRing, lampFace, lampArm);
  group.add(lampGroup);

  return group;
}
