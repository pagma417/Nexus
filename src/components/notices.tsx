import { useEffect, useRef, useState } from "react";
import { levelFromXp } from "@/game/engine";
import { useCampaignReady, useNexus } from "@/stores/nexus";

const DAY_LINE: Record<number, string> = {
  1: "День 1 закрыт. Ты не слился на вступлении.",
  2: "День 2. Функция уже возвращает, а не орёт в консоль.",
  3: "День 3. Списки и словари больше не каша.",
  4: "День 4. У задачи появился характер, не три переменные.",
  5: "День 5. Трекер живёт в файле, Git помнит.",
  6: "День 6. Ты достал строки, а не всю таблицу.",
  7: "День 7. Связь таблиц держится.",
  8: "День 8. Умеешь посчитать, а не спрятать строки.",
  9: "День 9. Три таблицы, и данные не продублированы.",
  10: "День 10. Маршрут назван как ресурс, не как глагол.",
  11: "День 11. Сервер ответил по-настоящему.",
  12: "День 12. Ошибка стала короткой и честной.",
  13: "День 13. Чужое без секрета не открылось.",
  14: "День 14. Это уже маленький сервис.",
  15: "День 15. Тест смотрит на поведение.",
  16: "День 16. То же самое завелось в контейнере.",
  17: "День 17. Маршрут больше не лезет в файл руками.",
  18: "День 18. Клиент не видит твою простыню.",
  19: "День 19. Репозиторий можно открыть через неделю.",
  20: "День 20. Ты объяснил, что умеешь, и где дыра.",
};

type Note = { id: number; text: string };

export function Notices() {
  const xp = useNexus((state) => state.xp);
  const sealedDays = useNexus((state) => state.sealedDays);
  const achievements = useNexus((state) => state.achievements);
  const hydrated = useCampaignReady();
  const [notes, setNotes] = useState<Note[]>([]);
  const seen = useRef<{ ready: boolean; xp: number; sealed: number[]; achievements: string[] }>({
    ready: false,
    xp: 0,
    sealed: [],
    achievements: [],
  });

  useEffect(() => {
    if (!hydrated || !seen.current.ready) {
      if (!hydrated) return;
      seen.current = { ready: true, xp, sealed: sealedDays, achievements };
      return;
    }
    const next: string[] = [];
    const before = levelFromXp(seen.current.xp).level;
    const after = levelFromXp(xp).level;
    if (after > before) next.push(`Уровень ${after}. Тело стало крупнее.`);
    for (const day of sealedDays) {
      if (!seen.current.sealed.includes(day)) next.push(DAY_LINE[day] ?? `День ${day} закрыт.`);
    }
    if (next.length > 0) {
      setNotes((current) => [...next.map((text) => ({ id: Date.now() + Math.random(), text })), ...current].slice(0, 3));
    }
    seen.current = { ready: true, xp, sealed: sealedDays, achievements };
  }, [achievements, hydrated, sealedDays, xp]);

  useEffect(() => {
    if (notes.length === 0) return;
    const id = window.setTimeout(() => setNotes((current) => current.slice(0, -1)), 4200);
    return () => window.clearTimeout(id);
  }, [notes]);

  if (notes.length === 0) return null;
  return (
    <div className="toast-stack" aria-live="polite">
      {notes.map((note) => (
        <p key={note.id} className="toast text-sm">
          {note.text}
        </p>
      ))}
    </div>
  );
}
