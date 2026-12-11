import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useTelegramAction } from "@/components/use-telegram-action";
import { Page } from "@/components/layout/page";
import { DAYS, type Work } from "@/game/curriculum";
import { currentDay } from "@/game/engine";
import { haptic } from "@/lib/telegram";
import { useNexus } from "@/stores/nexus";

export function AcademyPage() {
  const data = useNexus();
  const dayNumber = currentDay(data);
  const today = DAYS.find((item) => item.day === dayNumber);
  const open = Boolean(data.started && today && !data.sealedDays.includes(today.day));
  const [locked, setLocked] = useState(false);

  useTelegramAction(open && !locked ? `Закрыть день ${today?.day ?? ""}`.trim() : null, () => {
    if (!open || locked) return;
    setLocked(true);
    haptic("success");
    data.seal();
    window.setTimeout(() => setLocked(false), 700);
  });

  return (
    <Page
      index="Академия"
      title="Двадцать тем"
      lede="Каждый пункт — действие по порядку. Делай файл сам. Внизу написано, какой вывод должен получиться."
    >
      {!data.started ? (
        <p className="text-sm text-muted">Сначала проверка на обзоре. Оттуда кампания и стартует.</p>
      ) : today ? (
        <section className="rounded-xl border border-primary bg-surface p-4">
          <p className="text-xs text-primary">Сейчас · день {today.day} · {today.chapter}</p>
          <h2 className="mt-1 font-display text-2xl font-medium">{today.title}</h2>
          <p className="mt-2 text-sm text-fg">{today.master}</p>
          <div className="mt-5 grid gap-6">
            <Brief label="Код" work={today.code} />
            <Brief label="Английский" work={today.english} />
          </div>
          <div className="mt-4">
            <Button
              variant="primary"
              disabled={!open || locked}
              onClick={() => {
                if (!open || locked) return;
                setLocked(true);
                haptic("success");
                data.seal();
                window.setTimeout(() => setLocked(false), 700);
              }}
            >
              {open ? `Закрыть день ${today.day}` : "День закрыт"}
            </Button>
            <p className="mt-2 text-xs text-subtle">Тема разобрана, когда ты так решил. Опыт с заданий при этом не пропадёт.</p>
          </div>
        </section>
      ) : (
        <p className="text-sm text-muted">Все двадцать дней закрыты.</p>
      )}

      <ol className="mt-8">
        {DAYS.map((plan) => {
          const sealed = data.sealedDays.includes(plan.day);
          const now = plan.day === dayNumber;
          return (
            <li key={plan.day} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-3 border-t border-line py-4">
              <p className={`font-display text-lg tabular-nums ${now ? "text-primary" : "text-subtle"}`}>{plan.day}</p>
              <div>
                <p className="text-xs text-subtle">
                  {plan.chapter}
                  {sealed ? " · закрыт" : now ? " · сегодня" : ""}
                </p>
                <h3 className="text-base font-medium">{plan.title}</h3>
                <p className="mt-1 text-sm text-muted">{plan.master}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Page>
  );
}

function Brief({ label, work }: { label: string; work: Work }) {
  return (
    <section>
      <h3 className="text-sm font-medium text-fg">{label}</h3>
      <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-muted">
        {work.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="mt-3 text-sm text-fg">Готово, когда: {work.done}</p>
    </section>
  );
}
