export type PracticeLang = "web" | "php" | "sql";

/**
 * Бір талап. Оқушы қай жерде қателескенін көруі үшін әр талап бөлек тексеріледі.
 *
 * test   — оқшауланған iframe ішінде есептелетін JS өрнегі (HTML, CSS, JS, PHP)
 * re     — код мәтініне қойылатын регулярлы өрнек
 * result — нәтиже үлгі шешімнің нәтижесімен бірдей болуы керек (SQL, PHP)
 * probe  — тапсырманың probe сұранысының нәтижесі үлгімен бірдей болуы керек
 */
export type PracticeCheck = {
  label: string;
  test?: string;
  re?: string;
  result?: true;
  probe?: true;
  /** Қадамның өз талабы: нәтиже дұрыс шықса, басқаша жазылған код та қабылданады */
  soft?: true;
};

export type PracticeFiles = Record<string, string>;

export type PracticeRequest = {
  method?: "GET" | "POST";
  get?: Record<string, string>;
  post?: Record<string, string>;
};

/** Тапсырманың өзегі: код, шешім, талап. Түсіндірмесі lib/practice/guides ішінде бөлек жазылады */
export type AuthoredTask = {
  id: string;
  title: string;
  /** Сабақтың бастапқы күйі. Бірінші файл — негізгі файл */
  files: PracticeFiles;
  solution: PracticeFiles;
  hint: string;
  /** PDF конспектіден осы тапсырма жаттықтыратын элементтер */
  covers: string[];
  checks: PracticeCheck[];
  /** SQL мен PHP: қай дерекқор ашық тұрады */
  database?: string;
  /** Тексеру кезінде орындалатын қосымша сұраныс */
  probe?: string;
  /** PHP: беттің қандай сұраныстармен ашылатыны */
  runs?: PracticeRequest[];
  /** Тексеру кезіндегі prompt()/confirm() жауаптары */
  answers?: { prompt?: string | null; confirm?: boolean };
};

export type PracticeStep = {
  /** Не істеу керек */
  do: string;
  /** Қалай жазылады: орнына қойылатын сөздері бар үлгі */
  how: string;
  /** Осы қадамды тексеретін талаптардың checks ішіндегі нөмірлері */
  checks: number[];
};

export type PracticeTask = AuthoredTask & {
  /** Жаңа тег не команда не істейді */
  about: string;
  steps: PracticeStep[];
};

export type PracticeSection<T = PracticeTask> = { title: string; tasks: T[] };

export type PracticeTrack<T = PracticeTask> = {
  id: string;
  title: string;
  description: string;
  lang: PracticeLang;
  /** Қай PDF конспект бойынша жасалды */
  source: string;
  sections: PracticeSection<T>[];
};
