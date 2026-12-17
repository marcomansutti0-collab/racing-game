"use client";

import { useGameStore } from "@/app/store/game";

export default function SpeedometerInternalSemicircle({
  speedKmh,
}: {
  speedKmh: number;
}) {
  const gear = useGameStore((state) => state.gear);

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="relative flex flex-col items-center justify-center h-36 w-36 rounded-full">
        <svg
          className="absolute inset-0 w-full h-full rotate-115"
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r="49"
            pathLength="360"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="310 50"
            className="text-white/20"
          />
        </svg>

        <span className="text-white text-5xl font-bold leading-none">
          {Math.round(speedKmh)}
        </span>
        <span className="text-white/60 text-xs font-medium mt-1">km/h</span>

        {/* Marce: R, N, 1..8 */}
        <span
          className={`absolute -bottom-3 text-2xl font-bold leading-none ${
            gear === "R"
              ? "text-red-500"
              : gear === "N"
                ? "text-white/60"
                : "text-white"
          }`}
        >
          {gear}
        </span>
      </div>
    </div>
  );
}
