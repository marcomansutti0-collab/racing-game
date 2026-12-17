import { authStore } from "./AuthStore";

export type CameraView = "chase" | "far" | "hood";
export type Gear = "R" | "N" | 1 | 2 | 3 | 4 | 5 | 6;

export interface PlayerStateData {
  // Auto
  speedKmh: number;
  isReversing: boolean;
  gear: Gear;
  rpm: number;

  // Giro
  lapNumber: number;
  currentLapMs: number;
  lastLapMs: number | null;
  bestLapMs: number | null;

  // Pista
  trackSlug?: string;
  trackName?: string;

  cameraView: CameraView;
}

const GEAR_SHIFT_UP_KMH: Record<1 | 2 | 3 | 4 | 5 | 6, number> = {
  1: 78,
  2: 122,
  3: 164,
  4: 206,
  5: 248,
  6: 288,
};

const GEAR_SHIFT_DOWN_KMH: Record<2 | 3 | 4 | 5 | 6, number> = {
  2: 64,
  3: 104,
  4: 142,
  5: 180,
  6: 218,
};

const SHIFT_RPM = 8800;
const IDLE_RPM = 0;
const MAX_RPM = 10000;
const SHIFT_COOLDOWN_MS = 180;

export class PlayerState {
  private current: PlayerStateData = {
    speedKmh: 0,
    isReversing: false,
    gear: "N",
    rpm: 0,
    lapNumber: 0,
    currentLapMs: 0,
    lastLapMs: null,
    bestLapMs: null,
    cameraView: "chase",
  };

  private lastGearShiftAt = 0;

  constructor() {}

  // ===== METODI PUBLIC =====

  public getState(): PlayerStateData {
    return this.current;
  }

  public getSpeed(): number {
    return this.current.speedKmh;
  }

  public getGear(): Gear {
    return this.current.gear;
  }

  public getRpm(): number {
    return this.current.rpm;
  }

  public setSpeed(speedKmh: number, isReversing = false): void {
    const cleanSpeed = Math.max(0, speedKmh);
    const gear = this.calculateGear(cleanSpeed, isReversing, this.current.gear);
    const rpm = this.calculateRpm(cleanSpeed, gear);
    this.updateState({ speedKmh: cleanSpeed, isReversing, gear, rpm });
  }

  public setGear(gear: Gear): void {
    const rpm = this.calculateRpm(this.current.speedKmh, gear);
    this.updateState({ gear, rpm });
  }

  public setLapTiming(timing: {
    lapNumber: number;
    currentLapMs: number;
    lastLapMs: number | null;
    bestLapMs: number | null;
  }): void {
    const isNewBest =
      timing.bestLapMs !== null && timing.bestLapMs !== this.current.bestLapMs;

    this.updateState(timing);

    if (isNewBest && timing.bestLapMs !== null) {
      this.persistBestLap(timing.bestLapMs);
    }
  }

  public setCameraView(cameraView: CameraView): void {
    this.updateState({ cameraView });
  }

  public reset(): void {
    this.lastGearShiftAt = 0;
    this.updateState({
      speedKmh: 0,
      isReversing: false,
      gear: "N",
      rpm: 0,
      lapNumber: 0,
      currentLapMs: 0,
      lastLapMs: null,
      bestLapMs: null,
    });
  }

  public setTrack(trackSlug?: string, trackName?: string): void {
    this.updateState({ trackSlug, trackName });
  }

  // ===== METODI PRIVATE =====

  private calculateGear(
    speedKmh: number,
    isReversing: boolean,
    prevGear: Gear,
  ): Gear {
    if (isReversing) return "R";
    if (speedKmh <= 0.5) return "N";

    // Partenza da fermo / folle / retro -> innesta la 1ª
    if (typeof prevGear !== "number") {
      this.lastGearShiftAt = performance.now();
      return 1;
    }

    const now = performance.now();
    if (now - this.lastGearShiftAt < SHIFT_COOLDOWN_MS) {
      return prevGear;
    }

    let nextGear: 1 | 2 | 3 | 4 | 5 | 6 = prevGear;

    // Salita di una marcia alla volta
    if (nextGear < 6 && speedKmh >= GEAR_SHIFT_UP_KMH[nextGear]) {
      nextGear = (nextGear + 1) as 1 | 2 | 3 | 4 | 5 | 6;
      this.lastGearShiftAt = now; 
      return nextGear;
    }

    // Scalata graduale di una marcia alla volta
    if (
      nextGear > 1 &&
      speedKmh < GEAR_SHIFT_DOWN_KMH[nextGear as 2 | 3 | 4 | 5 | 6]
    ) {
      nextGear = (nextGear - 1) as 1 | 2 | 3 | 4 | 5 | 6;
      this.lastGearShiftAt = now;
      return nextGear;
    }

    return nextGear;
  }

  private calculateRpm(speedKmh: number, gear: Gear): number {
    if (gear === "N" || speedKmh <= 0.5) {
      return 0;
    }

    if (gear === "R") {
      const revRpm = (Math.min(speedKmh, 50) / 50) * 7500;
      return Math.round(Math.min(MAX_RPM, revRpm));
    }

    const topSpeedAtShift = GEAR_SHIFT_UP_KMH[gear];
    const rawRpm = (speedKmh / topSpeedAtShift) * SHIFT_RPM;

    return Math.round(Math.min(MAX_RPM, Math.max(IDLE_RPM, rawRpm)));
  }

  private updateState(partial: Partial<PlayerStateData>): void {
    Object.assign(this.current, partial);
  }

  private async persistBestLap(bestLapMs: number): Promise<void> {
    try {
      const playerName = authStore.getState().name || "Player";
      const { trackSlug, trackName } = this.current;
      await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bestLapMs, playerName, trackSlug, trackName }),
      });
    } catch (error) {
      console.error("Errore invio record al server:", error);
    }
  }
}

export const playerState = new PlayerState();
