"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";

type TopicStatus = { topicId: string; section: string; target: number; have: number };
type Status = { target: number; have: number; topics: TopicStatus[] };

/** Бір мезетте қатар өңделетін тақырып саны: Gemini шектеуіне сай */
const PARALLEL = 3;
/** Шектеу біткенде күту уақыты */
const QUOTA_PAUSE_MS = 60_000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * ҰБТ спецификациясы бойынша 5000+ бекіту сұрағын құрастыратын батырма.
 * Тақырыптарды кезекпен өңдейді; бетті жапса немесе тоқтатса, қайта басқанда
 * жетпегенінен жалғасады — сервер әр тақырыптың қанша сұрағы барын біледі.
 */
export function SpecQuestionGenerator() {
  const [status, setStatus] = useState<Status | null>(null);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [error, setError] = useState("");
  const stopRef = useRef(false);

  const addLog = useCallback((line: string) => {
    setLog((current) => [line, ...current].slice(0, 40));
  }, []);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/admin/spec-questions", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("Күйін оқу мүмкін болмады.");
    }
    const payload = (await response.json()) as Status;
    setStatus(payload);
    return payload;
  }, []);

  useEffect(() => {
    void refresh().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : String(reason)));
  }, [refresh]);

  async function start() {
    setError("");
    stopRef.current = false;
    setRunning(true);

    try {
      const current = await refresh();
      const queue = current.topics.filter((topic) => topic.have < topic.target).map((topic) => topic.topicId);
      const bySection = new Map(current.topics.map((topic) => [topic.topicId, topic.section]));

      const worker = async () => {
        while (!stopRef.current) {
          const topicId = queue.shift();
          if (!topicId) {
            return;
          }

          let failures = 0;
          while (!stopRef.current) {
            const response = await fetch("/api/admin/spec-questions", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ topicId })
            }).catch(() => null);

            if (!response) {
              failures += 1;
            } else if (response.status === 429) {
              addLog("Gemini шектеуі: бір минут күтеміз…");
              await wait(QUOTA_PAUSE_MS);
              continue;
            } else {
              const payload = (await response.json().catch(() => ({}))) as {
                done?: boolean;
                have?: number;
                target?: number;
                created?: number;
                error?: string;
              };

              if (!response.ok) {
                failures += 1;
                addLog(`Қате: ${payload.error ?? response.status}`);
              } else {
                failures = 0;
                addLog(`${bySection.get(topicId) ?? ""}: +${payload.created ?? 0} (${payload.have}/${payload.target})`);
                setStatus((previous) =>
                  previous
                    ? {
                        ...previous,
                        have: previous.have + (payload.created ?? 0),
                        topics: previous.topics.map((topic) =>
                          topic.topicId === topicId ? { ...topic, have: payload.have ?? topic.have } : topic
                        )
                      }
                    : previous
                );
                if (payload.done) {
                  break;
                }
              }
            }

            // Бір тақырып қатарынан үш рет құласа, оны қалдырып, келесісіне өтеміз
            if (failures >= 3) {
              addLog("Бұл тақырып өткізілді, келесіде қайта көреміз.");
              break;
            }
            if (failures) {
              await wait(5000);
            }
          }
        }
      };

      await Promise.all(Array.from({ length: PARALLEL }, () => worker()));
      await refresh();
      addLog(stopRef.current ? "Тоқтатылды." : "Дайын.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setRunning(false);
    }
  }

  const percent = status && status.target ? Math.min(100, Math.round((status.have / status.target) * 100)) : 0;

  return (
    <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-semibold">
            <Sparkles className="h-4 w-4 text-sky-600 dark:text-cyan-300" />
            Бекіту сұрақтары (ҰБТ форматы)
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Оқулық мәтінінен құрастырылады. Тоқтап қалса, қайта бассаңыз жетпегенінен жалғасады.
          </p>
        </div>
        {running ? (
          <button
            type="button"
            onClick={() => {
              stopRef.current = true;
            }}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm dark:border-zinc-700"
          >
            <Pause className="h-4 w-4" /> Тоқтату
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void start()}
            disabled={!status || status.have >= status.target}
            className="inline-flex items-center gap-2 rounded-full bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:opacity-50 dark:bg-cyan-600 dark:hover:bg-cyan-500"
          >
            <Play className="h-4 w-4" /> Сұрақтарды құрастыру
          </button>
        )}
      </div>

      {status ? (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-slate-600 dark:text-zinc-400">
            <span>
              {status.have} / {status.target} сұрақ
            </span>
            <span>{percent}%</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
            <div className="h-full rounded-full bg-sky-600 transition-all dark:bg-cyan-500" style={{ width: `${percent}%` }} />
          </div>
        </div>
      ) : null}

      {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}

      {log.length ? (
        <ul className="mt-3 max-h-40 space-y-0.5 overflow-y-auto font-mono text-[11px] text-slate-500 dark:text-zinc-400" data-spec-log>
          {log.map((line, index) => (
            <li key={`${index}-${line}`}>{line}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
