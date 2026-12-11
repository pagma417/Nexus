import { useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { MOBILE_NAV } from "@/content/shell";
import { bootTelegram, ensureTelegram, insideTelegram, supportsVersion, telegramUserName } from "@/lib/telegram";
import { syncWithCloud } from "@/stores/cloud-storage";
import { CAMPAIGN_STORAGE_KEY, useNexus } from "@/stores/nexus";

// Bottom-tab routes are roots: Telegram shows "Close" there instead of "Back".
const ROOT_PATHS = new Set<string>(MOBILE_NAV.map((item) => item.to));

function useTelegramBackButton() {
  const router = useRouter();
  const isRoot = useRouterState({ select: (state) => ROOT_PATHS.has(state.location.pathname) });

  useEffect(() => {
    let detach: (() => void) | undefined;
    let cancelled = false;
    void ensureTelegram().then((app) => {
      const button = app?.BackButton;
      if (cancelled || !app || !button || !insideTelegram(app) || !supportsVersion(app, "6.1")) return;
      if (isRoot) {
        button.hide();
        return;
      }
      const handler = () => {
        if (router.history.canGoBack()) router.history.back();
        else void router.navigate({ to: "/" });
      };
      button.onClick(handler);
      button.show();
      detach = () => button.offClick(handler);
    });
    return () => {
      cancelled = true;
      detach?.();
    };
  }, [isRoot, router]);
}

export function TelegramFrame() {
  useTelegramBackButton();
  const setName = useNexus((state) => state.setName);
  const booted = useRef(false);

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    void ensureTelegram().then(async (app) => {
      if (app) bootTelegram(app);
      await syncWithCloud(app, CAMPAIGN_STORAGE_KEY, () => useNexus.persist.rehydrate());
      if (!app) return;
      const user = app.initDataUnsafe?.user;
      if (!insideTelegram(app) || !user) return;
      const current = useNexus.getState().name;
      if (!current) setName(telegramUserName(user));
    });
  }, [setName]);

  return null;
}
