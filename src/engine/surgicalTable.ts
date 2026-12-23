import * as THREE from 'three';
import { getBioTextures } from './proceduralTextures';

export const TABLE_TOP_Y = 0.82;

function createEcgMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#06101c';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = 'rgba(14, 165, 233, 0.14)';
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

  ctx.fillStyle = 'rgba(14, 165, 233, 0.2)';
  ctx.fillRect(0, 0, 512, 36);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('MO HINH 3D · OR-SUITE 01', 16, 23);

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

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 16; x < 350; x++) {
    const dy = -18 * Math.sin((x - 16) * 0.065) - 6 * Math.sin((x - 16) * 0.13);
    if (x === 16) ctx.moveTo(x, 235 + dy);
    else ctx.lineTo(x, 235 + dy);
  }
  ctx.stroke();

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

export function createSurgicalTheater(): THREE.Group {
  const group = new THREE.Group();
  const textures = getBioTextures();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    metalness: 0.78,
    roughness: 0.24,
    bumpMap: textures.steelBump,
    bumpScale: 0.002,
  });

  const whiteMedicalMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.08,
    roughness: 0.35,
  });

  const lightTrimMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.55,
    roughness: 0.35,
  });

  const sterilePadMat = new THREE.MeshStandardMaterial({
    color: 0x0e7490,
    roughness: 0.82,
    metalness: 0.04,
  });

  const pillowMat = new THREE.MeshStandardMaterial({
    color: 0x155e75,
    roughness: 0.72,
    metalness: 0.04,
  });

  const ledGlowMat = new THREE.MeshBasicMaterial({
    color: 0x0ea5e9,
  });

  const lampGlowMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
  });

  // Clean White Clinical Operating Room Floor
  const floorDisc = new THREE.Mesh(
    new THREE.CircleGeometry(7.5, 64),
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.65,
      metalness: 0.05,
    })
  );
  floorDisc.rotation.x = -Math.PI / 2;
  floorDisc.position.y = -0.002;
  floorDisc.receiveShadow = true;
  group.add(floorDisc);

  // Subtle curved white operating theater wall backdrop behind head/side
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.85,
    metalness: 0.02,
    side: THREE.BackSide,
  });
  const roomWall = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.6, 3.6, 48, 1, true),
    wallMat
  );
  roomWall.position.y = 1.8;
  group.add(roomWall);

  // Subtle frosted glass surgical room accent strip on floor
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(1.42, 1.45, 64),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.002;
  group.add(floorRing);

  // 1. Main Stainless Steel Dissection Table Top (0.86m wide x 2.08m long)
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.042, 2.08), steelMat);
  tableTop.position.set(0, TABLE_TOP_Y - 0.021, 0);
  tableTop.receiveShadow = true;
  tableTop.castShadow = true;
  group.add(tableTop);

  // Subtle medical cyan LED trim under table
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

  // White & stainless hydraulic pedestal
  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.135, TABLE_TOP_Y - 0.08, 24),
    whiteMedicalMat
  );
  column.position.set(0, (TABLE_TOP_Y - 0.08) * 0.5 + 0.04, 0);
  column.castShadow = true;
  group.add(column);

  const subFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 1.15), steelMat);
  subFrame.position.set(0, TABLE_TOP_Y - 0.065, 0);
  group.add(subFrame);

  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.045, 1.08), lightTrimMat);
  basePlate.position.set(0, 0.0225, 0);
  basePlate.receiveShadow = true;
  group.add(basePlate);

  // 2. Side Mayo Surgical Instrument Tray
  const trayStand = new THREE.Group();
  trayStand.position.set(0.68, 0, 0.25);

  const trayPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.88, 12), steelMat);
  trayPole.position.set(0, 0.44, 0);
  const trayBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.025, 18), lightTrimMat);
  trayBase.position.set(0, 0.0125, 0);
  const trayTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.016, 0.48), steelMat);
  trayTop.position.set(-0.04, 0.88, 0);
  trayTop.receiveShadow = true;
  trayTop.castShadow = true;

  const trayDrape = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.004, 0.42), sterilePadMat);
  trayDrape.position.set(-0.04, 0.89, 0);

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
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 })
  );
  gauze.position.set(0.01, 0.896, 0.13);

  trayStand.add(trayPole, trayBase, trayTop, trayDrape, scalpelHandle, forceps, kidneyDish, gauze);
  group.add(trayStand);

  // 3. White Clinical Vital-Signs / Telemetry Monitor Stand
  const monGroup = new THREE.Group();
  monGroup.position.set(-0.74, 0, -0.58);
  monGroup.rotation.y = 0.48;

  const monBase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.028, 18), lightTrimMat);
  monBase.position.y = 0.014;
  const monPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 1.32, 14), steelMat);
  monPole.position.y = 0.66;
  const monBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.036), whiteMedicalMat);
  monBody.position.set(0, 1.34, 0);
  monBody.castShadow = true;

  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.24),
    new THREE.MeshBasicMaterial({ map: createEcgMonitorTexture() })
  );
  monScreen.position.set(0, 1.34, 0.019);

  // Live sweeping ECG beam bar across monitor screen
  const sweepBar = new THREE.Mesh(
    new THREE.PlaneGeometry(0.012, 0.19),
    new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.72 })
  );
  sweepBar.position.set(-0.15, 1.32, 0.021);

  const pulseDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.008, 12),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  pulseDot.position.set(0.16, 1.43, 0.021);

  monGroup.add(monBase, monPole, monBody, monScreen, sweepBar, pulseDot);
  group.add(monGroup);

  group.userData.animateTheater = (timeSec: number) => {
    const cycle = (timeSec * 0.35) % 1;
    sweepBar.position.x = -0.17 + cycle * 0.24;
    const beat = 1.0 + 0.45 * Math.pow(Math.max(0, Math.sin(timeSec * Math.PI * 2 * 1.2)), 4);
    pulseDot.scale.setScalar(beat);
  };

  // 4. Overhead White Shadowless Surgical Lamp Ring
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0, 2.38, 0);
  const lampRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.4, 0.06, 28),
    whiteMedicalMat
  );
  const lampFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.01, 24),
    lampGlowMat
  );
  lampFace.position.y = -0.031;
  const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 10), steelMat);
  lampArm.position.y = 0.48;
  lampGroup.add(lampRing, lampFace, lampArm);
  group.add(lampGroup);

  return group;
}
