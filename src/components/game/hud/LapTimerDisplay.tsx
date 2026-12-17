"use client";

import type { LapTimingData } from "@/components/game/GameScene";

interface LapTimerDisplayProps {
  lapTiming: LapTimingData;
  bestTimeEverMs: number | null;
  position?: number | null;
  totalDrivers?: number;
}

const formatLapTime = (ms: number | null): string => {
  if (ms === null) return "--:--.---";
  if (Math.floor(ms) <= 0) return "-:--.---";
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const msPart = Math.floor(ms % 1000);
  return `${m}:${String(s).padStart(2, "0")}.${String(msPart).padStart(3, "0")}`;
};

const formatSectorTime = (ms: number | null, fallbackLabel: string): string => {
  if (ms === null || Math.floor(ms) <= 0) return fallbackLabel;
  const totalSeconds = ms / 1000;
  if (totalSeconds < 60) {
    return totalSeconds.toFixed(3);
  }
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const msPart = Math.floor(ms % 1000);
  return `${m}:${String(s).padStart(2, "0")}.${String(msPart).padStart(3, "0")}`;
};

const getSectorColorClass = (
  sectorMs: number | null,
  bestSectorMs: number | null,
  prevSectorMs: number | null,
): string => {
  if (sectorMs === null) return "text-white";
  if (bestSectorMs !== null && sectorMs <= bestSectorMs) {
    return "text-violet-400 font-bold";
  }
  if (prevSectorMs !== null && sectorMs > prevSectorMs) {
    return "text-red-500 font-bold";
  }
  return "text-emerald-400 font-bold";
};

export function LapTimerDisplay({
  lapTiming,
  bestTimeEverMs,
  position,
  totalDrivers = 1,
}: LapTimerDisplayProps) {
  const displayedBestEverMs =
    lapTiming.bestLapMs !== null && bestTimeEverMs !== null
      ? Math.min(lapTiming.bestLapMs, bestTimeEverMs)
      : (lapTiming.bestLapMs ?? bestTimeEverMs);

  const total = Math.max(1, totalDrivers);
  const hasKnownTime = lapTiming.bestLapMs !== null;
  const currentPosition =
    position != null && position > 0 && hasKnownTime
      ? Math.min(position, total)
      : total;

  return (
    <div className="min-w-80 flex flex-col items-center gap-2 pb-2 rounded-xl bg-black/60 border border-white/10 text-gray-300 overflow-hidden">
      <div className="w-full grid grid-cols-3 items-center text-center divide-x bg-white/5 divide-white/15 border-b border-white/10 text-xs font-semibold font-mono tabular-nums uppercase">
        <span
          className={`py-1.5 ${getSectorColorClass(
            lapTiming.sector1Ms,
            lapTiming.bestSector1Ms,
            lapTiming.prevSector1Ms,
          )}`}
        >
          {formatSectorTime(lapTiming.sector1Ms, "S1")}
        </span>
        <span
          className={`py-1.5 ${getSectorColorClass(
            lapTiming.sector2Ms,
            lapTiming.bestSector2Ms,
            lapTiming.prevSector2Ms,
          )}`}
        >
          {formatSectorTime(lapTiming.sector2Ms, "S2")}
        </span>
        <span
          className={`py-1.5 ${getSectorColorClass(
            lapTiming.sector3Ms,
            lapTiming.bestSector3Ms,
            lapTiming.prevSector3Ms,
          )}`}
        >
          {formatSectorTime(lapTiming.sector3Ms, "S3")}
        </span>
      </div>

      <div className="w-full flex items-center justify-between p-2">
        <div className="flex items-baseline gap-1 font-mono tabular-nums">
          <span className="text-xl font-black text-white">
            {currentPosition}
          </span>
          <span className="text-xs font-semibold text-gray-400">/ {total}</span>
        </div>

        <span className="font-black font-mono text-white">
          {formatLapTime(lapTiming.currentLapMs)}
        </span>
      </div>

      <div className="flex w-full justify-center border-t font-mono border-white/10 text-xs gap-1.5 pt-0.5  ">
        <span>Last Time: </span>
        <strong className="font-bold">
          {formatLapTime(lapTiming.lastLapMs)}
        </strong>
      </div>

      <div className="flex justify-center gap-1.5 text-xs font-mono uppercase text-violet-500 pt-0.5 border-t border-white/10 w-full">
        <img src="/icons/crown.png" alt="Crown" className="w-3.5 h-3.5" />
        <span>Best Time Ever:</span>
        <strong className="font-bold">
          {formatLapTime(displayedBestEverMs)}
        </strong>
      </div>
    </div>
  );
}
