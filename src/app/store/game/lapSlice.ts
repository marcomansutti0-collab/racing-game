import { type StateCreator } from "zustand";
import { type LapTimingData } from "@/game/createLapTimer";
import { type GameStoreState } from ".";

export interface LapSlice {
  lapTiming: LapTimingData;
  bestTimeEverMs: number | null;
}

export const initialLapState = {
  lapTiming: {
    currentLapMs: 0,
    lastLapMs: null,
    bestLapMs: null,
    lapNumber: 0,
    sector1Ms: null,
    sector2Ms: null,
    sector3Ms: null,
    prevSector1Ms: null,
    prevSector2Ms: null,
    prevSector3Ms: null,
    bestSector1Ms: null,
    bestSector2Ms: null,
    bestSector3Ms: null,
  } as LapTimingData,
  bestTimeEverMs: null as number | null,
};


export const createLapSlice: StateCreator<GameStoreState, [], [], LapSlice> = () => ({
  ...initialLapState,
});
