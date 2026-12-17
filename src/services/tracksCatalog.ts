import type { ProceduralTrackId } from "@/components/game/track/TrackData";

export type TrackKind = "procedural" | "model";

export interface TrackDefinition {
  slug: string;
  name: string;
  available: boolean;
  kind: TrackKind;
  proceduralId?: ProceduralTrackId;
  modelPath?: string;
  modelScale?: number;
  modelRotation?: { x: number; y: number; z: number };
  modelPosition?: { x: number; y: number; z: number };
  spawnPosition?: { x: number; y: number; z: number };
  spawnHeading?: number;
}

export const TRACKS_CATALOG: TrackDefinition[] = [
  {
    slug: "spa-francorchamps",
    name: "Spa-Francorchamps",
    available: true,
    kind: "procedural",
    proceduralId: "coastal-sprint",
  },
  {
    slug: "shanghai-international-circuit",
    name: "Shanghai International Circuit",
    available: true,
    kind: "procedural",
    proceduralId: "mountain-hairpin",
  },
  {
    slug: "gt3-gp",
    name: "Test Track",
    available: true,
    kind: "procedural",
    proceduralId: "gt3-gp",
  },
];

export const DEFAULT_TRACK = TRACKS_CATALOG[2];

export function getTrackBySlug(slug?: string | null): TrackDefinition {
  if (!slug) return DEFAULT_TRACK;
  const normalized = slug.toLowerCase();
  return (
    TRACKS_CATALOG.find(
      (t) => t.slug.toLowerCase() === normalized && t.available,
    ) ?? DEFAULT_TRACK
  );
}
