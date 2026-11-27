import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import { SEED_PROFILES } from "@/data/seedProfiles";

function getDatabaseSyncConstructor(): typeof DatabaseSyncType {
  const sqliteModule = process.getBuiltinModule?.("node:sqlite") as
    | { DatabaseSync: typeof DatabaseSyncType }
    | undefined;
  if (!sqliteModule?.DatabaseSync) {
    throw new Error("Node built-in node:sqlite is required (Node >= 22).");
  }
  return sqliteModule.DatabaseSync;
}

const DEFAULT_DB_PATH = path.join(process.cwd(), "data", "coy.db");

function initDatabase(dbPath: string): DatabaseSyncType {
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const DatabaseSync = getDatabaseSyncConstructor();
  const db = new DatabaseSync(dbPath);

  if (dbPath !== ":memory:") {
    db.exec("PRAGMA journal_mode = WAL;");
  }
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      photo_url TEXT NOT NULL,
      bio TEXT NOT NULL,
      location TEXT NOT NULL,
      interests_json TEXT NOT NULL,
      liked_current_user INTEGER NOT NULL CHECK (liked_current_user IN (0, 1))
    );

    CREATE TABLE IF NOT EXISTS swipes (
      profile_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
      direction TEXT NOT NULL CHECK (direction IN ('like', 'pass')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS matches (
      profile_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
      matched_at TEXT NOT NULL
    );
  `);

  const countRow = db.prepare("SELECT COUNT(*) as count FROM profiles").get() as {
    count: number;
  };

  if (countRow.count === 0) {
    const insertProfile = db.prepare(`
      INSERT INTO profiles (
        id, sort_order, name, age, photo_url, bio, location, interests_json, liked_current_user
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    db.exec("BEGIN");
    try {
      SEED_PROFILES.forEach((profile, index) => {
        insertProfile.run(
          profile.id,
          index,
          profile.name,
          profile.age,
          profile.photoUrl,
          profile.bio,
          profile.location,
          JSON.stringify(profile.interests),
          profile.likedCurrentUser ? 1 : 0
        );
      });
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  return db;
}

declare global {
  var __coyDbInstance: DatabaseSyncType | undefined;
  var __coyDbPath: string | undefined;
}

export function getDb(customPath?: string): DatabaseSyncType {
  const targetPath = customPath ?? process.env.COY_DB_PATH ?? DEFAULT_DB_PATH;
  if (globalThis.__coyDbInstance && globalThis.__coyDbPath === targetPath) {
    return globalThis.__coyDbInstance;
  }

  const db = initDatabase(targetPath);
  if (!customPath) {
    globalThis.__coyDbInstance = db;
    globalThis.__coyDbPath = targetPath;
  }
  return db;
}

export function createIsolatedDb(dbPath = ":memory:"): DatabaseSyncType {
  return initDatabase(dbPath);
}
