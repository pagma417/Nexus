import { Page } from "@/components/layout/page";
import { ALL_QUESTS, DAYS } from "@/game/curriculum";
import { useNexus } from "@/stores/nexus";

export function KnowledgePage() {
  const sealed = useNexus((state) => state.sealedDays);
  const skipped = useNexus((state) => state.skippedDays ?? []);
  const quests = useNexus((state) => state.quests);
  const done = DAYS.filter((day) => sealed.includes(day.day));
  const learned = ALL_QUESTS.filter((quest) => quest.day > 0 && quests[quest.id]?.claimed);
  const passed = DAYS.filter((day) => skipped.includes(day.day));
  const empty = done.length === 0 && learned.length === 0 && passed.length === 0;
  return (
    <Page
      index="Знания"
      title="Что уже осело"
      lede="Закрытый день, зачтённое задание и то, что проверка разрешила не повторять. Пока ничего из этого нет, список пустой."
    >
      {empty ? <p className="text-sm text-muted">Пока пусто. Закрой день или засчитай задание.</p> : null}
      {done.length > 0 ? (
        <section>
          <h2 className="font-display text-lg font-medium">Закрытые дни</h2>
          <ol className="mt-3 grid gap-4 sm:grid-cols-2">
            {done.map((day) => (
              <li key={day.day} className="rounded-xl border border-primary bg-surface p-4">
                <p className="font-display text-xs text-primary">День {day.day}</p>
                <h3 className="mt-1 font-display text-lg font-medium">{day.title}</h3>
                <p className="mt-2 text-sm text-muted">{day.master}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {learned.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-display text-lg font-medium">Зачтённые задания</h2>
          <ul className="mt-3">
            {learned.map((quest) => (
              <li key={quest.id} className="border-t border-line py-3 text-sm">
                <span className="text-subtle">День {quest.day} · </span>
                {quest.title}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {passed.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-display text-lg font-medium">Не повторял</h2>
          <ul className="mt-3">
            {passed.map((day) => (
              <li key={day.day} className="border-t border-line py-3 text-sm text-muted">
                День {day.day}. {day.title}. Проверка на старте.
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Page>
  );
}
