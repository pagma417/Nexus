export type TelegramUser = {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
};

type TelegramButton = {
  setText: (text: string) => void;
  show: () => void;
  hide: () => void;
  enable: () => void;
  disable: () => void;
  onClick: (cb: () => void) => void;
  offClick: (cb: () => void) => void;
};

type CloudStorageCallback<T> = (error: unknown, result?: T) => void;

/** Bot API 6.9+. Keys: 1-128 chars of A-Z a-z 0-9 _ -; values: up to 4096 chars; up to 1024 keys per user. */
export type TelegramCloudStorage = {
  setItem: (key: string, value: string, callback?: CloudStorageCallback<boolean>) => void;
  getItems: (keys: string[], callback: CloudStorageCallback<Record<string, string>>) => void;
  removeItems: (keys: string[], callback?: CloudStorageCallback<boolean>) => void;
};

export type TelegramThemeParams = Partial<
  Record<
    | "bg_color"
    | "text_color"
    | "hint_color"
    | "link_color"
    | "button_color"
    | "button_text_color"
    | "secondary_bg_color"
    | "header_bg_color"
    | "accent_text_color"
    | "section_bg_color"
    | "subtitle_text_color"
    | "destructive_text_color",
    string
  >
>;

/** Bot API 6.1+. */
type TelegramBackButton = {
  show: () => void;
  hide: () => void;
  onClick: (cb: () => void) => void;
  offClick: (cb: () => void) => void;
};

export type TelegramWebApp = {
  initData: string;
  version?: string;
  isVersionAtLeast?: (version: string) => boolean;
  CloudStorage?: TelegramCloudStorage;
  initDataUnsafe?: { user?: TelegramUser };
  themeParams?: TelegramThemeParams;
  colorScheme?: "light" | "dark";
  onEvent?: (event: "themeChanged", handler: () => void) => void;
  ready: () => void;
  expand: () => void;
  disableVerticalSwipes?: () => void;
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  openTelegramLink?: (url: string) => void;
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "heavy") => void;
    notificationOccurred: (type: "error" | "success" | "warning") => void;
  };
  MainButton: TelegramButton;
  BackButton?: TelegramBackButton;
};

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

const SCRIPT = "https://telegram.org/js/telegram-web-app.js";

export function telegramUserName(user: TelegramUser) {
  return [user.first_name, user.last_name].filter(Boolean).join(" ").slice(0, 32);
}

export function ensureTelegram(): Promise<TelegramWebApp | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.Telegram?.WebApp) return Promise.resolve(window.Telegram.WebApp);
  return new Promise((resolve) => {
    const finish = () => resolve(window.Telegram?.WebApp ?? null);
    const found = document.querySelector<HTMLScriptElement>("script[data-telegram-web-app]");
    if (found) {
      found.addEventListener("load", finish, { once: true });
      found.addEventListener("error", () => resolve(null), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.dataset.telegramWebApp = "1";
    script.onload = finish;
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

export function insideTelegram(app: TelegramWebApp | null) {
  return Boolean(app && app.initData.length > 0);
}

export function supportsVersion(app: TelegramWebApp, version: string) {
  return typeof app.isVersionAtLeast === "function" && app.isVersionAtLeast(version);
}

/** CloudStorage of the current user, or null outside Telegram / on clients older than Bot API 6.9. */
export function telegramCloud(app: TelegramWebApp | null): TelegramCloudStorage | null {
  if (!app || !insideTelegram(app) || !supportsVersion(app, "6.9") || !app.CloudStorage) return null;
  return app.CloudStorage;
}

function cloudError(action: string, error: unknown) {
  return new Error(`CloudStorage.${action} failed: ${error instanceof Error ? error.message : String(error)}`);
}

export function cloudGetItems(cloud: TelegramCloudStorage, keys: string[]) {
  return new Promise<Record<string, string>>((resolve, reject) => {
    cloud.getItems(keys, (error, values) => {
      if (error) reject(cloudError("getItems", error));
      else resolve(values ?? {});
    });
  });
}

export function cloudSetItem(cloud: TelegramCloudStorage, key: string, value: string) {
  return new Promise<void>((resolve, reject) => {
    cloud.setItem(key, value, (error, stored) => {
      if (error) reject(cloudError("setItem", error));
      else if (stored === false) reject(cloudError("setItem", `value for ${key} was not stored`));
      else resolve();
    });
  });
}

export function cloudRemoveItems(cloud: TelegramCloudStorage, keys: string[]) {
  return new Promise<void>((resolve, reject) => {
    cloud.removeItems(keys, (error) => {
      if (error) reject(cloudError("removeItems", error));
      else resolve();
    });
  });
}

export function haptic(kind: "light" | "success") {
  const app = window.Telegram?.WebApp;
  if (!app?.HapticFeedback || !insideTelegram(app)) return;
  if (kind === "light") app.HapticFeedback.impactOccurred("light");
  else app.HapticFeedback.notificationOccurred("success");
}

export async function shareText(text: string) {
  const app = await ensureTelegram();
  if (app && insideTelegram(app) && supportsVersion(app, "6.1") && app.openTelegramLink) {
    app.openTelegramLink(`https://t.me/share/url?text=${encodeURIComponent(text)}`);
    return "telegram" as const;
  }
  if (typeof navigator !== "undefined" && navigator.share) {
    await navigator.share({ text });
    return "share" as const;
  }
  await navigator.clipboard.writeText(text);
  return "copy" as const;
}

// Telegram theme key -> app CSS variable (first present key wins). Missing keys keep the dark palette from styles.css.
const THEME_VARS: [string, (keyof TelegramThemeParams)[]][] = [
  ["--color-bg", ["bg_color"]],
  ["--color-surface", ["section_bg_color", "secondary_bg_color"]],
  ["--color-elevated", ["secondary_bg_color"]],
  ["--color-fg", ["text_color"]],
  ["--color-muted", ["subtitle_text_color", "hint_color"]],
  ["--color-subtle", ["hint_color"]],
  ["--color-primary", ["button_color"]],
  ["--color-primary-strong", ["button_color"]],
  ["--color-on-primary", ["button_text_color"]],
  ["--color-accent", ["accent_text_color", "link_color"]],
  ["--color-danger", ["destructive_text_color"]],
];

const HEX = /^#[0-9a-f]{6}$/i;

export function applyTelegramTheme(app: TelegramWebApp) {
  const root = document.documentElement;
  const params = app.themeParams ?? {};
  for (const [cssVar, keys] of THEME_VARS) {
    const value = keys.map((key) => params[key]).find((color) => color && HEX.test(color));
    if (value) root.style.setProperty(cssVar, value);
    else root.style.removeProperty(cssVar);
  }
  root.style.colorScheme = app.colorScheme ?? "dark";
  root.dataset.tgTheme = params.bg_color ? "1" : "0";
}

export function bootTelegram(app: TelegramWebApp) {
  app.ready();
  app.expand();
  if (!insideTelegram(app)) return;
  document.documentElement.dataset.tg = "1";
  applyTelegramTheme(app);
  app.onEvent?.("themeChanged", () => applyTelegramTheme(app));
  try {
    if (supportsVersion(app, "7.7")) app.disableVerticalSwipes?.();
    if (supportsVersion(app, "6.1")) {
      // Keywords follow the user's theme, including after themeChanged.
      app.setHeaderColor("bg_color");
      app.setBackgroundColor("bg_color");
    }
  } catch (error) {
    console.warn("[nexus] Telegram rejected a chrome color call", error);
  }
}
