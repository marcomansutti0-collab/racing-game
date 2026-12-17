import * as THREE from "three";
import { TRACK_CONFIG } from "./TrackData";

function buildContinuousCurbStrip(
  trackCurve: THREE.CatmullRomCurve3,
  side: -1 | 1, // -1 = sinistra, +1 = destra
  redMat: THREE.MeshStandardMaterial,
  whiteMat: THREE.MeshStandardMaterial,
) {
  const { width, curbWidth, curbSegmentLength } = TRACK_CONFIG;
  const trackLength = trackCurve.getLength();

  // Numero di blocchi rosso/bianco lungo il tracciato e suddivisioni per ciascun blocco
  const totalBlocks = Math.floor(trackLength / curbSegmentLength);
  const subSegments = 4; // Rende la curva del cordolo perfettamente fluida
  const totalSteps = totalBlocks * subSegments;

  const curbHeight = 0.06;
  const innerOffset = (width / 2 - 0.04) * side; // Leggera sovrapposizione sull'asfalto per zero fessure
  const outerOffset = (width / 2 + curbWidth - 0.04) * side;

  const positions: number[] = [];
  const uvs: number[] = [];

  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const pt = trackCurve.getPointAt(t);
    const tangent = trackCurve.getTangentAt(t).normalize();
    const right = new THREE.Vector3(-tangent.z, 0, tangent.x);

    const innerPt = pt.clone().addScaledVector(right, innerOffset);
    const outerPt = pt.clone().addScaledVector(right, outerOffset);

    // 4 vertici per sezione: bordo interno basso, bordo interno alto, bordo esterno alto, bordo esterno basso
    positions.push(
      innerPt.x,
      0.008,
      innerPt.z,
      innerPt.x,
      curbHeight,
      innerPt.z,
      outerPt.x,
      curbHeight,
      outerPt.z,
      outerPt.x,
      0.008,
      outerPt.z,
    );

    const v = (i / subSegments) * 3;
    uvs.push(0, v, 0.15, v, 0.85, v, 1, v);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));

  const indices: number[] = [];

  for (let block = 0; block < totalBlocks; block++) {
    const groupStart = indices.length;

    for (let s = 0; s < subSegments; s++) {
      const step = block * subSegments + s;
      const a = step * 4;
      const b = (step + 1) * 4;

      // Per mantenere le normali rivolte verso l'esterno/alto su entrambi i lati
      if (side === 1) {
        // Lato interno, faccia superiore, lato esterno
        indices.push(a + 0, a + 1, b + 1, a + 0, b + 1, b + 0);
        indices.push(a + 1, a + 2, b + 2, a + 1, b + 2, b + 1);
        indices.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2);
      } else {
        indices.push(a + 0, b + 1, a + 1, a + 0, b + 0, b + 1);
        indices.push(a + 1, b + 2, a + 2, a + 1, b + 1, b + 2);
        indices.push(a + 2, b + 3, a + 3, a + 2, b + 2, b + 3);
      }
    }

    const groupCount = indices.length - groupStart;
    // Materiale 0 = Rosso, Materiale 1 = Bianco
    geo.addGroup(groupStart, groupCount, block % 2);
  }

  geo.setIndex(indices);
  geo.computeVertexNormals();

  return new THREE.Mesh(geo, [redMat, whiteMat]);
}

export function createCurbs(
  scene: THREE.Scene,
  trackCurve: THREE.CatmullRomCurve3,
  manager?: THREE.LoadingManager,
) {
  const texLoader = new THREE.TextureLoader(manager);

  const loadCurbMaterial = (folder: string, prefix: string) => {
    const setupTex = (fileName: string, isColor = false) => {
      const tex = texLoader.load(`/textures/${folder}/${fileName}`);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 16;
      if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    return new THREE.MeshStandardMaterial({
      map: setupTex(`${prefix}_BaseColor.jpg`, true),
      normalMap: setupTex(`${prefix}_Normal.jpg`),
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: setupTex(`${prefix}_Roughness.jpg`),
      roughness: 1.0,
    });
  };

  const redMat = loadCurbMaterial("RedConcrete", "Red Concrete");
  const whiteMat = loadCurbMaterial("WhiteConcrete", "White Concrete");

  const curbsGroup = new THREE.Group();
  curbsGroup.add(buildContinuousCurbStrip(trackCurve, -1, redMat, whiteMat));
  curbsGroup.add(buildContinuousCurbStrip(trackCurve, 1, redMat, whiteMat));

  scene.add(curbsGroup);
  return curbsGroup;
}
