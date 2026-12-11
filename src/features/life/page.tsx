import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Page } from "@/components/layout/page";
import { DAYS } from "@/game/curriculum";
import { currentDay, todayISO } from "@/game/engine";
import { haptic } from "@/lib/telegram";
import { useNexus } from "@/stores/nexus";

export function LifePage() {
  const data = useNexus();
  const day = currentDay(data);
  const plan = DAYS.find((item) => item.day === day);
  const today = todayISO();
  const [task, setTask] = useState("");
  const [habit, setHabit] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!data.reminder || !data.started || data.lastNotifyDate === today) return;
    if (new Date().getHours() < 19) return;
    if (data.sealedDays.includes(day)) return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    new Notification("NEXUS", { body: plan ? `День ${day}: ${plan.title} ещё открыт.` : "День ещё не закрыт." });
    data.markNotified(today);
  }, [data, day, plan, today]);

  async function enableReminder() {
    if (!("Notification" in window)) {
      setNote("Этот браузер не показывает уведомления.");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      data.setReminder(false);
      setNote("Разрешение не дано. На iPhone пуш обычно работает только у установленного приложения, и то не всегда.");
      return;
    }
    data.setReminder(true);
    setNote("Если день не закрыт, напомню при открытии приложения после 19:00. Фоновый пуш без сервера не обещаю.");
  }

  return (
    <Page
      index="Жизнь"
      title={`Серия ${data.streak}`}
      lede="Серия растёт, если закрывать день в соседние календарные даты. Пропуск обнуляет серию, но не опыт и не пройденные дни."
    >
      <p className="text-sm text-muted">
        {plan ? `Тема дня: ${plan.title}. ${plan.master}` : "Кампания ещё не идёт."}
      </p>
      <p className="mt-1 text-xs text-subtle">Лучшая серия: {data.bestStreak}</p>
      <FocusBlock />

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-lg font-medium">Задачи</h2>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              data.addTask(task);
              setTask("");
            }}
          >
            <input
              value={task}
              onChange={(event) => setTask(event.target.value)}
              placeholder="Что сделать"
              className="min-h-11 flex-1 rounded-sm border border-line bg-surface px-3 text-sm"
            />
            <Button variant="primary" type="submit">
              Добавить
            </Button>
          </form>
          <ul className="mt-3">
            {data.tasks.length === 0 ? <li className="text-sm text-subtle">Пока пусто.</li> : null}
            {data.tasks.map((item) => (
              <li key={item.id}>
                <label className="flex min-h-11 items-center gap-3 text-sm">
                  <input type="checkbox" checked={item.done} onChange={() => data.toggleTask(item.id)} />
                  <span className={item.done ? "text-subtle line-through" : ""}>{item.title}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="font-display text-lg font-medium">Привычки сегодня</h2>
          <ul className="mt-3">
            {data.habits.map((habit) => (
              <li key={habit.id}>
                <label className="flex min-h-11 items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={habit.dates.includes(today)}
                    onChange={() => data.toggleHabit(habit.id)}
                  />
                  {habit.title}
                </label>
              </li>
            ))}
          </ul>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              data.addHabit(habit);
              setHabit("");
            }}
          >
            <input
              value={habit}
              onChange={(event) => setHabit(event.target.value)}
              placeholder="Новая привычка"
              className="min-h-11 flex-1 rounded-sm border border-line bg-surface px-3 text-sm"
            />
            <Button type="submit">Ещё</Button>
          </form>
        </section>
      </div>

      <section className="mt-8">
        <h2 className="font-display text-lg font-medium">Напоминание</h2>
        <p className="mt-2 max-w-xl text-sm text-muted">
          После 19:00, если день не закрыт и приложение открыто. На установленном iPhone системный пуш может не дойти: у сайта нет своего пуш-сервера.
        </p>
        <div className="mt-3">
          <Button variant={data.reminder ? "quiet" : "primary"} onClick={() => void enableReminder()}>
            {data.reminder ? "Разрешение запрошено" : "Разрешить уведомления"}
          </Button>
        </div>
        {note ? <p className="mt-2 text-sm text-subtle">{note}</p> : null}
      </section>
    </Page>
  );
}

const FOCUS_MS = 25 * 60 * 1000;
const FOCUS_KEY = "nexus-focus-end";

function FocusBlock() {
  const [end, setEnd] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const [doneNote, setDoneNote] = useState("");

  useEffect(() => {
    const raw = sessionStorage.getItem(FOCUS_KEY);
    const saved = raw ? Number(raw) : 0;
    if (saved > Date.now()) setEnd(saved);
    else sessionStorage.removeItem(FOCUS_KEY);
  }, []);

  useEffect(() => {
    if (!end) return;
    let stopped = false;
    let id = 0;
    const tick = () => {
      if (stopped) return;
      const remain = end - Date.now();
      if (remain <= 0) {
        stopped = true;
        window.clearInterval(id);
        setLeft(0);
        setEnd(null);
        sessionStorage.removeItem(FOCUS_KEY);
        setDoneNote("25 минут закрыты.");
        haptic("success");
        useNexus.getState().markFocus();
        return;
      }
      setLeft(remain);
    };
    tick();
    id = window.setInterval(tick, 1000);
    return () => {
      stopped = true;
      window.clearInterval(id);
    };
  }, [end]);

  const minutes = String(Math.floor(left / 60000)).padStart(2, "0");
  const seconds = String(Math.floor((left % 60000) / 1000)).padStart(2, "0");

  return (
    <section className="mt-6">
      <h2 className="font-display text-lg font-medium">Фокус 25 минут</h2>
      <p className="mt-1 text-sm text-muted">Один заход на тему дня. Таймер живёт, пока вкладка открыта.</p>
      <p className="mt-3 font-display text-3xl tabular-nums">{end ? `${minutes}:${seconds}` : "25:00"}</p>
      <div className="mt-3 flex gap-2">
        <Button
          variant="primary"
          disabled={Boolean(end)}
          onClick={() => {
            const next = Date.now() + FOCUS_MS;
            sessionStorage.setItem(FOCUS_KEY, String(next));
            setDoneNote("");
            setEnd(next);
          }}
        >
          Старт
        </Button>
        <Button
          disabled={!end}
          onClick={() => {
            sessionStorage.removeItem(FOCUS_KEY);
            setEnd(null);
            setLeft(0);
          }}
        >
          Сброс
        </Button>
      </div>
      {doneNote ? <p className="mt-2 text-sm text-subtle">{doneNote}</p> : null}
    </section>
  );
}
