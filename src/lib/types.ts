export type SwipeDirection = "like" | "pass";

export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  location: string;
  interests: string[];
}

/**
 * Server-only profile representation.
 * `likedCurrentUser` must NEVER be exposed on feed responses
 * unless a mutual match occurs.
 */
export interface SeedProfile extends PublicProfile {
  likedCurrentUser: boolean;
}

export interface MatchRecord {
  profile: PublicProfile;
  matchedAt: string;
}

export interface SwipeResult {
  matched: boolean;
  alreadySwiped: boolean;
  match?: MatchRecord;
}
