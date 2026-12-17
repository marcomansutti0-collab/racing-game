import TopNavbar from "@/components/sections/TopNavbar";
import HeroBanner from "@/components/sections/Intro/HeroBanner";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white selection:bg-indigo-500 selection:text-white pb-16">
      <TopNavbar />
      <HeroBanner />
      {/* Sezione Istruzioni e Features di Gioco */}
      <section className="max-w-7xl mx-auto mt-15 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5 flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-sm">
            01
          </div>
          <h3 className="text-lg font-bold">Precision Driving</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Set the perfect line: brake at the right point, attack the curbs,
            and open the throttle out of the corner without losing grip.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5 flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm">
            02
          </div>
          <h3 className="text-lg font-bold">Slipstreaming & Overtaking</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Stick to your opponents' exhausts on the straights to gain top speed
            and make the decisive overtake under braking.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5 flex flex-col gap-2">
          <div className="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-sm">
            03
          </div>
          <h3 className="text-lg font-bold">Grid of 8 Cars</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Challenge 7 AI-controlled cars or your friends in head-to-head races
            that progress wheel-to-wheel until the checkered flag.
          </p>
        </div>
      </section>
    </main>
  );
}
