import { ACHIEVEMENTS, ALL_QUESTS, DAYS, QUEST_BY_ID, dayQuestXp, type QuestDef } from "./curriculum.ts";

export type QuestProgress = { steps: boolean[]; claimed: boolean };

export type MoneyTx = {
  id: string;
  kind: "expense" | "income";
  category: string;
  note: string;
  cents: number;
  date: string;
};

export type LifeTask = { id: string; title: string; done: boolean };

export type Habit = { id: string; title: string; dates: string[] };

export type Project = {
  id: string;
  title: string;
  link: string;
  status: string;
  deadline: string;
  note: string;
};

export type Placement = { code: number; english: number; fromDay: number };

export type NexusData = {
  started: boolean;
  name: string;
  xp: number;
  sealedDays: number[];
  skippedDays: number[];
  placement: Placement | null;
  lastSealDate: string | null;
  streak: number;
  bestStreak: number;
  quests: Record<string, QuestProgress>;
  achievements: string[];
  txs: MoneyTx[];
  tasks: LifeTask[];
  habits: Habit[];
  projects: Project[];
  focusRuns: number;
  shares: number;
  skipXpGranted: number;
  reminder: boolean;
  lastNotifyDate: string | null;
};

export function emptyProgress(): Record<string, QuestProgress> {
  return Object.fromEntries(ALL_QUESTS.map((quest) => [quest.id, { steps: quest.steps.map(() => false), claimed: false }]));
}

export function fitQuests(saved: Record<string, QuestProgress> | undefined) {
  const next = emptyProgress();
  if (!saved) return next;
  for (const quest of ALL_QUESTS) {
    const old = saved[quest.id];
    if (!old) continue;
    next[quest.id] = {
      claimed: Boolean(old.claimed),
      steps: quest.steps.map((_, index) => Boolean(old.steps?.[index])),
    };
  }
  return next;
}

export function creditSkipped(data: NexusData): NexusData {
  const bonus = (data.skippedDays ?? []).reduce((sum, day) => sum + dayQuestXp(day), 0);
  const already = data.skipXpGranted ?? 0;
  if (bonus <= already) return data;
  return withAchievements({ ...data, xp: data.xp + (bonus - already), skipXpGranted: bonus });
}

export function freshState(): NexusData {
  return {
    started: false,
    name: "",
    xp: 0,
    sealedDays: [],
    skippedDays: [],
    placement: null,
    lastSealDate: null,
    streak: 0,
    bestStreak: 0,
    quests: emptyProgress(),
    achievements: [],
    txs: [],
    tasks: [],
    habits: [
      { id: "code", title: "Код", dates: [] },
      { id: "english", title: "Английский", dates: [] },
      { id: "sleep", title: "Сон до полуночи", dates: [] },
    ],
    projects: [],
    focusRuns: 0,
    shares: 0,
    skipXpGranted: 0,
    reminder: false,
    lastNotifyDate: null,
  };
}

export function xpToNext(level: number) {
  return 100 + 50 * (level - 1);
}

export function levelFromXp(xp: number) {
  let level = 1;
  let rest = Math.max(0, xp);
  let guard = 0;
  while (guard < 80) {
    const need = xpToNext(level);
    if (rest < need) return { level, into: rest, need, points: level - 1 };
    rest -= need;
    level += 1;
    guard += 1;
  }
  return { level, into: rest, need: xpToNext(level), points: level - 1 };
}

export function todayISO(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function yesterdayISO(date = new Date()) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() - 1);
  return todayISO(copy);
}

export function currentDay(data: NexusData) {
  if (!data.started) return 0;
  const skipped = data.skippedDays ?? [];
  const next = DAYS.find((day) => !data.sealedDays.includes(day.day) && !skipped.includes(day.day));
  return next?.day ?? DAYS.length;
}

export function questDone(data: NexusData, quest: QuestDef) {
  return data.quests[quest.id]?.claimed ?? false;
}

export function dayClear(data: NexusData, day: number) {
  return DAYS.find((item) => item.day === day)?.quests.filter((quest) => quest.required).every((quest) => questDone(data, quest)) ?? false;
}

export function dayFullyClear(data: NexusData, day: number) {
  const plan = DAYS.find((item) => item.day === day);
  if (!plan) return false;
  return plan.quests.every((quest) => questDone(data, quest));
}

function blackMonth(data: NexusData) {
  const months = new Set(data.txs.map((tx) => monthKey(tx.date)));
  for (const month of months) {
    const totals = monthTotals(data.txs, month);
    if (totals.income > 0 && totals.expense > 0 && totals.balance >= 0) return true;
  }
  return false;
}

function withAchievements(data: NexusData): NexusData {
  const have = new Set(data.achievements);
  const level = levelFromXp(data.xp).level;
  const claimed = ALL_QUESTS.filter((quest) => data.quests[quest.id]?.claimed);
  const flags: [string, boolean][] = [
    ["start", data.started],
    ["day-1", data.sealedDays.includes(1)],
    ["day-2", data.sealedDays.includes(2)],
    ["day-7", data.sealedDays.length >= 7],
    ["day-10", data.sealedDays.length >= 10],
    ["day-20", data.sealedDays.includes(20)],
    ["perfect", DAYS.some((day) => dayFullyClear(data, day.day) && data.sealedDays.includes(day.day))],
    ["boss-1", questDone(data, QUEST_BY_ID["d5-boss"])],
    ["boss-2", questDone(data, QUEST_BY_ID["d9-boss"])],
    ["boss-3", questDone(data, QUEST_BY_ID["d14-boss"])],
    ["boss-final", questDone(data, QUEST_BY_ID["d20-boss"])],
    ["streak-3", data.bestStreak >= 3],
    ["streak-7", data.bestStreak >= 7],
    ["all-today", dayFullyClear(data, currentDay(data))],
    ["ledger", data.txs.length > 0],
    ["level-3", level >= 3],
    ["first-blood", claimed.length > 0],
    ["said-it", claimed.some((quest) => quest.id.endsWith("-en"))],
    ["two-tongues", DAYS.some((day) => {
      const done = day.quests.filter((quest) => data.quests[quest.id]?.claimed);
      return done.some((quest) => quest.id.endsWith("-en")) && done.some((quest) => !quest.id.endsWith("-en"));
    })],
    ["hundred", data.xp >= 100],
    ["five-hundred", data.xp >= 500],
    ["thousand", data.xp >= 1000],
    ["has-name", data.name.trim().length > 1],
    ["deep-work", data.focusRuns >= 1],
    ["told-someone", data.shares >= 1],
    ["first-client", data.projects.length > 0],
    ["level-5", level >= 5],
    ["test-skip", (data.skippedDays ?? []).length > 0],
    ["from-zero", data.sealedDays.includes(1) && (data.skippedDays ?? []).length === 0],
    ["five-lines", data.txs.length >= 5],
    ["in-the-black", blackMonth(data)],
    ["week-habit", data.habits.some((habit) => habit.dates.length >= 7)],
  ];
  for (const [code, ok] of flags) if (ok) have.add(code);
  const achievements = ACHIEVEMENTS.map((item) => item.code).filter((code) => have.has(code));
  return achievements.length === data.achievements.length ? data : { ...data, achievements };
}

function claim(data: NexusData, id: string): NexusData {
  const quest = QUEST_BY_ID[id];
  const progress = data.quests[id];
  if (!quest || !progress || progress.claimed) return data;
  if (progress.steps.some((step) => !step)) return data;
  const next: NexusData = {
    ...data,
    xp: data.xp + quest.xp,
    quests: { ...data.quests, [id]: { ...progress, claimed: true } },
  };
  return withAchievements(next);
}

export function toggleStep(data: NexusData, id: string, index: number): NexusData {
  const progress = data.quests[id];
  if (!progress || progress.claimed) return data;
  if (index < 0 || index >= progress.steps.length) return data;
  const steps = progress.steps.map((step, i) => (i === index ? !step : step));
  return { ...data, quests: { ...data.quests, [id]: { ...progress, steps } } };
}

export function claimQuest(data: NexusData, id: string) {
  return claim(data, id);
}

export function noteFocus(data: NexusData) {
  return withAchievements({ ...data, focusRuns: (data.focusRuns ?? 0) + 1 });
}

export function noteShare(data: NexusData) {
  return withAchievements({ ...data, shares: (data.shares ?? 0) + 1 });
}

export function addProject(data: NexusData, project: Project) {
  return withAchievements({ ...data, projects: [project, ...(data.projects ?? [])] });
}

export function removeProject(data: NexusData, id: string) {
  return { ...data, projects: (data.projects ?? []).filter((item) => item.id !== id) };
}

export function rename(data: NexusData, name: string) {
  return withAchievements({ ...data, name: name.slice(0, 32) });
}

export function beginCampaign(data: NexusData, fromDay: number, placement: Placement | null): NexusData {
  if (data.started) return data;
  const start = Math.min(20, Math.max(1, fromDay));
  const skipped = Array.from({ length: start - 1 }, (_, index) => index + 1);
  return creditSkipped(withAchievements({ ...data, started: true, skippedDays: skipped, placement }));
}

export function applyPlacement(data: NexusData, fromDay: number, placement: Placement): NexusData {
  if (!data.started) return beginCampaign(data, fromDay, placement);
  if (data.sealedDays.length > 0) return { ...data, placement };
  const start = Math.min(20, Math.max(1, fromDay));
  const skipped = Array.from({ length: start - 1 }, (_, index) => index + 1);
  return creditSkipped(withAchievements({ ...data, skippedDays: skipped, placement }));
}

export function startCampaign(data: NexusData): NexusData {
  return beginCampaign(data, 1, data.placement);
}

export function sealDay(data: NexusData, date = new Date()): NexusData {
  const day = currentDay(data);
  if (!data.started || day === 0 || data.sealedDays.includes(day)) return data;
  const stamp = todayISO(date);
  let streak = data.streak;
  if (data.lastSealDate === stamp) streak = data.streak;
  else if (data.lastSealDate === yesterdayISO(date)) streak = data.streak + 1;
  else streak = 1;
  const next: NexusData = {
    ...data,
    sealedDays: [...data.sealedDays, day].sort((a, b) => a - b),
    lastSealDate: stamp,
    streak,
    bestStreak: Math.max(data.bestStreak, streak),
  };
  return withAchievements(next);
}

export function addTx(data: NexusData, tx: MoneyTx): NexusData {
  const next = withAchievements({ ...data, txs: [tx, ...data.txs] });
  let result = next;
  if (tx.kind === "expense") result = claim(markAll(result, "side-expense"), "side-expense");
  if (tx.kind === "income") result = claim(markAll(result, "side-income"), "side-income");
  return result;
}

function markAll(data: NexusData, id: string): NexusData {
  const progress = data.quests[id];
  if (!progress) return data;
  return { ...data, quests: { ...data.quests, [id]: { ...progress, steps: progress.steps.map(() => true) } } };
}

export function removeTx(data: NexusData, id: string): NexusData {
  return { ...data, txs: data.txs.filter((tx) => tx.id !== id) };
}

export function addTask(data: NexusData, title: string): NexusData {
  const clean = title.trim();
  if (!clean) return data;
  return { ...data, tasks: [{ id: crypto.randomUUID(), title: clean, done: false }, ...data.tasks] };
}

export function toggleTask(data: NexusData, id: string): NexusData {
  const tasks = data.tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
  const justDone = tasks.some((task) => task.id === id && task.done);
  let next: NexusData = { ...data, tasks };
  if (justDone) next = claim(markAll(next, "side-task"), "side-task");
  return next;
}

export function toggleHabit(data: NexusData, id: string, date = todayISO()): NexusData {
  const habits = data.habits.map((habit) => {
    if (habit.id !== id) return habit;
    const has = habit.dates.includes(date);
    return { ...habit, dates: has ? habit.dates.filter((item) => item !== date) : [...habit.dates, date] };
  });
  let next: NexusData = { ...data, habits };
  const marked = habits.filter((habit) => habit.dates.includes(date)).length;
  if (marked >= 3) next = claim(markAll(next, "side-habits"), "side-habits");
  return next;
}

export function monthKey(iso: string) {
  return iso.slice(0, 7);
}

export function monthTotals(txs: MoneyTx[], month: string) {
  let income = 0;
  let expense = 0;
  const byCategory = new Map<string, number>();
  for (const tx of txs) {
    if (monthKey(tx.date) !== month) continue;
    if (tx.kind === "income") income += tx.cents;
    else {
      expense += tx.cents;
      byCategory.set(tx.category, (byCategory.get(tx.category) ?? 0) + tx.cents);
    }
  }
  return {
    income,
    expense,
    balance: income - expense,
    slices: [...byCategory.entries()].map(([name, cents]) => ({ name, cents })),
  };
}

export function rub(cents: number) {
  const sign = cents < 0 ? "−" : "";
  const abs = Math.abs(cents);
  const rubles = Math.floor(abs / 100);
  const kop = String(abs % 100).padStart(2, "0");
  return `${sign}${rubles.toLocaleString("ru-RU")},${kop} ₽`;
}

export function skillOpen(data: NexusData, opensOnDay: number, hint: string) {
  if (opensOnDay > 0) return data.sealedDays.includes(opensOnDay) || data.sealedDays.some((day) => day >= opensOnDay);
  if (hint.startsWith("Первая")) return data.txs.length > 0;
  if (hint.startsWith("Три разные")) return new Set(data.txs.map((tx) => tx.category)).size >= 3;
  if (hint.startsWith("И доход")) {
    const months = new Set(data.txs.map((tx) => monthKey(tx.date)));
    for (const month of months) {
      const hasIn = data.txs.some((tx) => monthKey(tx.date) === month && tx.kind === "income");
      const hasOut = data.txs.some((tx) => monthKey(tx.date) === month && tx.kind === "expense");
      if (hasIn && hasOut) return true;
    }
    return false;
  }
  if (hint.startsWith("Три отметки")) return data.quests["side-habits"]?.claimed ?? false;
  if (hint.startsWith("Старт")) return data.started;
  if (hint.startsWith("Семь")) return data.sealedDays.length >= 7;
  return false;
}

export function stageName(level: number) {
  if (level <= 1) return "Ещё тонкий";
  if (level < 4) return "Плечи уже шире";
  if (level < 7) return "Заметно крупнее";
  if (level < 10) return "Тяжёлый корпус";
  return "Заполняет кадр";
}
