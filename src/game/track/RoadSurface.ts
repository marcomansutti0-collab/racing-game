import * as THREE from "three";
import { TRACK_CONFIG } from "./TrackData";

export function createRoadSurface(
  scene: THREE.Scene,
  trackCurve: THREE.CatmullRomCurve3,
  manager?: THREE.LoadingManager,
) {
  const { width, segments } = TRACK_CONFIG;
  const trackLength = trackCurve.getLength();

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const vRepeatCount = Math.round(trackLength / width);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = trackCurve.getPointAt(t);
    const tangent = trackCurve.getTangentAt(t).normalize();
    const right = new THREE.Vector3(-tangent.z, 0, tangent.x);

    const leftEdge = pt.clone().addScaledVector(right, -width / 2);
    const rightEdge = pt.clone().addScaledVector(right, width / 2);

    positions.push(leftEdge.x, 0.01, leftEdge.z);
    positions.push(rightEdge.x, 0.01, rightEdge.z);

    const v = t * vRepeatCount;
    uvs.push(0, v);
    uvs.push(1, v);

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2);
      indices.push(base + 1, base + 3, base + 2);
    }
  }

  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  roadGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  roadGeo.setIndex(indices);
  roadGeo.computeVertexNormals();

  const texLoader = new THREE.TextureLoader();
  const setupRoadTex = (path: string, isColor = false) => {
    const tex = texLoader.load(path);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 16;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const roadColorMap = setupRoadTex(
    "/textures/road/Road014A_2K-JPG_Color.jpg",
    true,
  );
  const roadNormalMap = setupRoadTex(
    "/textures/road/Road014A_2K-JPG_NormalGL.jpg",
  );
  const roadRoughMap = setupRoadTex(
    "/textures/road/Road014A_2K-JPG_Roughness.jpg",
  );

  const roadMat = new THREE.MeshStandardMaterial({
    map: roadColorMap,
    normalMap: roadNormalMap,
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughnessMap: roadRoughMap,
    roughness: 1.0,
    metalness: 0.05,
  });

  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  scene.add(roadMesh);
  return roadMesh;
}
