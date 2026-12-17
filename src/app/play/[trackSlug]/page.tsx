import GameCanvas from "@/components/game/GameCanvas";
import { getTrackBySlug } from "@/services/tracksCatalog";

interface PlayTrackPageProps {
  params: Promise<{ trackSlug: string }>;
}

export default async function PlayTrackPage({ params }: PlayTrackPageProps) {
  const { trackSlug } = await params;
  const track = getTrackBySlug(trackSlug);

  return <GameCanvas trackSlug={track.slug} />;
}