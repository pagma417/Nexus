import { Link } from "@tanstack/react-router";
import { QuestCard } from "@/components/quest-card";
import { Page } from "@/components/layout/page";
import { DAYS, SIDE_QUESTS, type Lane, type QuestDef } from "@/game/curriculum";
import { currentDay } from "@/game/engine";
import { haptic } from "@/lib/telegram";
import { useNexus } from "@/stores/nexus";

const LANES: { id: Lane; title: string }[] = [
  { id: "main", title: "Основные" },
  { id: "side", title: "Побочные" },
  { id: "boss", title: "Испытания" },
];

export function QuestsPage() {
  const data = useNexus();
  const day = currentDay(data);
  const plan = DAYS.find((item) => item.day === day);
  const todays = plan?.quests ?? [];
  const visible = data.started ? [...todays, ...SIDE_QUESTS] : [];

  return (
    <Page
      index="Квесты"
      title={data.started ? `День ${day}${plan ? ` · ${plan.title}` : ""}` : "Ещё не начато"}
      lede="Это темы, не экзамен с нейросетью. Ищешь, делаешь, сам отмечаешь шаги. «Засчитать» даёт опыт один раз. Код за тебя никто не читает."
    >
      {!data.started ? (
        <p className="text-sm text-muted">
          Сначала <Link to="/" className="text-primary">проверка на обзоре</Link>.
        </p>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {LANES.map((lane) => {
            const items = visible.filter((quest) => quest.lane === lane.id);
            const claimed = items.filter((quest) => data.quests[quest.id]?.claimed).length;
            return (
              <section key={lane.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-lg font-semibold">{lane.title}</h2>
                  {items.length > 0 ? (
                    <p className="text-xs tabular-nums text-subtle">
                      {claimed} из {items.length} засчитано
                    </p>
                  ) : null}
                </div>
                {items.length === 0 ? (
                  <p className="mt-3 rounded-[22px] border border-line bg-surface p-4 text-sm text-subtle">В этом дне таких нет.</p>
                ) : (
                  <div className="mt-3 grid gap-3">
                    {items.map((quest) => (
                      <QuestRow key={quest.id} quest={quest} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
      {data.started ? (
        <p className="mt-8 text-sm text-subtle">
          План всех дней — в <Link to="/academy" className="text-primary">академии</Link>.
        </p>
      ) : null}
    </Page>
  );
}

function QuestRow({ quest }: { quest: QuestDef }) {
  const progress = useNexus((state) => state.quests[quest.id]);
  const toggle = useNexus((state) => state.toggleStep);
  const claim = useNexus((state) => state.claim);
  if (!progress) return null;
  return (
    <QuestCard
      quest={quest}
      progress={progress}
      locked={false}
      onToggle={(index) => {
        haptic("light");
        toggle(quest.id, index);
      }}
      onClaim={() => {
        haptic("success");
        claim(quest.id);
      }}
    />
  );
}
