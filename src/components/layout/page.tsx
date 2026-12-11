import type { ReactNode } from "react";

export function Page({
  index,
  title,
  lede,
  children,
}: {
  index: string;
  title: string;
  lede: string;
  children: ReactNode;
}) {
  return (
    <div className="page-enter mx-auto w-full max-w-5xl">
      <header className="mb-8 max-w-2xl">
        <p className="font-display text-xs font-medium tracking-widest text-primary">{index}</p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight text-fg lg:text-3xl">
          {title}
        </h1>
        <p className="mt-3 text-base text-muted">{lede}</p>
      </header>
      {children}
    </div>
  );
}

export function Panel({
  title,
  children,
  className = "",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-line bg-surface p-4 ${className}`}>
      {title ? <h2 className="font-display text-lg font-medium text-fg">{title}</h2> : null}
      <div className={title ? "mt-3" : undefined}>{children}</div>
    </section>
  );
}

export function ClosedMark() {
  return (
    <span className="rounded-sm border border-line px-2 py-1 text-xs font-medium text-subtle">
      Закрыто
    </span>
  );
}
