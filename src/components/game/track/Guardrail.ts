import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { TRACK_CONFIG } from "./TrackData";

export function createGuardrails(
  scene: THREE.Scene,
  trackCurve: THREE.CatmullRomCurve3,
  manager?: THREE.LoadingManager,
) {
  const { width, curbWidth } = TRACK_CONFIG;
  const guardrailsGroup = new THREE.Group();
  const lateralOffset = width / 2 + curbWidth + 1.5;

  // Polilinea fitta che segue il bordo ESTERNO (offset laterale) del tracciato,
  // con le lunghezze d'arco cumulative calcolate sulla polilinea stessa.
  const buildOffsetPath = (side: -1 | 1) => {
    const trackLength = trackCurve.getLength();
    const samples = Math.ceil(trackLength / 0.5);
    const pts: THREE.Vector3[] = [];

    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const p = trackCurve.getPointAt(t);
      const tangent = trackCurve.getTangentAt(t).normalize();
      const right = new THREE.Vector3(-tangent.z, 0, tangent.x);
      pts.push(p.addScaledVector(right, lateralOffset * side));
    }

    const cum: number[] = [0];
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    }

    // Punto alla distanza d lungo la polilinea (ricerca binaria)
    const sampleAt = (d: number) => {
      let lo = 0;
      let hi = cum.length - 1;
      while (lo < hi - 1) {
        const mid = (lo + hi) >> 1;
        if (cum[mid] <= d) lo = mid;
        else hi = mid;
      }
      const segLen = cum[hi] - cum[lo] || 1;
      const f = THREE.MathUtils.clamp((d - cum[lo]) / segLen, 0, 1);
      return pts[lo].clone().lerp(pts[hi], f);
    };

    return { total: cum[cum.length - 1], sampleAt };
  };

  // Aperture della pit lane (solo lato destro)
  const isPitOpening = (point: THREE.Vector3) => {
    if (Math.abs(point.x) > 40) return false;
    const pitEntry = point.z < 92 && point.z > 76;
    const pitExit = point.z < -78 && point.z > -102;
    return pitEntry || pitExit;
  };

  const loader = new GLTFLoader(manager);
  loader.load("/models/guardrail.glb", (gltf) => {
    const model = gltf.scene;

    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const scale = 4.0 / Math.max(size.x, size.y, size.z);
    model.scale.setScalar(scale);
    model.rotation.y = Math.PI / 2;

    const scaledBox = new THREE.Box3().setFromObject(model);
    const center = scaledBox.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -scaledBox.min.y - 0.35, -center.z);

    // Lunghezza reale della barriera lungo il suo asse locale Z
    const barrierLength = scaledBox.getSize(new THREE.Vector3()).z;

    const baseBarrier = new THREE.Group();
    baseBarrier.add(model);

    const placeSide = (side: -1 | 1) => {
      const { total, sampleAt } = buildOffsetPath(side);

      // Numero intero di barriere che chiude esattamente l'anello
      const count = Math.max(1, Math.round(total / barrierLength));
      const step = total / count;

      for (let k = 0; k < count; k++) {
        const a = sampleAt(k * step);
        const b = sampleAt((k + 1) * step);

        const mid = a.clone().add(b).multiplyScalar(0.5);
        const dir = b.clone().sub(a);
        const chord = dir.length();
        if (chord < 1e-4) continue;
        dir.normalize();

        // Lato destro (pit lane): salta solo in corrispondenza dei due raccordi
        if (side === 1 && isPitOpening(mid)) continue;

        const barrier = baseBarrier.clone();
        barrier.position.copy(mid);
        barrier.rotation.y =
          Math.atan2(-dir.x, -dir.z) + (side === 1 ? Math.PI : 0);

        // Allunga/accorcia leggermente la barriera per farla combaciare
        // con la corda: estremi coincidenti = nessuna fessura
        barrier.scale.z = chord / barrierLength;

        guardrailsGroup.add(barrier);
      }
    };

    placeSide(-1);
    placeSide(1);
  });

  scene.add(guardrailsGroup);
  return guardrailsGroup;
}
