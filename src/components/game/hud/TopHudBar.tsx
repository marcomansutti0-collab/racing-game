"use client";

import Link from "next/link";
import { ArrowLeftIcon, UserCircleIcon } from "@heroicons/react/24/solid";
import type { LapTimingData } from "@/components/game/GameScene";
import { LapTimerDisplay } from "./LapTimerDisplay";

interface TopHudBarProps {
  playerName: string;
  lapTiming: LapTimingData;
  bestTimeEverMs: number | null;
}

export function TopHudBar({
  playerName,
  lapTiming,
  bestTimeEverMs,
}: TopHudBarProps) {
  return (
    <div className="absolute top-6 left-6 right-6 z-10 flex items-start justify-between pointer-events-none">
      <div className="flex items-center gap-3 pointer-events-auto">
        <Link
          href="/"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-xs font-bold uppercase tracking-wider text-gray-300 hover:text-white hover:border-white/30 transition-all"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Menu
        </Link>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-xs font-bold tracking-wider text-white">
          <UserCircleIcon className="w-4 h-4 text-sky-400 shrink-0" />
          <span>{playerName}</span>
        </div>
      </div>

      <LapTimerDisplay lapTiming={lapTiming} bestTimeEverMs={bestTimeEverMs} />
    </div>
  );
}
