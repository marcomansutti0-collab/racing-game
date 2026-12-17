import * as THREE from "three";
import { TRACK_CONFIG } from "./TrackData";

export function createPitLane(
  scene: THREE.Scene,
  manager?: THREE.LoadingManager,
) {
  const { width } = TRACK_CONFIG;
  const pitWidth = 9; // Larghezza corsia box (9 metri)
  const pitOffsetX = width / 2 + 16; // Distanza dal centro pista verso destra (+X)

  // Curva fluida lungo il rettilineo principale (da Sud +Z verso Nord -Z)
  // Curva fluida lungo il rettilineo principale (da Sud +Z verso Nord -Z)
  const pitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(width * 0.25, 0, 90), // Ingresso allineato all'inizio del rettilineo (z = 90)
    new THREE.Vector3(width / 2 + 10, 0, 72), // Raccordo ingresso
    new THREE.Vector3(pitOffsetX, 0, 52), // Inizio rettilineo box
    new THREE.Vector3(pitOffsetX, 0, -55), // Fine rettilineo box
    new THREE.Vector3(width / 2 + 10, 0, -78), // Raccordo uscita
    new THREE.Vector3(width * 0.25, 0, -100), // Rientro in pista prima di Curva 1
  ]);

  const segments = 180;
  const pitLength = pitCurve.getLength();
  const vRepeatCount = Math.round(pitLength / pitWidth);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = pitCurve.getPointAt(t);
    const tangent = pitCurve.getTangentAt(t).normalize();
    const right = new THREE.Vector3(-tangent.z, 0, tangent.x);

    const leftEdge = pt.clone().addScaledVector(right, -pitWidth / 2);
    const rightEdge = pt.clone().addScaledVector(right, pitWidth / 2);

    positions.push(leftEdge.x, 0.009, leftEdge.z);
    positions.push(rightEdge.x, 0.009, rightEdge.z);

    const v = t * vRepeatCount;
    uvs.push(0, v);
    uvs.push(1, v);

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2);
      indices.push(base + 1, base + 3, base + 2);
    }
  }

  const pitGeo = new THREE.BufferGeometry();
  pitGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  pitGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  pitGeo.setIndex(indices);
  pitGeo.computeVertexNormals();

  // Texture PBR dell'asfalto principale (Road014A)
  const texLoader = new THREE.TextureLoader(manager);
  const setupRoadTex = (path: string, isColor = false) => {
    const tex = texLoader.load(path);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 16;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const pitMat = new THREE.MeshStandardMaterial({
    map: setupRoadTex("/textures/road/Road014A_2K-JPG_Color.jpg", true),
    normalMap: setupRoadTex("/textures/road/Road014A_2K-JPG_NormalGL.jpg"),
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughnessMap: setupRoadTex("/textures/road/Road014A_2K-JPG_Roughness.jpg"),
    roughness: 1.0,
    metalness: 0.05,
  });

  const pitGroup = new THREE.Group();
  const pitMesh = new THREE.Mesh(pitGeo, pitMat);
  pitGroup.add(pitMesh);

  // Linee bianche continue che seguono esattamente pitCurve senza mai uscire dall'asfalto
  const buildPitLine = (lateralOffset: number) => {
    const lineWidth = 0.25;
    const linePos: number[] = [];
    const lineIdx: number[] = [];
    const startIdx = Math.floor(segments * 0.27);
    const endIdx = Math.floor(segments * 0.73);

    for (let i = startIdx; i <= endIdx; i++) {
      const t = i / segments;
      const pt = pitCurve.getPointAt(t);
      const tangent = pitCurve.getTangentAt(t).normalize();
      const right = new THREE.Vector3(-tangent.z, 0, tangent.x);

      const p1 = pt
        .clone()
        .addScaledVector(right, lateralOffset - lineWidth / 2);
      const p2 = pt
        .clone()
        .addScaledVector(right, lateralOffset + lineWidth / 2);

      linePos.push(p1.x, 0.014, p1.z);
      linePos.push(p2.x, 0.014, p2.z);

      if (i < endIdx) {
        const base = (i - startIdx) * 2;
        lineIdx.push(base, base + 1, base + 2);
        lineIdx.push(base + 1, base + 3, base + 2);
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(linePos, 3),
    );
    lineGeo.setIndex(lineIdx);
    return new THREE.Mesh(
      lineGeo,
      new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    );
  };

  pitGroup.add(buildPitLine(-pitWidth / 2 + 0.45));
  pitGroup.add(buildPitLine(pitWidth / 2 - 0.45));

  scene.add(pitGroup);
  return { pitGroup, pitCurve };
}
