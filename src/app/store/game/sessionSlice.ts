import { type StateCreator } from "zustand";
import { type GameStoreState } from ".";

export interface SessionSlice {
  trackSlug?: string;
  trackName?: string;
  isLoading: boolean;
  loadProgress: number;
}

export const initialSessionState: SessionSlice = {
  trackSlug: undefined,
  trackName: undefined,
  isLoading: true,
  loadProgress: 0,
};

export const createSessionSlice: StateCreator<GameStoreState, [], [], SessionSlice> = () => ({
  ...initialSessionState,
});
