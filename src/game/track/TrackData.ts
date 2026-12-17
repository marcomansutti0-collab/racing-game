import * as THREE from "three";

export type ProceduralTrackId = "gt3-gp" | "coastal-sprint" | "mountain-hairpin";

export interface TrackConfigData {
  width: number;
  segments: number;
  curbSegmentLength: number;
  curbWidth: number;
  finishPosition: THREE.Vector3;
  resetU: number;
}

export interface TrackSectorGate {
  position: THREE.Vector3;
  tangent: THREE.Vector3;
}

export interface TrackRuntimeData {
  id: ProceduralTrackId;
  config: TrackConfigData;
  checkpoints: THREE.Vector3[];
  checkpointRadius: number;
  pitLaneWidth: number;
  trackCurve: THREE.CatmullRomCurve3;
  sectors: [TrackSectorGate, TrackSectorGate];
}

export const TRACK_CONFIG: TrackConfigData = {
  width: 16,
  segments: 900,
  curbSegmentLength: 3.5,
  curbWidth: 0.8,
  finishPosition: new THREE.Vector3(0, 0, -15),
  resetU: 0.968,
};

// Checkpoint
export const TRACK_CHECKPOINTS = [
  new THREE.Vector3(485, 0, -480),
  new THREE.Vector3(615, 0, -500),
  new THREE.Vector3(1035, 0, 0),
  new THREE.Vector3(500, 0, 230),
];
export const CHECKPOINT_RADIUS = 35;

// Larghezza dell'asfalto della corsia box
export const PIT_LANE_WIDTH = 9;

function buildGt3GpPoints(): THREE.Vector3[] {
  return [
    // Rettilineo Partenza (verso Nord / -Z)
    new THREE.Vector3(0, 0, 90),
    new THREE.Vector3(0, 0, 30),
    new THREE.Vector3(0, 0, -15),
    new THREE.Vector3(0, 0, -80),

    // Curva 1 (a destra: da -Z verso +X)
    new THREE.Vector3(15, 0, -150),
    new THREE.Vector3(65, 0, -200),
    new THREE.Vector3(140, 0, -215),

    // Rettilineo 2 (verso Est / +X)
    new THREE.Vector3(350, 0, -215),

    // Curva 2 (a sinistra: da +X verso -Z)
    new THREE.Vector3(420, 0, -230),
    new THREE.Vector3(470, 0, -280),
    new THREE.Vector3(485, 0, -355),

    // Rettilineo 3 (verso Nord / -Z)
    new THREE.Vector3(485, 0, -610),

    // Curva 3 - Tornante a U verso destra (da -Z a +Z)
    new THREE.Vector3(495, 0, -660),
    new THREE.Vector3(550, 0, -685),
    new THREE.Vector3(605, 0, -660),
    new THREE.Vector3(615, 0, -610),

    // Rettilineo 4 (verso Sud / +Z)
    new THREE.Vector3(615, 0, -400),

    // Curva 4 (a sinistra: da +Z verso +X)
    new THREE.Vector3(630, 0, -330),
    new THREE.Vector3(680, 0, -280),
    new THREE.Vector3(755, 0, -265),

    // Rettilineo 5 (verso Est / +X)
    new THREE.Vector3(900, 0, -265),

    // Curva 5 (a destra: da +X verso +Z)
    new THREE.Vector3(970, 0, -250),
    new THREE.Vector3(1020, 0, -200),
    new THREE.Vector3(1035, 0, -125),

    // Rettilineo 6 (verso Sud / +Z)
    new THREE.Vector3(1035, 0, 90),

    // Curva 6 (a destra: da +Z verso -X)
    new THREE.Vector3(1020, 0, 165),
    new THREE.Vector3(970, 0, 215),
    new THREE.Vector3(900, 0, 230),

    // Rettilineo 7 di ritorno
    new THREE.Vector3(140, 0, 230),

    // Curva 9 finale
    new THREE.Vector3(65, 0, 215),
    new THREE.Vector3(15, 0, 165),
  ];
}

function buildCoastalSprintPoints(): THREE.Vector3[] {
  return [
    // Rettilineo Partenza condiviso (verso Nord / -Z)
    new THREE.Vector3(0, 0, 90),
    new THREE.Vector3(0, 0, 30),
    new THREE.Vector3(0, 0, -15),
    new THREE.Vector3(0, 0, -85),

    // Curva 1 - Ampia a destra verso +X
    new THREE.Vector3(30, 0, -165),
    new THREE.Vector3(115, 0, -235),
    new THREE.Vector3(235, 0, -255),

    // Allungo veloce verso Est (+X)
    new THREE.Vector3(540, 0, -255),

    // Curva 2 - Veloce a destra verso +Z
    new THREE.Vector3(640, 0, -235),
    new THREE.Vector3(715, 0, -165),
    new THREE.Vector3(745, 0, -65),

    // Curva 3 - Piega a sinistra verso +X
    new THREE.Vector3(765, 0, 15),
    new THREE.Vector3(825, 0, 65),
    new THREE.Vector3(910, 0, 75),

    // Curva 4 - Tornante esterno a destra verso Sud/Ovest
    new THREE.Vector3(980, 0, 105),
    new THREE.Vector3(1010, 0, 175),
    new THREE.Vector3(965, 0, 240),
    new THREE.Vector3(875, 0, 260),

    // Rettilineo lungo di ritorno verso Ovest (-X)
    new THREE.Vector3(190, 0, 260),

    // Curva 5 - Raccordo finale verso il rettilineo box
    new THREE.Vector3(95, 0, 240),
    new THREE.Vector3(30, 0, 185),
  ];
}

function buildMountainHairpinPoints(): THREE.Vector3[] {
  return [
    // Rettilineo Partenza condiviso (verso Nord / -Z)
    new THREE.Vector3(0, 0, 90),
    new THREE.Vector3(0, 0, 30),
    new THREE.Vector3(0, 0, -15),
    new THREE.Vector3(0, 0, -75),

    // Curva 1 - Destra secca
    new THREE.Vector3(25, 0, -135),
    new THREE.Vector3(95, 0, -160),

    // Curva 2 - Sinistra verso Nord
    new THREE.Vector3(155, 0, -195),
    new THREE.Vector3(180, 0, -265),

    // Curva 3 - Destra stretta
    new THREE.Vector3(210, 0, -330),
    new THREE.Vector3(285, 0, -350),

    // Tornante a U stretto in alto (verso Sud / +Z)
    new THREE.Vector3(345, 0, -325),
    new THREE.Vector3(360, 0, -260),
    new THREE.Vector3(315, 0, -210),

    // Sezione guidata verso Est/Sud
    new THREE.Vector3(345, 0, -145),
    new THREE.Vector3(445, 0, -130),
    new THREE.Vector3(510, 0, -75),

    // Curva a destra verso Sud
    new THREE.Vector3(525, 0, 20),
    new THREE.Vector3(485, 0, 105),

    // Curva a sinistra verso Ovest
    new THREE.Vector3(410, 0, 145),
    new THREE.Vector3(310, 0, 135),

    // S-curve finale di rientro
    new THREE.Vector3(225, 0, 165),
    new THREE.Vector3(135, 0, 205),
    new THREE.Vector3(55, 0, 185),
  ];
}

export function createTrackCurve(
  trackId: ProceduralTrackId = "gt3-gp",
): THREE.CatmullRomCurve3 {
  switch (trackId) {
    case "coastal-sprint":
      return new THREE.CatmullRomCurve3(buildCoastalSprintPoints(), true);
    case "mountain-hairpin":
      return new THREE.CatmullRomCurve3(buildMountainHairpinPoints(), true);
    case "gt3-gp":
    default:
      return new THREE.CatmullRomCurve3(buildGt3GpPoints(), true);
  }
}

export function createTrackSectors(
  trackCurve: THREE.CatmullRomCurve3,
  finishPosition: THREE.Vector3 = TRACK_CONFIG.finishPosition,
): [TrackSectorGate, TrackSectorGate] {
  const samples = 1000;
  let uFinish = 0;
  let minDistSq = Infinity;

  for (let i = 0; i < samples; i++) {
    const u = i / samples;
    const pt = trackCurve.getPointAt(u);
    const distSq = pt.distanceToSquared(finishPosition);
    if (distSq < minDistSq) {
      minDistSq = distSq;
      uFinish = u;
    }
  }

  const uSector1 = (uFinish + 1 / 3) % 1;
  const uSector2 = (uFinish + 2 / 3) % 1;

  return [
    {
      position: trackCurve.getPointAt(uSector1),
      tangent: trackCurve.getTangentAt(uSector1).normalize(),
    },
    {
      position: trackCurve.getPointAt(uSector2),
      tangent: trackCurve.getTangentAt(uSector2).normalize(),
    },
  ];
}

export function createTrackData(
  trackId: ProceduralTrackId = "gt3-gp",
): TrackRuntimeData {
  const trackCurve = createTrackCurve(trackId);

  if (trackId === "coastal-sprint") {
    const config: TrackConfigData = {
      width: 17,
      segments: 900,
      curbSegmentLength: 4.0,
      curbWidth: 0.85,
      finishPosition: new THREE.Vector3(0, 0, -15),
      resetU: 0.968,
    };

    return {
      id: trackId,
      config,
      checkpoints: [
        new THREE.Vector3(420, 0, -255),
        new THREE.Vector3(745, 0, -90),
        new THREE.Vector3(965, 0, 210),
        new THREE.Vector3(380, 0, 260),
      ],
      checkpointRadius: 38,
      pitLaneWidth: PIT_LANE_WIDTH,
      trackCurve,
      sectors: createTrackSectors(trackCurve, config.finishPosition),
    };
  }

  if (trackId === "mountain-hairpin") {
    const config: TrackConfigData = {
      width: 15,
      segments: 900,
      curbSegmentLength: 3.0,
      curbWidth: 0.75,
      finishPosition: new THREE.Vector3(0, 0, -15),
      resetU: 0.968,
    };

    return {
      id: trackId,
      config,
      checkpoints: [
        new THREE.Vector3(180, 0, -250),
        new THREE.Vector3(350, 0, -280),
        new THREE.Vector3(515, 0, -10),
        new THREE.Vector3(260, 0, 150),
      ],
      checkpointRadius: 32,
      pitLaneWidth: PIT_LANE_WIDTH,
      trackCurve,
      sectors: createTrackSectors(trackCurve, config.finishPosition),
    };
  }

  return {
    id: "gt3-gp",
    config: TRACK_CONFIG,
    checkpoints: TRACK_CHECKPOINTS,
    checkpointRadius: CHECKPOINT_RADIUS,
    pitLaneWidth: PIT_LANE_WIDTH,
    trackCurve,
    sectors: createTrackSectors(trackCurve, TRACK_CONFIG.finishPosition),
  };
}