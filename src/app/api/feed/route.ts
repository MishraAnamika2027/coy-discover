import { NextResponse } from "next/server";
import { getFeed } from "@/lib/discoverService";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const profiles = getFeed();
    return NextResponse.json({ profiles });
  } catch (error) {
    console.error("GET /api/feed failed:", error);
    return NextResponse.json(
      { error: "Failed to load discovery feed." },
      { status: 500 }
    );
  }
}
