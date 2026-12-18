import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { hashPassword } from "@/lib/auth/crypto";
import { createInitialDemoData, type DemoDatabaseState } from "@/supabase/seed/demo-data";

function getDataDir(): string {
  return process.env.VERCEL
    ? path.join(os.tmpdir(), "examease-data")
    : path.join(process.cwd(), ".examease-data");
}

function getDbFile(): string {
  return path.join(getDataDir(), "db.json");
}

let writeChain: Promise<unknown> = Promise.resolve();
let memoryCache: { mtimeMs: number; state: DemoDatabaseState } | null = null;

function persistAtomic(state: DemoDatabaseState): number {
  const dataDir = getDataDir();
  const dbFile = getDbFile();
  try {
    if (!existsSync(dataDir)) {
      mkdirSync(dataDir, { recursive: true });
    }
    const tempFile = `${dbFile}.${process.pid}.${Date.now()}.tmp`;
    writeFileSync(tempFile, JSON.stringify(state, null, 2), "utf8");
    renameSync(tempFile, dbFile);
    return statSync(dbFile).mtimeMs;
  } catch {
    // Graceful in-memory fallback for strictly read-only serverless runtimes
    return Date.now();
  }
}

function ensureInitialized(): DemoDatabaseState {
  const dbFile = getDbFile();
  try {
    if (existsSync(dbFile)) {
      const mtimeMs = statSync(dbFile).mtimeMs;
      if (memoryCache && memoryCache.mtimeMs === mtimeMs) {
        return memoryCache.state;
      }
      const raw = readFileSync(dbFile, "utf8");
      const parsed = JSON.parse(raw) as DemoDatabaseState;
      if (parsed && Array.isArray(parsed.questions) && Array.isArray(parsed.profiles)) {
        memoryCache = { mtimeMs, state: parsed };
        return parsed;
      }
    }
  } catch {
    // Fall through to memory cache or fresh seed
  }

  if (memoryCache) return memoryCache.state;

  const seeded = createInitialDemoData(hashPassword);
  const mtimeMs = persistAtomic(seeded);
  memoryCache = { mtimeMs, state: seeded };
  return seeded;
}

export function readDemoDb(): DemoDatabaseState {
  return ensureInitialized();
}

export function mutateDemoDb<T>(mutator: (db: DemoDatabaseState) => T): Promise<T> {
  const run = writeChain.then(() => {
    // Refresh from disk if file exists so cross-route workers stay synchronized
    if (existsSync(getDbFile())) {
      memoryCache = null;
    }
    const db = ensureInitialized();
    const result = mutator(db);
    const mtimeMs = persistAtomic(db);
    memoryCache = { mtimeMs, state: db };
    return result;
  });
  writeChain = run.catch(() => undefined);
  return run;
}

export function resetDemoDbForTesting(): void {
  const seeded = createInitialDemoData(hashPassword);
  const mtimeMs = persistAtomic(seeded);
  memoryCache = { mtimeMs, state: seeded };
}
