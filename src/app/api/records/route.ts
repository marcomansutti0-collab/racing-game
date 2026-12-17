import { NextResponse } from "next/server";
import { RecordsRepo } from "@/services/repos/RecordsRepo";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const trackSlug = searchParams.get("track") ?? undefined;
    const records = await RecordsRepo.getAllLapRecords(trackSlug);
    return NextResponse.json(records);
  } catch (error) {
    console.error('Error reading "bestLapTimeRecords.json":', error);
    return NextResponse.json(
      { error: "Unable to read records" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { bestLapMs, playerName, trackSlug, trackName } = body;

    if (typeof bestLapMs !== "number" || bestLapMs <= 0) {
      return NextResponse.json({ error: "Invalid lap time" }, { status: 400 });
    }

    const saved = await RecordsRepo.addLapTime(bestLapMs, playerName, {
      trackSlug,
      trackName,
    });
    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    console.error('Error saving "bestLapTimeRecords.json":', error);
    return NextResponse.json(
      { error: "Unable to save record" },
      { status: 500 },
    );
  }
}
