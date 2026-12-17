import * as THREE from "three";
import { CAR_BARRIER_CONFIG } from "./carConfig";
import { CarPhysicsState } from "./carPhysics";
import { TrackCollision } from "../track/trackCollision";

export function applyBarrierCollision(
  collision: TrackCollision | undefined,
  carGroup: THREE.Group,
  state: CarPhysicsState,
  dt: number,
) {
  // Collisione con le barriere: l'auto non può uscire dalla pista
  if (!collision) return;

  const { barrierBounce, barrierDrag, barrierAlign } = CAR_BARRIER_CONFIG;
  const hit = collision.resolveCollision(carGroup.position);

  if (!hit) return;

  // 1. Riporta l'auto fuori dalla barriera
  carGroup.position.x += hit.normalX * hit.penetration;
  carGroup.position.z += hit.normalZ * hit.penetration;

  // 2. Velocità come vettore sul piano XZ
  let vx = -Math.sin(state.velocityAngle) * state.speed;
  let vz = -Math.cos(state.velocityAngle) * state.speed;

  // 3. Elimina la componente diretta contro il muro (con un piccolo rimbalzo)
  const vn = vx * hit.normalX + vz * hit.normalZ;
  if (vn < 0) {
    vx -= (1 + barrierBounce) * vn * hit.normalX;
    vz -= (1 + barrierBounce) * vn * hit.normalZ;
  }

  // 4. Attrito di strisciamento lungo il muro
  const drag = Math.exp(-barrierDrag * dt);
  vx *= drag;
  vz *= drag;

  // 5. Ricostruisce velocità scalare e direzione dal nuovo vettore
  const newMag = Math.hypot(vx, vz);
  if (newMag < 0.05) {
    state.speed = 0;
  } else {
    const forward = state.speed >= 0;
    const target = forward ? Math.atan2(-vx, -vz) : Math.atan2(vx, vz);
    // Mantiene l'angolo "continuo" per non rompere il lerp verso heading
    let diff = target - state.velocityAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    state.velocityAngle += diff;
    state.speed = forward ? newMag : -newMag;

    // 6. In marcia avanti il muso si allinea gradualmente al muro
    if (forward) {
      let headingDiff = state.velocityAngle - state.heading;
      while (headingDiff > Math.PI) headingDiff -= Math.PI * 2;
      while (headingDiff < -Math.PI) headingDiff += Math.PI * 2;
      state.heading += headingDiff * Math.min(1, barrierAlign * dt);
      carGroup.rotation.y = state.heading;
    }
  }
}
