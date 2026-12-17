export interface LapRecord {
  id: string;
  playerName: string;
  trackSlug?: string;
  trackName?: string;
  bestLapMs: number;
  bestLapFormatted: string;
  createdAt: string;
}
