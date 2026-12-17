"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { PlayIcon } from "@heroicons/react/24/solid";

export default function HeroBanner() {
  const [selectedMode, setSelectedMode] = useState<"solo" | "multi">("solo");

  return (
    <div className="relative w-full max-w-7xl mx-auto rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-zinc-950/60 mt-20">
      <div className="relative w-full h-[65vh] min-h-115 max-h-155 bg-slate-900 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
          style={{
            backgroundImage: "url('/assets/copertina_home.png')",
          }}
        />
        <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
        <div className="absolute inset-0 bg-linear-to-r from-zinc-950/80 via-transparent to-transparent" />

        {/* Titolo Display in stile Arcade sopra l'artwork */}
        <div className="absolute top-12 left-10 md:left-14">
          <p className="text-xs font-black tracking-widest text-sky-400 uppercase drop-shadow">
            High-Speed Track Racing
          </p>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black italic tracking-tighter text-white drop-shadow-2xl">
            APEX <span className="text-red-500">/</span> DRIVE
          </h1>
        </div>

        <div className="absolute bottom-10 left-10 right-10 md:left-14 md:right-14 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold text-white mb-2">Apex Drive</h2>
            <p className="text-sm text-gray-300 leading-relaxed drop-shadow">
              Challenge seven opponents through extreme braking, technical
              hairpins, and long straights. Find the ideal line, exploit the
              slipstream, and claim first place on the podium.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
            {/* Selettore Modalità Solo / Multiplayer */}
            <div className="flex p-1 bg-black/60 backdrop-blur-md rounded-2xl border border-white/10">
              <button
                onClick={() => setSelectedMode("solo")}
                className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  selectedMode === "solo"
                    ? "bg-white/20 text-white shadow-sm"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Solo Race
              </button>
              <button
                onClick={() => setSelectedMode("multi")}
                className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  selectedMode === "multi"
                    ? "bg-white/20 text-white shadow-sm"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Party Mode
              </button>
            </div>

            {/* Pulsante Play */}
            <Link href="/tracks" className="w-full sm:w-auto">
              <Button className="w-full gap-2">
                <PlayIcon className="w-5 h-5" />
                Play Now
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
