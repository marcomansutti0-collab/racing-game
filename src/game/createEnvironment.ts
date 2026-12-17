import * as THREE from "three";
import { EXRLoader } from "three/addons/loaders/EXRLoader.js";

export interface createEnvironmentOptions {
  includeGrass?: boolean;
}

export function createEnvironment(
  scene: THREE.Scene,
  manager?: THREE.LoadingManager,
  options: createEnvironmentOptions = {},
) {
  const { includeGrass = true } = options;

  // 1. Caricamento Cielo
  const exrLoader = new EXRLoader(manager);
  exrLoader.load(
    "/textures/sky/citrus_orchard_road_puresky_2k.exr",
    (texture) => {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      scene.background = texture;
      scene.environment = texture;
    },
  );

  // 2. Luci e Nebbia
  scene.fog = new THREE.FogExp2(0xcbd5e1, 0.00065);

  const ambientLight = new THREE.HemisphereLight(0xdbeafe, 0x264022, 0.9);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.8);
  dirLight.position.set(60, 100, 40);
  scene.add(dirLight);

  // 3. Terreno PBR con Grass005 (solo per tracciato procedurale)
  if (!includeGrass) return;

  const texLoader = new THREE.TextureLoader(manager);
  const setupGrassTex = (path: string, isColor = false) => {
    const tex = texLoader.load(path);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(900, 900);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const colorMap = setupGrassTex(
    "/textures/grass/Grass005_2K-JPG_Color.jpg",
    true,
  );
  const normalMap = setupGrassTex(
    "/textures/grass/Grass005_2K-JPG_NormalGL.jpg",
  );
  const roughMap = setupGrassTex(
    "/textures/grass/Grass005_2K-JPG_Roughness.jpg",
  );

  const grassGeo = new THREE.PlaneGeometry(4000, 4000);
  const grassMat = new THREE.MeshStandardMaterial({
    map: colorMap,
    normalMap,
    normalScale: new THREE.Vector2(1.5, 1.5),
    roughnessMap: roughMap,
    roughness: 1.0,
    metalness: 0.0,
  });

  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(450, -0.02, -250);
  scene.add(grass);
}