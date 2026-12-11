import assert from "node:assert/strict";
import test from "node:test";

type Handler = () => void;
const listeners: Handler[] = [];
const local = new Map<string, string>();

Object.assign(globalThis, {
  window: {
    localStorage: {
      getItem: (key: string) => local.get(key) ?? null,
      setItem: (key: string, value: string) => void local.set(key, String(value)),
      removeItem: (key: string) => void local.delete(key),
    },
  },
  document: {
    visibilityState: "visible",
    addEventListener: (_type: string, handler: Handler) => void listeners.push(handler),
  },
});

function fakeApp(cloudData: Map<string, string>, failReads = false) {
  return {
    initData: "query_id=1",
    isVersionAtLeast: (version: string) => Number(version) <= 7,
    CloudStorage: {
      getItems: (keys: string[], cb: (error: unknown, values?: Record<string, string>) => void) => {
        if (failReads) return cb("STORAGE_KEY_CLOUD_FAILED");
        cb(null, Object.fromEntries(keys.map((key) => [key, cloudData.get(key) ?? ""])));
      },
      setItem: (key: string, value: string, cb?: (error: unknown, stored?: boolean) => void) => {
        cloudData.set(key, value);
        cb?.(null, true);
      },
      removeItems: (keys: string[], cb?: (error: unknown, removed?: boolean) => void) => {
        for (const key of keys) cloudData.delete(key);
        cb?.(null, true);
      },
    },
  };
}

async function freshModule(tag: string) {
  local.clear();
  listeners.length = 0;
  return import(`./cloud-storage.ts?${tag}`) as Promise<typeof import("./cloud-storage.ts")>;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

test("newer cloud copy replaces local progress and rehydrates", async () => {
  const mod = await freshModule("cloud-newer");
  local.set("k", '{"state":{"xp":1}}');
  local.set("k:savedAt", "100");
  const cloud = new Map([
    ["k_meta", JSON.stringify({ savedAt: 200, chunks: 2 })],
    ["k_0", '{"state":'],
    ["k_1", '{"xp":9}}'],
  ]);
  let rehydrated = 0;
  await mod.syncWithCloud(fakeApp(cloud) as never, "k", () => void rehydrated++);
  assert.equal(local.get("k"), '{"state":{"xp":9}}');
  assert.equal(local.get("k:savedAt"), "200");
  assert.equal(rehydrated, 1);
});

test("newer local progress is uploaded in chunks with meta written last", async () => {
  const mod = await freshModule("local-newer");
  const big = JSON.stringify({ state: { note: "x".repeat(5000) } });
  local.set("k", big);
  local.set("k:savedAt", "300");
  const cloud = new Map([["k_meta", JSON.stringify({ savedAt: 100, chunks: 3 })]]);
  await mod.syncWithCloud(fakeApp(cloud) as never, "k", () => assert.fail("must not rehydrate"));
  (globalThis.document as { visibilityState: string }).visibilityState = "hidden";
  for (const handler of listeners) handler();
  (globalThis.document as { visibilityState: string }).visibilityState = "visible";
  await settle();
  await settle();
  assert.deepEqual(JSON.parse(cloud.get("k_meta")!), { savedAt: 300, chunks: 2 });
  assert.equal((cloud.get("k_0") ?? "") + (cloud.get("k_1") ?? ""), big);
  assert.ok(cloud.get("k_0")!.length <= 4096);
  assert.equal(cloud.has("k_2"), false, "stale chunk removed");
});

test("outside Telegram writes stay local and get a timestamp", async () => {
  const mod = await freshModule("no-telegram");
  await mod.syncWithCloud(null, "k", () => assert.fail("must not rehydrate"));
  mod.campaignStorage.setItem("k", "{}");
  assert.equal(local.get("k"), "{}");
  assert.ok(Number(local.get("k:savedAt")) > 0);
});

test("cloud read error falls back to local without throwing", async () => {
  const mod = await freshModule("cloud-error");
  local.set("k", "{}");
  await mod.syncWithCloud(fakeApp(new Map(), true) as never, "k", () => assert.fail("must not rehydrate"));
  mod.campaignStorage.setItem("k", '{"a":1}');
  assert.equal(local.get("k"), '{"a":1}');
});

test("writes before the sync are not timestamped, so a newer cloud copy still wins", async () => {
  const mod = await freshModule("pending");
  mod.campaignStorage.setItem("k", '{"early":true}');
  assert.equal(local.has("k:savedAt"), false);
  const cloud = new Map([
    ["k_meta", JSON.stringify({ savedAt: 50, chunks: 1 })],
    ["k_0", '{"cloud":true}'],
  ]);
  await mod.syncWithCloud(fakeApp(cloud) as never, "k", () => undefined);
  assert.equal(local.get("k"), '{"cloud":true}');
});
