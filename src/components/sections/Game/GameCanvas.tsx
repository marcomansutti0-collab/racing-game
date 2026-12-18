"use client";

import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { initGameScene } from "@/game/GameScene";
import LoadingScreen from "@/components/sections/Game/LoadingScreen";
import {
  TopHudBar,
  ControlsOverlay,
  Speedometer,
  TimingTower,
} from "@/components/sections/Game/hud";
import { playerState } from "@/services/PlayerState";
import { useGameStore } from "@/app/store/game";
import { formatLapTime } from "@/lib/utils/formatLapTime";

function LoadingScreenContainer() {
  const progress = useGameStore((state) => state.loadProgress);
  const isLoading = useGameStore((state) => state.isLoading);
  return <LoadingScreen progress={progress} isLoading={isLoading} />;
}

interface GameCanvasProps {
  trackSlug?: string;
}

export default function GameCanvas({ trackSlug }: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    playerState.reset();
    playerState.fetchBestTime(trackSlug);

    let completeTimeout: ReturnType<typeof setTimeout>;

    const cleanup = initGameScene(container, {
      trackSlug,
      onLapUpdate: (timing) => playerState.setLapTiming(timing),
      onLapAborted: () => {
        toast.error("Tempo abortito", {
          duration: 2500,
        });
      },
      onLoadProgress: (p) => playerState.setLoadProgress(p),
      onLoadComplete: () => {
        completeTimeout = setTimeout(() => {
          playerState.finishLoading();
        }, 350);
      },
      onLapComplete: (lapMs, isNewBest) => {
        const formatted = formatLapTime(lapMs);
        playerState.registerBestTime(lapMs);

        toast.success(
          isNewBest
            ? `Nuovo Best Lap! ${formatted}`
            : `Giro completato: ${formatted}`,
          {
            duration: 3500,
            style: {
              padding: "16px",
              background: "#008000",
              color: "#ffffff",
            },
          },
        );
      },
    });

    return () => {
      clearTimeout(completeTimeout);
      cleanup();
      playerState.reset();
    };
  }, [trackSlug]);

  return (
    <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-zinc-950 select-none">
      {/* Schermata di caricamento */}
      <LoadingScreenContainer />

      {/* Barra superiore HUD (Menu, Pilota, Tempi, Camera) */}
      <TopHudBar />

      {/* Colonna classifica / tempi a sinistra */}
      <TimingTower />

      {/* Box comandi rapidi in basso a sinistra */}
      <ControlsOverlay />

      {/* Tachimetro digitale in basso a destra */}
      <Speedometer />

      {/* Contenitore Canvas WebGL */}
      <div ref={containerRef} className="w-full h-full  " />
    </div>
  );
}
