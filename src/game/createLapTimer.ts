import * as THREE from "three";
import {
  TRACK_CONFIG,
  TRACK_CHECKPOINTS,
  CHECKPOINT_RADIUS,
  createTrackCurve,
  createTrackSectors,
  type TrackSectorGate,
} from "./track/TrackData";

const IDLE_RESET_SECONDS = 5;
const SECTOR_HOLD_SECONDS = 4;

export interface LapTimingData {
  currentLapMs: number; // Ms = milliseconds
  lastLapMs: number | null;
  bestLapMs: number | null;
  lapNumber: number;
  sector1Ms: number | null;
  sector2Ms: number | null;
  sector3Ms: number | null;
  prevSector1Ms: number | null;
  prevSector2Ms: number | null;
  prevSector3Ms: number | null;
  bestSector1Ms: number | null;
  bestSector2Ms: number | null;
  bestSector3Ms: number | null;
}

export function createLapTimer(
  options: {
    trackCurve?: THREE.CatmullRomCurve3;
    checkpoints?: THREE.Vector3[];
    checkpointRadius?: number;
    finishPosition?: THREE.Vector3;
    trackWidth?: number;
    curbWidth?: number;
    onLapComplete?: (lapMs: number, isNewBest: boolean) => void;
    onAbort?: () => void;
  } = {},
) {
  const width = options.trackWidth ?? TRACK_CONFIG.width;
  const curbWidth = options.curbWidth ?? TRACK_CONFIG.curbWidth;
  const finishPosition = options.finishPosition ?? TRACK_CONFIG.finishPosition;
  const checkpoints = options.checkpoints ?? TRACK_CHECKPOINTS;
  const checkpointRadius =
    (options.checkpointRadius ?? CHECKPOINT_RADIUS) * 1.25;

  const halfSpan = width / 2 + curbWidth + 2;
  const lineZ = finishPosition.z;

  const curve = options.trackCurve ?? createTrackCurve();
  const [sector1Gate, sector2Gate] = createTrackSectors(curve, finishPosition);

  let elapsedTime = 0;
  let running = false;
  let lapStart = 0;
  let sectorStart = 0;
  let currentSector: 0 | 1 | 2 = 0;
  let lapNumber = 0;
  let nextCheckpoint = 0;
  let lastLapMs: number | null = null;
  let bestLapMs: number | null = null;
  let idleTime = 0;

  let sector1Ms: number | null = null;
  let sector2Ms: number | null = null;
  let sector3Ms: number | null = null;

  let prevSector1Ms: number | null = null;
  let prevSector2Ms: number | null = null;
  let prevSector3Ms: number | null = null;

  let lastCompletedSector1Ms: number | null = null;
  let lastCompletedSector2Ms: number | null = null;
  let lastCompletedSector3Ms: number | null = null;

  let bestSector1Ms: number | null = null;
  let bestSector2Ms: number | null = null;
  let bestSector3Ms: number | null = null;
  let holdCompletedSectorsUntil = 0;

  const prev = new THREE.Vector3();
  let hasPrev = false;

  const promoteCompletedSectorsToPrevious = () => {
    prevSector1Ms = lastCompletedSector1Ms;
    prevSector2Ms = lastCompletedSector2Ms;
    prevSector3Ms = lastCompletedSector3Ms;
  };

  const checkGateCrossing = (
    gate: TrackSectorGate,
    currPos: THREE.Vector3,
    dt: number,
  ): number | null => {
    const dPrev =
      (prev.x - gate.position.x) * gate.tangent.x +
      (prev.z - gate.position.z) * gate.tangent.z;
    const dCurr =
      (currPos.x - gate.position.x) * gate.tangent.x +
      (currPos.z - gate.position.z) * gate.tangent.z;

    if (dPrev < 0 && dCurr >= 0) {
      const denom = dCurr - dPrev || 1e-6;
      const t = THREE.MathUtils.clamp(-dPrev / denom, 0, 1);
      const crossX = prev.x + (currPos.x - prev.x) * t;
      const crossZ = prev.z + (currPos.z - prev.z) * t;
      const lateralDist = Math.hypot(
        crossX - gate.position.x,
        crossZ - gate.position.z,
      );

      if (lateralDist <= halfSpan + 4) {
        return elapsedTime - dt * (1 - t);
      }
    }

    return null;
  };

  const resetLap = () => {
    running = false;
    lapNumber = 0;
    nextCheckpoint = 0;
    currentSector = 0;
    sector1Ms = null;
    sector2Ms = null;
    sector3Ms = null;
    promoteCompletedSectorsToPrevious();
    holdCompletedSectorsUntil = 0;
    idleTime = 0;
    hasPrev = false;
    options.onAbort?.();
  };

  const update = (
    dt: number,
    pos: THREE.Vector3,
    speedKmh: number,
  ): LapTimingData => {
    elapsedTime += dt;

    // 0. Reset press "K"
    if (running) {
      if (speedKmh < 1) {
        idleTime += dt;
        if (idleTime > IDLE_RESET_SECONDS) resetLap();
      } else {
        idleTime = 0;
      }
    }

    // 1. Checkpoint in sequenza (con possibilità di recuperare checkpoint successivi se vicini)
    if (
      running &&
      checkpoints.length > 0 &&
      nextCheckpoint < checkpoints.length
    ) {
      for (let i = nextCheckpoint; i < checkpoints.length; i++) {
        const cp = checkpoints[i];
        const dx = pos.x - cp.x;
        const dz = pos.z - cp.z;
        if (dx * dx + dz * dz < checkpointRadius * checkpointRadius) {
          nextCheckpoint = i + 1;
          break;
        }
      }
    }

    // 2. Taglio fine Settore 1 (1/3 circuito) e fine Settore 2 (2/3 circuito)
    if (running && hasPrev) {
      if (currentSector === 0) {
        const crossTime = checkGateCrossing(sector1Gate, pos, dt);
        if (crossTime !== null) {
          if (holdCompletedSectorsUntil > 0) {
            promoteCompletedSectorsToPrevious();
            holdCompletedSectorsUntil = 0;
          }
          sector2Ms = null;
          sector3Ms = null;

          const s1 = Math.round((crossTime - sectorStart) * 1000);
          sector1Ms = s1;
          lastCompletedSector1Ms = s1;
          if (bestSector1Ms === null || s1 < bestSector1Ms) {
            bestSector1Ms = s1;
          }
          sectorStart = crossTime;
          currentSector = 1;
        }
      } else if (currentSector === 1) {
        const crossTime = checkGateCrossing(sector2Gate, pos, dt);
        if (crossTime !== null) {
          const s2 = Math.round((crossTime - sectorStart) * 1000);
          sector2Ms = s2;
          lastCompletedSector2Ms = s2;
          if (bestSector2Ms === null || s2 < bestSector2Ms) {
            bestSector2Ms = s2;
          }
          sectorStart = crossTime;
          currentSector = 2;
        }
      }
    }

    // 3. Attraversamento del traguardo (fine Settore 3 / inizio nuovo giro)
    if (hasPrev && prev.z >= lineZ && pos.z < lineZ) {
      const t = (prev.z - lineZ) / (prev.z - pos.z);
      const crossX = prev.x + (pos.x - prev.x) * t;

      if (Math.abs(crossX - finishPosition.x) <= halfSpan) {
        const crossTime = elapsedTime - dt * (1 - t);
        const requiredCheckpoints = Math.max(1, checkpoints.length - 1);

        if (!running) {
          running = true;
          lapNumber = 1;
          lapStart = crossTime;
          sectorStart = crossTime;
          currentSector = 0;
          sector1Ms = null;
          sector2Ms = null;
          sector3Ms = null;
          nextCheckpoint = 0;
          idleTime = 0;
        } else if (
          nextCheckpoint >= requiredCheckpoints ||
          currentSector >= 1
        ) {
          const lapMs = Math.round((crossTime - lapStart) * 1000);
          const isNewBest = bestLapMs === null || lapMs < bestLapMs;
          const s3 =
            sector1Ms !== null && sector2Ms !== null
              ? Math.max(1, lapMs - sector1Ms - sector2Ms)
              : Math.round((crossTime - sectorStart) * 1000);

          sector3Ms = s3;
          lastCompletedSector3Ms = s3;
          if (bestSector3Ms === null || s3 < bestSector3Ms) {
            bestSector3Ms = s3;
          }

          lastLapMs = lapMs;
          if (isNewBest) bestLapMs = lapMs;

          options.onLapComplete?.(lapMs, isNewBest);

          lapNumber++;
          lapStart = crossTime;
          sectorStart = crossTime;
          currentSector = 0;
          nextCheckpoint = 0;
          holdCompletedSectorsUntil = elapsedTime + SECTOR_HOLD_SECONDS;
        }
      }
    }

    if (
      running &&
      currentSector === 0 &&
      holdCompletedSectorsUntil > 0 &&
      elapsedTime >= holdCompletedSectorsUntil
    ) {
      promoteCompletedSectorsToPrevious();
      sector1Ms = null;
      sector2Ms = null;
      sector3Ms = null;
      holdCompletedSectorsUntil = 0;
    }

    prev.copy(pos);
    hasPrev = true;

    return {
      currentLapMs: running ? (elapsedTime - lapStart) * 1000 : 0,
      lastLapMs,
      bestLapMs,
      lapNumber,
      sector1Ms,
      sector2Ms,
      sector3Ms,
      prevSector1Ms,
      prevSector2Ms,
      prevSector3Ms,
      bestSector1Ms,
      bestSector2Ms,
      bestSector3Ms,
    };
  };

  return { update, abort: resetLap };
}
