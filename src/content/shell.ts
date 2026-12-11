import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  CalendarDays,
  Flag,
  GitBranch,
  GraduationCap,
  LayoutDashboard,
  Library,
  Medal,
  UserRound,
  Wallet,
} from "lucide-react";

export type NavItem = {
  to: "/" | "/quests" | "/academy" | "/skills" | "/life" | "/finance" | "/freelance" | "/knowledge" | "/achievements" | "/profile";
  label: string;
  index: string;
  icon: LucideIcon;
  purpose: string;
  mobile: boolean;
};

export const NAV: NavItem[] = [
  {
    to: "/",
    label: "Обзор",
    index: "01",
    icon: LayoutDashboard,
    purpose: "Кампания, сегодня и куда идти дальше.",
    mobile: true,
  },
  {
    to: "/quests",
    label: "Квесты",
    index: "02",
    icon: Flag,
    purpose: "Основные, побочные и испытания.",
    mobile: true,
  },
  {
    to: "/academy",
    label: "Академия",
    index: "03",
    icon: GraduationCap,
    purpose: "Python, backend и английский для работы.",
    mobile: true,
  },
  {
    to: "/skills",
    label: "Навыки",
    index: "04",
    icon: GitBranch,
    purpose: "Семь веток. Уровень навыка — не диплом.",
    mobile: false,
  },
  {
    to: "/life",
    label: "Жизнь",
    index: "05",
    icon: CalendarDays,
    purpose: "Задачи, расписание и привычки.",
    mobile: true,
  },
  {
    to: "/finance",
    label: "Финансы",
    index: "06",
    icon: Wallet,
    purpose: "Ручной учёт в рублях.",
    mobile: false,
  },
  {
    to: "/freelance",
    label: "Фриланс",
    index: "07",
    icon: Briefcase,
    purpose: "Проекты, сроки и портфолио.",
    mobile: false,
  },
  {
    to: "/knowledge",
    label: "Знания",
    index: "08",
    icon: Library,
    purpose: "След закрытых дней, не склад пустых заметок.",
    mobile: false,
  },
  {
    to: "/achievements",
    label: "Награды",
    index: "09",
    icon: Medal,
    purpose: "Первый день, боссы, серия.",
    mobile: false,
  },
  {
    to: "/profile",
    label: "Профиль",
    index: "10",
    icon: UserRound,
    purpose: "Класс, настройки и будущая статистика.",
    mobile: false,
  },
];

export const MOBILE_NAV = NAV.filter((item) => item.mobile);
export const MORE_NAV = NAV.filter((item) => !item.mobile);

export type LessonGroup = {
  label: string;
  items: string[];
};

export type Chapter = {
  index: string;
  title: string;
  codename: string;
  summary: string;
  groups: LessonGroup[];
  boss: string;
};

export const CAMPAIGN = "Стать разработчиком";

export const CHAPTERS: Chapter[] = [
  {
    index: "01",
    title: "Основа",
    codename: "Foundation",
    summary: "Python, Git и простой английский, на котором можно рассказать о своём проекте.",
    groups: [
      {
        label: "Программирование",
        items: [
          "Типы, переменные и ветвления",
          "Функции и области видимости",
          "Списки, словари и множества",
          "Классы и объекты",
          "Git: коммит, ветка, история",
          "Поиск и сортировка",
        ],
      },
      {
        label: "Английский",
        items: [
          "Present Simple и вопросы",
          "Словарь дня и работы",
          "Короткий диалог о себе",
          "Восемь предложений о своём проекте",
        ],
      },
    ],
    boss: "Консольное приложение с хранением данных",
  },
  {
    index: "02",
    title: "Базы данных",
    codename: "Databases",
    summary: "SQL, связи таблиц и умение объяснить схему словами.",
    groups: [
      {
        label: "Программирование",
        items: [
          "SELECT, фильтры и сортировка",
          "JOIN нескольких таблиц",
          "GROUP BY и агрегаты",
          "Подзапросы",
          "Индексы и план запроса",
          "SQLAlchemy: модели и сессии",
          "Alembic: миграции",
        ],
      },
      {
        label: "Английский",
        items: [
          "Чтение страницы документации",
          "Описание схемы базы",
          "Объяснение SQL-запроса простыми словами",
        ],
      },
    ],
    boss: "Система данных со связанными таблицами",
  },
  {
    index: "03",
    title: "Backend",
    codename: "Backend Engineering",
    summary: "HTTP, REST и FastAPI: контракт, доступ, ошибки.",
    groups: [
      {
        label: "Программирование",
        items: [
          "Методы, статусы и заголовки HTTP",
          "Ресурсы и контракт REST",
          "Маршруты и схемы FastAPI",
          "Асинхронные эндпоинты",
          "Сессия и проверка доступа",
          "Валидация входных данных",
          "Единый формат ошибок",
        ],
      },
      {
        label: "Английский",
        items: [
          "Документация эндпоинта",
          "Технический диалог о баге",
          "Архитектура в одном абзаце",
        ],
      },
    ],
    boss: "Backend с API и PostgreSQL",
  },
  {
    index: "04",
    title: "Инструменты",
    codename: "Professional Tools",
    summary: "Тесты, контейнер, логи и путь до деплоя.",
    groups: [
      {
        label: "Программирование",
        items: [
          "Pytest: поведение, не реализация",
          "Образ и compose в Docker",
          "Процессы, файлы и права в Linux",
          "Логи, которые можно читать",
          "Кэш и очереди в Redis",
          "Пайплайн на каждый пуш",
          "Деплой и откат",
        ],
      },
      {
        label: "Английский",
        items: [
          "Пошаговая инструкция",
          "README для незнакомого разработчика",
          "Документация запуска",
        ],
      },
    ],
    boss: "Приложение с тестами и Docker",
  },
  {
    index: "05",
    title: "Архитектура",
    codename: "Software Architecture",
    summary: "Границы модулей, компромиссы и разговор о них.",
    groups: [
      {
        label: "Программирование",
        items: [
          "SOLID на своём коде",
          "Паттерны, которые уместны",
          "Границы модулей",
          "Медленные запросы",
          "Нагрузка и узкие места",
          "Эскиз системы до кода",
        ],
      },
      {
        label: "Английский",
        items: [
          "Аргумент за техническое решение",
          "Разбор архитектуры с собеседником",
          "Компромисс: что отдали и почему",
        ],
      },
    ],
    boss: "Спроектировать и собрать сервис",
  },
  {
    index: "06",
    title: "Испытание",
    codename: "Middle Trial",
    summary: "Один проект, в котором сходятся backend, данные, тесты и объяснение решений.",
    groups: [
      {
        label: "Состав",
        items: [
          "Python backend",
          "PostgreSQL",
          "REST API",
          "Авторизация",
          "Тесты",
          "Docker",
          "Документация",
          "Обработка ошибок",
          "Деплой",
          "Обоснование архитектуры",
        ],
      },
      {
        label: "Защита",
        items: [
          "Объяснить устройство приложения",
          "Исправить найденные ошибки",
          "Ответить на технические вопросы",
          "Описать ограничения решения",
        ],
      },
    ],
    boss: "Итоговый сервис и устная защита",
  },
];

export const SKILL_TREES = [
  {
    title: "Backend Engineering",
    summary: "Сервер, контракт API и проверка своего кода.",
    nodes: ["Backend Fundamentals", "API Engineering", "Testing"],
  },
  {
    title: "Database Engineering",
    summary: "Запросы, связи и миграции без потери данных.",
    nodes: ["SQL Basics", "Database Mastery", "Migrations"],
  },
  {
    title: "Software Architecture",
    summary: "Границы системы и цена каждого решения.",
    nodes: ["SOLID", "Design Patterns", "System Design"],
  },
  {
    title: "English Fluency",
    summary: "Грамматика, технический язык и речь.",
    nodes: ["Grammar", "Technical English", "Speaking"],
  },
  {
    title: "Productivity",
    summary: "План на день, привычки и честный ритм.",
    nodes: ["Planning", "Habits", "Focus"],
  },
  {
    title: "Financial Intelligence",
    summary: "Учёт в рублях, категории и цели.",
    nodes: ["Ledger", "Categories", "Goals"],
  },
  {
    title: "Freelance Skills",
    summary: "Оценка, сдача работы и портфолио.",
    nodes: ["Scoping", "Delivery", "Portfolio"],
  },
];

export const QUEST_LANES = [
  {
    title: "Основной",
    kicker: "Main",
    points: ["Программирование", "Английский", "Проверки по главам"],
  },
  {
    title: "Побочный",
    kicker: "Side",
    points: ["Привычки", "Расписание", "Финансы", "Проекты", "Знания"],
  },
  {
    title: "Испытание",
    kicker: "Boss",
    points: ["Составной проект", "Экзамен", "Несколько навыков сразу"],
  },
];

export const LIFE_BLOCKS = [
  {
    title: "Задачи",
    text: "Короткий список с сроком. Без серии, которую стыдно порвать.",
  },
  {
    title: "Расписание",
    text: "Блоки дня. Пропущенный день не обнуляет кампанию.",
  },
  {
    title: "Привычки",
    text: "Редкие и ежедневные. Отметка появится вместе с сохранением.",
  },
];

export const FINANCE_FLOWS = ["Поступления", "Расходы", "Баланс месяца"];

export const FINANCE_CATEGORIES = {
  out: ["Жильё", "Еда", "Транспорт", "Обучение", "Подписки", "Прочее"],
  inn: ["Работа", "Фриланс", "Прочее"],
};

export const PROJECT_FIELDS = [
  "Название",
  "Статус",
  "Дедлайн",
  "Технологии",
  "Репозиторий",
  "Результат",
];

export const NOTE_KINDS = ["Заметка", "Ссылка", "Код"];

export const PROFILE_STATS = [
  { label: "Уровень", value: "—" },
  { label: "Опыт", value: "—" },
  { label: "Кредиты", value: "—" },
  { label: "Очки навыков", value: "—" },
];

export const SETTINGS = [
  { label: "Язык", value: "Русский" },
  { label: "Валюта", value: "RUB" },
  { label: "Класс", value: "Novice Developer" },
  { label: "Кампания", value: CAMPAIGN },
  { label: "Уведомления", value: "Выключены" },
];
