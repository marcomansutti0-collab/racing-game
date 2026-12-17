"use client";

import { useEffect } from "react";
import { authStore } from "@/services/AuthStore";

export function AuthStoreInitializer() {
  useEffect(() => {
    authStore.hydrate();
  }, []);

  return null;
}
