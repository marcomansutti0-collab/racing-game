import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { CAR_MODEL_CONFIG } from "./carConfig";

export type TailLightMode = "off" | "brake" | "reverse";

export function createCarModel(
  parentGroup: THREE.Group,
  manager?: THREE.LoadingManager,
) {
  const bodyGroup = new THREE.Group();
  parentGroup.add(bodyGroup);

  let tailLightMaterial: THREE.MeshStandardMaterial | null = null;

  const loader = new GLTFLoader(manager);
  loader.load(
    CAR_MODEL_CONFIG.path,
    (gltf) => {
      const model = gltf.scene;

      const tailLightMesh = model.getObjectByName(
        CAR_MODEL_CONFIG.tailLightMeshName,
      ) as THREE.Mesh;

      if (tailLightMesh) {
        tailLightMaterial =
          tailLightMesh.material as THREE.MeshStandardMaterial;
        tailLightMaterial.emissive.setHex(CAR_MODEL_CONFIG.brakeLightHex);
        tailLightMaterial.emissiveIntensity = 0;
      }

      // 1. dimensioni originali del modello
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);

      // 2. Ridimensionamento dell'auto
      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = CAR_MODEL_CONFIG.targetSize / maxDim;
      model.scale.setScalar(scale);

      // 3. Centramento del modello su X/Z e appoggio delle ruote a y = 0
      const scaledBox = new THREE.Box3().setFromObject(model);
      const center = new THREE.Vector3();
      scaledBox.getCenter(center);

      model.position.x = -center.x;
      model.position.z = -center.z;
      model.position.y = -scaledBox.min.y;

      // 4. Orientamento della machina a -z
      model.rotation.y = Math.PI / 2;

      bodyGroup.add(model);
    },
    undefined,
    (error) => {
      console.error("Errore caricamento car.glb:", error);
    },
  );

  const setTailLight = (mode: TailLightMode) => {
    if (!tailLightMaterial) return;

    if (mode === "brake") {
      tailLightMaterial.emissive.setHex(CAR_MODEL_CONFIG.brakeLightHex);
      tailLightMaterial.emissiveIntensity = 1;
    } else if (mode === "reverse") {
      tailLightMaterial.emissive.setHex(CAR_MODEL_CONFIG.reverseLightHex);
      tailLightMaterial.emissiveIntensity = 1;
    } else {
      tailLightMaterial.emissiveIntensity = 0;
    }
  };

  return { bodyGroup, setTailLight };
}
