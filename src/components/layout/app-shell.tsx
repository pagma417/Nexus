import { Link, useRouterState } from "@tanstack/react-router";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { MORE_NAV, MOBILE_NAV, NAV, type NavItem } from "@/content/shell";
import { Notices } from "@/components/notices";
import { ResetResults } from "@/components/reset-results";
import { TelegramFrame } from "@/components/telegram-frame";
import { cn } from "@/lib/utils";

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      activeOptions={{ exact: item.to === "/" }}
      onClick={onNavigate}
      className="flex min-h-11 items-center gap-3 rounded-sm border-l-2 border-transparent px-3 text-sm text-muted data-[status=active]:border-primary data-[status=active]:bg-surface data-[status=active]:text-fg"
    >
      <span className="w-5 font-display text-xs text-subtle">{item.index}</span>
      <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{item.label}</span>
    </Link>
  );
}

function MoreMenu() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const active = MORE_NAV.some((item) => pathname === item.to);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className={cn(
          "flex min-h-14 flex-col items-center justify-center gap-1 text-xs",
          active ? "text-fg" : "text-muted",
        )}
      >
        <Menu className="size-5" strokeWidth={1.75} aria-hidden="true" />
        Ещё
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-bg/70" />
        <Dialog.Content className="sheet-safe fixed inset-x-0 bottom-0 z-50 rounded-t-xl border border-line bg-surface p-4">
          <div className="mb-3 flex items-center justify-between">
            <Dialog.Title className="font-display text-lg font-medium">Разделы</Dialog.Title>
            <Dialog.Close className="flex size-11 items-center justify-center rounded-sm text-muted hover:bg-elevated hover:text-fg">
              <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
              <span className="sr-only">Закрыть</span>
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Остальные разделы NEXUS</Dialog.Description>
          <ul className="grid gap-1">
            {MORE_NAV.filter((item) => item.to !== "/profile").map((item) => (
              <li key={item.to}>
                <NavLink item={item} onNavigate={() => setOpen(false)} />
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-line pt-3">
            {MORE_NAV.filter((item) => item.to === "/profile").map((item) => (
              <NavLink key={item.to} item={item} onNavigate={() => setOpen(false)} />
            ))}
            <div className="mt-2">
              <ResetResults />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const current = NAV.find((item) => (item.to === "/" ? pathname === "/" : pathname === item.to));

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <Notices />
      <TelegramFrame />
      <aside className="tg-desktop fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-line bg-bg lg:flex">
        <div className="px-5 pt-6 pb-4">
          <p className="font-display text-xs tracking-widest text-primary">NEXUS</p>
          <p className="mt-2 text-sm text-subtle">Личная кампания</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Разделы">
          {NAV.map((item) => (
            <NavLink key={item.to} item={item} />
          ))}
        </nav>
        <p className="px-5 py-5 text-xs text-subtle">20 дней · рубли · свой темп</p>
      </aside>

      <div className="tg-main lg:pl-60">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-bg/80 px-4 py-3 backdrop-blur-md lg:hidden">
          <p className="font-display text-sm tracking-widest text-primary">NEXUS</p>
          <p className="text-sm text-muted">{current?.label ?? "NEXUS"}</p>
        </header>
        <main className="px-4 pt-3 pb-28 lg:px-8 lg:pt-8 lg:pb-12">{children}</main>
      </div>

      <nav
        className="nav-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/85 backdrop-blur-md lg:hidden"
        aria-label="Основные разделы"
      >
        <div className="grid grid-cols-5">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.to === "/" ? pathname === "/" : pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 border-t-2 text-xs",
                  active ? "border-primary text-fg" : "border-transparent text-muted",
                )}
              >
                <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
          <MoreMenu />
        </div>
      </nav>
    </div>
  );
}
