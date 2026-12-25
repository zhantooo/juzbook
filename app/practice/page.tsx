import type { Metadata } from "next";
import { PracticeHome } from "@/components/practice/practice-home";
import { PRACTICE_TRACKS, trackTasks } from "@/lib/practice";
import { progressKey } from "@/lib/practice/progress";

export const metadata: Metadata = {
  title: "Код жазу практикасы | JUZBOOK",
  description: "HTML, CSS, JavaScript, PHP және SQL бойынша жаттығулар: әр тег пен сұранысты өзің жазасың."
};

export default function Page() {
  const tracks = PRACTICE_TRACKS.map((track) => ({
    id: track.id,
    title: track.title,
    description: track.description,
    taskKeys: trackTasks(track).map((task) => progressKey(track.id, task.id))
  }));
  return <PracticeHome tracks={tracks} />;
}
