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
};

export type PracticeFiles = Record<string, string>;

export type PracticeRequest = {
  method?: "GET" | "POST";
  get?: Record<string, string>;
  post?: Record<string, string>;
};

export type PracticeTask = {
  id: string;
  title: string;
  /** Тапсырма мәтіні: `код` пен бос жолмен бөлінген азатжолдар */
  text: string;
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

export type PracticeSection = { title: string; tasks: PracticeTask[] };

export type PracticeTrack = {
  id: string;
  title: string;
  description: string;
  lang: PracticeLang;
  /** Қай PDF конспект бойынша жасалды */
  source: string;
  sections: PracticeSection[];
};
