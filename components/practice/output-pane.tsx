"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleAlert, CornerDownLeft } from "lucide-react";
import type { RunLang, RunState } from "@/components/practice/use-run";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

function DataTable({ columns, rows, types }: { columns: string[]; rows: unknown[][]; types?: string[] }) {
  return (
    <div className="custom-scrollbar max-w-full overflow-x-auto rounded-2xl border border-slate-200 dark:border-zinc-800">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-slate-100 dark:bg-zinc-800">
          <tr>
            {columns.map((column, index) => (
              <th key={index} scope="col" className="whitespace-nowrap px-3 py-2 font-semibold text-slate-900 dark:text-zinc-50">
                {column}
                {types?.[index] ? <span className="block text-xs font-normal text-slate-600 dark:text-zinc-400">{types[index]}</span> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-slate-200 dark:border-zinc-800">
              {row.map((value, index) => (
                <td key={index} className="whitespace-nowrap px-3 py-2 text-slate-700 dark:text-zinc-200">
                  {value === null ? <span className="italic text-slate-500 dark:text-zinc-400">NULL</span> : String(value)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PythonConsole({ output, needsInput, onAnswer }: { output: string; needsInput: boolean; onAnswer: (value: string) => void }) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (needsInput) inputRef.current?.focus();
  }, [needsInput, output]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onAnswer(value);
    setValue("");
  };

  return (
    <div className="p-4">
      <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-6 text-slate-900 dark:text-zinc-100">{output}</pre>
      {needsInput ? (
        <form onSubmit={submit} className="mt-3 flex items-center gap-2">
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-label="input() сұрауына жауап"
            placeholder="Жауабыңды жаз"
            autoComplete="off"
            className="h-10 min-w-0 flex-1 rounded-2xl border border-slate-300 bg-white px-3 font-mono text-base dark:border-zinc-700 dark:bg-zinc-900 sm:text-sm"
          />
          <Button type="submit" size="sm">
            <CornerDownLeft className="h-4 w-4" />
            Жіберу
          </Button>
        </form>
      ) : null}
    </div>
  );
}

const PLACEHOLDER: Record<RunLang, string> = {
  web: "«Іске қосу» батырмасын бас, бет осы жерде ашылады.",
  php: "«Іске қосу» батырмасын бас, PHP шығарған бет осы жерде ашылады.",
  python: "«Іске қосу» батырмасын бас, программаның нәтижесі осы жерде шығады.",
  sql: "Кестелер жүктеліп жатыр…"
};

const LOADING: Record<RunLang, string> = {
  web: "Бет ашылып жатыр…",
  php: "PHP орындалып жатыр. Бірінші рет бірнеше секунд жүктеледі.",
  python: "Python орындалып жатыр. Бірінші рет бірнеше секунд жүктеледі.",
  sql: "Сұраныс орындалып жатыр…"
};

export function OutputPane({ lang, state, onAnswer }: { lang: RunLang; state: RunState; onAnswer: (value: string) => void }) {
  const { running, error, page, logs, sql, tables, python } = state;
  const empty = !running && !error && !page && !python && !sql && !tables.length;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {running ? (
        <p role="status" className="flex items-center gap-2 px-4 py-3 text-sm text-slate-600 dark:text-zinc-300">
          <Spinner />
          {LOADING[lang]}
        </p>
      ) : null}

      {error ? (
        <div role="alert" className="m-3 flex gap-2 rounded-2xl bg-rose-50 px-3 py-2 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
          <CircleAlert className="mt-1 h-4 w-4 shrink-0" />
          <pre className="min-w-0 whitespace-pre-wrap break-words font-mono text-sm leading-6">{error}</pre>
        </div>
      ) : null}

      {empty ? <p className="px-4 py-6 text-sm leading-6 text-slate-600 dark:text-zinc-400">{PLACEHOLDER[lang]}</p> : null}

      {page ? (
        <>
          <div className="truncate border-b border-slate-200 px-4 py-1.5 font-mono text-xs text-slate-600 dark:border-zinc-800 dark:text-zinc-400">
            localhost/{page.address}
          </div>
          <iframe
            key={page.id}
            title="Код нәтижесі"
            srcDoc={page.doc}
            sandbox="allow-scripts allow-forms allow-modals"
            allow="autoplay"
            className="min-h-0 w-full flex-1 bg-white"
          />
        </>
      ) : null}

      {logs.length ? (
        <div className="custom-scrollbar max-h-40 shrink-0 overflow-auto border-t border-slate-200 px-4 py-2 font-mono text-xs leading-5 dark:border-zinc-800" aria-label="Консоль">
          {logs.map((line, index) => (
            <div key={index} className={`whitespace-pre-wrap break-words ${line.level === "error" ? "text-rose-700 dark:text-rose-300" : "text-slate-700 dark:text-zinc-300"}`}>
              {line.text}
            </div>
          ))}
        </div>
      ) : null}

      {python ? (
        <div className="custom-scrollbar min-h-0 flex-1 overflow-auto">
          <PythonConsole output={python.output} needsInput={python.needsInput} onAnswer={onAnswer} />
        </div>
      ) : null}

      {lang === "sql" ? (
        <div className="custom-scrollbar min-h-0 flex-1 space-y-4 overflow-auto p-4">
          {sql?.map((item, index) => (
            <div key={index}>
              {item.columns ? <DataTable columns={item.columns} rows={item.rows ?? []} /> : null}
              <p className="mt-2 text-xs text-slate-600 dark:text-zinc-400">{item.columns ? `${item.rows?.length ?? 0} жазба` : item.message}</p>
            </div>
          ))}
          {tables.length ? (
            // Сұраныс кесте шығармаса (INSERT, UPDATE), өзгерген дерекқордың өзі көрінеді
            <details open={!sql?.some((item) => item.columns)} key={sql ? "after" : "before"}>
              <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-zinc-50">Дерекқордағы кестелер</summary>
              <div className="mt-3 space-y-4">
                {tables.map((table) => (
                  <div key={table.name}>
                    <h3 className="mb-2 font-mono text-sm font-semibold text-slate-900 dark:text-zinc-50">{table.name}</h3>
                    <DataTable columns={table.columns} types={table.types} rows={table.rows} />
                  </div>
                ))}
              </div>
            </details>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
