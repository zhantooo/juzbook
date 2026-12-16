/**
 * ҰБТ спецификациясы бойынша бекіту сұрақтарын құрастыру.
 *
 * Сұрақтың пішіні JUZ40 базасын талдауға сүйенеді (2026-12-15):
 *  - сұрақтың өзі көбіне оқулықтағы анықтама, тек термин алынып тасталған:
 *    кітапта «X – Y» болса, сұрақ «Y», жауабы «X»;
 *  - нұсқалардың бәрі бір топтан (бір жіктеудің мүшелері), сондықтан
 *    оқушы ұғымды білмесе, шатасады;
 *  - бір жауапты сұрақта 4 нұсқа, көп жауаптыда 6 нұсқа (1–3 дұрыс);
 *  - қиындықтың басым бөлігі A, біразы B және C.
 * JUZ40 сұрақтары көшірілмейді: сұрақтар тек біздің оқулық мәтінінен құрылады.
 */
import { Type } from "@google/genai";
import { runWithGeminiKey } from "@/lib/gemini-keys";
import { generateContentWithRetryRaw } from "@/lib/question-generator";

export type SpecQuestionKind = "single" | "multi";

export type SpecQuestion = {
  kind: SpecQuestionKind;
  prompt: string;
  options: string[];
  answerIndexes: number[];
  difficulty: "easy" | "medium" | "hard";
  explanation: string;
  evidence: string;
  specCode: string;
};

type RawQuestion = {
  kind?: unknown;
  stem?: unknown;
  options?: unknown;
  correct?: unknown;
  level?: unknown;
  explanation?: unknown;
  evidence?: unknown;
  objective?: unknown;
};

/** Есеп пен код сұрақтары көп келетін бөлімдер */
const PRACTICAL_SECTIONS = [
  "Есептеу жүйелері",
  "Ақпаратты кодтау",
  "Ақпаратты ұсыну және өлшеу",
  "Компьютердің логикалық негіздері",
  "Python",
  "Алгоритмдер",
  "SQL",
  "Web-жобалау",
  "электрондық кестелер"
];

const SYSTEM_INSTRUCTION = [
  "Сен ҰБТ-ға (Ұлттық бірыңғай тестілеу) информатика пәнінен тест құрастыратын тәжірибелі әдіскерсің.",
  "Тек берілген оқулық мәтініне сүйен. Мәтінде жоқ фактіні қоспа.",
  "Барлық сұрақ, нұсқа және түсіндірме әдеби қазақ тілінде болсын.",
  "Жауапты тек JSON түрінде қайтар."
].join(" ");

function buildPrompt(input: {
  topicTitle: string;
  section: string;
  objectives: { code: string; text: string }[];
  text: string;
  count: number;
  avoid: string[];
}) {
  const practical = PRACTICAL_SECTIONS.some((part) => input.section.includes(part));
  const multiCount = Math.max(1, Math.round(input.count * 0.3));
  const hardCount = Math.max(1, Math.round(input.count * 0.1));
  const mediumCount = Math.max(1, Math.round(input.count * 0.25));

  return `Бөлім: ${input.section}
Тақырып: ${input.topicTitle}
Оқу мақсаттары:
${input.objectives.map((objective) => `- ${objective.code}: ${objective.text}`).join("\n")}

ОҚУЛЫҚ МӘТІНІ:
"""
${input.text}
"""

Осы мәтін бойынша ҰБТ форматындағы ${input.count} тест сұрағын құрастыр.

ҚҰРЫЛЫМ:
1. ${input.count - multiCount} сұрақ — kind "single": дәл 4 нұсқа, біреуі ғана дұрыс.
2. ${multiCount} сұрақ — kind "multi": дәл 6 нұсқа, 2 немесе 3-еуі дұрыс. Мұндай сұрақтың соңы «…-(лар)ы», «…таңдаңыз», «…сан(дар)» сияқты көпше белгімен аяқталсын.
3. Деңгей: ${hardCount} сұрақ "C" (талдау, салыстыру, бірнеше қадамды есеп), ${mediumCount} сұрақ "B" (қолдану, мысал бойынша анықтау), қалғаны "A" (анықтама, термин, жіктеу).

СҰРАҚТЫҢ МӘТІНІ:
- Ең жақсы әдіс: мәтіндегі «Термин – анықтама» сөйлемін алып, сұраққа анықтаманы бер, жауабы термин болсын. Сұрақ толық емес сөйлем түрінде болуы мүмкін (мысалы «… бұзылатын ақпараттың қасиеті»), сұрақ белгісі міндетті емес.
- Сұраққа жауаптың өзін немесе оның түбірін жазба.
- «Оқулық мәтіні бойынша», «мәтінде айтылғандай», «кітапқа сәйкес» деген сөздерді ЖАЗБА: сұрақ оқулыққа сілтемесіз, ҰБТ-дағыдай тұрсын.
- Сөздің жалғауын дефиспен бөлме («құрылғылар-ды» емес, «құрылғыларды»); көпше белгіні тек жақшамен жаз: «құрылғы(лар)ы».
- Нөмір («1.», «B)») және «суретте көрсетілген» деген сөз болмасын: сурет жоқ.
${practical ? "- Бұл бөлімде сұрақтардың кемінде үштен бірі есеп немесе код болсын: санау жүйесіне аудару, ақпарат көлемін есептеу, логикалық өрнектің мәні, программа нәтижесін анықтау, SQL/HTML/CSS үзіндісі. Код пен есепті сұрақтың ішіне толық жаз, жауабын өзің тексеріп шық.\n" : ""}
НҰСҚАЛАР (ең маңызды бөлім):
- Барлық нұсқа бір топтан, бір жіктеуден алынсын. Мысалы, ақпарат қасиеті сұралса — нұсқалар: тұтастық, құпиялылық, қолжетімділік, түпнұсқалық. «Дискета», «принтер» сияқты тақырыптан тыс нұсқа МҮЛДЕМ болмасын.
- Жалған нұсқалар мәтіндегі көрші ұғымдардан алынсын: оқушы ұғымды нақты білмесе, шатасатындай болсын.
- Жалған нұсқа ойдан шығарылған термин болмасын («жиіліктік шина» сияқты): информатикада шын бар, бірақ бұл сұраққа сай келмейтін ұғым болсын.
- Көп жауапты сұрақтың жалған нұсқалары да сол топтан болсын (мысалы, бәрі құрылғы, бәрі параметр), күлкілі («жүйелік блоктың салмағы») нұсқа болмасын.
- Есептерде жалған жауаптар жиі жіберілетін қателерден шықсын (бір разрядқа қателесу, бит пен байтты шатастыру, индекс ауысуы, 1000 мен 1024).
- Нұсқалардың ұзындығы мен грамматикалық пішіні шамалас болсын: дұрыс жауап ең ұзыны болып ерекшеленбесін.
- «Барлығы дұрыс», «Дұрыс жауап жоқ» сияқты нұсқа болмасын. Нұсқалар қайталанбасын.

ӘР СҰРАҚТЫҢ ӨРІСТЕРІ:
- kind: "single" немесе "multi"
- stem: сұрақ мәтіні
- options: нұсқалар
- correct: дұрыс нұсқалардың индекстері (0-ден басталады)
- level: "A", "B" немесе "C"
- explanation: неге дұрыс екенін 1–2 сөйлеммен түсіндір; есеп болса, шешу жолын қысқа көрсет
- evidence: оқулық мәтінінен СӨЗБЕ-СӨЗ көшірілген 6–25 сөздік үзінді, дұрыс жауап сонда жазылған (бір әрпін де өзгертпе)
- objective: жоғарыдағы оқу мақсатының коды

${input.avoid.length ? `Мына сұрақтар бұрын құрастырылған — оларды және оларға ұқсасын ҚАЙТАЛАМА:\n${input.avoid.map((item) => `- ${item}`).join("\n")}\n` : ""}`;
}

/** Үзіндіні мәтіннен табу үшін: кіші әріп, тыныс белгісіз, бос орын біреу */
function foldForMatch(value: string) {
  return value
    .toLowerCase()
    .replace(/[«»"“”„'`’]/g, "")
    .replace(/[‐-―-]/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, " ")
    .trim();
}

function shuffleWithAnswers(options: string[], answers: number[]) {
  const order = options.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    options: order.map((index) => options[index]),
    answerIndexes: order
      .map((oldIndex, newIndex) => (answers.includes(oldIndex) ? newIndex : -1))
      .filter((index) => index >= 0)
  };
}

const LEVEL_TO_DIFFICULTY = { A: "easy", B: "medium", C: "hard" } as const;

/**
 * Модель жауабын тексереді. Жарамсыз сұрақ лақтырылмайды, жай алынып тасталады:
 * қалғаны сақталады, ал жетпегені келесі жүгірісте қайта сұралады.
 */
export function validateSpecQuestions(raw: unknown, sourceText: string, objectiveCodes: string[]) {
  const list = raw && typeof raw === "object" && Array.isArray((raw as { questions?: unknown }).questions)
    ? ((raw as { questions: RawQuestion[] }).questions)
    : [];
  const foldedSource = foldForMatch(sourceText);
  const accepted: SpecQuestion[] = [];
  const rejected: string[] = [];

  for (const item of list) {
    const kind = item.kind === "multi" ? "multi" : "single";
    const stem = typeof item.stem === "string"
      ? item.stem
          .replace(/^\s*\d+[.)]\s*/, "")
          // Модель кейде «Оқулық мәтіні бойынша» деп бастайды — ҰБТ-да мұндай сөз болмайды
          .replace(/^\s*(оқулық\s+)?мәтін(і|ге)?\s+(бойынша|сәйкес)[,:]?\s*/i, "")
          .replace(/(\p{L})-(ды|ді|ты|ті|ны|ні|лар|лер|дар|дер|тар|тер)(?![\p{L}])/gu, "$1$2")
          .trim()
      : "";
    const options = Array.isArray(item.options)
      ? item.options.filter((option): option is string => typeof option === "string").map((option) => option.replace(/^\s*[A-FА-Е][).]\s+/, "").trim())
      : [];
    const correct = Array.isArray(item.correct)
      ? [...new Set(item.correct.filter((index): index is number => Number.isInteger(index)))]
      : [];
    const evidence = typeof item.evidence === "string" ? item.evidence.trim() : "";
    const explanation = typeof item.explanation === "string" ? item.explanation.trim() : "";
    const level = item.level === "B" || item.level === "C" ? item.level : "A";
    const objective = typeof item.objective === "string" && objectiveCodes.includes(item.objective.trim())
      ? item.objective.trim()
      : objectiveCodes[0] ?? "";

    const expectedOptions = kind === "multi" ? 6 : 4;
    const validCorrect = correct.every((index) => index >= 0 && index < options.length);
    const uniqueOptions = new Set(options.map((option) => option.toLowerCase())).size === options.length;

    let reason = "";
    if (stem.length < 8) reason = "сұрақ мәтіні қысқа";
    else if (options.length !== expectedOptions) reason = "нұсқа саны дұрыс емес";
    else if (!uniqueOptions || options.some((option) => !option)) reason = "нұсқалар қайталанады";
    else if (!validCorrect) reason = "дұрыс жауап индексі жарамсыз";
    else if (kind === "single" && correct.length !== 1) reason = "бір дұрыс жауап болуы керек";
    else if (kind === "multi" && (correct.length < 1 || correct.length > 3)) reason = "1–3 дұрыс жауап болуы керек";
    else if (/(^|[^\p{L}])(суретте|суретке қара|кестеде көрсетілген)/iu.test(stem)) reason = "суретке сілтейді";
    else if (evidence.split(/\s+/).length < 4 || !foldedSource.includes(foldForMatch(evidence))) {
      reason = "дәлел мәтіннен табылмады";
    }

    if (reason) {
      rejected.push(`${reason}: ${stem.slice(0, 80)}`);
      continue;
    }

    const shuffled = shuffleWithAnswers(options, correct);
    accepted.push({
      kind,
      prompt: stem,
      options: shuffled.options,
      answerIndexes: shuffled.answerIndexes,
      difficulty: LEVEL_TO_DIFFICULTY[level],
      explanation,
      evidence,
      specCode: objective
    });
  }

  return { accepted, rejected };
}

export async function generateSpecQuestions(input: {
  topicTitle: string;
  section: string;
  objectives: { code: string; text: string }[];
  text: string;
  count: number;
  avoid: string[];
}) {
  const prompt = buildPrompt(input);
  const response = await runWithGeminiKey((ai) =>
    generateContentWithRetryRaw(ai, {
      prompt,
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                kind: { type: Type.STRING, enum: ["single", "multi"] },
                stem: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correct: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                level: { type: Type.STRING, enum: ["A", "B", "C"] },
                explanation: { type: Type.STRING },
                evidence: { type: Type.STRING },
                objective: { type: Type.STRING }
              },
              required: ["kind", "stem", "options", "correct", "level", "explanation", "evidence", "objective"]
            }
          }
        },
        required: ["questions"]
      }
    })
  );

  const raw = response.text;
  if (!raw) {
    throw new Error("Модель бос жауап қайтарды.");
  }

  return validateSpecQuestions(JSON.parse(raw), input.text, input.objectives.map((objective) => objective.code));
}
