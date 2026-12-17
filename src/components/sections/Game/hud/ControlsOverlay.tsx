"use client";

export function ControlsOverlay() {
  return (
    <div className="hidden sm:flex flex-col gap-1.5 absolute bottom-6 left-6 z-10 p-4 rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 text-xs text-gray-400 pointer-events-none">
      <div className="text-[10px] font-bold uppercase tracking-widest text-sky-400 mb-1">
        Controlli Rapidi
      </div>
      <div>
        <strong className="text-white font-mono">W / S</strong> : Gas / Freno
      </div>
      <div>
        <strong className="text-white font-mono">A / D</strong> : Sterzo
      </div>
      <div>
        <strong className="text-white font-mono">SPAZIO</strong> : Freno a mano
      </div>
      <div>
        <strong className="text-white font-mono">C</strong> : Visuale •{" "}
        <strong className="text-white font-mono">R</strong> : Reverse •{" "}
        <strong className="text-white font-mono">K</strong> : Reset
      </div>
    </div>
  );
}
