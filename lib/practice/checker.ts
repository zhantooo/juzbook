import { buildPreview } from "@/lib/practice/preview";
import { runPhp, runSql, type SqlOutcome, type SqlResult } from "@/lib/practice/runner";
import type { PracticeFiles, PracticeLang, PracticeTask } from "@/lib/practice/types";

export type CheckOutcome = { passed: boolean; results: boolean[]; error: string | null };

const IFRAME_LIMIT_MS = 6_000;

/** Түсініктеме ішіне жазылған код талапты орындады деп саналмауы керек */
function stripComments(source: string, lang: PracticeLang): string {
  if (lang === "sql") {
    return source.replace(/--.*$|#.*$|\/\*[\s\S]*?\*\//gm, " ");
  }
  // <script> ішіндегі <!-- --> ескі браузерге арналған жазу, ол түсініктеме емес
  return source.replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//gi, (part) =>
    /^<script/i.test(part) ? part : " "
  );
}

/** JS өрнектерін жасырын, оқшауланған iframe ішінде есептейді */
function evaluateInFrame(html: string, files: PracticeFiles, tests: string[], task: PracticeTask, outs?: string[]): Promise<boolean[]> {
  if (!tests.length) {
    return Promise.resolve([]);
  }

  return new Promise((resolve) => {
    const id = crypto.randomUUID();
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts allow-forms");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    // Экраннан тыс немесе display:none болса, браузер орналасуды есептемейді:
    // getBoundingClientRect() нөл қайтарады. Сондықтан экран ішінде, бірақ мөлдір
    frame.style.cssText = "position:fixed;left:0;top:0;width:900px;height:700px;border:0;opacity:0;pointer-events:none;z-index:-1";

    const finish = (results: boolean[]) => {
      clearTimeout(timer);
      window.removeEventListener("message", onMessage);
      frame.remove();
      resolve(results);
    };
    const onMessage = (event: MessageEvent) => {
      if (event.source === frame.contentWindow && event.data?.juz === id && event.data.type === "checks") {
        finish(tests.map((_, index) => event.data.results[index] === true));
      }
    };
    const timer = setTimeout(() => finish(tests.map(() => false)), IFRAME_LIMIT_MS);

    window.addEventListener("message", onMessage);
    frame.srcdoc = buildPreview(html, files, {
      id,
      mode: "check",
      answers: task.answers,
      tests,
      context: { src: Object.values(files).join("\n"), html, files, outs }
    });
    document.body.appendChild(frame);
  });
}

const lastTable = (results: SqlResult[]) => [...results].reverse().find((item) => item.columns);

function sameRows(actual: SqlResult | undefined, expected: SqlResult | undefined, ordered: boolean): boolean {
  if (!actual?.rows || !expected?.rows) {
    return !actual?.rows && !expected?.rows;
  }
  const lines = (item: SqlResult) => {
    const rows = (item.rows ?? []).map((row) => JSON.stringify(row));
    return ordered ? rows : rows.sort();
  };
  return actual.columns?.length === expected.columns?.length && lines(actual).join("\n") === lines(expected).join("\n");
}

const plainText = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export async function checkTask(task: PracticeTask, lang: PracticeLang, files: PracticeFiles): Promise<CheckOutcome> {
  const source = stripComments(Object.values(files).join("\n"), lang);
  const matches = (re: string) => new RegExp(re, "iu").test(source);
  const main = Object.keys(task.files)[0];
  const tests = task.checks.filter((check) => check.test).map((check) => check.test as string);

  let error: string | null = null;
  let evaluated: boolean[] = [];
  let resultOk = false;
  let probeOk = false;

  if (lang === "sql") {
    const run = (code: string): Promise<SqlOutcome> => runSql({ code, database: task.database, probe: task.probe });
    const mine = await run(files[main]);
    const expected = await run(task.solution[main]);
    error = mine.error;
    resultOk = !error && sameRows(lastTable(mine.results), lastTable(expected.results), /order\s+by/i.test(task.solution[main]));
    probeOk = !error && JSON.stringify(mine.probe) === JSON.stringify(expected.probe);
  } else if (lang === "php") {
    const run = async (input: PracticeFiles) => {
      const outputs: string[] = [];
      let probe: SqlResult[] | null = null;
      let failure: string | null = null;
      for (const [index, request] of (task.runs ?? [{}]).entries()) {
        const outcome = await runPhp({
          files: input,
          entry: main,
          request,
          reset: index === 0,
          probe: task.probe ? { sql: task.probe, database: task.database ?? "kaz_mus_instruments" } : undefined
        });
        outputs.push(outcome.output);
        probe = outcome.probe;
        failure ??= outcome.error ?? outcome.output.match(/(?:Parse|Fatal) error: .*/)?.[0] ?? null;
      }
      return { outputs, probe, failure };
    };
    const mine = await run(files);
    const expected = await run(task.solution);
    error = mine.failure;
    resultOk = !error && mine.outputs.map(plainText).join("\n") === expected.outputs.map(plainText).join("\n");
    probeOk = !error && JSON.stringify(mine.probe) === JSON.stringify(expected.probe);
    evaluated = await evaluateInFrame(mine.outputs[0] ?? "", files, tests, task, mine.outputs);
  } else {
    evaluated = await evaluateInFrame(files["index.html"] ?? files[main], files, tests, task);
  }

  let testIndex = 0;
  const results = task.checks.map((check) => {
    const parts: boolean[] = [];
    if (check.test) parts.push(evaluated[testIndex++] ?? false);
    if (check.re) parts.push(matches(check.re));
    if (check.result) parts.push(resultOk);
    if (check.probe) parts.push(probeOk);
    return parts.length > 0 && parts.every(Boolean);
  });

  return { passed: !error && results.every(Boolean), results, error };
}
