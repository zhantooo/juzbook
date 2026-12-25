"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Maximize, RotateCcw, Share2 } from "lucide-react";
import type { RunLang } from "@/components/practice/use-run";
import { Workspace } from "@/components/practice/workspace";
import { SiteHeader } from "@/components/site/site-header";
import { warmUp } from "@/lib/practice/runner";
import { decodeShare, encodeShare } from "@/lib/practice/share";
import type { PracticeFiles } from "@/lib/practice/types";

const STARTERS: Record<RunLang, { label: string; files: PracticeFiles }> = {
  python: { label: "Python", files: { "main.py": 'name = input("Атың кім? ")\nprint("Сәлем,", name)\n' } },
  web: {
    label: "HTML, CSS, JS",
    files: {
      "index.html":
        '<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <title>Менің бетім</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Сәлем!</h1>\n  <button onclick="greet()">Мені бас</button>\n  <script src="script.js"></script>\n</body>\n</html>\n',
      "style.css": "body {\n  font-family: sans-serif;\n}\n\nh1 {\n  color: teal;\n}\n",
      "script.js": 'function greet() {\n  alert("JavaScript жұмыс істеп тұр");\n}\n'
    }
  },
  php: {
    label: "PHP",
    files: {
      "main.php":
        '<?php\n$conn = new mysqli("localhost", "root", "", "kaz_mus_instruments");\n$result = $conn->query("SELECT * FROM name_instr");\nwhile ($row = $result->fetch_assoc()) {\n  echo $row["name_instr"] . "<br>";\n}\n$conn->close();\n?>\n'
    }
  },
  sql: { label: "SQL", files: { "query.sql": "SELECT * FROM products;\n" } }
};

const LANGS = Object.keys(STARTERS) as RunLang[];
const DATABASES = [
  { id: "shop", label: "shop: дүкен" },
  { id: "world", label: "world: әлем елдері" },
  { id: "bank", label: "bank: банк" },
  { id: "kaz_mus_instruments", label: "kaz_mus_instruments: аспаптар" },
  { id: "db", label: "db: оқу кестелері" }
];

const LANG_KEY = "juzbook-compiler-lang";
const draftKey = (lang: RunLang) => `juzbook-compiler-draft:${lang}`;
const isLang = (value: unknown): value is RunLang => LANGS.includes(value as RunLang);

/** Белгілі файлдардан басқасын қабылдамаймыз: сілтемедегі дерек сенімсіз */
const pickFiles = (lang: RunLang, files: PracticeFiles | null): PracticeFiles =>
  Object.fromEntries(Object.entries(STARTERS[lang].files).map(([name, code]) => [name, typeof files?.[name] === "string" ? files[name] : code]));

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Жад толы немесе өшірулі болса да компилятор жұмыс істей береді
  }
}

function loadDraft(lang: RunLang): PracticeFiles {
  try {
    return pickFiles(lang, JSON.parse(localStorage.getItem(draftKey(lang)) ?? "null") as PracticeFiles | null);
  } catch {
    return STARTERS[lang].files;
  }
}

const ICON_BUTTON =
  "inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:border-sky-300 hover:text-sky-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-cyan-500/50 dark:hover:text-cyan-300";

export function CompilerPage() {
  const [lang, setLang] = useState<RunLang>("python");
  const [files, setFiles] = useState<PracticeFiles>(STARTERS.python.files);
  const [database, setDatabase] = useState("shop");
  const [shared, setShared] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const open = () => {
      const incoming = decodeShare(window.location.hash.slice(1));
      if (!incoming || !isLang(incoming.lang)) return false;
      setLang(incoming.lang);
      setFiles(pickFiles(incoming.lang, incoming.files));
      if (DATABASES.some((item) => item.id === incoming.database)) setDatabase(incoming.database as string);
      setShared(true);
      return true;
    };
    if (!open()) {
      const saved = localStorage.getItem(LANG_KEY);
      const initial = isLang(saved) ? saved : "python";
      setLang(initial);
      setFiles(loadDraft(initial));
    }
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  /** Бөлісілген код оқушының өз жобасын өшіріп жібермейді: сілтеме жабылғанша сақталмайды */
  const leaveShared = () => {
    if (!shared) return;
    setShared(false);
    window.history.replaceState(null, "", window.location.pathname);
  };

  const change = (value: PracticeFiles) => {
    setFiles(value);
    if (!shared) store(draftKey(lang), JSON.stringify(value));
  };

  const selectLang = (value: RunLang) => {
    leaveShared();
    setLang(value);
    setFiles(loadDraft(value));
    store(LANG_KEY, value);
  };

  const reset = () => {
    leaveShared();
    setFiles(STARTERS[lang].files);
    localStorage.removeItem(draftKey(lang));
  };

  const copy = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(message);
    } catch {
      setNotice("Браузер көшіруге рұқсат бермеді");
    }
  };

  const share = () => {
    const hash = encodeShare({ lang, files, database: lang === "sql" ? database : undefined });
    void copy(`${window.location.origin}/compiler#${hash}`, "Сілтеме көшірілді");
  };

  const download = () => {
    for (const [name, code] of Object.entries(files)) {
      const url = URL.createObjectURL(new Blob([code], { type: "text/plain;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  const code = Object.entries(files);
  const allCode = code.length === 1 ? code[0][1] : code.map(([name, text]) => `/* ${name} */\n${text}`).join("\n");

  return (
    <div className="page-shell">
      <SiteHeader />
      <main id="juz-main" className="mx-auto w-full max-w-[1800px] px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-slate-900 dark:text-zinc-50">Онлайн компилятор</h1>
          <Link href="/practice" className="text-sm font-semibold text-sky-700 hover:underline dark:text-cyan-300">
            Тапсырмалармен жаттығу
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Тіл" className="flex flex-wrap gap-1.5">
            {LANGS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={value === lang}
                onClick={() => selectLang(value)}
                className={`h-10 rounded-full px-4 text-sm font-semibold transition ${
                  value === lang
                    ? "bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                    : "text-slate-700 hover:bg-slate-200 dark:text-zinc-200 dark:hover:bg-zinc-800"
                }`}
              >
                {STARTERS[value].label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {lang === "sql" ? (
              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-zinc-300">
                Дерекқор
                <select
                  value={database}
                  onChange={(event) => setDatabase(event.target.value)}
                  className="h-10 max-w-52 rounded-full border border-slate-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {DATABASES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <button type="button" className={ICON_BUTTON} onClick={() => copy(allCode, "Код көшірілді")}>
              <Copy className="h-4 w-4" />
              Көшіру
            </button>
            <button type="button" className={ICON_BUTTON} onClick={share}>
              <Share2 className="h-4 w-4" />
              Бөлісу
            </button>
            <button type="button" className={ICON_BUTTON} onClick={download}>
              <Download className="h-4 w-4" />
              Жүктеп алу
            </button>
            <button type="button" className={ICON_BUTTON} onClick={reset}>
              <RotateCcw className="h-4 w-4" />
              Басынан
            </button>
            <button type="button" className={ICON_BUTTON} onClick={() => void workspaceRef.current?.requestFullscreen?.()}>
              <Maximize className="h-4 w-4" />
              Толық экран
            </button>
          </div>
        </div>

        <p role="status" className="mt-2 flex min-h-6 items-center gap-1.5 text-sm text-slate-600 dark:text-zinc-400">
          {notice ? (
            <>
              <Check className="h-4 w-4" />
              {notice}
            </>
          ) : shared ? (
            "Бұл код сілтемемен келді. Алдымен оқып шық, содан кейін іске қос."
          ) : null}
        </p>

        <div ref={workspaceRef} className="mt-2 h-[48rem] bg-slate-50 dark:bg-zinc-950 md:h-[calc(100vh_-_16rem)] md:min-h-[30rem] [&:fullscreen]:h-screen [&:fullscreen]:p-4">
          <Workspace
            key={lang}
            lang={lang}
            files={files}
            database={lang === "sql" ? database : undefined}
            onChange={change}
            beforeRun={() => {
              if (lang !== "web") warmUp(lang);
            }}
          />
        </div>
      </main>
    </div>
  );
}
