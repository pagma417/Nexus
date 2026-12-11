import { Page } from "@/components/layout/page";
import { ACHIEVEMENTS } from "@/game/curriculum";
import { useNexus } from "@/stores/nexus";

export function AchievementsPage() {
  const have = useNexus((state) => state.achievements);
  const got = ACHIEVEMENTS.filter((item) => have.includes(item.code));
  const locked = ACHIEVEMENTS.filter((item) => !have.includes(item.code));
  return (
    <Page
      index="Награды"
      title={`${got.length} из ${ACHIEVEMENTS.length}`}
      lede="Первый день, босс, полная серия квестов, серия дат. Награда появляется сама, отдельной кнопки «выдать» нет."
    >
      <ul className="grid gap-3 sm:grid-cols-2">
        {got.map((item) => (
          <li key={item.code} className="rounded-xl border border-primary bg-surface p-4">
            <h2 className="font-medium">{item.title}</h2>
            <p className="mt-1 text-sm text-muted">{item.detail}</p>
          </li>
        ))}
        {locked.map((item) => (
          <li key={item.code} className="rounded-xl border border-line p-4">
            <h2 className="font-medium text-muted">{item.title}</h2>
            <p className="mt-1 text-sm text-subtle">{item.detail}</p>
          </li>
        ))}
      </ul>
    </Page>
  );
}
