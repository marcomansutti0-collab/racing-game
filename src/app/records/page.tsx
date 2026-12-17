import Link from "next/link";
import TopNavbar from "@/components/layout/TopNavbar";
import { Button } from "@/components/ui/Button";
import { PlayIcon, ArrowLeftIcon } from "@heroicons/react/24/solid";
import { RecordsRepo } from "@/services/repos/RecordsRepo";
import { UsersRepo } from "@/services/repos/UsersRepo";
import { TRACKS_CATALOG } from "@/services/tracksCatalog";

export const dynamic = "force-dynamic";

export default async function RecordsPage() {
  const [bestLaps, users] = await Promise.all([
    RecordsRepo.getAllLapRecords(),
    UsersRepo.getAllUsers(),
  ]);

  const emailToName = new Map(
    users
      .filter((u) => u.email)
      .map((u) => [u.email.trim().toLowerCase(), u.name]),
  );

  const slugToName = new Map(
    TRACKS_CATALOG.map((t) => [t.slug.toLowerCase(), t.name]),
  );

  return (
    <main className="min-h-screen bg-zinc-950 text-white selection:bg-indigo-500 selection:text-white pb-16">
      <TopNavbar />

      <div className="max-w-7xl mx-auto mt-12 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-zinc-900/40 p-8 md:p-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-black tracking-widest text-sky-400 uppercase mb-2">
                Leaderboard & Lap Times
              </p>
              <h1 className="text-3xl sm:text-5xl font-black italic tracking-tighter text-white">
                TRACK <span className="text-red-500">/</span> RECORDS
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

        {/* Tabella Tempi */}
        <div className="mt-12">
          <h2 className="text-lg font-bold tracking-wider uppercase text-white mb-6">
            Best Track Times
          </h2>
          <div className="overflow-x-auto rounded-lg">
            <table className="min-w-full divide-y divide-gray-700 rounded-lg">
              <thead className="bg-zinc-900/40">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-sky-400 uppercase tracking-wider">
                    #
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-sky-400 uppercase tracking-wider">
                    Pilot
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-sky-400 uppercase tracking-wider">
                    Track
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-sky-400 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-sky-400 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-zinc-900/40 divide-y divide-gray-700">
                {bestLaps.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-6 text-center text-sm text-gray-400"
                    >
                      Nessun tempo registrato. Completa un giro in pista per
                      salvare il primo record!
                    </td>
                  </tr>
                ) : (
                  bestLaps.map((lap, index) => {
                    const displayName =
                      emailToName.get(lap.playerName.trim().toLowerCase()) ??
                      lap.playerName;
                    const trackLabel =
                      lap.trackName ||
                      (lap.trackSlug
                        ? slugToName.get(lap.trackSlug.toLowerCase())
                        : undefined) ||
                      "Test Track";

                    return (
                      <tr key={lap.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-bold text-gray-400">
                          {index + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                          {displayName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                          {trackLabel}
                        </td>
                        <td
                          className={`px-6 py-4 whitespace-nowrap text-sm font-mono font-bold ${
                            index === 0 ? "text-violet-500" : "text-white"
                          }`}
                        >
                          {lap.bestLapFormatted}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                          {new Date(lap.createdAt).toLocaleString("it-IT", {
                            timeZone: "Europe/Rome",
                          })}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
