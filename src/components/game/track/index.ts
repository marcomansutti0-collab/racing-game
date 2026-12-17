import * as THREE from "three";
import { createTrackData, type ProceduralTrackId } from "./TrackData";
import { createRoadSurface } from "./RoadSurface";
import { createCurbs } from "./Curbs";
import { createFinishLine } from "./FinishLine";
import { createGrandstands } from "./Grandstands";
import { createPitLane } from "./PitLane";
import { createGuardrails } from "./Guardrail";
import { createTrackCollision } from "./trackCollision";

export function createTrack(
  scene: THREE.Scene,
  manager?: THREE.LoadingManager,
  trackId: ProceduralTrackId = "gt3-gp",
) {
  const trackData = createTrackData(trackId);
  const { trackCurve, config, checkpoints, checkpointRadius, sectors } =
    trackData;

  createRoadSurface(scene, trackCurve, manager);
  createCurbs(scene, trackCurve, manager);
  createFinishLine(scene, manager);
  createGrandstands(scene, manager);
  const { pitCurve } = createPitLane(scene, manager);
  createGuardrails(scene, trackCurve, manager);

  const collision = createTrackCollision(trackCurve, pitCurve);

  return {
    trackCurve,
    trackWidth: config.width,
    collision,
    config,
    checkpoints,
    checkpointRadius,
    sectors,
    resetU: config.resetU,
  };
}
