import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { TRACK_CONFIG } from "./TrackData";

export function createFinishLine(
  scene: THREE.Scene,
  manager?: THREE.LoadingManager,
) {
  const { width, curbWidth, finishPosition } = TRACK_CONFIG;

  const finishGroup = new THREE.Group();
  finishGroup.position.copy(finishPosition);

  // 1. Pavimento a scacchi sull'asfalto
  const cols = 16;
  const rows = 3;
  const tileSize = width / cols;
  const tileGeo = new THREE.PlaneGeometry(tileSize, tileSize);

  const checkWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const checkBlackMat = new THREE.MeshBasicMaterial({ color: 0x09090b });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isWhite = (r + c) % 2 === 0;
      const tile = new THREE.Mesh(
        tileGeo,
        isWhite ? checkWhiteMat : checkBlackMat,
      );
      tile.rotation.x = -Math.PI / 2;
      tile.position.set(
        -width / 2 + tileSize / 2 + c * tileSize,
        0.025,
        -tileSize + r * tileSize,
      );
      finishGroup.add(tile);
    }
  }

  // 2. Caricamento traguardo 3D 
  const loader = new GLTFLoader(manager);
  loader.load(
    "/models/finish_line.glb",
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      if (size.z > size.x) {
        model.rotation.y = Math.PI / 2;
        model.updateMatrixWorld(true);
        box.setFromObject(model);
        box.getSize(size);
      }

      const targetSpan = width + curbWidth * 2 + 1.2;
      const scale = targetSpan / size.x;
      model.scale.setScalar(scale);
      const scaledBox = new THREE.Box3().setFromObject(model);
      const center = new THREE.Vector3();
      scaledBox.getCenter(center);
      model.position.x = -center.x;
      model.position.z = -center.z;
      model.position.y = -scaledBox.min.y;
      finishGroup.add(model);
    },
    undefined,
    (error) => {
      console.error("Errore caricamento finish_line.glb:", error);
    },
  );

  scene.add(finishGroup);
  return finishGroup;
}

