import assert from "node:assert/strict";
import test from "node:test";
import { applyTelegramTheme, supportsVersion, telegramCloud, type TelegramWebApp } from "./telegram.ts";

const props = new Map<string, string>();
const root = {
  style: {
    colorScheme: "",
    setProperty: (key: string, value: string) => void props.set(key, value),
    removeProperty: (key: string) => void props.delete(key),
  },
  dataset: {} as Record<string, string>,
};
Object.assign(globalThis, { document: { documentElement: root } });

const app = (extra: Partial<TelegramWebApp>) =>
  ({ initData: "query_id=1", isVersionAtLeast: (v: string) => Number(v) <= 7, ...extra }) as TelegramWebApp;

test("theme params map to CSS variables with fallbacks and validation", () => {
  props.set("--color-danger", "#000000");
  applyTelegramTheme(
    app({
      colorScheme: "light",
      themeParams: { bg_color: "#ffffff", text_color: "#111111", secondary_bg_color: "#f0f0f0", button_color: "#2481cc", hint_color: "nope" },
    }),
  );
  assert.equal(props.get("--color-bg"), "#ffffff");
  assert.equal(props.get("--color-surface"), "#f0f0f0", "falls back to secondary_bg_color");
  assert.equal(props.get("--color-primary"), "#2481cc");
  assert.equal(props.has("--color-subtle"), false, "invalid colors are ignored");
  assert.equal(props.has("--color-danger"), false, "missing keys restore the CSS fallback");
  assert.equal(root.style.colorScheme, "light");
  assert.equal(root.dataset.tgTheme, "1");
});

test("version guards", () => {
  assert.equal(supportsVersion(app({}), "6.9"), true);
  assert.equal(supportsVersion(app({}), "8.0"), false);
  assert.equal(supportsVersion({ initData: "x" } as TelegramWebApp, "6.1"), false, "old clients without isVersionAtLeast");
  assert.equal(telegramCloud(app({ initData: "" })), null, "no cloud outside Telegram");
});
