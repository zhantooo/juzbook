"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleAlert, CircleCheck, Eye, Lightbulb, RotateCcw, SquareCheckBig } from "lucide-react";
import { CodeText } from "@/components/practice/code-editor";
import { langOfFile } from "@/components/practice/highlight";
import { RichText } from "@/components/practice/rich-text";
import { StepList } from "@/components/practice/step-list";
import { Workspace } from "@/components/practice/workspace";
import { SiteHeader } from "@/components/site/site-header";
import { useAuth } from "@/components/state/auth-context";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { checkTask, type CheckOutcome } from "@/lib/practice/checker";
import { progressKey } from "@/lib/practice/progress";
import { warmUp } from "@/lib/practice/runner";
import type { PracticeFiles, PracticeLang, PracticeTask } from "@/lib/practice/types";

export type TaskOutline = { title: string; tasks: { id: string; title: string }[] }[];

const draftKey = (key: string) => `juzbook-practice-draft:${key}`;

/** Тапсырма өзгерсе, ескі жоба файлдарының құрамы сәйкес келмеуі мүмкін */
function readDraft(key: string, files: PracticeFiles): PracticeFiles | null {
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey(key)) ?? "null") as PracticeFiles | null;
    const valid = draft && Object.keys(files).every((name) => typeof draft[name] === "string");
    return valid ? Object.fromEntries(Object.keys(files).map((name) => [name, draft[name]])) : null;
  } catch {
    return null;
  }
}

export function PracticeTaskPage({
  track,
  outline,
  task
}: {
  track: { id: string; title: string; lang: PracticeLang };
  outline: TaskOutline;
  task: PracticeTask;
}) {
  const { practiceProgress, completePractice } = useAuth();
  const key = progressKey(track.id, task.id);
  const [files, setFiles] = useState<PracticeFiles>(task.files);
  const [outcome, setOutcome] = useState<CheckOutcome | null>(null);
  // Код өзгерсе, жасыл белгілер қалады, бірақ қорытынды хабарлама ескіреді
  const [stale, setStale] = useState(false);
  const [opened, setOpened] = useState<number | null>(0);
  // Соңғы тексеруде қадам алға жылжыды ма: онда қате емес, келесі қадам айтылады
  const [advanced, setAdvanced] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const extraRef = useRef<HTMLDivElement | null>(null);
  const [checking, setChecking] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const flat = outline.flatMap((section) => section.tasks);
  const index = flat.findIndex((item) => item.id === task.id);
  const previous = flat[index - 1];
  const next = flat[index + 1];
  const done = new Set(practiceProgress);
  const doneCount = flat.filter((item) => done.has(progressKey(track.id, item.id))).length;
  const results = outcome?.results.length ? outcome.results : null;
  const firstOpen = (values: boolean[]) => task.steps.findIndex((step) => !step.checks.every((item) => values[item]));
  const current = results ? firstOpen(results) : 0;
  const passedSteps = results ? task.steps.filter((step) => step.checks.every((item) => results[item])).length : 0;
  const targets = Object.keys(task.files).filter((name) => task.files[name] !== task.solution[name]);
  // Бет қаңқасы дайын тұрса, оқушыға оның дәл қай жеріне жазатыны айтылады
  const outsideBody = (name: string, code: string) => (/\.(html|php)$/.test(name) ? code.replace(/(<body[^>]*>)[\s\S]*(<\/body>)/i, "$1$2") : "");
  const inBody = targets.length === 1 && /<body/i.test(task.files[targets[0]]) && outsideBody(targets[0], task.files[targets[0]]) === outsideBody(targets[0], task.solution[targets[0]]);
  const hrefOf = (id: string) => `/practice/${track.id}/${id}`;

  useEffect(() => {
    const draft = readDraft(key, task.files);
    if (draft) setFiles(draft);
    if (track.lang !== "web") warmUp(track.lang);
  }, [key, task.files, track.lang]);

  useEffect(() => {
    if (showHint || showSolution) extraRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [showHint, showSolution]);

  // Тексергеннен кейін кезектегі қадам сол жақ бағанда көрініп тұруы керек
  useEffect(() => {
    const panel = panelRef.current;
    const step = panel?.querySelector("li[aria-current=step]");
    if (outcome && panel && step) {
      panel.scrollTo({ top: panel.scrollTop + step.getBoundingClientRect().top - panel.getBoundingClientRect().top - 8, behavior: "smooth" });
    }
  }, [outcome]);

  const change = (value: PracticeFiles) => {
    setFiles(value);
    setStale(true);
    try {
      localStorage.setItem(draftKey(key), JSON.stringify(value));
    } catch {
      // Жад толы болса, код тек осы бетте сақталады
    }
  };

  const reset = () => {
    setFiles(task.files);
    setOutcome(null);
    setOpened(0);
    localStorage.removeItem(draftKey(key));
  };

  const check = async () => {
    setChecking(true);
    try {
      const value = await checkTask(task, track.lang, files);
      const reached = firstOpen(value.results);
      setAdvanced(reached > current);
      setOutcome(value);
      setStale(false);
      setOpened(reached < 0 ? null : reached);
      if (value.passed) completePractice(key);
    } catch (error) {
      setOutcome({ passed: false, results: [], error: error instanceof Error ? error.message : String(error), note: null });
      setStale(false);
      setAdvanced(false);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="page-shell">
      <SiteHeader />
      <main id="juz-main" className="mx-auto w-full max-w-[1800px] px-4 py-6 sm:px-6">
        <div className="grid gap-6 xl:h-[calc(100vh_-_8.5rem)] xl:min-h-[36rem] xl:grid-cols-[28rem_minmax(0,1fr)]">
          <div ref={panelRef} className="custom-scrollbar min-h-0 xl:overflow-y-auto xl:pr-2">
            <nav aria-label="Бөлім" className="flex items-center justify-between gap-3 text-sm">
              <Link href={`/practice/${track.id}`} className="inline-flex items-center gap-2 font-semibold text-sky-700 hover:underline dark:text-cyan-300">
                <ArrowLeft className="h-4 w-4" />
                {track.title}
              </Link>
              <span className="text-slate-600 dark:text-zinc-400">
                {index + 1} / {flat.length}
              </span>
            </nav>

            <h1 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-slate-900 dark:text-zinc-50">{task.title}</h1>
            {done.has(key) ? (
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                <CircleCheck className="h-4 w-4" />
                Орындалған
              </p>
            ) : null}

            <p className="mt-3 text-base leading-7 text-slate-700 dark:text-zinc-300">
              <RichText text={task.about} />
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-zinc-300">
              Кодты{" "}
              {targets.map((name, position) => (
                <span key={name}>
                  {position ? ", " : ""}
                  <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.9em] text-slate-900 dark:bg-zinc-800 dark:text-zinc-100">{name}</code>
                </span>
              ))}{" "}
              {targets.length > 1 ? "файлдарына" : inBody ? "файлындағы <body> мен </body> арасына" : "файлына"} жазасың. Дайын болғанда қандай болатынын «Керек нәтиже» қойындысынан көр.
            </p>

            <div className="mt-6 flex items-baseline justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-50">Не істеу керек</h2>
              <span className="text-sm text-slate-600 dark:text-zinc-400">
                {task.steps.length} қадамның {passedSteps} дайын
              </span>
            </div>
            <StepList task={task} results={results} current={current} opened={opened} onToggle={(step) => setOpened((value) => (value === step ? null : step))} />

            <div ref={extraRef}>
              {showHint ? (
                <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
                  <RichText text={task.hint} />
                </p>
              ) : null}

              {showSolution ? (
                <div className="mt-4 space-y-3">
                  <p className="text-sm text-slate-600 dark:text-zinc-400">Үлгіні қарап алып, жауып, өзің жазып шық.</p>
                  {targets.map((name) => (
                    <figure key={name} className="overflow-hidden rounded-2xl border border-slate-200 dark:border-zinc-800">
                      <figcaption className="border-b border-slate-200 bg-slate-50 px-4 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-900">{name}</figcaption>
                      <CodeText code={task.solution[name]} lang={langOfFile(name)} className="custom-scrollbar overflow-x-auto bg-white p-4 dark:bg-zinc-950" />
                    </figure>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Қадам көп болса да, тексеру батырмасы көзден таса болмауы керек */}
            <div className="mt-4 border-t border-slate-200 bg-slate-50 dark:bg-zinc-950 py-4 dark:border-zinc-800 xl:sticky xl:bottom-0">
              <div aria-live="polite">
                {outcome && !stale ? (
                  outcome.passed ? (
                    <div className="mb-4 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
                      <p className="font-semibold">Дұрыс, бәрі орындалды!</p>
                      <Link href={next ? hrefOf(next.id) : "/practice"} className="mt-2 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4">
                        {next ? `Келесі тапсырма: ${next.title}` : "Бұл соңғы тапсырма. Келесі бөлімді таңда"}
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </Link>
                    </div>
                  ) : advanced && current > 0 ? (
                    <p className="mb-4 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold leading-6 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
                      {current}-қадам дайын. Енді {current + 1}-қадамды жаз.
                    </p>
                  ) : (
                    <div className="mb-4 flex gap-2 rounded-2xl bg-rose-50 p-4 text-sm leading-6 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                      <CircleAlert className="mt-1 h-4 w-4 shrink-0" />
                      <div className="min-w-0 break-words">
                        <p className="font-semibold">{current >= 0 ? `${current + 1}-қадам әлі дұрыс емес.` : "Кодта қате бар."}</p>
                        {outcome.error ?? outcome.note ? <p>{outcome.error ?? outcome.note}</p> : <p>Қызыл белгісі бар талапты түзетіп, қайта тексер.</p>}
                      </div>
                    </div>
                  )
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={check} disabled={checking}>
                  {checking ? <Spinner /> : <SquareCheckBig className="h-4 w-4" />}
                  Тексеру
                </Button>
                <Button variant="secondary" onClick={() => setShowHint((value) => !value)} aria-expanded={showHint}>
                  <Lightbulb className="h-4 w-4" />
                  Кеңес
                </Button>
                <Button variant="ghost" onClick={() => setShowSolution((value) => !value)} aria-expanded={showSolution}>
                  <Eye className="h-4 w-4" />
                  Үлгі
                </Button>
              </div>
            </div>
          </div>

          <div className="h-[48rem] min-w-0 md:h-[36rem] xl:h-full">
            <Workspace
              lang={track.lang}
              files={files}
              database={task.database}
              target={task.solution}
              onChange={change}
              actions={
                <Button size="sm" variant="ghost" onClick={reset}>
                  <RotateCcw className="h-4 w-4" />
                  Басынан
                </Button>
              }
            />
          </div>
        </div>

        <nav aria-label="Тапсырмалар" className="mt-8 rounded-panel border border-slate-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {previous ? (
              <Link href={hrefOf(previous.id)} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-sky-700 dark:text-zinc-200 dark:hover:text-cyan-300">
                <ArrowLeft className="h-4 w-4" />
                {previous.title}
              </Link>
            ) : (
              <span />
            )}
            <span className="text-sm text-slate-600 dark:text-zinc-400">
              {flat.length} тапсырманың {doneCount} орындалды
            </span>
            {next ? (
              <Link href={hrefOf(next.id)} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-sky-700 dark:text-zinc-200 dark:hover:text-cyan-300">
                {next.title}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <span />
            )}
          </div>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-5">
            {outline.map((section) => (
              <div key={section.title}>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">{section.title}</h2>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {section.tasks.map((item) => {
                    const complete = done.has(progressKey(track.id, item.id));
                    const current = item.id === task.id;
                    return (
                      <li key={item.id}>
                        <Link
                          href={hrefOf(item.id)}
                          title={item.title}
                          aria-label={`${item.title}${complete ? ", орындалған" : ""}`}
                          aria-current={current ? "page" : undefined}
                          className={`inline-flex h-9 min-w-9 items-center justify-center rounded-full border px-2 text-xs font-semibold transition ${
                            current
                              ? "border-sky-700 bg-sky-700 text-white dark:border-cyan-400 dark:bg-cyan-400 dark:text-zinc-950"
                              : complete
                                ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300"
                                : "border-slate-200 bg-white text-slate-700 hover:border-sky-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                          }`}
                        >
                          {complete && !current ? <Check className="h-4 w-4" /> : flat.findIndex((entry) => entry.id === item.id) + 1}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>
      </main>
    </div>
  );
}
