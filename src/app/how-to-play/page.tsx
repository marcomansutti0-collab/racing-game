import Link from "next/link";
import TopNavbar from "@/components/sections/TopNavbar";
import { Button } from "@/components/ui/Button";
import { PlayIcon, ArrowLeftIcon } from "@heroicons/react/24/solid";

const controls = [
  {
    action: "Accelerator",
    keys: ["ArrowUp", "W"],
    description: "Give gas on straightaways and brake at the right point.",
  },
  {
    action: "Brake / Reverse",
    keys: ["S", "ArrowDown"],
    description: "Release before the apex to enter a curve.",
  },
  {
    action: "Steer Left",
    keys: ["A", "ArrowLeft"],
    description: "Turn the steering wheel to the left.",
  },
  {
    action: "Steer Right",
    keys: ["D", "ArrowRight"],
    description: "Turn the steering wheel to the right.",
  },
  {
    action: "Hand Brake / Drift",
    keys: ["SPAZIO"],
    description: "Lock the rear wheels to rotate quickly in tight corners.",
  },
  {
    action: "Cambio Visuale / Reset",
    keys: ["R"],
    description: "Hold down (R) to look back.",
  },
];

export default function HowToPlayPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white selection:bg-indigo-500 selection:text-white pb-16">
      <TopNavbar />

      <div className="max-w-7xl mx-auto mt-12 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-zinc-900/40 p-8 md:p-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-black tracking-widest text-sky-400 uppercase mb-2">
                Pilot Guide & Controls
              </p>
              <h1 className="text-3xl sm:text-5xl font-black italic tracking-tighter text-white">
                HOW TO <span className="text-red-500">/</span> PLAY
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="outline" className="gap-2 py-3 px-5">
                  <ArrowLeftIcon className="w-4 h-4" />
                  Home
                </Button>
              </Link>
              <Link href="/tracks">
                <Button variant="primary" className="gap-2">
                  <PlayIcon className="w-5 h-5" />
                  Play
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Griglia Comandi Tastiera */}
        <div className="mt-12">
          <h2 className="text-lg font-bold tracking-wider uppercase text-white mb-6">
            Driving Controls
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {controls.map((item) => (
              <div
                key={item.action}
                className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-base font-bold text-white">
                    {item.action}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {item.keys.map((key) => (
                      <kbd
                        key={key}
                        className="px-2.5 py-1 text-xs font-mono font-bold text-sky-400 bg-black/60 border border-white/15 rounded-lg shadow-inner"
                      >
                        {key}
                      </kbd>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Tecniche di Pista & Regole */}
        <div className="mt-12">
          <h2 className="text-lg font-bold tracking-wider uppercase text-white mb-6">
            Race Fundamentals
          </h2>
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5 flex flex-col gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-sm">
                01
              </div>
              <h3 className="text-lg font-bold">Apex Point</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Widen the entry before the corner, tighten on the inside curb at
                the center (apex), and let the car slide toward the outside on
                the exit to maximize speed.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5 flex flex-col gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm">
                02
              </div>
              <h3 className="text-lg font-bold">Tire Management</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Avoid sudden steering inputs while braking at maximum. Gradually
                release the brake while entering the curve to prevent understeer
                or oversteer.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5 flex flex-col gap-2">
              <div className="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-sm">
                03
              </div>
              <h3 className="text-lg font-bold">Penalities & Track Limits</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Landing on grass or gravel outside the curbs drastically reduces
                traction and speed. Keep at least two wheels within the white
                line of the track.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
