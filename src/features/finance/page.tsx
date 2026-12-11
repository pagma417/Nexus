import * as Dialog from "@radix-ui/react-dialog";
import { Plus, Trash2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Page } from "@/components/layout/page";
import { StatCard } from "@/components/stat-card";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/game/curriculum";
import { monthKey, monthTotals, rub, todayISO, type MoneyTx } from "@/game/engine";
import { useNexus } from "@/stores/nexus";

const FILLS = ["#a78bfa", "#8b5cf6", "#6d5bd0", "#4c4570", "#3f3f4a", "#2e2e38"];
const CATEGORY_EMOJI: Record<string, string> = {
  Жильё: "🏠",
  Еда: "🍜",
  Транспорт: "🚇",
  Обучение: "📚",
  Подписки: "🔁",
  Работа: "💼",
  Фриланс: "💻",
  Прочее: "📦",
};
const field = "min-h-11 rounded-sm border border-line bg-bg px-3";

/** Whole rubles drop the ",00" so large sums fit the half-width cards. */
function rubShort(cents: number) {
  return cents % 100 === 0 ? rub(cents).replace(",00", "") : rub(cents);
}

function monthLabel(key: string) {
  const date = new Date(`${key}-01T00:00:00`);
  if (Number.isNaN(date.getTime())) return key;
  const label = date.toLocaleDateString("ru-RU", { month: "long", year: "numeric" }).replace(" г.", "");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function FinancePage() {
  const txs = useNexus((state) => state.txs);
  const addTx = useNexus((state) => state.addTx);
  const remove = useNexus((state) => state.removeTx);
  const [month, setMonth] = useState(() => monthKey(todayISO()));
  const [kind, setKind] = useState<MoneyTx["kind"]>("expense");
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[1]);
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const totals = monthTotals(txs, month);
  const categories = kind === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = Number(amount.replace(/\s/g, "").replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 100_000_000) {
      setError("Сумма в рублях, больше нуля.");
      return;
    }
    if (!note.trim()) {
      setError("Напиши, что купил или откуда пришло.");
      return;
    }
    setError("");
    addTx({
      kind,
      category,
      note: note.trim(),
      cents: Math.round(parsed * 100),
      date,
    });
    setNote("");
    setAmount("");
    setFormOpen(false);
  }

  const months = Array.from(new Set([month, ...txs.map((tx) => monthKey(tx.date))])).sort().reverse();
  const monthTxs = txs.filter((tx) => monthKey(tx.date) === month);
  const slices = [...totals.slices].sort((a, b) => b.cents - a.cents);
  const maxSlice = slices[0]?.cents ?? 0;

  return (
    <Page
      index="Финансы"
      title="Рубли"
      lede="Что купил, что пришло, куда ушло. Банк не подключён — только то, что введёшь сам."
    >
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Месяц">
        {months.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={item === month}
            onClick={() => setMonth(item)}
            className={`min-h-11 shrink-0 rounded-[14px] px-4 text-sm font-semibold ${
              item === month ? "bg-primary text-on-primary" : "border border-line bg-surface text-muted"
            }`}
          >
            {monthLabel(item)}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatCard accent emoji="💰" label="Баланс месяца" value={rubShort(totals.balance)} className="col-span-2 min-h-32" />
        <StatCard emoji="📥" label="Пришло" value={rubShort(totals.income)} />
        <StatCard emoji="📤" label="Ушло" value={rubShort(totals.expense)} />
      </div>

      <section className="mt-6">
        <h2 className="text-xl font-semibold">Куда ушло</h2>
        {slices.length === 0 ? (
          <p className="mt-3 rounded-[18px] border border-line bg-surface p-4 text-sm text-subtle">Доли появятся, когда будет расход.</p>
        ) : (
          <ul className="mt-3 grid gap-3 rounded-[18px] border border-line bg-surface p-4">
            {slices.map((slice, index) => (
              <li key={slice.name} className="flex items-center gap-3 text-sm">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: FILLS[index % FILLS.length] }} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">
                  {CATEGORY_EMOJI[slice.name] ?? "📦"} {slice.name}
                </span>
                <span className="h-1.5 w-24 overflow-hidden rounded-full bg-elevated" aria-hidden="true">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${maxSlice ? (slice.cents / maxSlice) * 100 : 0}%`, background: FILLS[index % FILLS.length] }}
                  />
                </span>
                <span className="w-24 text-right font-semibold tabular-nums">{rubShort(slice.cents)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6">
        <h2 className="text-xl font-semibold">Записи</h2>
        {monthTxs.length === 0 ? (
          <p className="mt-3 text-sm text-subtle">В этом месяце записей нет. Нажми «+», чтобы добавить.</p>
        ) : (
          <ul className="mt-3 grid gap-2.5">
            {monthTxs.map((tx) => (
              <li key={tx.id} className="flex items-center gap-3 rounded-[22px] border border-line bg-surface p-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-elevated text-2xl" aria-hidden="true">
                  {CATEGORY_EMOJI[tx.category] ?? "📦"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{tx.note}</p>
                  <p className="text-xs text-subtle">
                    {tx.date} · <span className="rounded-md bg-primary/15 px-1.5 py-0.5 text-accent">{tx.category}</span>
                  </p>
                </div>
                <p className={`font-semibold tabular-nums ${tx.kind === "income" ? "text-success" : "text-fg"}`}>
                  {tx.kind === "income" ? "+" : "−"}
                  {rubShort(tx.cents)}
                </p>
                <button
                  type="button"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full text-subtle hover:bg-elevated hover:text-danger"
                  onClick={() => remove(tx.id)}
                  aria-label={`Удалить «${tx.note}»`}
                >
                  <Trash2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog.Root
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setError("");
        }}
      >
        <Dialog.Trigger
          className="fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 flex size-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-[0_6px_20px_color-mix(in_oklab,var(--color-primary)_45%,transparent)] ring-4 ring-bg lg:bottom-8"
          aria-label="Новая запись"
        >
          <Plus className="size-7" strokeWidth={2} aria-hidden="true" />
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-bg/70" />
          <Dialog.Content className="sheet-safe fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] overflow-y-auto rounded-t-[28px] border border-line bg-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <Dialog.Title className="text-lg font-semibold">Новая запись</Dialog.Title>
              <Dialog.Close className="flex size-11 items-center justify-center rounded-full text-muted hover:bg-elevated hover:text-fg">
                <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
                <span className="sr-only">Закрыть</span>
              </Dialog.Close>
            </div>
            <Dialog.Description className="sr-only">Расход или поступление в рублях</Dialog.Description>
            <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm">
                Тип
                <select
                  value={kind}
                  onChange={(event) => {
                    const next = event.target.value as MoneyTx["kind"];
                    setKind(next);
                    setCategory(next === "expense" ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
                  }}
                  className={field}
                >
                  <option value="expense">Расход</option>
                  <option value="income">Поступление</option>
                </select>
              </label>
              <label className="grid gap-1 text-sm">
                Категория
                <select value={category} onChange={(event) => setCategory(event.target.value)} className={field}>
                  {categories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm sm:col-span-2">
                Что именно
                <input value={note} onChange={(event) => setNote(event.target.value)} className={field} placeholder="Кофе, зарплата, курс" />
              </label>
              <label className="grid gap-1 text-sm">
                Сумма, ₽
                <input inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} className={field} placeholder="0,00" />
              </label>
              <label className="grid gap-1 text-sm">
                Дата
                <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className={field} />
              </label>
              <div className="sm:col-span-2">
                <Button variant="primary" type="submit" className="w-full">
                  Записать
                </Button>
                {error ? <p className="mt-2 text-sm text-danger" role="alert">{error}</p> : null}
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Page>
  );
}
