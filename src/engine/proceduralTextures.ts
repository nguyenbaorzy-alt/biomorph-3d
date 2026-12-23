import * as THREE from 'three';

export interface BioTextureSet {
  boneColor: THREE.CanvasTexture;
  boneBump: THREE.CanvasTexture;
  muscleColor: THREE.CanvasTexture;
  muscleBump: THREE.CanvasTexture;
  brainColor: THREE.CanvasTexture;
  brainBump: THREE.CanvasTexture;
  organBump: THREE.CanvasTexture;
  lungColor: THREE.CanvasTexture;
  steelBump: THREE.CanvasTexture;
}

let cachedTextures: BioTextureSet | null = null;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTex(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, isColor = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function getBioTextures(): BioTextureSet {
  if (cachedTextures) return cachedTextures;

  // 1. Bone periosteum texture (warm ivory with subtle organic pores & shading)
  const [bColC, bCol] = makeCanvas(256, 256);
  const [bBmpC, bBmp] = makeCanvas(256, 256);
  bCol.fillStyle = '#e8decb';
  bCol.fillRect(0, 0, 256, 256);
  bBmp.fillStyle = '#808080';
  bBmp.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1600; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 19341.123) % 1;
    const px = Math.abs(x) * 256;
    const py = Math.abs(y) * 256;
    const len = 6 + (i % 14);
    bCol.fillStyle = i % 3 === 0 ? 'rgba(182, 162, 134, 0.12)' : 'rgba(255, 249, 238, 0.14)';
    bCol.fillRect(px, py, 2, len);
    bBmp.fillStyle = i % 2 === 0 ? 'rgba(95,95,95,0.22)' : 'rgba(165,165,165,0.18)';
    bBmp.fillRect(px, py, 2, len);
  }

  // 2. Striated Muscle Texture (rich deep crimson fibers + white tendon/fascia streaks)
  const [mColC, mCol] = makeCanvas(256, 256);
  const [mBmpC, mBmp] = makeCanvas(256, 256);
  const mGrad = mCol.createLinearGradient(0, 0, 0, 256);
  mGrad.addColorStop(0, '#9e2a33');
  mGrad.addColorStop(0.5, '#b6353e');
  mGrad.addColorStop(1, '#8c222b');
  mCol.fillStyle = mGrad;
  mCol.fillRect(0, 0, 256, 256);
  mBmp.fillStyle = '#808080';
  mBmp.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 3) {
    const wave = Math.sin(x * 0.25) * 8;
    mCol.strokeStyle = x % 9 === 0 ? 'rgba(235, 195, 190, 0.22)' : 'rgba(72, 12, 18, 0.28)';
    mCol.lineWidth = x % 9 === 0 ? 1.4 : 1.1;
    mCol.beginPath();
    mCol.moveTo(x, 0);
    mCol.bezierCurveTo(x + wave, 85, x - wave, 170, x, 256);
    mCol.stroke();

    mBmp.strokeStyle = x % 6 === 0 ? 'rgba(215, 215, 215, 0.35)' : 'rgba(45, 45, 45, 0.35)';
    mBmp.lineWidth = 1.5;
    mBmp.beginPath();
    mBmp.moveTo(x, 0);
    mBmp.bezierCurveTo(x + wave, 85, x - wave, 170, x, 256);
    mBmp.stroke();
  }

  // 3. Brain Gyri & Sulci (realistic convoluted cortical folds)
  const [brColC, brCol] = makeCanvas(256, 256);
  const [brBmpC, brBmp] = makeCanvas(256, 256);
  brCol.fillStyle = '#dfb5a8';
  brCol.fillRect(0, 0, 256, 256);
  brBmp.fillStyle = '#b0b0b0';
  brBmp.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 65; i++) {
    const cx = ((Math.sin(i * 31.7) * 0.5 + 0.5) * 230) + 12;
    const cy = ((Math.cos(i * 19.3) * 0.5 + 0.5) * 230) + 12;
    const r = 14 + (i % 16);
    const a0 = (i * 1.1) % (Math.PI * 2);

    brCol.strokeStyle = 'rgba(130, 62, 66, 0.55)';
    brCol.lineWidth = 3.2;
    brCol.beginPath();
    brCol.arc(cx, cy, r, a0, a0 + Math.PI * 1.35);
    brCol.stroke();

    brCol.strokeStyle = 'rgba(248, 222, 214, 0.45)';
    brCol.lineWidth = 2.4;
    brCol.beginPath();
    brCol.arc(cx + 2, cy + 2, r - 2, a0, a0 + Math.PI * 1.2);
    brCol.stroke();

    brBmp.strokeStyle = 'rgba(24, 24, 24, 0.72)';
    brBmp.lineWidth = 4;
    brBmp.beginPath();
    brBmp.arc(cx, cy, r, a0, a0 + Math.PI * 1.35);
    brBmp.stroke();
  }

  // 4. Visceral Organ Micro-bump + Lobular Lung Map
  const [oBmpC, oBmp] = makeCanvas(256, 256);
  const [lColC, lCol] = makeCanvas(256, 256);
  oBmp.fillStyle = '#808080';
  oBmp.fillRect(0, 0, 256, 256);
  lCol.fillStyle = '#d9888f';
  lCol.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i++) {
    const x = Math.abs((Math.sin(i * 17.1) * 43758.5) % 1) * 256;
    const y = Math.abs((Math.cos(i * 53.3) * 19341.2) % 1) * 256;
    const rad = 4 + (i % 7);
    oBmp.strokeStyle = 'rgba(55, 55, 55, 0.28)';
    oBmp.lineWidth = 1.2;
    oBmp.beginPath();
    oBmp.arc(x, y, rad, 0, Math.PI * 2);
    oBmp.stroke();

    lCol.strokeStyle = i % 4 === 0 ? 'rgba(155, 76, 88, 0.22)' : 'rgba(235, 178, 184, 0.25)';
    lCol.lineWidth = 1.1;
    lCol.beginPath();
    lCol.arc(x, y, rad, 0, Math.PI * 2);
    lCol.stroke();
  }

  // 5. Brushed Stainless Steel Table Bump
  const [sBmpC, sBmp] = makeCanvas(256, 256);
  sBmp.fillStyle = '#808080';
  sBmp.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    sBmp.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    sBmp.fillRect(0, y, 256, 1);
  }

  cachedTextures = {
    boneColor: finalizeTex(bColC, 2, 2, true),
    boneBump: finalizeTex(bBmpC, 2, 2, false),
    muscleColor: finalizeTex(mColC, 2, 2, true),
    muscleBump: finalizeTex(mBmpC, 2, 2, false),
    brainColor: finalizeTex(brColC, 2, 2, true),
    brainBump: finalizeTex(brBmpC, 2, 2, false),
    organBump: finalizeTex(oBmpC, 2, 2, false),
    lungColor: finalizeTex(lColC, 2, 2, true),
    steelBump: finalizeTex(sBmpC, 4, 4, false),
  };

  return cachedTextures;
}
