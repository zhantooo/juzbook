import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PracticeTaskPage } from "@/components/practice/practice-task-page";
import { findTrack, PRACTICE_TRACKS, trackOutline, trackTasks } from "@/lib/practice";

type Props = { params: Promise<{ trackId: string; taskId: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  PRACTICE_TRACKS.flatMap((track) => trackTasks(track).map((task) => ({ trackId: track.id, taskId: task.id })));

async function find({ params }: Props) {
  const { trackId, taskId } = await params;
  const track = findTrack(trackId);
  return { track, task: track && trackTasks(track).find((item) => item.id === taskId) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { track, task } = await find(props);
  return { title: `${task?.title ?? "Тапсырма"}: ${track?.title ?? ""} | JUZBOOK` };
}

export default async function Page(props: Props) {
  const { track, task } = await find(props);
  if (!track || !task) notFound();
  return (
    <PracticeTaskPage
      key={`${track.id}/${task.id}`}
      track={{ id: track.id, title: track.title, lang: track.lang }}
      outline={trackOutline(track)}
      task={task}
    />
  );
}
