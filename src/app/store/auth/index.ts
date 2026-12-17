import { create } from "zustand";
import { createAuthSlice, type AuthStateData } from "./authSlice";

export type { AuthStateData };
export type AuthStoreState = AuthStateData;

export const useAuthStore = create<AuthStoreState>()((...args) => ({
  ...createAuthSlice(...args),
}));
