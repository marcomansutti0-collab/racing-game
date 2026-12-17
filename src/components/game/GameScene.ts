import * as THREE from "three";
import { createEnvironment } from "./createEnvironment";
import { createTrack } from "./track";
import { createInputController } from "./createInputController";
import { createLapTimer, type LapTimingData } from "./createLapTimer";
import { playerState } from "@/services/PlayerState";
import { createPlayerCar } from "./PlayerCar";
import { getTrackBySlug } from "@/services/tracksCatalog";
import { exportSceneToBlender } from "./exportSceneToBlender";

export type { LapTimingData };

export interface GameSceneCallbacks {
  trackSlug?: string;
  onSpeedChange?: (speedKmh: number) => void;
  onLapUpdate?: (timing: LapTimingData) => void;
  onLapComplete?: (lapMs: number, isNewBest: boolean) => void;
  onLapAborted?: () => void;
  onLoadProgress?: (progress: number) => void;
  onLoadComplete?: () => void;
}

export function initGameScene(
  container: HTMLDivElement,
  callbacks: GameSceneCallbacks = {},
) {
  const {
    trackSlug,
    onSpeedChange,
    onLapUpdate,
    onLapComplete,
    onLapAborted,
    onLoadProgress,
    onLoadComplete,
  } = callbacks;

  const trackDef = getTrackBySlug(trackSlug);
  playerState.setTrack(trackDef.slug, trackDef.name);
  const proceduralId = trackDef.proceduralId ?? "gt3-gp";

  const loadingManager = new THREE.LoadingManager();

  loadingManager.onProgress = (_url, itemsLoaded, itemsTotal) => {
    if (onLoadProgress && itemsTotal > 0) {
      onLoadProgress(Math.round((itemsLoaded / itemsTotal) * 100));
    }
  };

  loadingManager.onLoad = () => {
    requestAnimationFrame(() => {
      onLoadProgress?.(100);
      onLoadComplete?.();
    });
  };

  // 1. Scena, Camera & Renderer
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    1000,
  );
  camera.position.set(0, 4, 8);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  container.appendChild(renderer.domElement);

  // 2. Moduli della scena
  const track = createTrack(scene, loadingManager, proceduralId);
  createEnvironment(scene, loadingManager, { includeGrass: true });

  const player = createPlayerCar(scene, loadingManager, track.collision);
  const input = createInputController();
  const lapTimer = createLapTimer({
    trackCurve: track.trackCurve,
    checkpoints: track.checkpoints,
    checkpointRadius: track.checkpointRadius,
    finishPosition: track.config?.finishPosition,
    trackWidth: track.config?.width,
    curbWidth: track.config?.curbWidth,
    onLapComplete,
    onAbort: onLapAborted,
  });

  // Punto di reset sull'ultima curva prima del rettilineo principale
  const resetU = track.resetU ?? 0.968;
  const resetPoint = track.trackCurve.getPointAt(resetU);
  const resetTangent = track.trackCurve.getTangentAt(resetU).normalize();
  const resetHeading = Math.atan2(-resetTangent.x, -resetTangent.z);

  // 3. Game Loop
  const clock = new THREE.Clock();
  let animationFrameId: number;
  let hudUpdateTimer = 0;
  let smoothCameraAngle = resetHeading;
  let isResetKeyHeld = false;

  const animate = () => {
    const dt = Math.min(clock.getDelta(), 0.1);

    // Reset press "K"
    if (input.keys["k"] && !isResetKeyHeld) {
      isResetKeyHeld = true;
      player.resetTo(resetPoint, resetHeading);
      lapTimer.abort();
      smoothCameraAngle = resetHeading;
    } else if (!input.keys["k"]) {
      isResetKeyHeld = false;
    }

    let isExportKeyHeld = false;
    if (input.keys["§"] && !isExportKeyHeld) {
      isExportKeyHeld = true;
      exportSceneToBlender(scene, `${trackDef.slug}_scena.glb`);
    } else if (!input.keys["§"]) {
      isExportKeyHeld = false;
    }

    const {
      position,
      heading,
      velocityAngle,
      steerAngle,
      speedKmh,
      isReversing,
    } = player.update(dt, input.keys);

    const timing = lapTimer.update(dt, position, speedKmh);
    playerState.setSpeed(speedKmh, isReversing);
    playerState.setLapTiming(timing);

    let driftSlip = heading - velocityAngle;
    while (driftSlip > Math.PI) driftSlip -= Math.PI * 2;
    while (driftSlip < -Math.PI) driftSlip += Math.PI * 2;
    const clampedSlip = THREE.MathUtils.clamp(driftSlip, -0.45, 0.45);
    const targetAngle = heading - clampedSlip * 0.45 - steerAngle * 0.14;

    let angleDiff = targetAngle - smoothCameraAngle;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    const cameraLag = 10.0;
    smoothCameraAngle += angleDiff * Math.min(1, cameraLag * dt);

    const camOffset = new THREE.Vector3(0, 3.6, 7.8).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      smoothCameraAngle,
    );
    camera.position.copy(position).add(camOffset);

    const lookTarget = new THREE.Vector3(
      position.x - Math.sin(heading) * 5.0,
      0.7,
      position.z - Math.cos(heading) * 5.0,
    );
    camera.lookAt(lookTarget);

    hudUpdateTimer += dt;
    if (hudUpdateTimer > 0.06) {
      onSpeedChange?.(speedKmh);
      onLapUpdate?.(timing);
      hudUpdateTimer = 0;
    }

    renderer.render(scene, camera);
    animationFrameId = requestAnimationFrame(animate);
  };

  animate();

  // 4. Resize & Cleanup
  const handleResize = () => {
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };

  window.addEventListener("resize", handleResize);

  return () => {
    window.removeEventListener("resize", handleResize);
    input.dispose();
    cancelAnimationFrame(animationFrameId);
    renderer.dispose();
    container.innerHTML = "";
  };
}
