"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { resolveAsset } from "@/lib/practice/assets";
import { buildPreview } from "@/lib/practice/preview";
import { runPhp, runPython, runSql, type SqlResult, type SqlTable } from "@/lib/practice/runner";
import type { PracticeFiles, PracticeLang, PracticeRequest } from "@/lib/practice/types";

export type RunLang = PracticeLang | "python";
export type LogLine = { level: string; text: string };

export type RunState = {
  running: boolean;
  error: string | null;
  /** Веб-бет: iframe-ге берілетін құжат */
  page: { id: string; doc: string; address: string } | null;
  logs: LogLine[];
  sql: SqlResult[] | null;
  tables: SqlTable[];
  python: { output: string; needsInput: boolean } | null;
};

const EMPTY: RunState = { running: false, error: null, page: null, logs: [], sql: null, tables: [], python: null };
const LOG_LIMIT = 500;

const cleanPath = (href: string) => href.replace(/^\.?\//, "").replace(/[?#].*$/, "");
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** Кодты іске қосады және нәтижедегі сілтеме, форма, input() әрекеттерін өңдейді */
export function useRun(lang: RunLang, files: PracticeFiles, database?: string) {
  const [state, setState] = useState<RunState>(EMPTY);
  // Ескі іске қосудың жауабы жаңасын басып кетпеуі үшін
  const turn = useRef(0);
  // Нәтиже ашық тұрғанда код өзгеруі мүмкін: сілтеме мен форма іске қосылған нұсқамен жүреді
  const running = useRef<{ files: PracticeFiles; answers: string[]; seed: number }>({ files, answers: [], seed: 1 });
  const main = Object.keys(files)[0];

  const log = useCallback(
    (level: string, text: string) => setState((current) => ({ ...current, logs: [...current.logs, { level, text }].slice(-LOG_LIMIT) })),
    []
  );

  const showPage = useCallback((html: string, address: string) => {
    const id = crypto.randomUUID();
    const doc = buildPreview(html, running.current.files, { id, mode: "live" });
    setState((current) => ({ ...current, running: false, page: { id, doc, address } }));
  }, []);

  const php = useCallback(
    async (entry: string, request: PracticeRequest, reset: boolean) => {
      const mine = ++turn.current;
      setState((current) => ({ ...current, running: true, error: null }));
      try {
        const outcome = await runPhp({ files: running.current.files, entry, request, reset });
        if (mine !== turn.current) return;
        const failure = outcome.output.match(/(?:Parse|Fatal) error: .*/)?.[0] ?? null;
        setState((current) => ({ ...current, error: outcome.error ?? failure }));
        showPage(outcome.output, entry);
      } catch (error) {
        if (mine === turn.current) setState((current) => ({ ...current, running: false, error: message(error) }));
      }
    },
    [showPage]
  );

  const python = useCallback(async () => {
    const mine = ++turn.current;
    setState((current) => ({ ...current, running: true, error: null }));
    try {
      const { files: code, answers, seed } = running.current;
      const outcome = await runPython({ code: Object.values(code)[0], answers, seed });
      if (mine !== turn.current) return;
      setState((current) => ({
        ...current,
        running: false,
        error: outcome.error,
        python: { output: outcome.output, needsInput: outcome.needsInput }
      }));
    } catch (error) {
      if (mine === turn.current) setState((current) => ({ ...current, running: false, error: message(error), python: null }));
    }
  }, []);

  const run = useCallback(async () => {
    running.current = { files, answers: [], seed: Math.floor(Math.random() * 1e9) };
    if (lang === "web") {
      turn.current++;
      setState(EMPTY);
      const entry = files["index.html"] === undefined ? main : "index.html";
      showPage(files[entry], entry);
    } else if (lang === "php") {
      setState(EMPTY);
      await php(main, {}, true);
    } else if (lang === "python") {
      setState(EMPTY);
      await python();
    } else {
      const mine = ++turn.current;
      setState((current) => ({ ...current, running: true, error: null }));
      try {
        const outcome = await runSql({ code: files[main], database });
        if (mine !== turn.current) return;
        setState({ ...EMPTY, sql: outcome.results, tables: outcome.tables, error: outcome.error });
      } catch (error) {
        if (mine === turn.current) setState((current) => ({ ...current, running: false, error: message(error) }));
      }
    }
  }, [database, files, lang, main, php, python, showPage]);

  const clear = useCallback(() => {
    turn.current++;
    setState((current) => ({ ...EMPTY, tables: current.tables }));
  }, []);

  /** Программа тоқтап, input() жауабын күтіп тұр */
  const answer = useCallback(
    (value: string) => {
      running.current.answers = [...running.current.answers, value];
      void python();
    },
    [python]
  );

  // Сұраныс жазбай тұрып-ақ кестелерді көрсетеміз
  useEffect(() => {
    if (lang !== "sql") return;
    let cancelled = false;
    runSql({ code: "", database })
      .then((outcome) => {
        if (!cancelled) setState((current) => ({ ...current, tables: outcome.tables }));
      })
      .catch((error) => {
        if (!cancelled) setState((current) => ({ ...current, error: message(error) }));
      });
    return () => {
      cancelled = true;
    };
  }, [database, lang]);

  const pageId = state.page?.id;
  const pageAddress = state.page?.address ?? "";

  useEffect(() => {
    if (!pageId) return;

    const open = (href: string, request: PracticeRequest, note: string) => {
      const input = running.current.files;
      const path = cleanPath(href) || pageAddress;
      if (lang === "php" && path.endsWith(".php") && input[path] !== undefined) {
        void php(path, request, false);
      } else if (input[path] !== undefined && /\.html?$/i.test(path)) {
        log("info", note);
        showPage(input[path], path);
      } else if (resolveAsset(path)) {
        log("info", note);
        showPage(/\.(mp3|wav|mid)$/i.test(path) ? `<audio controls src="${path}"></audio>` : `<img src="${path}" alt="">`, path);
      } else {
        log("info", note);
      }
    };

    const onMessage = ({ data }: MessageEvent) => {
      if (data?.juz !== pageId) return;
      if (data.type === "console") {
        log(String(data.level), String(data.text));
      } else if (data.type === "link") {
        const href = String(data.href);
        const query = Object.fromEntries(new URLSearchParams(href.split("?")[1]?.split("#")[0] ?? ""));
        open(href, { get: query }, `Сілтеме ашылды: ${href}`);
      } else if (data.type === "submit") {
        const values = data.data as Record<string, string>;
        const sent = Object.entries(values).map(([name, value]) => `${name}=${value}`).join("&");
        const post = data.method === "POST";
        open(
          String(data.action),
          post ? { method: "POST", post: values } : { get: values },
          `Форма жіберілді (${data.method}): ${sent || "атауы (name) бар өріс жоқ"}`
        );
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [lang, log, pageAddress, pageId, php, showPage]);

  return { state, run, clear, answer };
}
