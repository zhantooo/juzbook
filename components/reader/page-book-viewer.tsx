"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Кітапты түпнұсқа беттерімен көрсетеді.
 *
 * Беттерді `scripts/book_pages_build.py` дайындайды (GitHub Actions, «Кітап
 * беттері» жұмысы) және R2 қоймасына `books/pages/<bookId>/` жолымен салады:
 *   manifest.json        — беттер саны, өлшемдері, тақырып → бет кестесі
 *   NNN-800.webp, NNN-1200.webp — бет суреттері
 *   text/NN.json         — көрінбейтін мәтін қабаты (16 беттен)
 *
 * Суреттер тек экранға жақындағанда жүктеледі, сондықтан кітап қанша үлкен
 * болса да алғашқы ашылуы бір-екі беттің салмағындай ғана.
 */

/** Оқу бетін түпнұсқа беттермен көрсететін пәндер. */
export const PAGE_BOOK_SUBJECTS = new Set(["informatics", "kazakh-history", "world-history"]);

/** Скрипттегі `PIPELINE_VERSION`-мен бірге өзгереді. */
const SUPPORTED_VERSION = 1;

export type PageBookManifest = {
  version: number;
  bookId: string;
  pages: number;
  aspect: number;
  widths: number[];
  textChunk: number;
  topicPages: Record<string, number>;
};

/** Мәтін жолы: [x%, y%, ені%, биіктігі%, мәтін]. */
type TextLine = [number, number, number, number, string];

const manifestCache = new Map<string, Promise<PageBookManifest | null>>();

function pagesBase(bookId: string) {
  return `/books/pages/${bookId}`;
}

/**
 * Суреттерді тікелей қоймадан аламыз (сайт арқылы өтпей, жылдамырақ).
 * Қойма мекенжайы берілмесе, сайттың өз жолы қолданылады.
 */
function imageBase(bookId: string) {
  const host = process.env.NEXT_PUBLIC_BOOKS_BLOB_HOST?.trim();
  return host ? `https://${host}${pagesBase(bookId)}` : pagesBase(bookId);
}

function pageFile(page: number) {
  return String(page).padStart(3, "0");
}

/** Кітаптың манифесін бір рет қана сұрайды. Жоқ болса — `null`. */
export function loadPageBookManifest(bookId: string) {
  let pending = manifestCache.get(bookId);
  if (!pending) {
    pending = fetch(`${pagesBase(bookId)}/manifest.json`)
      .then(async (response) => {
        if (!response.ok || !(response.headers.get("content-type") || "").includes("json")) {
          return null;
        }
        const data = (await response.json()) as PageBookManifest;
        if (data?.version !== SUPPORTED_VERSION || !data.pages || data.bookId !== bookId) {
          return null;
        }
        return data;
      })
      .catch(() => null);
    manifestCache.set(bookId, pending);
  }
  return pending;
}

/**
 * Манифесті жүктейді.
 * `undefined` — әлі жүктелуде, `null` — бұл кітапқа беттер дайын емес.
 */
export function usePageBookManifest(bookId: string, enabled: boolean) {
  const [manifest, setManifest] = useState<PageBookManifest | null | undefined>(enabled ? undefined : null);

  useEffect(() => {
    if (!enabled) {
      setManifest(null);
      return;
    }
    let cancelled = false;
    setManifest(undefined);
    void loadPageBookManifest(bookId).then((result) => {
      if (!cancelled) {
        setManifest(result);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [bookId, enabled]);

  return manifest;
}

const textChunkCache = new Map<string, Promise<TextLine[][]>>();

function loadTextChunk(bookId: string, chunk: number) {
  const key = `${bookId}:${chunk}`;
  let pending = textChunkCache.get(key);
  if (!pending) {
    pending = fetch(`${pagesBase(bookId)}/text/${String(chunk).padStart(2, "0")}.json`)
      .then((response) => (response.ok ? (response.json() as Promise<TextLine[][]>) : []))
      .catch(() => []);
    textChunkCache.set(key, pending);
  }
  return pending;
}

/**
 * Көрінбейтін мәтін қабаты: оқушы беттегі сөзді белгілеп, көшіре алады,
 * браузердің іздеуі (Ctrl+F) де табады. Әр жол суреттегі орнына дәл
 * қойылып, енімен сығылады.
 */
function PageTextLayer({ lines, aspect }: { lines: TextLine[]; aspect: number }) {
  const layerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!layer) {
      return;
    }

    function fit() {
      if (!layer) {
        return;
      }
      const pageWidth = layer.clientWidth;
      if (!pageWidth) {
        return;
      }
      layer.querySelectorAll<HTMLSpanElement>("span[data-w]").forEach((span) => {
        span.style.transform = "none";
        const natural = span.scrollWidth;
        const target = (Number(span.dataset.w) / 100) * pageWidth;
        if (natural > 0 && target > 0) {
          span.style.transform = `scaleX(${target / natural})`;
        }
      });
    }

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(layer);
    return () => observer.disconnect();
  }, [lines]);

  return (
    <div ref={layerRef} className="absolute inset-0 overflow-hidden leading-none" style={{ containerType: "inline-size" }}>
      {lines.map(([x, y, w, h, text], index) => (
        <span
          key={index}
          data-w={w}
          className="absolute origin-left whitespace-pre text-transparent selection:bg-sky-400/35"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            // Биіктік беттің биіктігінен пайыз, ал cqw — беттің енінен.
            fontSize: `${h * aspect * 0.86}cqw`,
            lineHeight: 1.15
          }}
        >
          {text}
        </span>
      ))}
    </div>
  );
}

function BookPage({
  bookId,
  manifest,
  page,
  eager,
  armed,
  registerPage
}: {
  bookId: string;
  manifest: PageBookManifest;
  page: number;
  eager: boolean;
  /** Алғашқы өту біткенше басқа беттер жүктелмейді (1-беттен бастап бәрін тартпау үшін). */
  armed: boolean;
  registerPage: (page: number, element: HTMLDivElement | null) => void;
}) {
  const elementRef = useRef<HTMLDivElement | null>(null);
  const [near, setNear] = useState(eager);
  const [lines, setLines] = useState<TextLine[] | null>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || near || !armed) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "1200px 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [armed, near]);

  useEffect(() => {
    if (!near || lines) {
      return;
    }
    let cancelled = false;
    const chunk = Math.floor((page - 1) / manifest.textChunk);
    void loadTextChunk(bookId, chunk).then((pages) => {
      if (!cancelled) {
        setLines(pages[(page - 1) % manifest.textChunk] ?? []);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [bookId, lines, manifest.textChunk, near, page]);

  const base = imageBase(bookId);
  const file = pageFile(page);
  const srcSet = manifest.widths.map((width) => `${base}/${file}-${width}.webp ${width}w`).join(", ");
  const fallbackWidth = manifest.widths[0] ?? 800;

  return (
    <div
      ref={(element) => {
        elementRef.current = element;
        registerPage(page, element);
      }}
      data-book-page={page}
      className="relative w-full scroll-mt-28 overflow-hidden rounded-md bg-white shadow-[0_1px_4px_rgba(15,23,42,0.12)] ring-1 ring-slate-200 dark:ring-zinc-800"
      style={{ aspectRatio: `1 / ${manifest.aspect}` }}
    >
      {near ? (
        // eslint-disable-next-line @next/next/no-img-element -- суреттер қоймада дайын, Next өңдеуі керек емес
        <img
          src={`${base}/${file}-${fallbackWidth}.webp`}
          srcSet={srcSet}
          sizes="(min-width: 1536px) 900px, (min-width: 1024px) 60vw, 100vw"
          alt={`${page}-бет`}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          className="absolute inset-0 h-full w-full select-none"
        />
      ) : null}
      {lines?.length ? <PageTextLayer lines={lines} aspect={manifest.aspect} /> : null}
    </div>
  );
}

export function PageBookViewer({
  bookId,
  manifest,
  initialPage,
  jump
}: {
  bookId: string;
  manifest: PageBookManifest;
  /** Бет ашылғанда көрсетілетін бет (ағымдағы тақырыптың беті). */
  initialPage: number;
  /** Сол жақтағы тақырып басылғанда: `n` өзгерген сайын `page`-ке өтеді. */
  jump?: { page: number; n: number } | null;
}) {
  const pageElements = useRef(new Map<number, HTMLDivElement>());
  const [currentPage, setCurrentPage] = useState(initialPage);
  const currentPageRef = useRef(initialPage);
  currentPageRef.current = currentPage;
  const [pageInput, setPageInput] = useState(String(initialPage));
  const visible = useRef(new Map<number, number>());
  const observerRef = useRef<IntersectionObserver | null>(null);

  const total = manifest.pages;
  const [armed, setArmed] = useState(initialPage <= 1);
  const firstEager = Math.max(1, Math.min(total, initialPage));

  const scrollToPage = useCallback(
    (page: number, behavior: ScrollBehavior = "smooth") => {
      const target = Math.max(1, Math.min(total, page));
      const element = pageElements.current.get(target);
      if (element) {
        element.scrollIntoView({ behavior, block: "start" });
        setCurrentPage(target);
        setPageInput(String(target));
      }
    },
    [total]
  );

  // Қай бет экранда көбірек көрініп тұрғанын бақылаймыз.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const page = Number((entry.target as HTMLElement).dataset.bookPage);
          if (entry.isIntersecting) {
            visible.current.set(page, entry.intersectionRatio);
          } else {
            visible.current.delete(page);
          }
        }
        let best = 0;
        let bestRatio = -1;
        visible.current.forEach((ratio, page) => {
          if (ratio > bestRatio) {
            best = page;
            bestRatio = ratio;
          }
        });
        if (best) {
          setCurrentPage(best);
          setPageInput(String(best));
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] }
    );
    observerRef.current = observer;
    pageElements.current.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const registerPage = useCallback((page: number, element: HTMLDivElement | null) => {
    const previous = pageElements.current.get(page);
    if (previous && previous !== element) {
      observerRef.current?.unobserve(previous);
    }
    if (element) {
      pageElements.current.set(page, element);
      observerRef.current?.observe(element);
    } else {
      pageElements.current.delete(page);
    }
  }, []);

  // Ашылғанда ағымдағы тақырыптың бетіне бірден өтеміз.
  useEffect(() => {
    if (initialPage > 1) {
      requestAnimationFrame(() => {
        scrollToPage(initialPage, "instant");
        requestAnimationFrame(() => setArmed(true));
      });
    }
    // Тек алғаш ашылғанда.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (jump) {
      // Алыс бетке бірден секіреміз: баяу айналдырсақ, арадағы барлық бет жүктеліп кетеді.
      scrollToPage(jump.page, Math.abs(jump.page - currentPageRef.current) > 2 ? "instant" : "smooth");
    }
  }, [jump, scrollToPage]);

  const pages = Array.from({ length: total }, (_, index) => index + 1);

  return (
    <div data-page-book="true" className="relative z-10 mt-6 min-w-0">
      <div className="sticky top-20 z-20 mb-4 flex items-center justify-center gap-2">
        <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/95 px-2 py-1.5 text-sm shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95">
          <button
            type="button"
            onClick={() => scrollToPage(currentPage - 1)}
            disabled={currentPage <= 1}
            className="rounded-full p-1.5 text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
            aria-label="Алдыңғы бет"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const page = Number.parseInt(pageInput, 10);
              if (Number.isFinite(page)) {
                scrollToPage(page, Math.abs(page - currentPage) > 2 ? "instant" : "smooth");
              }
            }}
            className="flex items-center gap-1.5 px-1 text-slate-600 dark:text-zinc-300"
          >
            <span>Бет</span>
            <input
              value={pageInput}
              inputMode="numeric"
              onChange={(event) => setPageInput(event.target.value.replace(/\D/g, "").slice(0, 4))}
              className="w-12 rounded-lg border border-slate-200 bg-white px-1.5 py-0.5 text-center font-semibold text-slate-900 outline-none focus:border-sky-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              aria-label="Бет нөмірі"
            />
            <span>/ {total}</span>
          </form>
          <button
            type="button"
            onClick={() => scrollToPage(currentPage + 1)}
            disabled={currentPage >= total}
            className="rounded-full p-1.5 text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
            aria-label="Келесі бет"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mx-auto flex max-w-[900px] flex-col gap-4">
        {pages.map((page) => (
          <BookPage
            key={page}
            bookId={bookId}
            manifest={manifest}
            page={page}
            eager={page === firstEager || page === firstEager + 1}
            armed={armed}
            registerPage={registerPage}
          />
        ))}
      </div>
    </div>
  );
}
