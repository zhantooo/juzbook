import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Layers3 } from "lucide-react";
import { SpecificationDetailClient } from "@/components/specifications/specification-detail-client";
import { SiteHeader } from "@/components/site/site-header";
import { SpecQuiz } from "@/components/specifications/spec-quiz";
import { prisma } from "@/lib/prisma";
import {
  findSpecPreset,
  formatPresetRef,
  parsePresetSpecId,
  presetDescription,
  presetRefHref
} from "@/lib/specifications/informatics-ubt";

export const runtime = "nodejs";

export default async function SpecificationPage({
  params
}: {
  params: Promise<{ specificationId: string }>;
}) {
  const { specificationId } = await params;
  const specification = parsePresetSpecId(specificationId)
    ? await loadBuiltinSpecification(specificationId)
    : await prisma.specification.findUnique({
    where: { id: specificationId },
    select: {
      id: true,
      title: true,
      description: true,
      subject: { select: { id: true, name: true } },
      topics: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          topic: {
            select: {
              id: true,
              title: true,
              excerpt: true,
              bookId: true,
              book: { select: { title: true } }
            }
          }
        }
      }
    }
  });

  if (!specification) {
    notFound();
  }

  // Дайын ҰБТ спецификациясымен сәйкес келсе, оқу мақсаттарын кітап беттерімен көрсетеміз
  const preset = findSpecPreset(specification.subject.id, specification.title);

  return (
    <div className="page-shell">
      <SiteHeader />
      <main id="juz-main" className="page-width py-10">
        <section className="glass-card p-8">
          <div className="hero-line inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 dark:bg-cyan-500/10 dark:text-cyan-300" style={{ animationDelay: "0.06s" }}>
            <Layers3 className="h-4 w-4" />
            Спецификация
          </div>
          <h1 className="intro-mask mt-4 text-5xl font-semibold">
            <span className="hero-rise block" style={{ animationDelay: "0.14s" }}>{specification.title}</span>
          </h1>
          <p className="hero-line mt-4 text-base leading-8 text-slate-600 dark:text-zinc-400" style={{ animationDelay: "0.4s" }}>
            {specification.description || `${specification.subject.name} пәні бойынша таңдалған дайындық бағыты.`}
          </p>
        </section>

        {preset ? (
          <section className="glass-card mt-6 p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Оқу мақсаттары</h2>
            {preset.part ? (
              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">{preset.part}</p>
            ) : null}
            <ol className="mt-5 space-y-4">
              {preset.objectives.map((objective) => (
                <li
                  key={objective.code}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-zinc-800"
                >
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="rounded-md bg-sky-50 px-2 py-0.5 font-mono text-xs font-semibold text-sky-700 dark:bg-cyan-500/10 dark:text-cyan-300">
                      {objective.code}
                    </span>
                    <span className="text-sm leading-6 text-slate-800 dark:text-zinc-200">{objective.text}</span>
                  </div>
                  {objective.refs.length ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {objective.refs.map((ref) => {
                        const label = formatPresetRef(ref);
                        const href = presetRefHref(ref, specification.subject.id);
                        const key = `${ref.publisher}-${ref.grade}-${ref.from}-${ref.to}`;
                        return href ? (
                          <Link
                            key={key}
                            href={href}
                            className="inline-flex items-center gap-1 rounded-full bg-sky-700 px-3 py-1 text-xs font-medium text-white transition hover:bg-sky-500 dark:bg-cyan-600 dark:hover:bg-cyan-500"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            {label}
                          </Link>
                        ) : (
                          <span
                            key={key}
                            title="Бұл кітап платформада әлі жоқ"
                            className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500 dark:bg-zinc-800 dark:text-zinc-400"
                          >
                            {label}
                          </span>
                        );
                      })}
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <SpecificationDetailClient
          specificationId={specification.id}
          subjectId={specification.subject.id}
          items={specification.topics}
        />

        {preset ? <SpecQuiz specificationId={specification.id} /> : null}
      </main>
    </div>
  );
}

// Кіріктірілген (ҰБТ) спецификация: тақырыптарды базадан алып, бірдей пішінге келтіреміз
async function loadBuiltinSpecification(specificationId: string) {
  const preset = parsePresetSpecId(specificationId);
  if (!preset) {
    return null;
  }

  const [subject, chapters] = await Promise.all([
    prisma.subject.findUnique({ where: { id: preset.subjectId }, select: { id: true, name: true } }),
    prisma.chapter.findMany({
      where: { id: { in: preset.item.topicIds }, isHidden: false, book: { isHidden: false } },
      select: { id: true, title: true, excerpt: true, bookId: true, book: { select: { title: true } } }
    })
  ]);

  if (!subject) {
    return null;
  }

  const byId = new Map(chapters.map((chapter) => [chapter.id, chapter]));
  return {
    id: specificationId,
    title: preset.item.title,
    description: presetDescription(preset.item),
    subject,
    topics: preset.item.topicIds
      .map((topicId) => byId.get(topicId))
      .filter((topic): topic is NonNullable<typeof topic> => Boolean(topic))
      .map((topic) => ({ id: `${specificationId}-${topic.id}`, topic }))
  };
}
