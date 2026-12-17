import * as THREE from "three";
import type { TrackCollision } from "../track/trackCollision";
import { createCarModel } from "./CarModel";
import { applyBarrierCollision } from "./carBarrierCollision";
import { createInitialPhysicsState, stepCarPhysics } from "./carPhysics";


export function createPlayerCar(
  scene: THREE.Scene,
  manager?: THREE.LoadingManager,
  collision?: TrackCollision,
) {
  const carGroup = new THREE.Group();
  scene.add(carGroup);

  const { bodyGroup, setTailLight } = createCarModel(carGroup, manager);

  // Stato fisico
  const state = createInitialPhysicsState();

  // [{'w':true}]

  const update = (dt: number, keys: Record<string, boolean>) => {
    const tailLightMode = stepCarPhysics(state, dt, keys, carGroup, bodyGroup);
    setTailLight(tailLightMode);

    applyBarrierCollision(collision, carGroup, state, dt);

    return {
      position: carGroup.position,
      heading: state.heading,
      velocityAngle: state.velocityAngle,
      steerAngle: state.steerAngle,
      speedKmh: Math.round(Math.abs(state.speed) * 3.6),
      isReversing: state.speed < 0,
    };
  };

  const resetTo = (position: THREE.Vector3, targetHeading = 0) => {
    state.speed = 0;
    state.heading = targetHeading;
    state.velocityAngle = targetHeading;
    state.steerAngle = 0;
    bodyGroup.rotation.z = 0;

    carGroup.position.copy(position);
    carGroup.rotation.y = targetHeading;

    setTailLight("off");
  };

  return { carGroup, update, resetTo };
}
