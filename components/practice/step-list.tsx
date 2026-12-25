"use client";

import { Check, ChevronDown, Circle, CircleCheck, CircleX } from "lucide-react";
import { RichText } from "@/components/practice/rich-text";
import type { PracticeTask } from "@/lib/practice/types";

/** Тапсырманың қадамдары. Ағымдағы қадам ашық тұрады, қалғанын басып ашуға болады */
export function StepList({
  task,
  results,
  current,
  opened,
  onToggle
}: {
  task: PracticeTask;
  /** Талаптардың соңғы тексерудегі нәтижесі, әлі тексерілмесе null */
  results: boolean[] | null;
  /** Қазір орындалатын қадам. Одан кейінгі қадамдар қате емес, әлі жазылмаған деп саналады */
  current: number;
  opened: number | null;
  onToggle: (step: number) => void;
}) {
  return (
    <ol className="mt-3 space-y-2">
      {task.steps.map((step, index) => {
        const passed = results !== null && step.checks.every((check) => results[check]);
        const open = opened === index;
        const active = index === current;
        const panelId = `practice-step-${index}`;
        return (
          <li
            key={index}
            aria-current={active ? "step" : undefined}
            className={`overflow-hidden rounded-2xl border bg-white dark:bg-zinc-900 ${active ? "border-sky-600 dark:border-cyan-400" : "border-slate-200 dark:border-zinc-800"}`}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => onToggle(index)}
              className="flex w-full items-start gap-3 p-3 text-left transition hover:bg-slate-50 dark:hover:bg-zinc-800/60"
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  passed
                    ? "bg-emerald-600 text-white dark:bg-emerald-400 dark:text-zinc-950"
                    : active
                      ? "bg-sky-700 text-white dark:bg-cyan-400 dark:text-zinc-950"
                      : "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300"
                }`}
              >
                {passed ? <Check className="h-4 w-4" aria-label={`${index + 1}-қадам орындалды`} /> : index + 1}
              </span>
              <span className="min-w-0 flex-1 text-base leading-7 text-slate-800 dark:text-zinc-100">
                <RichText text={step.do} />
              </span>
              <ChevronDown className={`mt-1.5 h-4 w-4 shrink-0 text-slate-500 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>

            {open ? (
              <div id={panelId} className="space-y-3 pb-4 pl-12 pr-4 text-sm leading-6 text-slate-700 dark:text-zinc-300">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-zinc-50">Қалай жазылады</h3>
                  <pre className="mt-1 whitespace-pre-wrap break-words rounded-xl bg-slate-100 px-3 py-2 font-mono text-sm text-slate-900 dark:bg-zinc-800 dark:text-zinc-100">
                    {step.how}
                  </pre>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-zinc-50">Талап</h3>
                  <ul className="mt-1 space-y-1">
                    {step.checks.map((check) => {
                      const state = results?.[check] ? "done" : results && index <= current ? "failed" : "waiting";
                      const Icon = { done: CircleCheck, failed: CircleX, waiting: Circle }[state];
                      const color = {
                        done: "text-emerald-600 dark:text-emerald-400",
                        failed: "text-rose-600 dark:text-rose-400",
                        waiting: "text-slate-400 dark:text-zinc-500"
                      }[state];
                      return (
                        <li key={check} className="flex gap-2">
                          <Icon className={`mt-1 h-4 w-4 shrink-0 ${color}`} aria-label={{ done: "Орындалды", failed: "Орындалмады", waiting: "Әлі тексерілмеген" }[state]} />
                          <span className="min-w-0">
                            <RichText text={task.checks[check].label} />
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
