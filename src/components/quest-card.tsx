import { ChevronDown } from "lucide-react";
import type { QuestDef } from "@/game/curriculum";
import type { QuestProgress } from "@/game/engine";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LANE = { main: "Основной", side: "Побочный", boss: "Испытание" };

export function QuestCard({
  quest,
  progress,
  locked,
  onToggle,
  onClaim,
}: {
  quest: QuestDef;
  progress: QuestProgress;
  locked: boolean;
  onToggle: (index: number) => void;
  onClaim: () => void;
}) {
  const doneSteps = progress.claimed ? quest.steps.length : progress.steps.filter(Boolean).length;
  const ready = !locked && doneSteps === quest.steps.length && !progress.claimed;
  const main = quest.lane === "main";
  return (
    <details
      className={cn(
        "group rounded-[22px] border p-3.5",
        main ? "border-success/30 bg-success/10" : "border-line bg-surface",
      )}
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-[14px] text-xl",
            main ? "bg-success/15" : "bg-elevated",
          )}
          aria-hidden="true"
        >
          {progress.claimed ? "✅" : quest.title.startsWith("Английский") ? "🇬🇧" : quest.lane === "boss" ? "⚔️" : main ? "💻" : "🧩"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-fg">{quest.title}</span>
          <span className="block text-xs text-muted">
            {LANE[quest.lane]}
            {quest.day > 0 ? ` · день ${quest.day}` : ""} · {quest.xp} XP
          </span>
        </span>
        <span className="text-sm font-semibold tabular-nums text-fg" aria-label={`Шагов выполнено: ${doneSteps} из ${quest.steps.length}`}>
          {doneSteps}/{quest.steps.length}
        </span>
        <ChevronDown className="size-5 shrink-0 text-subtle transition-transform group-open:rotate-180" strokeWidth={1.75} aria-hidden="true" />
      </summary>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-elevated" aria-hidden="true">
        <div className={cn("h-full rounded-full", main ? "bg-success" : "bg-primary")} style={{ width: `${(doneSteps / quest.steps.length) * 100}%` }} />
      </div>
      <p className="mt-3 text-sm text-muted">{quest.how}</p>
      <ul className="mt-2 grid gap-1">
        {quest.steps.map((step, index) => (
          <li key={step}>
            <label className="flex min-h-11 items-start gap-3 py-1.5 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-6 shrink-0 rounded-md"
                checked={progress.claimed || Boolean(progress.steps[index])}
                disabled={locked || progress.claimed}
                onChange={() => onToggle(index)}
              />
              <span className={progress.steps[index] ? "text-subtle line-through" : "text-fg"}>{step}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center justify-end gap-3">
        {progress.claimed ? (
          <span className="text-sm font-medium text-success">Опыт начислен</span>
        ) : (
          <Button variant="primary" disabled={!ready} onClick={onClaim}>
            Засчитать · {quest.xp} XP
          </Button>
        )}
      </div>
    </details>
  );
}
