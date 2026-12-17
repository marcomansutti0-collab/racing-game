export const CAR_MODEL_CONFIG = {
  path: "/models/mercedes_benz_amg_gt3_red_bull.glb",
  tailLightMeshName: "Object_121",
  targetSize: 4.2,
  brakeLightHex: 0xb30000,
  reverseLightHex: 0x4d4d4d,
} as const;

export const CAR_PHYSICS_CONFIG = {
  maxSpeed: 288 / 3.6, // 80 m/s = 288 km/h
  maxReverseSpeed: 50 / 3.6, // ~13.9 m/s = 50 km/h
  acceleration: 8.5,
  reverseAcceleration: 7,
  brakeForce: 16.5,
  handbrakeForce: 24,
  naturalFriction: 3.5,

  maxTurnRate: 2.0,
  steerResponse: 7.5,
  steerReturn: 9.0,
} as const;

export const CAR_BARRIER_CONFIG = {
  // Urto contro le barriere
  barrierBounce: 0.1,
  barrierDrag: 1.5,
  barrierAlign: 2.5,
} as const;
