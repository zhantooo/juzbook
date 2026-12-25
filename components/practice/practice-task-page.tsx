"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Circle, CircleAlert, CircleCheck, CircleX, Eye, Lightbulb, RotateCcw, SquareCheckBig } from "lucide-react";
import { CodeText } from "@/components/practice/code-editor";
import { langOfFile } from "@/components/practice/highlight";
import { RichText } from "@/components/practice/rich-text";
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
  const [checking, setChecking] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const flat = outline.flatMap((section) => section.tasks);
  const index = flat.findIndex((item) => item.id === task.id);
  const previous = flat[index - 1];
  const next = flat[index + 1];
  const done = new Set(practiceProgress);
  const doneCount = flat.filter((item) => done.has(progressKey(track.id, item.id))).length;
  const hrefOf = (id: string) => `/practice/${track.id}/${id}`;

  useEffect(() => {
    const draft = readDraft(key, task.files);
    if (draft) setFiles(draft);
    if (track.lang !== "web") warmUp(track.lang);
  }, [key, task.files, track.lang]);

  const change = (value: PracticeFiles) => {
    setFiles(value);
    setOutcome(null);
    try {
      localStorage.setItem(draftKey(key), JSON.stringify(value));
    } catch {
      // Жад толы болса, код тек осы бетте сақталады
    }
  };

  const reset = () => {
    setFiles(task.files);
    setOutcome(null);
    localStorage.removeItem(draftKey(key));
  };

  const check = async () => {
    setChecking(true);
    try {
      const value = await checkTask(task, track.lang, files);
      setOutcome(value);
      if (value.passed) completePractice(key);
    } catch (error) {
      setOutcome({ passed: false, results: [], error: error instanceof Error ? error.message : String(error) });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="page-shell">
      <SiteHeader />
      <main id="juz-main" className="mx-auto w-full max-w-[1800px] px-4 py-6 sm:px-6">
        <div className="grid gap-6 xl:h-[calc(100vh_-_8.5rem)] xl:min-h-[36rem] xl:grid-cols-[24rem_minmax(0,1fr)]">
          <div className="custom-scrollbar min-h-0 xl:overflow-y-auto xl:pr-2">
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

            <div className="mt-4 space-y-3 text-base leading-7 text-slate-700 dark:text-zinc-300">
              {task.text.split("\n\n").map((paragraph, item) => (
                <p key={item} className="whitespace-pre-line">
                  <RichText text={paragraph} />
                </p>
              ))}
            </div>

            <h2 className="mt-6 text-sm font-semibold text-slate-900 dark:text-zinc-50">Талаптар</h2>
            <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-700 dark:text-zinc-300">
              {task.checks.map((item, position) => {
                const result = outcome?.results[position];
                const Icon = result === undefined ? Circle : result ? CircleCheck : CircleX;
                const color = result === undefined ? "text-slate-400 dark:text-zinc-500" : result ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400";
                return (
                  <li key={position} className="flex gap-2">
                    <Icon className={`mt-1 h-4 w-4 shrink-0 ${color}`} aria-label={result === undefined ? "Тексерілмеген" : result ? "Орындалды" : "Орындалмады"} />
                    <span className="min-w-0">
                      <RichText text={item.label} />
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 flex flex-wrap gap-2">
              <Button onClick={check} disabled={checking}>
                {checking ? <Spinner /> : <SquareCheckBig className="h-4 w-4" />}
                Тексеру
              </Button>
              <Button variant="secondary" onClick={() => setShowHint((current) => !current)} aria-expanded={showHint}>
                <Lightbulb className="h-4 w-4" />
                Кеңес
              </Button>
              <Button variant="ghost" onClick={() => setShowSolution((current) => !current)} aria-expanded={showSolution}>
                <Eye className="h-4 w-4" />
                Үлгі
              </Button>
            </div>

            <div aria-live="polite">
              {outcome?.passed ? (
                <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
                  <p className="font-semibold">Дұрыс, бәрі орындалды!</p>
                  {next ? (
                    <Link href={hrefOf(next.id)} className="mt-2 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4">
                      Келесі тапсырма: {next.title}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <Link href="/practice" className="mt-2 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4">
                      Бұл соңғы тапсырма. Келесі бөлімді таңда
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              ) : outcome ? (
                <div className="mt-4 flex gap-2 rounded-2xl bg-rose-50 p-4 text-sm leading-6 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                  <CircleAlert className="mt-1 h-4 w-4 shrink-0" />
                  <p className="min-w-0 break-words">{outcome.error ?? "Қызыл белгісі бар талаптарды түзетіп, қайта тексер."}</p>
                </div>
              ) : null}
            </div>

            {showHint ? (
              <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
                <RichText text={task.hint} />
              </p>
            ) : null}

            {showSolution ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-slate-600 dark:text-zinc-400">Үлгіні қарап алып, жауып, өзің жазып шық.</p>
                {Object.entries(task.solution)
                  .filter(([name, code]) => code !== task.files[name])
                  .map(([name, code]) => (
                    <figure key={name} className="overflow-hidden rounded-2xl border border-slate-200 dark:border-zinc-800">
                      <figcaption className="border-b border-slate-200 bg-slate-50 px-4 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-900">{name}</figcaption>
                      <CodeText code={code} lang={langOfFile(name)} className="custom-scrollbar overflow-x-auto bg-white p-4 dark:bg-zinc-950" />
                    </figure>
                  ))}
              </div>
            ) : null}
          </div>

          <div className="h-[48rem] min-w-0 md:h-[36rem] xl:h-full">
            <Workspace
              lang={track.lang}
              files={files}
              database={task.database}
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

        <nav aria-label="Тапсырмалар" className="mt-8 border-t border-slate-200 pt-6 dark:border-zinc-800">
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
