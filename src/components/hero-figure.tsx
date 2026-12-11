import { useEffect, useState } from "react";
import { stageName } from "@/game/engine";

let seenLevel: number | null = null;

export function HeroFigure({ level, name, compact = false }: { level: number; name: string; compact?: boolean }) {
  const bulk = Math.min(8, Math.max(0, level - 1));
  const scale = 0.58 + bulk * 0.2;
  const stroke = 3 + bulk * 2.1;
  const shoulder = 34 + bulk * 16;
  const waist = 18 + bulk * 8;
  const stance = 16 + bulk * 7;
  const slouch = Math.max(0, 18 - bulk * 3);
  const [growing, setGrowing] = useState(false);

  useEffect(() => {
    const previous = seenLevel;
    seenLevel = level;
    if (previous === null || level <= previous) return;
    setGrowing(true);
    const id = window.setTimeout(() => setGrowing(false), 1100);
    return () => window.clearTimeout(id);
  }, [level]);

  return (
    <figure className={`grid justify-items-center ${compact ? "gap-1" : "gap-3"}`}>
      <div className={`flex items-end justify-center overflow-visible ${compact ? "h-36 lg:h-52" : "h-72"}`}>
        <svg
          viewBox="0 0 220 280"
          className={`hero-body ${compact ? "h-36 w-24 lg:h-52 lg:w-36" : "h-64 w-48"} ${growing ? "is-growing" : ""}`}
          style={{ ["--s" as string]: String(scale) }}
          role="img"
          aria-label={stageName(level)}
        >
          <circle cx="110" cy={58 + slouch * 0.15} r={16 + bulk} fill="none" stroke="var(--color-line-strong)" strokeWidth="2" />
          <circle
            cx="110"
            cy={58 + slouch * 0.15}
            r={16 + bulk}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth={2 + bulk * 0.3}
            strokeDasharray={`${Math.min(100, bulk * 14)} 120`}
            transform={`rotate(-90 110 ${58 + slouch * 0.15})`}
          />
          <path d={`M110 ${78 + slouch} L110 ${158}`} stroke="var(--color-fg)" style={{ strokeWidth: stroke }} strokeLinecap="round" />
          <path
            d={`M${110 - shoulder / 2} ${96 + slouch} L110 ${84 + slouch} L${110 + shoulder / 2} ${96 + slouch}`}
            fill="none"
            stroke="var(--color-fg)"
            style={{ strokeWidth: stroke }}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M${110 - waist / 2} 156 L${110 - stance} 236 M${110 + waist / 2} 156 L${110 + stance} 236`}
            fill="none"
            stroke="var(--color-fg)"
            style={{ strokeWidth: stroke }}
            strokeLinecap="round"
          />
        </svg>
      </div>
      <figcaption className="text-center">
        <p className="font-display text-sm text-fg">{name || "Без имени"}</p>
        <p className="text-xs text-subtle">
          Ур. {level} · {stageName(level)}
        </p>
      </figcaption>
    </figure>
  );
}

export function DayTicks({
  sealed,
  skipped,
  current,
}: {
  sealed: number[];
  skipped: number[];
  current: number;
}) {
  return (
    <ol className="grid grid-cols-10 gap-1" aria-label="Двадцать дней">
      {Array.from({ length: 20 }, (_, index) => {
        const day = index + 1;
        const done = sealed.includes(day);
        const skip = skipped.includes(day);
        const now = day === current;
        return (
          <li
            key={day}
            className={`flex h-8 items-center justify-center rounded-sm border text-xs tabular-nums ${
              done
                ? "border-primary bg-primary text-bg"
                : now
                  ? "border-primary text-primary"
                  : skip
                    ? "border-dashed border-line text-subtle"
                    : "border-line text-subtle"
            }`}
          >
            {day}
          </li>
        );
      })}
    </ol>
  );
}