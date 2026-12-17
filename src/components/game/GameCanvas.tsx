"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { initGameScene, type LapTimingData } from "@/components/game/GameScene";
import LoadingScreen from "@/components/game/LoadingScreen";
import {
  TopHudBar,
  ControlsOverlay,
  Speedometer,
  TimingTower,
} from "@/components/game/hud";
import { authStore } from "@/services/AuthStore";

interface GameCanvasProps {
  trackSlug?: string;
}

export default function GameCanvas({ trackSlug }: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [bestTimeEverMs, setBestTimeEverMs] = useState<number | null>(null);
  const [playerName, setPlayerName] = useState<string>(
    () => authStore.getState().name || "Player",
  );
  const [lapTiming, setLapTiming] = useState<LapTimingData>({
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
  });

  useEffect(() => {
    const unsubscribe = authStore.subscribe((state) => {
      setPlayerName(state.name || "Player");
    });

    authStore.hydrate();
    setPlayerName(authStore.getState().name || "Player");

    return unsubscribe;
  }, []);

  useEffect(() => {
    fetch("/api/records")
      .then((res) => res.json())
      .then((records: Array<{ bestLapMs?: number }>) => {
        if (
          Array.isArray(records) &&
          typeof records[0]?.bestLapMs === "number"
        ) {
          setBestTimeEverMs(records[0].bestLapMs);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let completeTimeout: ReturnType<typeof setTimeout>;

    const cleanup = initGameScene(container, {
      trackSlug,
      onSpeedChange: setSpeedKmh,
      onLapUpdate: setLapTiming,
      onLapAborted: () => {
        toast.error("Tempo abortito", {
          duration: 2500,
        });
      },
      onLoadProgress: setLoadProgress,
      onLoadComplete: () => {
        completeTimeout = setTimeout(() => {
          setIsLoading(false);
        }, 350);
      },
      onLapComplete: (lapMs, isNewBest) => {
        const m = Math.floor(lapMs / 60000);
        const s = Math.floor((lapMs % 60000) / 1000);
        const msPart = Math.floor(lapMs % 1000);
        const formatted = `${m}:${String(s).padStart(2, "0")}.${String(msPart).padStart(3, "0")}`;

        setBestTimeEverMs((prev) =>
          prev === null || lapMs < prev ? lapMs : prev,
        );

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
    };
  }, [trackSlug]);

  return (
    <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-zinc-950 select-none">
      {/* Schermata di caricamento */}
      <LoadingScreen progress={loadProgress} isLoading={isLoading} />

      {/* Barra superiore HUD (Menu, Pilota, Tempi, Camera) */}
      <TopHudBar
        playerName={playerName}
        lapTiming={lapTiming}
        bestTimeEverMs={bestTimeEverMs}
      />

      {/* Colonna classifica / tempi a sinistra */}
      <TimingTower
        lapTiming={lapTiming}
        bestTimeEverMs={bestTimeEverMs}
        playerName={playerName}
      />

      {/* Box comandi rapidi in basso a sinistra */}
      <ControlsOverlay />

      {/* Tachimetro digitale in basso a destra */}
      <Speedometer speedKmh={speedKmh} />

      {/* Contenitore Canvas WebGL */}
      <div ref={containerRef} className="w-full h-full  " />
    </div>
  );
}
