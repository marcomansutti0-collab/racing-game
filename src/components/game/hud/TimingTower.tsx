"use client";

import type { LapTimingData } from "@/components/game/GameScene";

export interface TimingEntry {
  id: string;
  name: string;
  bestLapMs: number | null;
  color?: string;
  isCurrentPlayer?: boolean;
}

interface TimingTowerProps {
  lapTiming: LapTimingData;
  bestTimeEverMs: number | null;
  playerName: string;
  entries?: TimingEntry[];
}

const formatLapTime = (ms: number | null): string => {
  if (ms === null) return "--:--.---";
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const msPart = Math.floor(ms % 1000);
  return `${m}:${String(s).padStart(2, "0")}.${String(msPart).padStart(3, "0")}`;
};

export function TimingTower({
  lapTiming,
  playerName,
  entries,
}: TimingTowerProps) {
  const rawEntries: TimingEntry[] = entries ?? [
    {
      id: "local-player",
      name: playerName,
      bestLapMs: lapTiming.bestLapMs,
      color: "#ef4444",
      isCurrentPlayer: true,
    },
  ];

  const sortedStandings = [...rawEntries].sort((a, b) => {
    if (a.bestLapMs === null && b.bestLapMs === null) return 0;
    if (a.bestLapMs === null) return 1;
    if (b.bestLapMs === null) return -1;
    return a.bestLapMs - b.bestLapMs;
  });

  return (
    <aside className="absolute top-20 left-6 z-10 w-60 rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 overflow-hidden pointer-events-none select-none">
      {/* Header colonna */}
      <div className="px-4 py-2.5 bg-white/5 border-b border-white/10 flex items-center justify-center">
        <img
          src="/icons/4DODO_bianco@4x.png"
          alt="Logo"
          className="h-10 object-contain shrink-0"
        />
      </div>

      {/* Sotto-intestazione */}
      <div className="px-4 py-1.5 border-b border-white/10 text-center text-xs font-black uppercase tracking-wider text-gray-300">
        <span>Q1</span>
      </div>

      {/* Righe classifica ordinate per tempo */}
      <div className="divide-y divide-white/5">
        {sortedStandings.map((entry, index) => {
          const position = index + 1;
          const isLeaderWithTime = position === 1 && entry.bestLapMs !== null;

          return (
            <div
              key={entry.id}
              className={`flex items-center justify-between gap-2 px-3.5 py-2 text-xs font-medium ${
                entry.isCurrentPlayer
                  ? "bg-white/10 text-white"
                  : "text-gray-200"
              }`}
            >
              {/* Posizione | Barra colore | Nome pilota */}
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-4 text-right font-mono font-bold tabular-nums text-gray-400 shrink-0">
                  {position}
                </span>

                <span
                  className="h-3.5 w-0.5 shrink-0 rounded-full"
                  style={{ backgroundColor: entry.color ?? "#38bdf8" }}
                  aria-hidden="true"
                />

                <span className="truncate font-semibold uppercase tracking-wide">
                  {entry.name}
                </span>
              </div>

              {/* Miglior tempo sul giro */}
              <span
                className={`font-mono tabular-nums shrink-0 ${
                  isLeaderWithTime
                    ? "font-bold text-violet-400"
                    : "text-gray-300"
                }`}
              >
                {formatLapTime(entry.bestLapMs)}
              </span>
            </div>
          );
        })}
      </div>
    </aside>
  );
}