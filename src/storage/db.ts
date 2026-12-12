import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { GameRecord } from '../engine/types.ts';
import { gameRecordSchema } from './schemas.ts';

interface FiveCrownsDB extends DBSchema {
  games: {
    key: string;
    value: GameRecord;
    indexes: { 'by-updated': number; 'by-status': string };
  };
  meta: {
    key: string;
    value: string | null;
  };
}

const DB_NAME = 'five-crowns-scorekeeper-db';
const DB_VERSION = 1;
const ACTIVE_GAME_KEY = 'activeGameId';

let dbPromise: Promise<IDBPDatabase<FiveCrownsDB>> | null = null;

function getDB(): Promise<IDBPDatabase<FiveCrownsDB>> {
  if (!dbPromise) {
    dbPromise = openDB<FiveCrownsDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('games')) {
          const store = db.createObjectStore('games', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
          store.createIndex('by-status', 'status');
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta');
        }
      },
    });
  }
  return dbPromise;
}

function normalizeParsedGame(raw: unknown): GameRecord | null {
  const parsed = gameRecordSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }
  // Convert string keys in rounds back to numeric keys cleanly
  const rounds: GameRecord['rounds'] = {};
  for (const [k, v] of Object.entries(parsed.data.rounds)) {
    const numKey = Number(k);
    if (!Number.isNaN(numKey)) {
      rounds[numKey] = v;
    }
  }
  return {
    ...parsed.data,
    rounds,
  };
}

export async function saveGame(game: GameRecord): Promise<void> {
  const db = await getDB();
  await db.put('games', game);
}

export async function getGameById(id: string): Promise<GameRecord | null> {
  const db = await getDB();
  const raw = await db.get('games', id);
  if (!raw) return null;
  return normalizeParsedGame(raw);
}

export async function listAllGames(): Promise<GameRecord[]> {
  const db = await getDB();
  const rawList = await db.getAllFromIndex('games', 'by-updated');
  const games: GameRecord[] = [];
  for (const item of rawList) {
    const validated = normalizeParsedGame(item);
    if (validated) {
      games.push(validated);
    }
  }
  // Most recently updated first
  return games.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteGame(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('games', id);
  const activeId = await getActiveGameId();
  if (activeId === id) {
    await setActiveGameId(null);
  }
}

export async function setActiveGameId(id: string | null): Promise<void> {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_GAME_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_GAME_KEY);
    }
  } catch {
    // Ignore localStorage quota/privacy errors
  }

  const db = await getDB();
  await db.put('meta', id, ACTIVE_GAME_KEY);
}

export async function getActiveGameId(): Promise<string | null> {
  try {
    const db = await getDB();
    const id = await db.get('meta', ACTIVE_GAME_KEY);
    if (typeof id === 'string') return id;
  } catch {
    // Fall back to localStorage
  }

  try {
    return localStorage.getItem(ACTIVE_GAME_KEY);
  } catch {
    return null;
  }
}
