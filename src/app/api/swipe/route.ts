import { NextRequest, NextResponse } from "next/server";
import { recordSwipe } from "@/lib/discoverService";
import type { SwipeDirection } from "@/lib/types";

export const dynamic = "force-dynamic";

interface SwipeRequestBody {
  profileId?: unknown;
  direction?: unknown;
}

export async function POST(request: NextRequest) {
  let body: SwipeRequestBody;
  try {
    body = (await request.json()) as SwipeRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { profileId, direction } = body;

  if (typeof profileId !== "string" || profileId.trim().length === 0) {
    return NextResponse.json(
      { error: "profileId must be a non-empty string." },
      { status: 400 }
    );
  }

  if (direction !== "like" && direction !== "pass") {
    return NextResponse.json(
      { error: "direction must be 'like' or 'pass'." },
      { status: 400 }
    );
  }

  try {
    const result = recordSwipe(profileId.trim(), direction as SwipeDirection);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Swipe failed.";
    if (message.startsWith("Profile not found:")) {
      return NextResponse.json({ error: message }, { status: 404 });
    }
    console.error("POST /api/swipe failed:", error);
    return NextResponse.json(
      { error: "Failed to record swipe." },
      { status: 500 }
    );
  }
}
