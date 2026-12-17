import Link from "next/link";
import { ArrowLeftIcon, PlayIcon } from "@heroicons/react/24/solid";
import { Button } from "@/components/ui/Button";

const tracks = [
  {
    number: "01",
    name: "Track 01",
    href: "/play/spa-francorchamps",
    image: "/minimaps/minimap_track1.png",
    badgeClass: "bg-sky-500/20 text-sky-400",
  },
  {
    number: "02",
    name: "Track 02",
    href: "/play/shanghai-international-circuit",
    image: "/minimaps/minimap_track2.png",
    badgeClass: "bg-indigo-500/20 text-indigo-400",
  },
  {
    number: "03",
    name: "Track 03",
    href: "/play/gt3-gp",
    image: "/minimaps/minimap_track3.png",
    badgeClass: "bg-red-500/20 text-red-400",
  },
];

export default function SelectTrackPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white selection:bg-indigo-500 selection:text-white pb-16">
      <div className="max-w-7xl mx-auto mt-12 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="grid grid-cols-3 items-center">
          <Link href="/" className="justify-self-start">
            <Button variant="outline" className="gap-2 py-3 px-5">
              <ArrowLeftIcon className="w-4 h-4" />
              Home
            </Button>
          </Link>
          <div className="justify-self-center w-full text-center">
            <h1 className="text-3xl sm:text-4xl uppercase font-black italic tracking-tighter text-white">
              select a track
            </h1>
          </div>
        </div>

        {/* Selezione Circuiti */}
        <div className="mt-12">
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tracks.map((track) => (
              <div
                key={track.number}
                className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5 flex flex-col gap-3"
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${track.badgeClass}`}
                >
                  {track.number}
                </div>

                <h3 className="text-lg font-bold">{track.name}</h3>

                <Link
                  href={track.href}
                  className="relative group block cursor-pointer w-full h-75 overflow-hidden rounded-xl mt-1"
                >
                  <img
                    src={track.image}
                    alt={track.name}
                    className="w-full h-full object-cover transition duration-300 group-hover:scale-105 bg-green-900"
                  />

                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="flex items-center gap-2 text-white text-lg font-semibold">
                      <PlayIcon className="w-6 h-6 text-white" />
                      Play
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
