import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type StatCardProps = {
  emoji: string;
  label: string;
  value: ReactNode;
  accent?: boolean;
  to?: "/" | "/quests" | "/academy" | "/skills" | "/life" | "/finance" | "/freelance" | "/knowledge" | "/achievements" | "/profile";
  className?: string;
};

/** Large rounded stat tile: emoji top-left, round arrow top-right, label + value at the bottom. */
export function StatCard({ emoji, label, value, accent = false, to, className }: StatCardProps) {
  const body = (
    <>
      <div className="flex items-start justify-between">
        <span className="text-4xl leading-none" aria-hidden="true">
          {emoji}
        </span>
        {to ? (
          <span
            className={cn(
              "flex size-11 items-center justify-center rounded-full",
              accent ? "bg-on-primary/90 text-primary" : "bg-bg text-fg",
            )}
          >
            <ArrowUpRight className="size-5" strokeWidth={2} aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <div className="min-w-0">
        <p className={cn("text-sm font-medium", accent ? "text-on-primary/80" : "text-muted")}>{label}</p>
        <p className="mt-1 line-clamp-2 text-[22px] leading-tight font-semibold tracking-tight break-words tabular-nums">{value}</p>
      </div>
    </>
  );
  const classes = cn(
    "flex min-h-40 flex-col justify-between rounded-[26px] border p-4 transition-transform duration-150 active:scale-[0.98]",
    accent ? "border-transparent bg-primary text-on-primary" : "border-line bg-surface text-fg",
    className,
  );
  return to ? (
    <Link to={to} className={classes}>
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  );
}
