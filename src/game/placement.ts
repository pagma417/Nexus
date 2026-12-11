export type PlacementQuestion = {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  track: "code" | "english";
  band: "basic" | "sql" | "http" | "grammar" | "work";
};

export const PLACEMENT: PlacementQuestion[] = [
  {
    id: "return",
    track: "code",
    band: "basic",
    prompt: "В функции сначала print(1), потом return 2. Что она возвращает?",
    options: ["1", "2", "Ничего", "Текст print"],
    answer: 1,
  },
  {
    id: "dict",
    track: "code",
    band: "basic",
    prompt: "Чем словарь отличается от списка?",
    options: ["Ничем", "В словаре ключ и значение, в списке порядок", "Словарь нельзя изменить", "Список хранит только числа"],
    answer: 1,
  },
  {
    id: "branch",
    track: "code",
    band: "basic",
    prompt: "Зачем нужен if / else?",
    options: ["Выбрать ветку по условию", "Ускорить язык", "Создать класс", "Подключить библиотеку"],
    answer: 0,
  },
  {
    id: "join",
    track: "code",
    band: "sql",
    prompt: "JOIN в SQL нужен, чтобы…",
    options: ["Удалить таблицу", "Собрать строки из связанных таблиц", "Зашифровать пароль", "Запустить сервер"],
    answer: 1,
  },
  {
    id: "http",
    track: "code",
    band: "http",
    prompt: "Чем GET отличается от POST в обычном API?",
    options: ["Оба только удаляют", "GET читает, POST создаёт", "GET пишет в базу, POST читает", "Это названия языков"],
    answer: 1,
  },
  {
    id: "test",
    track: "code",
    band: "http",
    prompt: "Нормальный тест проверяет…",
    options: ["Имена переменных внутри", "Поведение: что вошло и что вышло", "Цвет темы в редакторе", "Длину файла"],
    answer: 1,
  },
  {
    id: "verb",
    track: "english",
    band: "grammar",
    prompt: "He ___ code every day.",
    options: ["write", "writes", "writing", "written"],
    answer: 1,
  },
  {
    id: "have",
    track: "english",
    band: "grammar",
    prompt: "Какая фраза собрана верно?",
    options: ["I has a function", "I have a function that returns a number", "I having function", "I haves return"],
    answer: 1,
  },
  {
    id: "bug",
    track: "english",
    band: "work",
    prompt: "Как лучше начать сообщение о баге?",
    options: [
      "It no work, fix",
      "When I send an empty title, I expect an error, but I get 200",
      "Bug bug bug",
      "Please do everything ASAP",
    ],
    answer: 1,
  },
  {
    id: "endpoint",
    track: "english",
    band: "work",
    prompt: "Endpoint — это…",
    options: ["Конец файла", "Адрес и метод, куда приходит запрос", "Ошибка типов", "Комментарий в коде"],
    answer: 1,
  },
];

export type PlacementResult = {
  code: number;
  english: number;
  fromDay: number;
  line: string;
};

export function gradePlacement(picks: Record<string, number>): PlacementResult {
  const hit = (id: string) => {
    const question = PLACEMENT.find((item) => item.id === id);
    return question ? picks[id] === question.answer : false;
  };
  const basic = ["return", "dict", "branch"].filter(hit).length;
  const sql = hit("join");
  const http = ["http", "test"].filter(hit).length;
  const english = PLACEMENT.filter((item) => item.track === "english" && hit(item.id)).length;
  const code = basic + (sql ? 1 : 0) + http;

  let codeDay = 1;
  if (basic >= 2 && !sql) codeDay = 3;
  if (sql && http < 2) codeDay = 6;
  if (sql && http === 2 && basic >= 2) codeDay = 10;
  if (basic === 3 && sql && http === 2) codeDay = 15;

  let englishDay = 1;
  if (english === 2) englishDay = 3;
  if (english === 3) englishDay = 6;
  if (english >= 4) englishDay = 10;

  const fromDay = Math.min(codeDay, englishDay);
  const line =
    fromDay === 1
      ? "Старт с дня 1. Дыр хватает, повторять базу полезнее, чем геройствовать."
      : `Код тянет на день ${codeDay}, английский на день ${englishDay}. Кампания начнётся с дня ${fromDay}, раньше не гоняю.`;
  return { code, english, fromDay, line };
}
