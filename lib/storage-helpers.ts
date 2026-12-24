import {
  matchConfigSchema,
  persistedGameStateSchema,
  persistedSessionSchema,
} from "@/lib/schemas";
import type {
  MatchConfig,
  PersistedGameState,
  PersistedSession,
} from "@/types/chess";

const KEYS = {
  session: "chessgpt:session:v1",
  matchConfig: "chessgpt:match-config:v1",
  gameState: "chessgpt:game-state:v1",
  threeD: "chessgpt:3d:v1",
  soundMuted: "chessgpt:sound-muted:v1",
} as const;

let storageReady = false;

function hasStorage(): boolean {
  if (typeof window === "undefined") return false;
  if (storageReady) return true;
  try {
    const storage = window.localStorage;
    for (const key of Object.values(KEYS)) {
      const legacyKey = key.replace(/^chessgpt:/, "pluto:");
      const previous = storage.getItem(legacyKey);
      if (previous === null) continue;
      if (storage.getItem(key) === null) storage.setItem(key, previous);
      storage.removeItem(legacyKey);
    }
    storageReady = true;
    return true;
  } catch {
    return false;
  }
}

function readJson<T>(key: string): T | null {
  if (!hasStorage()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing write errors.
  }
}

export function loadPersistedSession(): PersistedSession | null {
  const parsed = persistedSessionSchema.safeParse(readJson(KEYS.session));
  return parsed.success ? parsed.data : null;
}

export function savePersistedSession(session: PersistedSession): void {
  writeJson(KEYS.session, session);
}

export function clearPersistedSession(): void {
  if (!hasStorage()) return;
  window.localStorage.removeItem(KEYS.session);
}

export function loadMatchConfig(): MatchConfig | null {
  const parsed = matchConfigSchema.safeParse(readJson(KEYS.matchConfig));
  return parsed.success ? parsed.data : null;
}

export function saveMatchConfig(config: MatchConfig): void {
  writeJson(KEYS.matchConfig, config);
}

export function clearMatchConfig(): void {
  if (!hasStorage()) return;
  window.localStorage.removeItem(KEYS.matchConfig);
}

export function loadPersistedGameState(): PersistedGameState | null {
  const parsed = persistedGameStateSchema.safeParse(readJson(KEYS.gameState));
  return parsed.success ? parsed.data : null;
}

export function savePersistedGameState(state: PersistedGameState): void {
  writeJson(KEYS.gameState, state);
}

export function clearPersistedGameState(): void {
  if (!hasStorage()) return;
  window.localStorage.removeItem(KEYS.gameState);
}

export function loadBooleanPref(key: "soundMuted" | "threeD", fallback: boolean): boolean {
  if (!hasStorage()) return fallback;
  const raw = window.localStorage.getItem(KEYS[key]);
  if (raw === null) return fallback;
  return raw === "true";
}

export function saveBooleanPref(key: "soundMuted" | "threeD", value: boolean): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(KEYS[key], value ? "true" : "false");
  } catch {
    // Ignore storage errors.
  }
}

export function clearAllMatchStorage(): void {
  clearMatchConfig();
  clearPersistedGameState();
}
