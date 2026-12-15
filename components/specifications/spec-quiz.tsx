"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BookOpen, CheckCircle2, Loader2, RotateCcw, Target, XCircle } from "lucide-react";

type QuizQuestion = {
  id: string;
  kind: "single" | "multi";
  prompt: string;
  options: string[];
  answers: number[];
  explanation: string;
  evidence: string;
  difficulty: string;
  specCode: string;
  topic: { id: string; title: string; bookId: string; subjectId: string };
};

type Phase = "idle" | "loading" | "quiz" | "result" | "login" | "empty";

const QUESTION_COUNT = 20;
const LEVEL_LABEL: Record<string, string> = { easy: "A", medium: "B", hard: "C" };
const resultKey = (specificationId: string) => `juzbook-spec-quiz-${specificationId}`;

/** Кітаптағы дәлел сөйлемге апаратын сілтеме: бет ашылып, сөйлем боялады */
function evidenceHref(question: QuizQuestion) {
  const params = new URLSearchParams({ subject: question.topic.subjectId });
  if (question.evidence) {
    params.set("evidence", question.evidence);
  }
  return `/books/${question.topic.bookId}/chapters/${question.topic.id}?${params.toString()}`;
}

function sameAnswers(left: number[], right: number[]) {
  return left.length === right.length && left.every((value) => right.includes(value));
}

/**
 * Бөлімді аяқтаған оқушыға арналған бекіту тесті (ҰБТ форматы).
 * Бір жауапты сұрақта 4 нұсқа, көп жауаптыда 6 нұсқа. Әр жауаптан кейін
 * түсіндірме және оқулықтағы дәлел сөйлемге сілтеме көрсетіледі.
 */
export function SpecQuiz({ specificationId }: { specificationId: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [error, setError] = useState("");
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => {
    const stored = Number(window.localStorage.getItem(resultKey(specificationId)));
    setBest(Number.isFinite(stored) && stored > 0 ? stored : null);
  }, [specificationId]);

  async function start() {
    setPhase("loading");
    setError("");
    try {
      const response = await fetch(
        `/api/specifications/quiz?specId=${encodeURIComponent(specificationId)}&count=${QUESTION_COUNT}`,
        { cache: "no-store" }
      );
      if (response.status === 401) {
        setPhase("login");
        return;
      }
      const payload = (await response.json()) as { questions?: QuizQuestion[]; error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Тестті жүктеу мүмкін болмады.");
      }
      if (!payload.questions?.length) {
        setPhase("empty");
        return;
      }
      setQuestions(payload.questions);
      setIndex(0);
      setSelected([]);
      setChecked(false);
      setResults([]);
      setPhase("quiz");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Тестті жүктеу мүмкін болмады.");
      setPhase("idle");
    }
  }

  const question = questions[index];

  function toggle(optionIndex: number) {
    if (checked || !question) {
      return;
    }
    if (question.kind === "single") {
      setSelected([optionIndex]);
      return;
    }
    setSelected((current) =>
      current.includes(optionIndex) ? current.filter((item) => item !== optionIndex) : [...current, optionIndex]
    );
  }

  function check() {
    if (!question || !selected.length) {
      return;
    }
    setChecked(true);
    setResults((current) => [...current, sameAnswers(selected, question.answers)]);
  }

  function next() {
    if (index + 1 >= questions.length) {
      const score = Math.round((results.filter(Boolean).length / questions.length) * 100);
      const previous = Number(window.localStorage.getItem(resultKey(specificationId))) || 0;
      if (score > previous) {
        window.localStorage.setItem(resultKey(specificationId), String(score));
        setBest(score);
      }
      setPhase("result");
      return;
    }
    setIndex((current) => current + 1);
    setSelected([]);
    setChecked(false);
  }

  const mistakes = useMemo(
    () => questions.filter((_, questionIndex) => results[questionIndex] === false),
    [questions, results]
  );
  const correctCount = results.filter(Boolean).length;

  return (
    <section className="glass-card mt-6 p-6 sm:p-8" id="spec-quiz">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Target className="h-5 w-5 text-sky-600 dark:text-cyan-300" />
            Білімді бекіту
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Бөлімді оқып болған соң {QUESTION_COUNT} сұрақтық ҰБТ форматындағы тест. Әр жолы сұрақтар жаңарады.
          </p>
        </div>
        {best !== null && phase !== "quiz" ? (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
            Ең жақсы нәтиже: {best}%
          </span>
        ) : null}
      </div>

      {phase === "idle" || phase === "loading" ? (
        <div className="mt-5">
          <button
            type="button"
            onClick={() => void start()}
            disabled={phase === "loading"}
            className="inline-flex items-center gap-2 rounded-full bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:opacity-60 dark:bg-cyan-600 dark:hover:bg-cyan-500"
          >
            {phase === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Target className="h-4 w-4" />}
            Тестті бастау
          </button>
          {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
        </div>
      ) : null}

      {phase === "login" ? (
        <p className="mt-5 text-sm">
          Тест тапсыру үшін{" "}
          <Link
            href={`/login?redirect=${encodeURIComponent(`/specifications/${specificationId}#spec-quiz`)}`}
            className="font-semibold text-sky-700 underline dark:text-cyan-300"
          >
            жүйеге кіріңіз
          </Link>
          .
        </p>
      ) : null}

      {phase === "empty" ? (
        <p className="mt-5 rounded-2xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 dark:border-zinc-700 dark:text-zinc-400">
          Бұл бөлімнің сұрақтары әлі дайындалып жатыр. Сәлден соң қайта кіріп көріңіз.
        </p>
      ) : null}

      {phase === "quiz" && question ? (
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>
              {index + 1} / {questions.length} · Күрделілік {LEVEL_LABEL[question.difficulty] ?? "A"}
              {question.specCode ? ` · ${question.specCode}` : ""}
            </span>
            <span>Дұрыс: {correctCount}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-sky-600 transition-all dark:bg-cyan-500"
              style={{ width: `${((index + (checked ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>

          <p className="mt-5 whitespace-pre-line text-lg font-medium leading-8">{question.prompt}</p>
          {question.kind === "multi" ? (
            <p className="mt-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
              Бірнеше дұрыс жауап болуы мүмкін — барлығын белгілеңіз.
            </p>
          ) : null}

          <div className="mt-4 grid gap-2">
            {question.options.map((option, optionIndex) => {
              const isSelected = selected.includes(optionIndex);
              const isCorrect = question.answers.includes(optionIndex);
              let tone =
                "border-slate-200 bg-white hover:border-sky-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-cyan-500/50";
              if (checked && isCorrect) {
                tone = "border-emerald-400 bg-emerald-50 dark:border-emerald-500/60 dark:bg-emerald-500/10";
              } else if (checked && isSelected) {
                tone = "border-rose-400 bg-rose-50 dark:border-rose-500/60 dark:bg-rose-500/10";
              } else if (isSelected) {
                tone = "border-sky-400 bg-sky-50 dark:border-cyan-500/60 dark:bg-cyan-500/10";
              }
              return (
                <button
                  key={`${question.id}-${optionIndex}`}
                  type="button"
                  onClick={() => toggle(optionIndex)}
                  className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${tone}`}
                >
                  <span
                    className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center border text-[11px] font-semibold ${
                      question.kind === "multi" ? "rounded-md" : "rounded-full"
                    } ${isSelected ? "border-sky-600 bg-sky-600 text-white dark:border-cyan-500 dark:bg-cyan-500" : "border-slate-300 dark:border-zinc-600"}`}
                  >
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span className="whitespace-pre-line">{option}</span>
                </button>
              );
            })}
          </div>

          {checked ? (
            <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-7 dark:bg-zinc-900">
              <p className="flex items-center gap-2 font-semibold">
                {results[index] ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Дұрыс
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-rose-600" /> Қате
                  </>
                )}
              </p>
              {question.explanation ? <p className="mt-2 text-slate-700 dark:text-zinc-300">{question.explanation}</p> : null}
              {question.evidence ? (
                <p className="mt-2 border-l-2 border-sky-300 pl-3 italic text-slate-600 dark:border-cyan-500/50 dark:text-zinc-400">
                  «{question.evidence}»
                </p>
              ) : null}
              <Link
                href={evidenceHref(question)}
                target="_blank"
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-cyan-300"
              >
                <BookOpen className="h-4 w-4" /> Кітаптан қарау: {question.topic.title}
              </Link>
            </div>
          ) : null}

          <div className="mt-5 flex justify-end">
            {checked ? (
              <button
                type="button"
                onClick={next}
                className="rounded-full bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500 dark:bg-cyan-600 dark:hover:bg-cyan-500"
              >
                {index + 1 >= questions.length ? "Нәтижені көру" : "Келесі сұрақ"}
              </button>
            ) : (
              <button
                type="button"
                onClick={check}
                disabled={!selected.length}
                className="rounded-full bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:opacity-50 dark:bg-cyan-600 dark:hover:bg-cyan-500"
              >
                Жауап беру
              </button>
            )}
          </div>
        </div>
      ) : null}

      {phase === "result" ? (
        <div className="mt-5">
          <p className="text-3xl font-semibold">
            {correctCount} / {questions.length}{" "}
            <span className="text-lg text-slate-500 dark:text-zinc-400">
              ({Math.round((correctCount / questions.length) * 100)}%)
            </span>
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            {correctCount / questions.length >= 0.8
              ? "Жақсы нәтиже! Бөлім жақсы меңгерілген."
              : "Қате кеткен тақырыптарды қайта оқып, тестті қайталаңыз."}
          </p>

          {mistakes.length ? (
            <div className="mt-4">
              <p className="text-sm font-semibold">Қайталау керек:</p>
              <ul className="mt-2 space-y-2">
                {mistakes.map((item) => (
                  <li key={item.id} className="rounded-2xl border border-slate-200 p-3 text-sm dark:border-zinc-800">
                    <p className="line-clamp-2">{item.prompt}</p>
                    <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
                      Дұрыс жауап: {item.answers.map((answer) => item.options[answer]).join("; ")}
                    </p>
                    <Link
                      href={evidenceHref(item)}
                      target="_blank"
                      className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-cyan-300"
                    >
                      <BookOpen className="h-3.5 w-3.5" /> {item.topic.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => void start()}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500 dark:bg-cyan-600 dark:hover:bg-cyan-500"
          >
            <RotateCcw className="h-4 w-4" /> Жаңа сұрақтармен қайталау
          </button>
        </div>
      ) : null}
    </section>
  );
}
