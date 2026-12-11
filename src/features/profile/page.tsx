import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { HeroFigure } from "@/components/hero-figure";
import { Page } from "@/components/layout/page";
import { ResetResults } from "@/components/reset-results";
import { ACHIEVEMENTS } from "@/game/curriculum";
import { levelFromXp } from "@/game/engine";
import { ensureTelegram, insideTelegram } from "@/lib/telegram";
import { useNexus } from "@/stores/nexus";

export function ProfilePage() {
  const data = useNexus();
  const level = levelFromXp(data.xp);
  const recent = ACHIEVEMENTS.filter((item) => data.achievements.includes(item.code)).slice(0, 3);
  const [handle, setHandle] = useState("");
  useEffect(() => {
    void ensureTelegram().then((app) => {
      if (!insideTelegram(app)) return;
      const name = app?.initDataUnsafe?.user?.username;
      if (name) setHandle(name);
    });
  }, []);
  return (
    <Page
      index="Профиль"
      title={data.name || "Без имени"}
      lede="Фигура растёт от уровня: каждый новый уровень делает тело крупнее. Это не магазинный аватар."
    >
      <div className="grid items-start gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <HeroFigure level={level.level} name={data.name || "Novice"} />
        <div>
          <label className="grid gap-1 text-sm">
            Имя
            <input
              value={data.name}
              onChange={(event) => data.setName(event.target.value)}
              placeholder="Как к тебе обращаться"
              className="min-h-11 rounded-sm border border-line bg-surface px-3"
            />
          </label>
          <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Уровень" value={String(level.level)} />
            <Stat label="Опыт" value={String(data.xp)} />
            <Stat label="Очки" value={String(level.points)} />
            <Stat label="Дней" value={String(data.sealedDays.length)} />
          </dl>
          <div className="mt-4 h-1.5 overflow-hidden rounded-sm bg-elevated">
            <div className="h-full bg-primary" style={{ width: `${(level.into / level.need) * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-subtle">
            Класс пока один: Novice Developer. Язык русский, валюта RUB.
            {handle ? ` Telegram @${handle}.` : " В Telegram имя подставится само."}
          </p>
          <section className="mt-6">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-lg font-medium">Награды</h2>
              <Link to="/achievements" className="text-sm text-primary">Все</Link>
            </div>
            {recent.length === 0 ? <p className="mt-2 text-sm text-muted">Ещё ни одной.</p> : null}
            <ul className="mt-2">
              {recent.map((item) => (
                <li key={item.code} className="border-t border-line py-2 text-sm">
                  {item.title}
                </li>
              ))}
            </ul>
          </section>
          <div className="mt-8">
            <ResetResults />
          </div>
        </div>
      </div>
    </Page>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-subtle">{label}</dt>
      <dd className="mt-1 font-display text-2xl tabular-nums">{value}</dd>
    </div>
  );
}
