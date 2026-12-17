import GameCanvas from "@/components/sections/Game/GameCanvas";
import { getTrackBySlug } from "@/lib/tracks";

interface PlayTrackPageProps {
  params: Promise<{ trackSlug: string }>;
}

export default async function PlayTrackPage({ params }: PlayTrackPageProps) {
  const { trackSlug } = await params;
  const track = getTrackBySlug(trackSlug);

  return <GameCanvas trackSlug={track.slug} />;
}