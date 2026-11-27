import type { DatabaseSync } from "node:sqlite";
import { getDb } from "@/lib/db";
import type {
  MatchRecord,
  PublicProfile,
  SwipeDirection,
  SwipeResult,
} from "@/lib/types";

interface ProfileRow {
  id: string;
  name: string;
  age: number;
  photo_url: string;
  bio: string;
  location: string;
  interests_json: string;
  liked_current_user?: number;
}

interface MatchRow extends ProfileRow {
  matched_at: string;
}

/**
 * Projects a database row strictly to public fields.
 * Intentionally omits `liked_current_user` so one-way likes are never leaked.
 */
function toPublicProfile(row: ProfileRow): PublicProfile {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photoUrl: row.photo_url,
    bio: row.bio,
    location: row.location,
    interests: JSON.parse(row.interests_json) as string[],
  };
}

export function getFeed(db: DatabaseSync = getDb()): PublicProfile[] {
  const rows = db
    .prepare(
      `
      SELECT p.id, p.name, p.age, p.photo_url, p.bio, p.location, p.interests_json
      FROM profiles p
      LEFT JOIN swipes s ON s.profile_id = p.id
      WHERE s.profile_id IS NULL
      ORDER BY p.sort_order ASC
    `
    )
    .all() as unknown as ProfileRow[];

  return rows.map(toPublicProfile);
}

export function recordSwipe(
  profileId: string,
  direction: SwipeDirection,
  db: DatabaseSync = getDb()
): SwipeResult {
  if (direction !== "like" && direction !== "pass") {
    throw new Error(`Invalid swipe direction: ${String(direction)}`);
  }

  const profile = db
    .prepare(
      `
      SELECT id, name, age, photo_url, bio, location, interests_json, liked_current_user
      FROM profiles
      WHERE id = ?
    `
    )
    .get(profileId) as unknown as ProfileRow | undefined;

  if (!profile) {
    throw new Error(`Profile not found: ${profileId}`);
  }

  const existingSwipe = db
    .prepare("SELECT direction FROM swipes WHERE profile_id = ?")
    .get(profileId) as { direction: SwipeDirection } | undefined;

  if (existingSwipe) {
    const existingMatch = db
      .prepare("SELECT matched_at FROM matches WHERE profile_id = ?")
      .get(profileId) as { matched_at: string } | undefined;

    return {
      matched: Boolean(existingMatch),
      alreadySwiped: true,
      match: existingMatch
        ? {
            profile: toPublicProfile(profile),
            matchedAt: existingMatch.matched_at,
          }
        : undefined,
    };
  }

  const now = new Date().toISOString();
  const isMutualMatch = direction === "like" && profile.liked_current_user === 1;

  db.exec("BEGIN");
  try {
    db.prepare(
      "INSERT INTO swipes (profile_id, direction, created_at) VALUES (?, ?, ?)"
    ).run(profileId, direction, now);

    if (isMutualMatch) {
      db.prepare(
        "INSERT INTO matches (profile_id, matched_at) VALUES (?, ?)"
      ).run(profileId, now);
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  if (!isMutualMatch) {
    return { matched: false, alreadySwiped: false };
  }

  return {
    matched: true,
    alreadySwiped: false,
    match: {
      profile: toPublicProfile(profile),
      matchedAt: now,
    },
  };
}

export function getMatches(db: DatabaseSync = getDb()): MatchRecord[] {
  const rows = db
    .prepare(
      `
      SELECT p.id, p.name, p.age, p.photo_url, p.bio, p.location, p.interests_json, m.matched_at
      FROM matches m
      INNER JOIN profiles p ON p.id = m.profile_id
      INNER JOIN swipes s ON s.profile_id = m.profile_id
      WHERE s.direction = 'like' AND p.liked_current_user = 1
      ORDER BY m.matched_at DESC
    `
    )
    .all() as unknown as MatchRow[];

  return rows.map((row) => ({
    profile: toPublicProfile(row),
    matchedAt: row.matched_at,
  }));
}
