"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Play, Trash2 } from "lucide-react";
import { CodeEditor } from "@/components/practice/code-editor";
import { langOfFile } from "@/components/practice/highlight";
import { OutputPane } from "@/components/practice/output-pane";
import { useRun, type RunLang } from "@/components/practice/use-run";
import { Button } from "@/components/ui/button";
import type { PracticeFiles } from "@/lib/practice/types";

const PANE = "flex min-h-0 min-w-0 flex-col overflow-hidden rounded-panel border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-950";
const BAR = "flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900";

/** Дұрыс шешімнің нәтижесі: оқушы неге жетуі керегін көзімен көреді, кодын көрмейді */
function TargetPane({ lang, files, database }: { lang: RunLang; files: PracticeFiles; database?: string }) {
  const { state, run, answer } = useRun(lang, files, database);
  useEffect(() => {
    void run();
  }, [run]);
  return <OutputPane lang={lang} state={state} onAnswer={answer} />;
}

const tabClass = (active: boolean) =>
  `rounded-full px-3 py-1.5 text-sm font-semibold transition ${
    active ? "bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950" : "text-slate-600 hover:bg-slate-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
  }`;

/** Код пен нәтиже қатар тұратын жұмыс орны. Практика да, компилятор да осыны қолданады */
export function Workspace({
  lang,
  files,
  database,
  target,
  onChange,
  actions,
  beforeRun
}: {
  lang: RunLang;
  files: PracticeFiles;
  database?: string;
  /** Тапсырманың дұрыс шешімі: берілсе, «Керек нәтиже» қойындысы шығады */
  target?: PracticeFiles;
  onChange: (files: PracticeFiles) => void;
  /** Редактор үстіндегі қосымша батырмалар */
  actions?: ReactNode;
  beforeRun?: () => void;
}) {
  const names = Object.keys(files);
  const [selected, setSelected] = useState(names[0]);
  const active = files[selected] === undefined ? names[0] : selected;
  const [showTarget, setShowTarget] = useState(false);
  const { state, run, clear, answer } = useRun(lang, files, database);

  const start = () => {
    beforeRun?.();
    setShowTarget(false);
    void run();
  };

  return (
    <div className="grid h-full min-h-0 grid-rows-[minmax(20rem,1fr)_minmax(20rem,1fr)] gap-4 md:grid-cols-2 md:grid-rows-1">
      <section aria-label="Код" className={PANE}>
        <div className={BAR}>
          <div className="flex min-w-0 flex-wrap gap-1">
            {names.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={name === active}
                onClick={() => setSelected(name)}
                className={`rounded-full px-3 py-1.5 font-mono text-xs font-semibold transition ${
                  name === active
                    ? "bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                    : "text-slate-600 hover:bg-slate-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            {actions}
            <Button size="sm" onClick={start} disabled={state.running}>
              <Play className="h-4 w-4" />
              Іске қосу
            </Button>
          </div>
        </div>
        <div className="min-h-0 flex-1">
          <CodeEditor
            key={active}
            value={files[active]}
            lang={langOfFile(active)}
            label={`${active} коды`}
            onChange={(value) => onChange({ ...files, [active]: value })}
            onRun={start}
          />
        </div>
      </section>

      <section aria-label="Нәтиже" className={PANE}>
        <div className={BAR}>
          {target ? (
            <div className="flex flex-wrap gap-1">
              <button type="button" aria-pressed={!showTarget} onClick={() => setShowTarget(false)} className={tabClass(!showTarget)}>
                Менің нәтижем
              </button>
              <button type="button" aria-pressed={showTarget} onClick={() => setShowTarget(true)} className={tabClass(showTarget)}>
                Керек нәтиже
              </button>
            </div>
          ) : (
            <h2 className="px-1 text-sm font-semibold text-slate-900 dark:text-zinc-50">Нәтиже</h2>
          )}
          {showTarget ? null : (
            <Button size="sm" variant="ghost" onClick={clear}>
              <Trash2 className="h-4 w-4" />
              Тазалау
            </Button>
          )}
        </div>
        <div className="min-h-0 flex-1">
          {target && showTarget ? (
            <TargetPane lang={lang} files={target} database={database} />
          ) : (
            <OutputPane lang={lang} state={state} onAnswer={answer} />
          )}
        </div>
      </section>
    </div>
  );
}
