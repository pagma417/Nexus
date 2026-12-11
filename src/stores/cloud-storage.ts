import type { StateStorage } from "zustand/middleware";
import {
  cloudGetItems,
  cloudRemoveItems,
  cloudSetItem,
  telegramCloud,
  type TelegramCloudStorage,
  type TelegramWebApp,
} from "../lib/telegram.ts";

// Telegram CloudStorage keeps values up to 4096 chars, so the persisted JSON is split into chunks.
const CHUNK_SIZE = 4000;
// 1024 keys per user is the hard limit; stay far below it.
const MAX_CHUNKS = 200;
const WRITE_DELAY_MS = 1000;

type Meta = { savedAt: number; chunks: number };
// pending: cloud state not checked yet, local writes are not timestamped so a newer cloud copy can win.
type Phase = "pending" | "cloud" | "local";

let phase: Phase = "pending";
let cloud: TelegramCloudStorage | null = null;
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const dirtyBeforeSync = new Set<string>();
const knownChunks = new Map<string, number>();
let flushOnHideBound = false;

const savedAtKey = (name: string) => `${name}:savedAt`;
const metaKey = (name: string) => `${name}_meta`;
const chunkKey = (name: string, index: number) => `${name}_${index}`;
const chunkKeys = (name: string, from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from) }, (_, offset) => chunkKey(name, from + offset));

function readSavedAt(name: string) {
  const value = Number(window.localStorage.getItem(savedAtKey(name)));
  return Number.isFinite(value) ? value : 0;
}

function writeLocal(name: string, value: string, savedAt: number | null) {
  try {
    window.localStorage.setItem(name, value);
    if (savedAt !== null) window.localStorage.setItem(savedAtKey(name), String(savedAt));
  } catch (error) {
    console.error("[nexus] localStorage write failed", error);
  }
}

function parseMeta(raw: string | undefined): Meta | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (value && typeof value === "object") {
      const { savedAt, chunks } = value as Partial<Meta>;
      if (typeof savedAt === "number" && Number.isInteger(chunks) && chunks! > 0 && chunks! <= MAX_CHUNKS) {
        return { savedAt, chunks: chunks! };
      }
    }
    console.warn("[nexus] cloud meta has an unexpected shape, ignoring it");
  } catch (error) {
    console.warn("[nexus] cloud meta is not JSON, ignoring it", error);
  }
  return null;
}

async function pushToCloud(name: string) {
  const storage = cloud;
  if (!storage) return;
  const value = window.localStorage.getItem(name);
  if (value === null) return;
  const parts: string[] = [];
  for (let start = 0; start < value.length; start += CHUNK_SIZE) parts.push(value.slice(start, start + CHUNK_SIZE));
  if (parts.length === 0) parts.push("");
  if (parts.length > MAX_CHUNKS) {
    console.error(`[nexus] progress is too large for CloudStorage (${value.length} chars), kept locally only`);
    return;
  }
  await Promise.all(parts.map((part, index) => cloudSetItem(storage, chunkKey(name, index), part)));
  // Meta goes last: a reader never sees a chunk count that points past the written chunks.
  await cloudSetItem(storage, metaKey(name), JSON.stringify({ savedAt: readSavedAt(name), chunks: parts.length }));
  const previous = knownChunks.get(name) ?? 0;
  knownChunks.set(name, parts.length);
  if (previous > parts.length) await cloudRemoveItems(storage, chunkKeys(name, parts.length, previous));
}

function flush(name: string) {
  const timer = timers.get(name);
  if (timer) clearTimeout(timer);
  timers.delete(name);
  pushToCloud(name).catch((error: unknown) => console.error("[nexus] cloud save failed, progress is kept locally", error));
}

function scheduleCloudWrite(name: string) {
  if (phase !== "cloud") return;
  const timer = timers.get(name);
  if (timer) clearTimeout(timer);
  timers.set(
    name,
    setTimeout(() => flush(name), WRITE_DELAY_MS),
  );
}

function bindFlushOnHide() {
  if (flushOnHideBound) return;
  flushOnHideBound = true;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden") return;
    for (const name of [...timers.keys()]) flush(name);
  });
}

function settleDirty(next: Phase) {
  phase = next;
  const now = Date.now();
  for (const name of dirtyBeforeSync) {
    if (window.localStorage.getItem(name) !== null) window.localStorage.setItem(savedAtKey(name), String(now));
    scheduleCloudWrite(name);
  }
  dirtyBeforeSync.clear();
}

/** localStorage is the synchronous cache; Telegram CloudStorage mirrors it once syncWithCloud has run. */
export const campaignStorage: StateStorage = {
  getItem: (name) => window.localStorage.getItem(name),
  setItem: (name, value) => {
    if (phase === "pending") {
      writeLocal(name, value, null);
      dirtyBeforeSync.add(name);
      return;
    }
    writeLocal(name, value, Date.now());
    scheduleCloudWrite(name);
  },
  removeItem: (name) => {
    window.localStorage.removeItem(name);
    window.localStorage.removeItem(savedAtKey(name));
    const storage = cloud;
    if (!storage) return;
    const keys = [metaKey(name), ...chunkKeys(name, 0, knownChunks.get(name) ?? 0)];
    knownChunks.delete(name);
    cloudRemoveItems(storage, keys).catch((error: unknown) => console.error("[nexus] cloud remove failed", error));
  },
};

/**
 * Compares the cloud copy with the local one: a newer cloud copy replaces local data and
 * triggers `rehydrate`; a newer local copy is uploaded. Never throws.
 */
export async function syncWithCloud(app: TelegramWebApp | null, name: string, rehydrate: () => Promise<void> | void) {
  if (phase !== "pending") return;
  const storage = telegramCloud(app);
  if (!storage) {
    settleDirty("local");
    return;
  }
  let meta: Meta | null;
  try {
    meta = parseMeta((await cloudGetItems(storage, [metaKey(name)]))[metaKey(name)]);
  } catch (error) {
    console.error("[nexus] cloud read failed, using local progress only", error);
    settleDirty("local");
    return;
  }
  cloud = storage;
  bindFlushOnHide();
  if (meta) knownChunks.set(name, meta.chunks);

  if (meta && meta.savedAt > readSavedAt(name)) {
    try {
      const keys = chunkKeys(name, 0, meta.chunks);
      const values = await cloudGetItems(storage, keys);
      const value = keys.map((key) => values[key] ?? "").join("");
      JSON.parse(value);
      writeLocal(name, value, meta.savedAt);
      dirtyBeforeSync.delete(name);
      phase = "cloud";
      await rehydrate();
      settleDirty("cloud");
      return;
    } catch (error) {
      console.warn("[nexus] cloud copy unreadable, local progress will overwrite it", error);
      dirtyBeforeSync.add(name);
    }
    settleDirty("cloud");
    return;
  }
  settleDirty("cloud");
  if (window.localStorage.getItem(name) !== null && readSavedAt(name) > (meta?.savedAt ?? 0)) scheduleCloudWrite(name);
}
