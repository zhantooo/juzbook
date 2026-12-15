import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthenticatedUser } from "@/lib/security/auth";
import { findSpecPreset, parsePresetSpecId } from "@/lib/specifications/informatics-ubt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_COUNT = 20;

function shuffle<T>(items: T[]) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Спецификацияның тақырыптары: кіріктірілген (preset-…) немесе базадағы */
async function resolveTopicIds(specId: string) {
  const preset = parsePresetSpecId(specId);
  if (preset) {
    return preset.item.topicIds;
  }

  const specification = await prisma.specification.findUnique({
    where: { id: specId },
    select: { title: true, subjectId: true, topics: { select: { topicId: true } } }
  });
  if (!specification) {
    return null;
  }

  // Базадағы спецификация дайын ҰБТ спецификациясымен аттас болса, оның толық тізімі алынады
  const matched = findSpecPreset(specification.subjectId, specification.title);
  return [...new Set([...specification.topics.map((topic) => topic.topicId), ...(matched?.topicIds ?? [])])];
}

/**
 * GET ?specId=…&count=20 — бөлімді бітірген оқушыға бекіту тесті.
 * Сұрақтар тақырыптар бойынша тең бөлінеді, әр жолы араласып беріледі.
 */
export async function GET(request: Request) {
  const auth = await requireAuthenticatedUser(request);
  if ("response" in auth) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const specId = (searchParams.get("specId") || "").trim();
  const count = Math.min(40, Math.max(5, Number(searchParams.get("count")) || DEFAULT_COUNT));

  const topicIds = specId ? await resolveTopicIds(specId) : null;
  if (!topicIds?.length) {
    return NextResponse.json({ error: "Спецификация табылмады." }, { status: 404 });
  }

  const rows = await prisma.topicQuestion.findMany({
    where: { chapterId: { in: topicIds }, source: "spec" },
    select: {
      id: true,
      kind: true,
      prompt: true,
      options: true,
      answerIndex: true,
      answerIndexes: true,
      explanation: true,
      evidence: true,
      difficulty: true,
      specCode: true,
      chapter: { select: { id: true, title: true, bookId: true, book: { select: { subjectId: true } } } }
    }
  });

  // Әр тақырыптан кезекпен алып, тақырыптар тең қамтылады
  const byTopic = new Map<string, typeof rows>();
  for (const row of shuffle(rows)) {
    const list = byTopic.get(row.chapter.id) ?? [];
    list.push(row);
    byTopic.set(row.chapter.id, list);
  }
  const lists = shuffle([...byTopic.values()]);
  const picked: typeof rows = [];
  while (picked.length < count && lists.some((list) => list.length)) {
    for (const list of lists) {
      const next = list.shift();
      if (next) {
        picked.push(next);
      }
      if (picked.length >= count) {
        break;
      }
    }
  }

  return NextResponse.json({
    total: rows.length,
    questions: shuffle(picked).map((row) => ({
      id: row.id,
      kind: row.kind === "multi" ? "multi" : "single",
      prompt: row.prompt,
      options: row.options,
      answers: row.kind === "multi" && row.answerIndexes.length ? row.answerIndexes : [row.answerIndex],
      explanation: row.explanation,
      evidence: row.evidence,
      difficulty: row.difficulty,
      specCode: row.specCode,
      topic: {
        id: row.chapter.id,
        title: row.chapter.title,
        bookId: row.chapter.bookId,
        subjectId: row.chapter.book.subjectId
      }
    }))
  });
}
