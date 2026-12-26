"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Circle, CircleCheck } from "lucide-react";
import { ProgressBar } from "@/components/practice/practice-home";
import type { TaskOutline } from "@/components/practice/practice-task-page";
import { SiteHeader } from "@/components/site/site-header";
import { useAuth } from "@/components/state/auth-context";
import { progressKey } from "@/lib/practice/progress";

export function PracticeTrackPage({ track, outline }: { track: { id: string; title: string; description: string }; outline: TaskOutline }) {
  const { practiceProgress } = useAuth();
  const done = new Set(practiceProgress);
  const flat = outline.flatMap((section) => section.tasks);
  const isDone = (id: string) => done.has(progressKey(track.id, id));
  const complete = flat.filter((task) => isDone(task.id)).length;
  const upcoming = flat.find((task) => !isDone(task.id)) ?? flat[0];

  return (
    <div className="page-shell">
      <SiteHeader />
      <main id="juz-main" className="page-width py-10">
        <Link href="/practice" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline dark:text-cyan-300">
          <ArrowLeft className="h-4 w-4" />
          Барлық бөлім
        </Link>
        <h1 className="mt-5 text-4xl font-semibold tracking-[-0.04em] text-slate-900 dark:text-zinc-50 md:text-5xl">{track.title}</h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600 dark:text-zinc-400">{track.description}</p>

        <div className="mt-8 rounded-panel border border-slate-200 bg-white p-5 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex max-w-3xl flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href={`/practice/${track.id}/${upcoming.id}`}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-sky-700 px-5 text-sm font-medium text-white transition hover:bg-sky-800 dark:bg-cyan-400 dark:text-zinc-950 dark:hover:bg-cyan-300"
            >
              {complete === 0 ? "Бастау" : complete === flat.length ? "Қайталау" : "Жалғастыру"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="min-w-56 flex-1">
              <p className="mb-2 text-sm text-slate-700 dark:text-zinc-300">
                {flat.length} тапсырманың {complete} орындалды
              </p>
              <ProgressBar value={complete} total={flat.length} label="Орындалғаны" />
            </div>
          </div>

          <div className="mt-8 gap-x-10 border-t border-slate-200 pt-8 dark:border-zinc-800 md:columns-2 xl:columns-3">
            {outline.map((section) => (
              <section key={section.title} className="mb-8 break-inside-avoid">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-50">{section.title}</h2>
                <ul className="mt-2">
                  {section.tasks.map((task) => (
                    <li key={task.id}>
                      <Link
                        href={`/practice/${track.id}/${task.id}`}
                        className="flex items-start gap-3 rounded-2xl px-2 py-2 text-sm leading-6 text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                      >
                        {isDone(task.id) ? (
                          <CircleCheck aria-label="Орындалған" className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Circle aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-slate-400 dark:text-zinc-500" />
                        )}
                        {task.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
