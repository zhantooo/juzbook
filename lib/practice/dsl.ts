import { asPage } from "@/lib/practice/page";
import type { AuthoredTask, PracticeCheck, PracticeFiles } from "@/lib/practice/types";

const js = JSON.stringify;

/** Бастапқы HTML кодта осы селекторға сай элемент бар */
export const has = (selector: string, label: string): PracticeCheck => ({
  label,
  test: `!!doc.querySelector(${js(selector)})`
});

/** Осындай элементтің саны кемінде n */
export const count = (selector: string, n: number, label: string): PracticeCheck => ({
  label,
  test: `doc.querySelectorAll(${js(selector)}).length >= ${n}`
});

/** Элементтің мәтіні дәл осындай */
export const text = (selector: string, value: string, label?: string): PracticeCheck => ({
  label: label ?? `Мәтіні дұрыс: «${value}»`,
  test: `$$raw(${js(selector)}).some((el) => norm(el.textContent) === ${js(value)})`
});

/** Браузер есептеген стиль осы мәнге тең */
export const style = (selector: string, property: string, value: string, label?: string): PracticeCheck => ({
  label: label ?? `\`${property}: ${value}\` қолданылды`,
  test: `same(${js(selector)}, ${js(property)}, ${js(value)})`
});

/** Код мәтінінде осы құрылым бар */
export const code = (re: string, label: string): PracticeCheck => ({ label, re });

export const test = (expression: string, label: string): PracticeCheck => ({ label, test: expression });

export const result = (label = "Нәтижең «Керек нәтижемен» бірдей"): PracticeCheck => ({ label, result: true });

export const probe = (label: string): PracticeCheck => ({ label, probe: true });

type Draft = Omit<AuthoredTask, "files" | "solution"> & {
  files?: PracticeFiles | string;
  solution: PracticeFiles | string;
};

const make = (main: string) => (draft: Draft): AuthoredTask => ({
  ...draft,
  files: typeof draft.files === "string" || !draft.files ? { [main]: draft.files ?? "" } : draft.files,
  solution: typeof draft.solution === "string" ? { [main]: draft.solution } : draft.solution
});

/** Беттің бөліктері де, шешімі де толық құжат болып беріледі. Фрейм ішінде ашылатын қосымша беттер сол күйінде қалады */
const wrapPage = (files: PracticeFiles): PracticeFiles => ({ ...files, "index.html": asPage(files["index.html"]) });
/** Беттің қаңқасын оқушы өзі жазатын тапсырмаларға */
export const bareHtmlTask = make("index.html");

export const htmlTask = (draft: Draft): AuthoredTask => {
  const task = bareHtmlTask(draft);
  return { ...task, files: wrapPage(task.files), solution: wrapPage(task.solution) };
};
export const phpTask = make("main.php");
export const sqlTask = make("query.sql");

/** CSS жаттығуы: HTML дайын тұрады, оқушы style.css жазады */
export function cssTask(draft: Omit<AuthoredTask, "files" | "solution"> & { html: string; css?: string; solution: string }): AuthoredTask {
  const { html, css = "", solution, ...rest } = draft;
  const page = asPage(`<link rel="stylesheet" href="style.css">\n${html}`);
  return {
    ...rest,
    files: { "style.css": css, "index.html": page },
    solution: { "style.css": solution, "index.html": page }
  };
}
