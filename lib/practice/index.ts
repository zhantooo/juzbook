import { accessTrack } from "@/lib/practice/content/access";
import { cssTrack } from "@/lib/practice/content/css";
import { htmlTrack } from "@/lib/practice/content/html";
import { javascriptTrack } from "@/lib/practice/content/javascript";
import { multimediaTrack } from "@/lib/practice/content/multimedia";
import { formsTrack, phpTrack } from "@/lib/practice/content/php";
import { reportsTrack } from "@/lib/practice/content/reports";
import { sqlTrack } from "@/lib/practice/content/sql";
import { webTrack } from "@/lib/practice/content/web";
import type { PracticeTask, PracticeTrack } from "@/lib/practice/types";

/** Оқу реті: алдымен бет жасау, кейін дерекқор, соңында екеуін қосу */
export const PRACTICE_TRACKS: PracticeTrack[] = [
  htmlTrack,
  multimediaTrack,
  cssTrack,
  javascriptTrack,
  webTrack,
  sqlTrack,
  accessTrack,
  reportsTrack,
  phpTrack,
  formsTrack
];

export const findTrack = (id: string) => PRACTICE_TRACKS.find((track) => track.id === id);

export const trackTasks = (track: PracticeTrack): PracticeTask[] => track.sections.flatMap((section) => section.tasks);

/** Мәзірге керек атаулар ғана: тапсырмалардың толық мәтіні бетке артық жүк болмауы керек */
export const trackOutline = (track: PracticeTrack) =>
  track.sections.map(({ title, tasks }) => ({ title, tasks: tasks.map((task) => ({ id: task.id, title: task.title })) }));
