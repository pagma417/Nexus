import { useEffect, useRef } from "react";
import { ensureTelegram, insideTelegram } from "@/lib/telegram";

export function useTelegramAction(label: string | null, onClick: () => void, enabled = true) {
  const click = useRef(onClick);
  click.current = onClick;

  useEffect(() => {
    let buttonOff: (() => void) | undefined;
    let cancelled = false;
    void ensureTelegram().then((app) => {
      if (cancelled || !app || !insideTelegram(app) || !label) return;
      const button = app.MainButton;
      const handler = () => click.current();
      button.setText(label);
      button.onClick(handler);
      if (enabled) button.enable();
      else button.disable();
      button.show();
      buttonOff = () => {
        button.offClick(handler);
        button.hide();
      };
    });
    return () => {
      cancelled = true;
      buttonOff?.();
    };
  }, [enabled, label]);
}
