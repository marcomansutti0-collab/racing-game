import { create } from "zustand";
import { createCarSlice, initialCarState, type CarSlice } from "./carSlice";
import { createLapSlice, initialLapState, type LapSlice } from "./lapSlice";
import { createSessionSlice, initialSessionState, type SessionSlice } from "./sessionSlice";

export type { CameraView, Gear } from "./carSlice";
export type GameStoreState = CarSlice & LapSlice & SessionSlice;
export type PlayerStateData = GameStoreState;

export const initialGameState: GameStoreState = {
  ...initialCarState,
  ...initialLapState,
  ...initialSessionState,
};

export const useGameStore = create<GameStoreState>()((...args) => ({
  ...createCarSlice(...args),
  ...createLapSlice(...args),
  ...createSessionSlice(...args),
}));
