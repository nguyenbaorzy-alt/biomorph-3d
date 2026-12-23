import * as THREE from 'three';
import { getBioTextures } from './proceduralTextures';

export const TABLE_TOP_Y = 0.82;

function createEcgMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#040b14';
  ctx.fillRect(0, 0, 512, 320);

  // Subtle grid
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 0; y < 320; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Header bar
  ctx.fillStyle = 'rgba(14, 165, 233, 0.18)';
  ctx.fillRect(0, 0, 512, 36);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('BIOMORPH TELEMETRY · ICU-01', 16, 23);

  // ECG PQRST Waveform (green)
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 3;
  ctx.beginPath();
  const baseY = 120;
  for (let x = 16; x < 350; x++) {
    const cycle = (x - 16) % 96;
    let dy = 0;
    if (cycle > 14 && cycle < 22) dy = -8 * Math.sin(((cycle - 14) / 8) * Math.PI);
    else if (cycle >= 28 && cycle < 32) dy = 10;
    else if (cycle >= 32 && cycle < 37) dy = -52 * Math.sin(((cycle - 32) / 5) * Math.PI);
    else if (cycle >= 37 && cycle < 42) dy = 16;
    else if (cycle >= 52 && cycle < 68) dy = -13 * Math.sin(((cycle - 52) / 16) * Math.PI);
    if (x === 16) ctx.moveTo(x, baseY + dy);
    else ctx.lineTo(x, baseY + dy);
  }
  ctx.stroke();

  // Pleth / Resp Waveform (cyan)
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 16; x < 350; x++) {
    const dy = -18 * Math.sin((x - 16) * 0.065) - 6 * Math.sin((x - 16) * 0.13);
    if (x === 16) ctx.moveTo(x, 235 + dy);
    else ctx.lineTo(x, 235 + dy);
  }
  ctx.stroke();

  // Right side readouts
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 42px monospace';
  ctx.fillText('72', 385, 118);
  ctx.font = '13px monospace';
  ctx.fillText('HR BPM', 385, 138);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 36px monospace';
  ctx.fillText('99%', 385, 222);
  ctx.font = '13px monospace';
  ctx.fillText('SpO2', 385, 242);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('120/78', 385, 290);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFloorGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
  grad.addColorStop(0.55, 'rgba(14, 165, 233, 0.08)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createSurgicalTheater(): THREE.Group {
  const group = new THREE.Group();
  const textures = getBioTextures();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd1dbe6,
    metalness: 0.88,
    roughness: 0.22,
    bumpMap: textures.steelBump,
    bumpScale: 0.002,
  });

  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.8,
    roughness: 0.32,
  });

  const sterilePadMat = new THREE.MeshStandardMaterial({
    color: 0x0c4a5e,
    roughness: 0.82,
    metalness: 0.05,
  });

  const pillowMat = new THREE.MeshStandardMaterial({
    color: 0x155e75,
    roughness: 0.72,
    metalness: 0.04,
  });

  const ledGlowMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
  });

  const lampHousingMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.4,
    roughness: 0.26,
  });

  const lampGlowMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
  });

  // Floor radial spotlight pool under table
  const floorPool = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.8),
    new THREE.MeshBasicMaterial({
      map: createFloorGlowTexture(),
      transparent: true,
      depthWrite: false,
    })
  );
  floorPool.rotation.x = -Math.PI / 2;
  floorPool.position.y = 0.002;
  group.add(floorPool);

  // 1. Main Stainless Steel Dissection Table Top (0.86m wide x 2.08m long)
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.042, 2.08), steelMat);
  tableTop.position.set(0, TABLE_TOP_Y - 0.021, 0);
  tableTop.receiveShadow = true;
  tableTop.castShadow = true;
  group.add(tableTop);

  // Subtle cyan under-table clinical LED trim
  const ledTrim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.008, 2.0), ledGlowMat);
  ledTrim.position.set(0, TABLE_TOP_Y - 0.046, 0);
  group.add(ledTrim);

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
  const headrest = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.28, 18), pillowMat);
  headrest.rotation.z = Math.PI / 2;
  headrest.scale.set(0.5, 1, 1.1);
  headrest.position.set(0, TABLE_TOP_Y + 0.028, -0.78);
  headrest.receiveShadow = true;
  group.add(headrest);

  // Hydraulic pedestal & heavy floor base
  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.135, TABLE_TOP_Y - 0.08, 24),
    darkSteelMat
  );
  column.position.set(0, (TABLE_TOP_Y - 0.08) * 0.5 + 0.04, 0);
  column.castShadow = true;
  group.add(column);

  const subFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 1.15), steelMat);
  subFrame.position.set(0, TABLE_TOP_Y - 0.065, 0);
  group.add(subFrame);

  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.045, 1.08), darkSteelMat);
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
  const trayTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.016, 0.48), steelMat);
  trayTop.position.set(-0.04, 0.88, 0);
  trayTop.receiveShadow = true;
  trayTop.castShadow = true;

  // Sterile blue drape on tray
  const trayDrape = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.004, 0.42), sterilePadMat);
  trayDrape.position.set(-0.04, 0.89, 0);

  // Surgical instruments: Scalpel, Forceps, Kidney Dish, Gauze
  const scalpelHandle = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.004, 0.14), steelMat);
  scalpelHandle.position.set(-0.11, 0.895, -0.05);
  scalpelHandle.rotation.y = 0.22;

  const forceps = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.004, 0.17), steelMat);
  forceps.position.set(-0.04, 0.895, 0.01);
  forceps.rotation.y = -0.14;

  const kidneyDish = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.046, 0.022, 18),
    steelMat
  );
  kidneyDish.scale.set(1.3, 1, 0.72);
  kidneyDish.position.set(0.04, 0.9, -0.11);

  const gauze = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.009, 0.09),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.92 })
  );
  gauze.position.set(0.01, 0.896, 0.13);

  trayStand.add(trayPole, trayBase, trayTop, trayDrape, scalpelHandle, forceps, kidneyDish, gauze);
  group.add(trayStand);

  // 3. Medical Vital-Signs / Telemetry Monitor Stand (opposite side near head)
  const monGroup = new THREE.Group();
  monGroup.position.set(-0.74, 0, -0.58);
  monGroup.rotation.y = 0.48;

  const monBase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.028, 18), darkSteelMat);
  monBase.position.y = 0.014;
  const monPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 1.32, 14), steelMat);
  monPole.position.y = 0.66;
  const monBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.036), darkSteelMat);
  monBody.position.set(0, 1.34, 0);
  monBody.castShadow = true;

  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.24),
    new THREE.MeshBasicMaterial({ map: createEcgMonitorTexture() })
  );
  monScreen.position.set(0, 1.34, 0.019);

  monGroup.add(monBase, monPole, monBody, monScreen);
  group.add(monGroup);

  // 4. Overhead Shadowless Surgical Lamp Ring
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
