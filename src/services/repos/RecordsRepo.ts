import fs from "fs";
import path from "path";
import crypto from "crypto";
import { DEFAULT_TRACK } from "@/services/tracksCatalog";

export interface LapRecord {
  id: string;
  playerName: string;
  trackSlug?: string;
  trackName?: string;
  bestLapMs: number;
  bestLapFormatted: string;
  createdAt: string;
  //createdAtFormatted: string;
}

const RECORDS_BASE_DIR = path.join(
  process.cwd(),
  "src",
  "data",
  "bestLapTimeRecords",
);

const getRecordsFilePath = () => {
  return path.join(RECORDS_BASE_DIR, "bestLapTimeRecords.json");
};

const formatLapTime = (ms: number): string => {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const msPart = ms % 1000;
  return `${m}:${String(s).padStart(2, "0")}.${String(msPart).padStart(3, "0")}`;
};

const ensureRecordsFileExists = (): string => {
  fs.mkdirSync(RECORDS_BASE_DIR, { recursive: true });

  const recordsFilePath = getRecordsFilePath();
  if (!fs.existsSync(recordsFilePath)) {
    fs.writeFileSync(recordsFilePath, JSON.stringify([], null, 2), "utf-8");
  }

  return recordsFilePath;
};

const normalizeTrackSlug = (record: LapRecord): string => {
  return (record.trackSlug || DEFAULT_TRACK.slug).trim().toLowerCase();
};

const deduplicateBestPerPlayerAndTrack = (
  records: LapRecord[],
): LapRecord[] => {
  const bestByKey = new Map<string, LapRecord>();

  for (const rec of records) {
    const playerKey = rec.playerName.trim().toLowerCase();
    const trackKey = normalizeTrackSlug(rec);
    const key = `${trackKey}::${playerKey}`;
    const existing = bestByKey.get(key);

    if (!existing || rec.bestLapMs < existing.bestLapMs) {
      bestByKey.set(key, rec);
    }
  }

  return Array.from(bestByKey.values()).sort(
    (a, b) => a.bestLapMs - b.bestLapMs,
  );
};

export const RecordsRepo = {
  async getAllLapRecords(trackSlug?: string): Promise<LapRecord[]> {
    const recordsFilePath = ensureRecordsFileExists();
    const raw = fs.readFileSync(recordsFilePath, "utf-8");
    const records: LapRecord[] = JSON.parse(raw);

    const normalized = records.map((rec) => ({
      ...rec,
      trackSlug: rec.trackSlug || DEFAULT_TRACK.slug,
      trackName: rec.trackName || DEFAULT_TRACK.name,
    }));

    const filtered = trackSlug
      ? normalized.filter(
          (rec) => normalizeTrackSlug(rec) === trackSlug.trim().toLowerCase(),
        )
      : normalized;

    return deduplicateBestPerPlayerAndTrack(filtered);
  },

  async saveBestLapTimes(records: LapRecord[]): Promise<void> {
    const recordsFilePath = ensureRecordsFileExists();
    fs.writeFileSync(
      recordsFilePath,
      JSON.stringify(records, null, 2),
      "utf-8",
    );
  },

  async addLapTime(
    bestLapMs: number,
    playerName = "Player",
    track?: { trackSlug?: string; trackName?: string },
  ): Promise<LapRecord> {
    const recordsFilePath = ensureRecordsFileExists();
    const raw = fs.readFileSync(recordsFilePath, "utf-8");
    const current: LapRecord[] = JSON.parse(raw);
    const roundedMs = Math.round(bestLapMs);

    const cleanName = playerName.trim() || "Player";
    const cleanSlug = (
      track?.trackSlug?.trim() || DEFAULT_TRACK.slug
    ).toLowerCase();
    const cleanTrackName = track?.trackName?.trim() || DEFAULT_TRACK.name;

    const newRecord: LapRecord = {
      id: crypto.randomUUID(),
      playerName: cleanName,
      trackSlug: cleanSlug,
      trackName: cleanTrackName,
      bestLapMs: roundedMs,
      bestLapFormatted: formatLapTime(roundedMs),
      createdAt: new Date().toISOString(),
    };

    const withoutWorseDuplicate = current.filter((rec) => {
      const samePlayer =
        rec.playerName.trim().toLowerCase() === cleanName.toLowerCase();
      const sameTrack = normalizeTrackSlug(rec) === cleanSlug;
      if (!samePlayer || !sameTrack) return true;
      return rec.bestLapMs < roundedMs;
    });

    const hasBetterExisting = current.some((rec) => {
      const samePlayer =
        rec.playerName.trim().toLowerCase() === cleanName.toLowerCase();
      const sameTrack = normalizeTrackSlug(rec) === cleanSlug;
      return samePlayer && sameTrack && rec.bestLapMs <= roundedMs;
    });

    const nextList = hasBetterExisting
      ? withoutWorseDuplicate
      : [...withoutWorseDuplicate, newRecord];

    const updated = nextList
      .sort((a, b) => a.bestLapMs - b.bestLapMs)
      .slice(0, 30);

    await this.saveBestLapTimes(updated);
    return newRecord;
  },
};
