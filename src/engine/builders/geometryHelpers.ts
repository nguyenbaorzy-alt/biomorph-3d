import * as THREE from 'three';

export function createOrganBlob(
  rx: number,
  ry: number,
  rz: number,
  detail = 22,
  deformFn?: (v: THREE.Vector3) => void
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, detail, detail);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.set(v.x * rx, v.y * ry, v.z * rz);
    if (deformFn) deformFn(v);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createTubeFromPoints(
  points: [number, number, number][],
  radius: number,
  tubularSegments = 24,
  radialSegments = 10,
  closed = false
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    closed
  );
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, closed);
}

export function createTaperedTube(
  points: [number, number, number][],
  radiusAt: (t: number) => number,
  tubularSegments = 24,
  radialSegments = 10
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(p[0], p[1], p[2]))
  );
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, P);
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];
    const r = Math.max(0.001, radiusAt(t));

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);

      N.x = cos * normal.x + sin * binormal.x;
      N.y = cos * normal.y + sin * binormal.y;
      N.z = cos * normal.z + sin * binormal.z;
      N.normalize();

      vertex.x = P.x + r * N.x;
      vertex.y = P.y + r * N.y;
      vertex.z = P.z + r * N.z;

      positions.push(vertex.x, vertex.y, vertex.z);
      normals.push(N.x, N.y, N.z);
      uvs.push(i / tubularSegments, j / radialSegments);
    }
  }

  for (let j = 1; j <= tubularSegments; j++) {
    for (let i = 1; i <= radialSegments; i++) {
      const a = (radialSegments + 1) * (j - 1) + (i - 1);
      const b = (radialSegments + 1) * j + (i - 1);
      const c = (radialSegments + 1) * j + i;
      const d = (radialSegments + 1) * (j - 1) + i;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

export function addBoneSegment(
  group: THREE.Group,
  start: THREE.Vector3,
  end: THREE.Vector3,
  radiusMid: number,
  radiusEnd: number,
  material: THREE.Material
): void {
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = dir.length();
  if (len < 0.001) return;

  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const shaftGeo = new THREE.CylinderGeometry(radiusMid * 0.92, radiusMid, len, 10, 1);
  const shaft = new THREE.Mesh(shaftGeo, material);
  shaft.position.copy(mid);
  shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  group.add(shaft);

  const jointGeo = new THREE.SphereGeometry(radiusEnd, 10, 10);
  const j1 = new THREE.Mesh(jointGeo, material);
  j1.position.copy(start);
  const j2 = new THREE.Mesh(jointGeo, material);
  j2.position.copy(end);
  group.add(j1, j2);
}

export function addVertebraeAlongCurve(
  group: THREE.Group,
  points: [number, number, number][],
  count: number,
  radiusAt: (t: number) => number,
  spinousDir: THREE.Vector3,
  material: THREE.Material
): void {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(p[0], p[1], p[2]))
  );
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const pos = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const r = radiusAt(t);

    const bodyGeo = new THREE.CylinderGeometry(r, r * 1.04, r * 1.25, 10);
    const body = new THREE.Mesh(bodyGeo, material);
    body.position.copy(pos);
    body.quaternion.setFromUnitVectors(up, tangent);
    group.add(body);

    const procGeo = new THREE.BoxGeometry(r * 0.42, r * 0.48, r * 1.45);
    const proc = new THREE.Mesh(procGeo, material);
    proc.position.copy(pos).addScaledVector(spinousDir, r * 1.15);
    proc.lookAt(proc.position.clone().add(tangent));
    group.add(proc);
  }
}
