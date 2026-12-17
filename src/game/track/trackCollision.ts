import * as THREE from "three";
import { TRACK_CONFIG, PIT_LANE_WIDTH } from "./TrackData";

export interface BarrierHit {
  normalX: number;
  normalZ: number;
  penetration: number;
}

interface Segment2D {
  ax: number;
  az: number;
  dx: number;
  dz: number;
  lenSq: number;
  rx: number;
  rz: number;
}

function buildSegments(
  curve: THREE.CatmullRomCurve3,
  samples: number,
  closed: boolean,
): Segment2D[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= samples; i++) {
    pts.push(curve.getPointAt(i / samples));
  }

  const count = closed ? samples : samples;
  const segments: Segment2D[] = [];

  for (let i = 0; i < count; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lenSq = dx * dx + dz * dz || 1e-6;
    const len = Math.sqrt(lenSq);

    // Vettore unitario verso destra (-tangent.z, tangent.x)
    segments.push({
      ax: a.x,
      az: a.z,
      dx,
      dz,
      lenSq,
      rx: -dz / len,
      rz: dx / len,
    });
  }

  return segments;
}

function closestOnSegments(
  segments: Segment2D[],
  px: number,
  pz: number,
  hintIndex: number,
  closed: boolean,
) {
  const total = segments.length;
  let bestIdx = hintIndex;
  let bestDistSq = Infinity;
  let bestCx = 0;
  let bestCz = 0;
  let bestRx = 1;
  let bestRz = 0;

  const evaluate = (idx: number) => {
    const s = segments[idx];
    const t = THREE.MathUtils.clamp(
      ((px - s.ax) * s.dx + (pz - s.az) * s.dz) / s.lenSq,
      0,
      1,
    );
    const cx = s.ax + s.dx * t;
    const cz = s.az + s.dz * t;
    const ox = px - cx;
    const oz = pz - cz;
    const distSq = ox * ox + oz * oz;

    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      bestIdx = idx;
      bestCx = cx;
      bestCz = cz;
      bestRx = s.rx;
      bestRz = s.rz;
    }
  };

  // Ricerca locale attorno all'ultimo segmento noto per prestazioni O(1)
  if (hintIndex >= 0 && hintIndex < total) {
    const windowSize = 50;
    for (let offset = -windowSize; offset <= windowSize; offset++) {
      const idx = closed
        ? (hintIndex + offset + total) % total
        : hintIndex + offset;
      if (idx >= 0 && idx < total) {
        evaluate(idx);
      }
    }
  }

  // Fallback su tutto il tracciato al primo frame o dopo un reset
  if (bestDistSq > 900) {
    for (let i = 0; i < total; i++) {
      evaluate(i);
    }
  }

  return {
    index: bestIdx,
    dist: Math.sqrt(bestDistSq),
    cx: bestCx,
    cz: bestCz,
    rx: bestRx,
    rz: bestRz,
  };
}

export function createTrackCollision(
  trackCurve: THREE.CatmullRomCurve3,
  pitCurve: THREE.CatmullRomCurve3,
) {
  const { width, curbWidth } = TRACK_CONFIG;

  // Stesso offset visivo dei guardrail in Guardrail.tsx
  const guardrailOffset = width / 2 + curbWidth + 1.5;
  const carHalfWidth = 1.05;

  // Corridoio della pista principale: distanza massima del centro auto dalla mezzeria
  const maxTrackHalfSpan = guardrailOffset - carHalfWidth;

  // Corridoio della corsia box (comprese le due bretelle di ingresso/uscita):
  // asfalto + 1.5 m di margine, cosi' non si puo' piu' finire sull'erba
  const maxPitHalfSpan = PIT_LANE_WIDTH / 2 + 1.5;

  // Massima correzione per chiamata: se per qualsiasi motivo l'auto e' fuori,
  // viene riportata dentro in modo graduale invece di "teletrasportarla"
  const maxCorrection = 3;

  const trackSegments = buildSegments(trackCurve, 1200, true);
  const pitSegments = buildSegments(pitCurve, 240, false);

  let lastTrackIdx = -1;

  const resolveCollision = (position: THREE.Vector3): BarrierHit | null => {
    const px = position.x;
    const pz = position.z;

    // 1. Muro divisorio tra rettilineo principale e pit lane (x = 10.3, z da -78 a +76)
    if (px > 6 && px < 16 && pz >= -80 && pz <= 78) {
      const clampedZ = THREE.MathUtils.clamp(pz, -78, 76);
      const dx = px - guardrailOffset;
      const dz = pz - clampedZ;
      const dist = Math.hypot(dx, dz);
      const wallHalfThickness = 0.25;
      const minClearance = wallHalfThickness + carHalfWidth;

      if (dist < minClearance) {
        const nx = dist > 1e-5 ? dx / dist : px < guardrailOffset ? -1 : 1;
        const nz = dist > 1e-5 ? dz / dist : 0;
        return {
          normalX: nx,
          normalZ: nz,
          penetration: Math.min(minClearance - dist, maxCorrection),
        };
      }
    }

    // 2. Distanza dalla mezzeria della pista e della corsia box
    const trackHit = closestOnSegments(
      trackSegments,
      px,
      pz,
      lastTrackIdx,
      true,
    );
    lastTrackIdx = trackHit.index;

    const pitHit = closestOnSegments(pitSegments, px, pz, -1, false);

    // Di quanto l'auto sta fuori da ciascun corridoio (<= 0 = dentro)
    const outsideTrack = trackHit.dist - maxTrackHalfSpan;
    const outsidePit = pitHit.dist - maxPitHalfSpan;

    // 3. L'area percorribile e' l'UNIONE dei due corridoi: dentro uno dei due
    // non c'e' nessuna barriera (le aperture dei box restano libere, ma l'auto
    // non puo' piu' scappare nell'erba aperta).
    if (outsideTrack <= 0 || outsidePit <= 0) {
      return null;
    }

    // 4. Fuori da entrambi: spinge verso il bordo del corridoio piu' vicino
    const useTrack = outsideTrack <= outsidePit;
    const hit = useTrack ? trackHit : pitHit;
    const outside = useTrack ? outsideTrack : outsidePit;

    if (hit.dist < 1e-5) return null;

    return {
      normalX: -(px - hit.cx) / hit.dist,
      normalZ: -(pz - hit.cz) / hit.dist,
      penetration: Math.min(outside, maxCorrection),
    };
  };

  return { resolveCollision };
}

export type TrackCollision = ReturnType<typeof createTrackCollision>;
