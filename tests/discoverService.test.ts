import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SEED_PROFILES } from "@/data/seedProfiles";
import { createIsolatedDb } from "@/lib/db";
import { getFeed, getMatches, recordSwipe } from "@/lib/discoverService";

describe("discoverService", () => {
  it("seeds at least 30 profiles with some pre-existing incoming likes", () => {
    expect(SEED_PROFILES.length).toBeGreaterThanOrEqual(30);
    const incomingLikes = SEED_PROFILES.filter((p) => p.likedCurrentUser);
    expect(incomingLikes.length).toBeGreaterThanOrEqual(5);
  });

  it("never leaks likedCurrentUser or incoming likes in getFeed", () => {
    const db = createIsolatedDb(":memory:");
    const feed = getFeed(db);

    expect(feed).toHaveLength(SEED_PROFILES.length);
    for (const profile of feed) {
      expect(profile).not.toHaveProperty("likedCurrentUser");
      expect(profile).not.toHaveProperty("liked_current_user");
      expect(Object.keys(profile).sort()).toEqual([
        "age",
        "bio",
        "id",
        "interests",
        "location",
        "name",
        "photoUrl",
      ]);
    }
  });

  it("excludes swiped profiles from future feed queries and never brings them back", () => {
    const db = createIsolatedDb(":memory:");
    const first = SEED_PROFILES[0];
    const second = SEED_PROFILES[1];

    recordSwipe(first.id, "pass", db);
    recordSwipe(second.id, "like", db);

    const remainingIds = new Set(getFeed(db).map((p) => p.id));
    expect(remainingIds.has(first.id)).toBe(false);
    expect(remainingIds.has(second.id)).toBe(false);
    expect(remainingIds.size).toBe(SEED_PROFILES.length - 2);
  });

  it("creates a match only when both users like each other", () => {
    const db = createIsolatedDb(":memory:");
    const mutualCandidate = SEED_PROFILES.find((p) => p.likedCurrentUser)!;
    const oneWayCandidate = SEED_PROFILES.find((p) => !p.likedCurrentUser)!;

    // Passing on someone who liked the user must NOT create a match
    const passResult = recordSwipe(mutualCandidate.id, "pass", db);
    expect(passResult.matched).toBe(false);
    expect(passResult.match).toBeUndefined();
    expect(getMatches(db)).toHaveLength(0);

    // Liking someone who has not liked the user must NOT create a match
    const oneWayLike = recordSwipe(oneWayCandidate.id, "like", db);
    expect(oneWayLike.matched).toBe(false);
    expect(oneWayLike.match).toBeUndefined();
    expect(getMatches(db)).toHaveLength(0);

    // Liking another profile that liked the user MUST create a mutual match
    const secondMutual = SEED_PROFILES.filter((p) => p.likedCurrentUser)[1];
    const mutualResult = recordSwipe(secondMutual.id, "like", db);
    expect(mutualResult.matched).toBe(true);
    expect(mutualResult.alreadySwiped).toBe(false);
    expect(mutualResult.match?.profile.id).toBe(secondMutual.id);
    expect(mutualResult.match?.profile).not.toHaveProperty("likedCurrentUser");

    const matches = getMatches(db);
    expect(matches).toHaveLength(1);
    expect(matches[0].profile.id).toBe(secondMutual.id);
  });

  it("treats duplicate swipes idempotently without duplicating matches", () => {
    const db = createIsolatedDb(":memory:");
    const mutualCandidate = SEED_PROFILES.find((p) => p.likedCurrentUser)!;

    const first = recordSwipe(mutualCandidate.id, "like", db);
    const duplicate = recordSwipe(mutualCandidate.id, "like", db);

    expect(first.alreadySwiped).toBe(false);
    expect(first.matched).toBe(true);
    expect(duplicate.alreadySwiped).toBe(true);
    expect(duplicate.matched).toBe(true);
    expect(getMatches(db)).toHaveLength(1);
  });

  it("persists swipes and matches across database re-opens (page reloads)", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "coy-discover-test-"));
    const dbPath = path.join(tmpDir, "coy.db");

    try {
      const mutual = SEED_PROFILES.find((p) => p.likedCurrentUser)!;
      const nonMutual = SEED_PROFILES.find((p) => !p.likedCurrentUser)!;

      const db1 = createIsolatedDb(dbPath);
      recordSwipe(mutual.id, "like", db1);
      recordSwipe(nonMutual.id, "pass", db1);
      db1.close();

      const db2 = createIsolatedDb(dbPath);
      const feedAfterReload = getFeed(db2);
      const matchesAfterReload = getMatches(db2);
      db2.close();

      expect(feedAfterReload.some((p) => p.id === mutual.id)).toBe(false);
      expect(feedAfterReload.some((p) => p.id === nonMutual.id)).toBe(false);
      expect(feedAfterReload).toHaveLength(SEED_PROFILES.length - 2);
      expect(matchesAfterReload).toHaveLength(1);
      expect(matchesAfterReload[0].profile.id).toBe(mutual.id);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("throws on unknown profileId or invalid swipe direction", () => {
    const db = createIsolatedDb(":memory:");
    expect(() => recordSwipe("does-not-exist", "like", db)).toThrow(
      /Profile not found/
    );
    expect(() =>
      recordSwipe(SEED_PROFILES[0].id, "superlike" as "like", db)
    ).toThrow(/Invalid swipe direction/);
  });
});
