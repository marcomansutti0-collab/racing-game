import * as THREE from "three";
import { CAR_PHYSICS_CONFIG } from "./carConfig";
import type { TailLightMode } from "./CarModel";

export interface CarPhysicsState {
  speed: number;
  heading: number;
  velocityAngle: number;
  steerAngle: number;
}

export function createInitialPhysicsState(): CarPhysicsState {
  return {
    speed: 0,
    heading: 0,
    velocityAngle: 0,
    steerAngle: 0,
  };
}

export function stepCarPhysics(
  state: CarPhysicsState,
  dt: number,
  keys: Record<string, boolean>,
  carGroup: THREE.Group,
  bodyGroup: THREE.Group,
): TailLightMode {
  const {
    maxSpeed,
    maxReverseSpeed,
    acceleration,
    reverseAcceleration,
    brakeForce,
    handbrakeForce,
    naturalFriction,
    maxTurnRate,
    steerResponse,
    steerReturn,
  } = CAR_PHYSICS_CONFIG;

  const isHandbrake = !!keys[" "];
  const accelerate = keys["arrowup"] || keys["w"];
  const brake = keys["arrowdown"] || keys["s"];
  const reverse = keys["r"] || keys["R"];

  let tailLightMode: TailLightMode = "off";

  // Gas, freno, retromarcia e freno a mano
  if (isHandbrake) {
    if (state.speed > 0) {
      state.speed = Math.max(0, state.speed - handbrakeForce * dt);
    } else {
      state.speed = Math.min(0, state.speed + handbrakeForce * dt);
    }
    tailLightMode = "brake";
  } else if (accelerate) {
    const force = state.speed < 0 ? brakeForce : acceleration;
    state.speed = Math.min(maxSpeed, state.speed + force * dt);
    tailLightMode = "off";
  } else if (brake) {
    if (state.speed > 0) {
      state.speed = Math.max(0, state.speed - brakeForce * dt);
    } else {
      state.speed = Math.min(0, state.speed + brakeForce * dt);
    }
    tailLightMode = "brake";
  } else if (reverse && state.speed <= 0) {
    state.speed = Math.max(
      -maxReverseSpeed,
      state.speed - reverseAcceleration * dt,
    );
    tailLightMode = "reverse";
  } else {
    if (state.speed > 0) {
      state.speed = Math.max(0, state.speed - naturalFriction * dt);
    } else if (state.speed < 0) {
      state.speed = Math.min(0, state.speed + naturalFriction * dt);
    }
    tailLightMode = "off";
  }

  const targetSteer = (keys["arrowleft"] || keys["a"] ? 1 : 0) - (keys["arrowright"] || keys["d"] ? 1 : 0);

  const lerpSpeed = targetSteer !== 0 ? steerResponse : steerReturn;
  state.steerAngle = THREE.MathUtils.lerp(
    state.steerAngle,
    targetSteer,
    Math.min(1, lerpSpeed * dt),
  );

  const absSpeed = Math.abs(state.speed);
  const speedRatio = absSpeed / maxSpeed;
  const isDonut = accelerate && isHandbrake && Math.abs(state.steerAngle) > 0.1;

  // sterzo dolce alle partenze e stabile ad alta velocità
  const lowSpeedFactor = isDonut ? 1.0 : Math.min(1, absSpeed / 6);
  const highSpeedDamping = 1 - speedRatio * 0.35;
  const turnMultiplier = isDonut ? 1.8 : isHandbrake ? 1.55 : 1.0;
  const reverseSign = state.speed < 0 ? -1 : 1;

  if (absSpeed > 0.2 || isDonut) {
    state.heading +=
      state.steerAngle *
      reverseSign *
      maxTurnRate *
      lowSpeedFactor *
      highSpeedDamping *
      turnMultiplier *
      dt;
  }

  // Aderenza per drift e tondi
  const grip = isDonut ? 1.2 : isHandbrake ? 2.2 : 7.5;
  state.velocityAngle = THREE.MathUtils.lerp(
    state.velocityAngle,
    state.heading,
    Math.min(1, grip * dt),
  );

  if (isDonut && state.speed < 8) {
    state.speed = THREE.MathUtils.lerp(state.speed, 8, Math.min(1, 5 * dt));
  }

  const targetRoll =
    -state.steerAngle * speedRatio * (isHandbrake ? 0.14 : 0.09);
  bodyGroup.rotation.z = THREE.MathUtils.lerp(
    bodyGroup.rotation.z,
    targetRoll,
    Math.min(1, 10 * dt),
  );

  carGroup.rotation.y = state.heading;
  carGroup.position.x -= Math.sin(state.velocityAngle) * state.speed * dt;
  carGroup.position.z -= Math.cos(state.velocityAngle) * state.speed * dt;

  return tailLightMode;
}
