import { accessTrack } from "@/lib/practice/content/access";
import { cssTrack } from "@/lib/practice/content/css";
import { htmlTrack } from "@/lib/practice/content/html";
import { javascriptTrack } from "@/lib/practice/content/javascript";
import { multimediaTrack } from "@/lib/practice/content/multimedia";
import { formsTrack, phpTrack } from "@/lib/practice/content/php";
import { reportsTrack } from "@/lib/practice/content/reports";
import { sqlTrack } from "@/lib/practice/content/sql";
import { webTrack } from "@/lib/practice/content/web";
import type { TrackGuide } from "@/lib/practice/guides/guide";
import { accessGuide } from "@/lib/practice/guides/access";
import { cssGuide } from "@/lib/practice/guides/css";
import { htmlGuide } from "@/lib/practice/guides/html";
import { javascriptGuide } from "@/lib/practice/guides/javascript";
import { multimediaGuide } from "@/lib/practice/guides/multimedia";
import { formsGuide, phpGuide } from "@/lib/practice/guides/php";
import { reportsGuide } from "@/lib/practice/guides/reports";
import { sqlGuide } from "@/lib/practice/guides/sql";
import { webGuide } from "@/lib/practice/guides/web";
import type { AuthoredTask, PracticeCheck, PracticeStep, PracticeTask, PracticeTrack } from "@/lib/practice/types";

/** Тапсырма мен оның нұсқауын қосады: әр талап қай қадамға жататыны осы жерде анықталады */
function explain(task: AuthoredTask, trackGuide: TrackGuide): PracticeTask {
  const taskGuide = trackGuide[task.id];
  if (!taskGuide) {
    throw new Error(`«${task.id}» тапсырмасының нұсқауы жазылмаған`);
  }
  const checks: PracticeCheck[] = [];
  let used = 0;
  const steps = taskGuide.steps.map(({ do: action, how, use }): PracticeStep => {
    const own: PracticeCheck[] =
      typeof use === "string" ? [{ label: "Код осы үлгімен жазылған", re: use, soft: true }] : task.checks.slice(used, used + use);
    if (typeof use === "number") used += use;
    const first = checks.push(...own) - own.length;
    return { do: action, how, checks: own.map((_, index) => first + index) };
  });
  if (used !== task.checks.length || steps.some((item) => !item.checks.length)) {
    throw new Error(`«${task.id}» тапсырмасында ${task.checks.length} талап бар, қадамдарға ${used} бөлінген`);
  }
  return { ...task, checks, about: taskGuide.about, steps };
}

const guided = (track: PracticeTrack<AuthoredTask>, trackGuide: TrackGuide): PracticeTrack => ({
  ...track,
  sections: track.sections.map((section) => ({ ...section, tasks: section.tasks.map((task) => explain(task, trackGuide)) }))
});

/** Оқу реті: алдымен бет жасау, кейін дерекқор, соңында екеуін қосу */
export const PRACTICE_TRACKS: PracticeTrack[] = [
  guided(htmlTrack, htmlGuide),
  guided(multimediaTrack, multimediaGuide),
  guided(cssTrack, cssGuide),
  guided(javascriptTrack, javascriptGuide),
  guided(webTrack, webGuide),
  guided(sqlTrack, sqlGuide),
  guided(accessTrack, accessGuide),
  guided(reportsTrack, reportsGuide),
  guided(phpTrack, phpGuide),
  guided(formsTrack, formsGuide)
];

export const findTrack = (id: string) => PRACTICE_TRACKS.find((track) => track.id === id);

export const trackTasks = (track: PracticeTrack): PracticeTask[] => track.sections.flatMap((section) => section.tasks);

/** Мәзірге керек атаулар ғана: тапсырмалардың толық мәтіні бетке артық жүк болмауы керек */
export const trackOutline = (track: PracticeTrack) =>
  track.sections.map(({ title, tasks }) => ({ title, tasks: tasks.map((task) => ({ id: task.id, title: task.title })) }));
