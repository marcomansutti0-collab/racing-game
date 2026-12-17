import { type StateCreator } from "zustand";
import { type GameStoreState } from ".";

export type CameraView = "chase" | "far" | "hood";
export type Gear = "R" | "N" | 1 | 2 | 3 | 4 | 5 | 6;

export interface CarSlice {
  speedKmh: number;
  isReversing: boolean;
  gear: Gear;
  rpm: number;
  cameraView: CameraView;
}

export const initialCarState: CarSlice = {
  speedKmh: 0,
  isReversing: false,
  gear: "N",
  rpm: 0,
  cameraView: "chase",
};

export const createCarSlice: StateCreator<GameStoreState, [], [], CarSlice> = () => ({
  ...initialCarState,
});
