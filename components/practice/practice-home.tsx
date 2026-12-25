"use client";

import Link from "next/link";
import { ArrowRight, Terminal } from "lucide-react";
import { PageIntro } from "@/components/ui/page-intro";
import { SiteHeader } from "@/components/site/site-header";
import { useAuth } from "@/components/state/auth-context";

export type TrackCard = { id: string; title: string; description: string; taskKeys: string[] };

export function ProgressBar({ value, total, label }: { value: number; total: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={total} className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-zinc-800">
      <div className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400" style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
    </div>
  );
}

export function PracticeHome({ tracks }: { tracks: TrackCard[] }) {
  const { practiceProgress } = useAuth();
  const done = new Set(practiceProgress);
  const all = tracks.flatMap((track) => track.taskKeys);

  return (
    <div className="page-shell">
      <SiteHeader />
      <main id="juz-main" className="page-width py-10">
        <PageIntro
          eyebrow="Информатика"
          title="Код жазу"
          accent="практикасы"
          description="Әр тегті, қасиетті, сұранысты өзің жазасың. Код осы жерде орындалады, ал тексеру қай талап орындалмағанын көрсетеді."
          stats={[
            { label: "тапсырма", value: String(all.length) },
            { label: "орындалды", value: String(all.filter((key) => done.has(key)).length) }
          ]}
        />

        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {tracks.map((track) => {
            const complete = track.taskKeys.filter((key) => done.has(key)).length;
            return (
              <Link key={track.id} href={`/practice/${track.id}`} className="glass-card group flex flex-col p-6 transition hover:border-sky-300 dark:hover:border-cyan-500/50">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-slate-900 group-hover:text-sky-700 dark:text-zinc-50 dark:group-hover:text-cyan-300">{track.title}</h2>
                <p className="mb-6 mt-2 text-sm leading-6 text-slate-600 dark:text-zinc-400">{track.description}</p>
                <div className="mt-auto">
                  <p className="mb-2 text-sm text-slate-700 dark:text-zinc-300">
                    {track.taskKeys.length} тапсырманың {complete} орындалды
                  </p>
                  <ProgressBar value={complete} total={track.taskKeys.length} label={track.title} />
                </div>
              </Link>
            );
          })}

          <Link href="/compiler" className="flex flex-col rounded-panel bg-slate-900 p-6 text-white transition hover:bg-slate-800 dark:bg-zinc-800 dark:hover:bg-zinc-700">
            <Terminal className="h-6 w-6" />
            <h2 className="mt-4 text-xl font-semibold tracking-[-0.02em]">Онлайн компилятор</h2>
            <p className="mb-6 mt-2 text-sm leading-6 text-slate-300 dark:text-zinc-300">Тапсырмасыз, еркін код жаз: Python, HTML, CSS, JavaScript, PHP, SQL.</p>
            <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold">
              Ашу
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </main>
    </div>
  );
}
