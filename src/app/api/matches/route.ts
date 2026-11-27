import { NextResponse } from "next/server";
import { getMatches } from "@/lib/discoverService";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const matches = getMatches();
    return NextResponse.json({ matches });
  } catch (error) {
    console.error("GET /api/matches failed:", error);
    return NextResponse.json(
      { error: "Failed to load matches." },
      { status: 500 }
    );
  }
}
