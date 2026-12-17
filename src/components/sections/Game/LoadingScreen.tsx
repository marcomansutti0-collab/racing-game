"use client";

interface LoadingScreenProps {
  progress: number;
  isLoading: boolean;
}

export default function LoadingScreen({
  progress,
  isLoading,
}: LoadingScreenProps) {
  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950 transition-opacity duration-500 ${
        isLoading
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }`}
    >
      <div className="w-full max-w-md px-8 flex flex-col items-center text-center">
        <p className="text-[11px] font-black tracking-[0.25em] text-sky-400 uppercase mb-2">
          Initializing Track &amp; Telemetry
        </p>
        <h2 className="text-4xl sm:text-5xl font-black italic tracking-tighter text-white mb-8">
          APEX <span className="text-red-500">/</span> DRIVE
        </h2>

        {/* Barra di avanzamento */}
        <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden border border-white/10 p-0.5">
          <div
            className="h-full rounded-full bg-linear-to-r from-sky-400 via-indigo-500 to-red-500 transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="w-full flex items-center justify-between mt-3 text-xs font-mono">
          <span className="text-gray-400">
            {progress < 100
              ? "Caricamento asset 3D e texture PBR..."
              : "Pronto in griglia!"}
          </span>
          <span className="font-bold text-white">{progress}%</span>
        </div>
      </div>
    </div>
  );
}
