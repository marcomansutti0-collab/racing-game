"use client";

import SpeedometerInternalSemicircle from "./SpeedometerInternalSemicircle";
import SpeedometerLine from "./SpeedometerLine";
import SpeedometerExternalSemicircles from "./SpeedometerExternalSemicircles";
import { useGameStore } from "@/app/store/game";

interface SpeedometerProps {
  maxRpm?: number;
}

export function Speedometer({ maxRpm = 10000 }: SpeedometerProps) {
  const speedKmh = useGameStore((state) => state.speedKmh);
  const rpm = useGameStore((state) => state.rpm);
  const clampedRpm = Math.min(Math.max(rpm, 0), maxRpm);
  const needleAngle = 225 + (clampedRpm / maxRpm) * 270;

  return (
    <div className="absolute bottom-6 right-6 z-10 w-80 h-80 rounded-full">
      <SpeedometerExternalSemicircles />

      {/* Tacche contagiri */}
      <SpeedometerLine />

      {/* Cerchio interno con km/h e marcia */}
      <SpeedometerInternalSemicircle speedKmh={speedKmh} />

      {/* Lancetta contagiri */}
      <div
        className="absolute inset-0 flex justify-center transition-transform duration-100 ease-out"
        style={{ transform: `rotate(${needleAngle}deg)` }}
      >
        <div className="w-1 h-17.5 bg-white mt-5 rounded-full" />
      </div>
    </div>
  );
}
