import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

export function exportSceneToBlender(
  scene: THREE.Scene,
  fileName = "scena_threejs.glb",
) {
  const exporter = new GLTFExporter();

  const options = {
    binary: true,
    onlyVisible: true,
  };

  exporter.parse(
    scene,
    (result) => {
      if (!(result instanceof ArrayBuffer)) return;

      const blob = new Blob([result], { type: "application/octet-stream" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();

      // Pulizia dell'URL temporaneo dopo il trigger del download
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    (error) => {
      console.error("Errore durante l'esportazione:", error);
    },
    options,
  );
}
