import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PracticeTrackPage } from "@/components/practice/practice-track-page";
import { findTrack, PRACTICE_TRACKS, trackOutline } from "@/lib/practice";

type Props = { params: Promise<{ trackId: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PRACTICE_TRACKS.map((track) => ({ trackId: track.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const track = findTrack((await params).trackId);
  return { title: `${track?.title ?? "Практика"} практикасы | JUZBOOK`, description: track?.description };
}

export default async function Page({ params }: Props) {
  const track = findTrack((await params).trackId);
  if (!track) notFound();
  return <PracticeTrackPage track={{ id: track.id, title: track.title, description: track.description }} outline={trackOutline(track)} />;
}
