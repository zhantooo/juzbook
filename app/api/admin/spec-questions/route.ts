import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/security/auth";
import { generateSpecQuestions } from "@/lib/spec-question-generator";
import { INFORMATICS_UBT_SPEC } from "@/lib/specifications/informatics-ubt";
import { buildQuestionTargets, objectivesForTopic } from "@/lib/specifications/question-plan";

export const runtime = "nodejs";
export const maxDuration = 120;
export const dynamic = "force-dynamic";

/** Бір сұраныста құрастырылатын сұрақ саны: модель сапасы мен уақыт шегінің ортасы */
const BATCH_SIZE = 12;
const SOURCE = "spec";

/**
 * ҰБТ информатика спецификациясы бойынша бекіту сұрақтарын құрастыру.
 *
 * GET  — әр тақырыптың мақсатты саны мен қазір барын қайтарады.
 * POST — { topicId } бір топтама құрастырады. Әкімші бетіндегі батырма
 *        тақырыптарды кезекпен шақырады; тоқтап қалса, қайта басқанда
 *        жетпегенінен жалғасады (мақсатқа жеткен тақырып өткізіледі).
 */
export async function GET(request: Request) {
  const auth = await requireAdminUser(request);
  if ("response" in auth) {
    return auth.response;
  }

  const targets = buildQuestionTargets();
  const counts = await prisma.topicQuestion.groupBy({
    by: ["chapterId"],
    where: { source: SOURCE, chapterId: { in: targets.map((item) => item.topicId) } },
    _count: { _all: true }
  });
  const countByTopic = new Map(counts.map((row) => [row.chapterId, row._count._all]));

  const topics = targets.map((item) => ({
    topicId: item.topicId,
    section: INFORMATICS_UBT_SPEC[item.specIndex]?.title ?? "",
    target: item.target,
    have: countByTopic.get(item.topicId) ?? 0
  }));

  return NextResponse.json({
    target: topics.reduce((sum, item) => sum + item.target, 0),
    have: topics.reduce((sum, item) => sum + Math.min(item.have, item.target), 0),
    topics
  });
}

const postSchema = z.object({ topicId: z.string().trim().min(1) });

export async function POST(request: Request) {
  const auth = await requireAdminUser(request);
  if ("response" in auth) {
    return auth.response;
  }

  const parsed = postSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "topicId керек." }, { status: 400 });
  }

  const { topicId } = parsed.data;
  const plan = buildQuestionTargets().find((item) => item.topicId === topicId);
  if (!plan) {
    return NextResponse.json({ error: "Бұл тақырып спецификацияда жоқ." }, { status: 404 });
  }

  const have = await prisma.topicQuestion.count({ where: { chapterId: topicId, source: SOURCE } });
  if (have >= plan.target) {
    return NextResponse.json({ done: true, have, target: plan.target, created: 0, rejected: [] });
  }

  const chapter = await prisma.chapter.findUnique({
    where: { id: topicId },
    select: { title: true, content: true }
  });
  if (!chapter) {
    return NextResponse.json({ error: "Тақырып табылмады." }, { status: 404 });
  }

  const text = chapter.content
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length < 200) {
    // Мәтіні жоқ тақырып мақсатқа жеткен деп белгіленеді, әйтпесе батырма оған қайта-қайта оралады
    return NextResponse.json({ done: true, skipped: "мәтін жеткіліксіз", have, target: plan.target, created: 0, rejected: [] });
  }

  const previous = await prisma.topicQuestion.findMany({
    where: { chapterId: topicId, source: SOURCE },
    orderBy: { createdAt: "desc" },
    take: 80,
    select: { prompt: true }
  });

  const objectives = objectivesForTopic(topicId);
  const section = objectives[0]?.section ?? INFORMATICS_UBT_SPEC[plan.specIndex]?.title ?? "";

  try {
    const { accepted, rejected } = await generateSpecQuestions({
      topicTitle: chapter.title,
      section,
      objectives: objectives.map((objective) => ({ code: objective.code, text: objective.text })),
      text: text.slice(0, 40000),
      count: Math.min(BATCH_SIZE, plan.target - have),
      avoid: previous.map((item) => item.prompt.slice(0, 100))
    });

    // Бұрын болған сұрақпен сөзбе-сөз сәйкес келсе — тастаймыз
    const known = new Set(previous.map((item) => item.prompt.trim().toLowerCase()));
    const fresh = accepted.filter((item) => !known.has(item.prompt.trim().toLowerCase()));

    if (fresh.length) {
      await prisma.topicQuestion.createMany({
        data: fresh.map((item) => ({
          chapterId: topicId,
          prompt: item.prompt,
          options: item.options,
          answerIndex: item.answerIndexes[0] ?? 0,
          answerIndexes: item.answerIndexes,
          kind: item.kind,
          explanation: item.explanation,
          evidence: item.evidence,
          specCode: item.specCode,
          difficulty: item.difficulty,
          source: SOURCE,
          createdById: null
        }))
      });
    }

    const nextHave = have + fresh.length;
    return NextResponse.json({
      done: nextHave >= plan.target,
      have: nextHave,
      target: plan.target,
      created: fresh.length,
      rejected: rejected.slice(0, 5)
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Сұрақ құрастыру мүмкін болмады.";
    const quota = /quota|шектеу|429|RESOURCE_EXHAUSTED/i.test(message);
    return NextResponse.json({ error: message, quota }, { status: quota ? 429 : 500 });
  }
}
