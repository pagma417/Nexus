import { Page } from "@/components/layout/page";
import { ABILITIES } from "@/game/curriculum";
import { useNexus } from "@/stores/nexus";

export function SkillsPage() {
  const sealed = useNexus((state) => state.sealedDays);
  const skipped = useNexus((state) => state.skippedDays ?? []);
  return (
    <Page
      index="Навыки"
      title="Что ты будешь уметь делать"
      lede="Не дерево с английскими ярлыками. Каждая строка — конкретное умение. Загорается, когда закрыт этот день. Пунктир — проверка на старте сказала, что повторять не надо."
    >
      <ol className="grid gap-3">
        {ABILITIES.map((item) => {
          const known = sealed.includes(item.day);
          const credited = !known && skipped.includes(item.day);
          return (
            <li key={`${item.day}-${item.title}`} className="rounded-xl border border-line px-4 py-3">
              <p className="text-xs text-subtle">День {item.day}</p>
              <h2 className={`mt-1 text-base font-medium ${known ? "text-fg" : "text-muted"}`}>{item.title}</h2>
              <p className="mt-1 text-sm text-muted">{item.detail}</p>
              <p className={`mt-2 text-xs ${known ? "text-primary" : "text-subtle"}`}>
                {known ? "Уже делаешь" : credited ? "По тесту не повторяешь" : "Пока впереди"}
              </p>
            </li>
          );
        })}
      </ol>
    </Page>
  );
}
