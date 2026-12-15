"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Search, Sparkles, X } from "lucide-react";
import { foldKazakh, splitSearchWords } from "@/lib/search-folding";
import { loadTextChunk, type PageBookManifest, type PageMark, type TextLine } from "@/components/reader/page-book-viewer";

/**
 * Кітаптың өз беттерінен іздеу.
 *
 * Екі жол қатар жүреді:
 *  1. Сөз бойынша — беттердің мәтін қабатынан (браузердің өзінде, тегін әрі
 *     бірден). Әріптер бүктеледі: «Тауке» деп жазса да «Тәуке» табылады.
 *  2. Мағынасы бойынша — сайттың векторлық іздеуі (`/api/catalog/search`).
 *     Ол тақырыпты және сол тақырыптағы үзіндіні қайтарады; үзіндіні
 *     тақырыптың беттерінен тауып, нақты бетке әрі жолдарға апарамыз.
 *
 * Табылған жер бетте сары түспен белгіленеді.
 */

export type PageSearchHit = {
  key: string;
  page: number;
  snippet: string;
  kind: "word" | "meaning";
  marks: PageMark[];
};

const SEARCH_COLOR = "#facc15";
const MAX_WORD_HITS = 60;

const textCache = new Map<string, Promise<TextLine[][]>>();

/** Кітаптың барлық бетінің мәтінін бір рет жүктейді (бөліктер кэштеледі). */
function loadAllText(bookId: string, manifest: PageBookManifest) {
  let pending = textCache.get(bookId);
  if (!pending) {
    const chunks = Math.ceil(manifest.pages / manifest.textChunk);
    pending = Promise.all(Array.from({ length: chunks }, (_, index) => loadTextChunk(bookId, index))).then((parts) =>
      parts.flat()
    );
    textCache.set(bookId, pending);
  }
  return pending;
}

function cleanSnippet(value: string) {
  return value
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .replace(/…$/, "")
    .trim();
}

/** Сөз бойынша іздеу: барлық сөз бір бетте кездессе, сол бет табылды. */
function searchWords(pages: TextLine[][], term: string): PageSearchHit[] {
  const words = splitSearchWords(term);
  if (!words.length) {
    return [];
  }
  const hits: PageSearchHit[] = [];
  pages.forEach((lines, pageIndex) => {
    if (hits.length >= MAX_WORD_HITS || !lines?.length) {
      return;
    }
    const folded = lines.map((line) => foldKazakh(line[4]));
    const joined = folded.join("\n");
    if (!words.every((word) => joined.includes(word))) {
      return;
    }
    const page = pageIndex + 1;
    const marks: PageMark[] = [];
    let firstLine = -1;
    folded.forEach((text, lineIndex) => {
      for (const word of words) {
        let from = text.indexOf(word);
        while (from !== -1) {
          if (firstLine === -1) {
            firstLine = lineIndex;
          }
          marks.push({
            key: `s-${page}-${lineIndex}-${from}-${word}`,
            page,
            l1: lineIndex,
            c1: from,
            l2: lineIndex,
            c2: from + word.length,
            color: SEARCH_COLOR,
            kind: "search"
          });
          from = text.indexOf(word, from + word.length);
        }
      }
    });
    const line = Math.max(0, firstLine);
    const snippet = lines
      .slice(Math.max(0, line - 1), line + 2)
      .map((item) => item[4])
      .join(" ");
    hits.push({ key: `w-${page}`, page, snippet: cleanSnippet(snippet).slice(0, 220), kind: "word", marks });
  });
  return hits;
}

function significantWords(text: string) {
  return new Set(
    foldKazakh(text)
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word.length >= 4)
  );
}

/**
 * Мағыналық іздеудің үзіндісін тақырып беттерінің ішінен табады:
 * сөздері ең көп сәйкес келетін бет пен сол беттегі жолдар.
 */
function locatePassage(pages: TextLine[][], text: string, fromPage: number, toPage: number) {
  const target = significantWords(text);
  if (!target.size) {
    return null;
  }
  let best = { page: fromPage, score: -1 };
  for (let page = Math.max(1, fromPage); page <= Math.min(pages.length, toPage); page += 1) {
    const words = significantWords((pages[page - 1] || []).map((line) => line[4]).join(" "));
    let score = 0;
    target.forEach((word) => {
      if (words.has(word)) {
        score += 1;
      }
    });
    if (score > best.score) {
      best = { page, score };
    }
  }
  const lines = pages[best.page - 1] || [];
  const marks: PageMark[] = [];
  lines.forEach((line, index) => {
    const words = significantWords(line[4]);
    let shared = 0;
    words.forEach((word) => {
      if (target.has(word)) {
        shared += 1;
      }
    });
    if (words.size && (shared >= 2 || shared / words.size >= 0.5)) {
      marks.push({
        key: `m-${best.page}-${index}`,
        page: best.page,
        l1: index,
        c1: 0,
        l2: index,
        c2: line[4].length,
        color: SEARCH_COLOR,
        kind: "search"
      });
    }
  });
  return { page: best.page, marks };
}

type ApiResult = { bookId: string; chapterId: string; excerpt: string; chapterTitle: string };

export function PageBookSearch({
  bookId,
  subjectId,
  manifest,
  topicOrder,
  onPick,
  onClear,
  accentColor,
  locate
}: {
  bookId: string;
  subjectId: string;
  manifest: PageBookManifest;
  /** Кітаптағы тақырыптар ретімен — үзіндіні тақырыптың бет аралығынан іздеу үшін. */
  topicOrder: string[];
  onPick: (hit: PageSearchHit) => void;
  /** Іздеу өрісі тазаланғанда — беттегі іздеу белгілерін алып тастау үшін. */
  onClear?: () => void;
  accentColor?: string;
  /** Бекіту тестінен келгенде: оқулықтағы дәлел сөйлемді тауып, сол бетке апарып бояу. */
  locate?: { text: string; chapterId: string } | null;
}) {
  const [term, setTerm] = useState("");
  const [busy, setBusy] = useState(false);
  const [wordHits, setWordHits] = useState<PageSearchHit[] | null>(null);
  const [meaningHits, setMeaningHits] = useState<PageSearchHit[] | null>(null);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  // Әр іздеудің нөмірі: өріс тазаланса, кешігіп келген нәтиже қайта шықпайды.
  const runRef = useRef(0);

  function changeTerm(value: string) {
    setTerm(value);
    if (!value.trim()) {
      runRef.current += 1;
      setWordHits(null);
      setMeaningHits(null);
      setActiveKey(null);
      setBusy(false);
      onClear?.();
    }
  }

  function topicRange(chapterId: string) {
    const start = manifest.topicPages[chapterId];
    if (!start) {
      return null;
    }
    const index = topicOrder.indexOf(chapterId);
    let end = manifest.pages;
    for (let next = index + 1; next < topicOrder.length; next += 1) {
      const page = manifest.topicPages[topicOrder[next]];
      if (page && page > start) {
        end = page;
        break;
      }
    }
    return { start, end };
  }

  // Дәлел сөйлемді бір рет табамыз: алдымен тақырыптың бет аралығынан, болмаса бүкіл кітаптан
  const locatedRef = useRef("");
  useEffect(() => {
    const text = locate?.text.trim();
    if (!text || locatedRef.current === text) {
      return;
    }
    locatedRef.current = text;
    let cancelled = false;
    void loadAllText(bookId, manifest)
      .then((pages) => {
        if (cancelled) {
          return;
        }
        const range = topicRange(locate?.chapterId ?? "");
        const found =
          (range ? locatePassage(pages, text, range.start, range.end) : null) ??
          locatePassage(pages, text, 1, manifest.pages);
        if (found) {
          onPick({ key: `e-${found.page}`, page: found.page, snippet: text, kind: "meaning", marks: found.marks });
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locate?.text, locate?.chapterId, bookId]);

  async function runSearch(event?: React.FormEvent) {
    event?.preventDefault();
    const query = term.trim();
    if (query.length < 2) {
      return;
    }
    const run = ++runRef.current;
    setBusy(true);
    setActiveKey(null);
    try {
      const pages = await loadAllText(bookId, manifest);
      const words = searchWords(pages, query);
      if (run !== runRef.current) {
        return;
      }
      setWordHits(words);

      let meaning: PageSearchHit[] = [];
      try {
        const response = await fetch(
          `/api/catalog/search?q=${encodeURIComponent(query)}&subjectId=${encodeURIComponent(subjectId)}`
        );
        const data = (await response.json()) as { results?: ApiResult[] };
        const seenPages = new Set(words.map((hit) => hit.page));
        for (const result of (data.results || []).filter((item) => item.bookId === bookId)) {
          const range = topicRange(result.chapterId);
          const snippet = cleanSnippet(result.excerpt || "");
          if (!range || !snippet) {
            continue;
          }
          const located = locatePassage(pages, snippet, range.start, range.end);
          if (!located || seenPages.has(located.page)) {
            continue;
          }
          seenPages.add(located.page);
          meaning.push({
            key: `m-${result.chapterId}-${located.page}`,
            page: located.page,
            snippet: `${result.chapterTitle}: ${snippet}`.slice(0, 240),
            kind: "meaning",
            marks: located.marks
          });
        }
      } catch {
        // Мағыналық іздеу істемесе, сөз бойынша нәтиже жеткілікті.
        meaning = [];
      }
      if (run === runRef.current) {
        setMeaningHits(meaning);
      }
    } finally {
      if (run === runRef.current) {
        setBusy(false);
      }
    }
  }

  function pick(hit: PageSearchHit) {
    setActiveKey(hit.key);
    onPick(hit);
  }

  const renderHit = (hit: PageSearchHit) => (
    <button
      key={hit.key}
      type="button"
      onClick={() => pick(hit)}
      className={`block w-full rounded-xl border px-3 py-2.5 text-left text-sm transition ${
        activeKey === hit.key
          ? "border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10"
          : "border-slate-200 bg-white hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
      }`}
    >
      <span className="mb-1 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[0.7rem] font-semibold text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
        {hit.page}-бет
      </span>
      <span className="line-clamp-3 block text-slate-700 dark:text-zinc-200">{hit.snippet}</span>
    </button>
  );

  const nothing = wordHits !== null && meaningHits !== null && !wordHits.length && !meaningHits.length;

  return (
    <div className="mt-5 rounded-3xl border border-slate-200/80 bg-slate-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
      <p className="text-sm font-semibold">Кітаптан іздеу</p>
      <form onSubmit={(event) => void runSearch(event)} className="relative mt-3">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={term}
          spellCheck={false}
          onChange={(event) => changeTerm(event.target.value)}
          placeholder="Сөз не сұрақ жазыңыз"
          className="h-11 w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-20 text-sm outline-none transition focus:border-sky-300 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-cyan-500/50"
        />
        {term ? (
          <button
            type="button"
            onClick={() => changeTerm("")}
            className="absolute right-11 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label="Тазалау"
            title="Тазалау"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
        <button
          type="submit"
          disabled={busy || term.trim().length < 2}
          className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl text-white transition disabled:opacity-40"
          style={{ background: accentColor ?? "#0369a1" }}
          aria-label="Іздеу"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
        </button>
      </form>

      {wordHits?.length ? (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-zinc-400">
            Сөз бойынша · {wordHits.length}
          </p>
          <div className="custom-scrollbar max-h-72 space-y-2 overflow-y-auto pr-1">{wordHits.map(renderHit)}</div>
        </div>
      ) : null}

      {meaningHits?.length ? (
        <div className="mt-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-zinc-400">
            <Sparkles className="h-3.5 w-3.5" />
            Мағынасы бойынша · {meaningHits.length}
          </p>
          <div className="custom-scrollbar max-h-72 space-y-2 overflow-y-auto pr-1">{meaningHits.map(renderHit)}</div>
        </div>
      ) : null}

      {nothing ? (
        <p className="mt-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          Бұл кітаптан ештеңе табылмады.
        </p>
      ) : null}
    </div>
  );
}
