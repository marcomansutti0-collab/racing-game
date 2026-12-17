import { type StateCreator } from "zustand";
import { type AuthStoreState } from ".";

export interface AuthStateData {
  id: string | null;
  name: string;
  email: string;
  isLoggedIn: boolean;
}

export const createAuthSlice: StateCreator<AuthStoreState, [], [], AuthStateData> = () => ({
  id: null,
  name: "",
  email: "",
  isLoggedIn: false,
});
