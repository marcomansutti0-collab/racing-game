import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { TRACK_CONFIG } from "./TrackData";

export function createGrandstands(
  scene: THREE.Scene,
  manager?: THREE.LoadingManager,
) {
  const { width, curbWidth } = TRACK_CONFIG;
  const grandstandsGroup = new THREE.Group();

  const loader = new GLTFLoader(manager);
  loader.load(
    "/models/tribune.glb",
    (gltf) => {
      const baseModel = gltf.scene;

      const box = new THREE.Box3().setFromObject(baseModel);
      const size = new THREE.Vector3();
      box.getSize(size);

      if (size.x > size.z) {
        baseModel.rotation.y = Math.PI / 2;
        baseModel.updateMatrixWorld(true);
        box.setFromObject(baseModel);
        box.getSize(size);
      }

      const targetLength = 28;
      const scale = targetLength / size.z;
      baseModel.scale.setScalar(scale);

      const scaledBox = new THREE.Box3().setFromObject(baseModel);
      const center = new THREE.Vector3();
      scaledBox.getCenter(center);

      baseModel.position.x = -center.x;
      baseModel.position.z = -center.z;
      baseModel.position.y = -scaledBox.min.y;

      // Wrapper normalizzato per posizionare facilmente i cloni
      const normalizedStand = new THREE.Group();
      normalizedStand.add(baseModel);

      // Distanza dal centro pista: metà carreggiata + cordolo + 6.5m di via di fuga + metà profondità tribuna
      const standDepth = scaledBox.max.x - scaledBox.min.x;
      const lateralOffset = width / 2 + curbWidth + 6.5 + standDepth / 2;

      // Posizioni Z lungo il rettilineo principale (entrambe prima o attorno al traguardo, senza toccare l'asfalto)
      const zPositions = [-84, -56, -28, 0, 28, 56, 84, 112];

      zPositions.forEach((zPos) => {
        const stand = normalizedStand.clone();
        stand.position.set(-lateralOffset, 0, zPos); // Lato sinistro (-X)
        stand.rotation.y = 0; // Sedili rivolti verso la pista (+X)
        grandstandsGroup.add(stand);
      });
    },
    undefined,
    (error) => {
      console.error("Errore caricamento tribune.glb:", error);
    },
  );

  scene.add(grandstandsGroup);
  return grandstandsGroup;
}
