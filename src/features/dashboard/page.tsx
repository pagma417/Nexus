import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Send } from "lucide-react";
import { useTelegramAction } from "@/components/use-telegram-action";
import { shareText } from "@/lib/telegram";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { CAMPAIGN, DAYS, dayQuestXp } from "@/game/curriculum";
import { currentDay, levelFromXp, questDone, stageName } from "@/game/engine";
import { gradePlacement, PLACEMENT, type PlacementResult } from "@/game/placement";
import { useNexus } from "@/stores/nexus";

const LANE_EMOJI = { main: "💻", side: "🧩", boss: "⚔️" } as const;
const LANE_LABEL = { main: "Основной", side: "Побочный", boss: "Испытание" } as const;

function days(count: number) {
  const tail = count % 10;
  const teen = count % 100 >= 11 && count % 100 <= 14;
  if (tail === 1 && !teen) return `${count} день`;
  if (tail >= 2 && tail <= 4 && !teen) return `${count} дня`;
  return `${count} дней`;
}

export function DashboardPage() {
  const data = useNexus();
  const day = currentDay(data);
  const plan = DAYS.find((item) => item.day === day);
  const level = levelFromXp(data.xp);
  const open = plan?.quests.filter((quest) => !questDone(data, quest)).length ?? 0;
  const skipped = data.skippedDays ?? [];
  const ahead = Math.max(0, DAYS.length - data.sealedDays.length - skipped.length - (data.started ? 1 : 0));
  const navigate = useNavigate();
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState("");
  const text = data.started
    ? `NEXUS · день ${day} · ${data.xp} XP · серия ${data.streak}`
    : "NEXUS · 20 дней до нормального кода и английского";

  useTelegramAction(data.started ? "К теме дня" : null, () => {
    void navigate({ to: "/academy" });
  });

  return (
    <div className="page-enter mx-auto grid max-w-3xl gap-5">
      <header className="flex items-center gap-3">
        <Link
          to="/profile"
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-line-strong bg-elevated font-display text-lg text-primary"
          aria-label="Профиль"
        >
          {(data.name || "N").slice(0, 1).toUpperCase()}
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-muted">
            Ур. {level.level} · {stageName(level.level)}
          </p>
          <p className="truncate text-lg font-semibold">{data.name || "Без имени"} 👋</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          aria-label="Текст для чата"
          aria-expanded={shareOpen}
          onClick={() => {
            setShareOpen((value) => !value);
            setCopied("");
          }}
        >
          <Send className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </header>

      {shareOpen ? (
        <div className="rounded-[22px] border border-line bg-surface p-4">
          <p className="text-sm text-fg">{text}</p>
          <p className="mt-2 text-xs text-subtle">В Telegram откроется выбор чата. В браузере — «Поделиться» или копирование.</p>
          <Button
            className="mt-3"
            variant="primary"
            onClick={() => {
              shareText(text)
                .then((via) => {
                  data.markShare();
                  setCopied(via === "copy" ? "Скопировано. Вставь в чат." : via === "telegram" ? "Выбери чат в Telegram." : "Готово.");
                })
                .catch((error: unknown) => {
                  if (error instanceof DOMException && error.name === "AbortError") return setCopied("");
                  console.warn("[nexus] share failed", error);
                  setCopied("Не получилось отправить. Выдели текст выше.");
                });
            }}
          >
            Отправить в чат
          </Button>
          {copied ? <p className="mt-2 text-xs text-subtle">{copied}</p> : null}
        </div>
      ) : null}

      <div className="flex min-h-13 items-center gap-3 rounded-full border border-line bg-bg px-4 py-3">
        <span className="text-sm font-semibold">Ур. {level.level}</span>
        <div
          className="h-2 flex-1 overflow-hidden rounded-full bg-elevated"
          role="progressbar"
          aria-label="Опыт до следующего уровня"
          aria-valuemin={0}
          aria-valuemax={level.need}
          aria-valuenow={level.into}
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${(level.into / level.need) * 100}%` }} />
        </div>
        <span className="text-xs tabular-nums text-muted">
          {level.into}/{level.need} XP
        </span>
      </div>

      {!data.started ? (
        <p className="text-sm text-muted">«{CAMPAIGN}». Один день — одна тема: код и английский. Начни с короткой проверки ниже.</p>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <StatCard
          accent
          emoji="📘"
          label={data.started && plan ? `День ${day} · тема` : "Старт"}
          value={data.started && plan ? plan.title : "Проверка"}
          to={data.started ? "/academy" : undefined}
        />
        <StatCard emoji="⚡️" label="Опыт" value={`${data.xp} XP`} to="/profile" />
        <StatCard emoji="🔥" label="Серия" value={days(data.streak)} to="/life" />
        <StatCard emoji="⚔️" label="Открытых квестов" value={open} to="/quests" />
      </div>

      <section>
        <h2 className="text-xl font-semibold">Кампания · {DAYS.length} дней</h2>
        <div className="mt-3 rounded-[18px] border border-line bg-surface px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <Status tone="bg-success" glyph="✓" label="Закрыто" value={days(data.sealedDays.length)} />
            <span className="h-9 w-px bg-line" aria-hidden="true" />
            <Status tone="bg-primary" glyph="●" label="Сегодня" value={data.started ? `День ${day}` : "—"} />
            <span className="h-9 w-px bg-line" aria-hidden="true" />
            <Status tone="bg-elevated" glyph="→" label="Впереди" value={ahead} />
          </div>
          <ol className="mt-3 flex gap-1" aria-label="Двадцать дней">
            {DAYS.map((item) => {
              const state = data.sealedDays.includes(item.day)
                ? "bg-success"
                : skipped.includes(item.day)
                  ? "bg-success/40"
                  : data.started && item.day === day
                    ? "bg-primary"
                    : "bg-elevated";
              return <li key={item.day} className={`h-1.5 flex-1 rounded-full ${state}`} title={`День ${item.day}`} />;
            })}
          </ol>
        </div>
      </section>

      {data.started && plan ? (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Квесты дня</h2>
            <Link to="/quests" className="inline-flex min-h-11 items-center text-sm font-medium text-accent">
              Все
            </Link>
          </div>
          <ul className="mt-2 grid gap-2.5">
            {plan.quests.map((quest) => {
              const progress = data.quests[quest.id];
              const done = progress?.steps.filter(Boolean).length ?? 0;
              return (
                <li key={quest.id}>
                  <Link to="/quests" className="flex items-center gap-3 rounded-[22px] border border-line bg-surface p-3 pr-4">
                    <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-elevated text-2xl" aria-hidden="true">
                      {quest.title.startsWith("Английский") ? "🇬🇧" : LANE_EMOJI[quest.lane]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{quest.title}</span>
                      <span className="block text-xs text-muted">
                        {LANE_LABEL[quest.lane]} · {quest.xp} XP
                      </span>
                    </span>
                    <span className="font-semibold tabular-nums">{progress?.claimed ? "✓" : `${done}/${quest.steps.length}`}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {!data.placement && data.sealedDays.length === 0 ? <Placement onBegin={(result) => data.apply(result.fromDay, result)} /> : null}
    </div>
  );
}

function Status({ tone, glyph, label, value }: { tone: string; glyph: string; label: string; value: string | number }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-fg ${tone}`} aria-hidden="true">
        {glyph}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs text-muted">{label}</span>
        <span className="block truncate text-sm font-semibold tabular-nums">{value}</span>
      </span>
    </div>
  );
}

function Placement({ onBegin }: { onBegin: (result: PlacementResult) => void }) {
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [result, setResult] = useState<PlacementResult | null>(null);
  const question = PLACEMENT[step];

  if (result) {
    return (
      <section className="mt-6 max-w-xl rounded-xl border border-line bg-surface p-4">
        <h2 className="font-display text-lg font-medium">Проверка пройдена</h2>
        <p className="mt-2 text-sm text-muted">{result.line}</p>
        <p className="mt-2 text-xs tabular-nums text-subtle">
          Код {result.code}/6 · английский {result.english}/4
          {result.fromDay > 1
            ? ` · за дни 1–${result.fromDay - 1} начислится ${Array.from({ length: result.fromDay - 1 }, (_, index) => dayQuestXp(index + 1)).reduce((sum, xp) => sum + xp, 0)} XP`
            : ""}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => onBegin(result)}>
            Начать с дня {result.fromDay}
          </Button>
          <Button onClick={() => onBegin({ ...result, fromDay: 1 })}>Всё равно с первого</Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-6 max-w-xl">
      <p className="text-xs text-primary">
        Проверка {step + 1}/{PLACEMENT.length}
      </p>
      <h2 className="mt-1 font-display text-lg font-medium">{question.prompt}</h2>
      <div className="mt-3 grid gap-2">
        {question.options.map((option, index) => (
          <button
            key={option}
            type="button"
            className={`min-h-11 rounded-sm border px-3 text-left text-sm ${
              picks[question.id] === index ? "border-primary text-fg" : "border-line text-muted"
            }`}
            onClick={() => {
              const next = { ...picks, [question.id]: index };
              setPicks(next);
              if (step + 1 >= PLACEMENT.length) setResult(gradePlacement(next));
              else setStep(step + 1);
            }}
          >
            {option}
          </button>
        ))}
      </div>
    </section>
  );
}
