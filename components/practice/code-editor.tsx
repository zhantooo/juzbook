"use client";

import { useEffect, useMemo, useRef, type KeyboardEvent } from "react";
import { highlight, TOKEN_CLASSES, type EditorLang } from "@/components/practice/highlight";
import { cn } from "@/lib/utils";

const TEXT = "whitespace-pre font-mono text-base leading-6 sm:text-sm sm:leading-6";

/** Меңзер PHP, JS немесе CSS кодының ішінде тұр ма: онда `<` көбіне «кіші» белгісі */
function insideCode(before: string): boolean {
  const open = Math.max(before.lastIndexOf("<?"), before.search(/<(script|style)\b[^>]*>(?![\s\S]*<\/\1)/i));
  return open >= 0 && (before.startsWith("<?", open) ? before.indexOf("?>", open) < 0 : true);
}

/** execCommand браузердің «болдырмау» (Ctrl+Z) тарихын сақтайды */
const insert = (text: string) => document.execCommand(text ? "insertText" : "delete", false, text);

/**
 * `<` терілгенде `>` қосады. beforeinput оқиғасы қолданылады: телефон пернетақтасында
 * keydown қай таңба басылғанын айтпайды.
 */
function closeAngle(event: InputEvent) {
  const area = event.target as HTMLTextAreaElement;
  const { selectionStart: start, selectionEnd: end, value } = area;
  if (!event.cancelable || start !== end) return;
  const next = value[start];
  const before = value.slice(0, start);

  if (event.data === "<" && next !== ">") {
    // Код ішінде тек тырнақшадағы HTML үшін: echo "<br>"
    if (insideCode(before) && !/["'>]$/.test(before)) return;
    event.preventDefault();
    insert("<>");
    area.setSelectionRange(start + 1, start + 1);
  } else if (event.data === ">" && next === ">") {
    // Оқушы `>` белгісін әдетінше өзі жазса, ол екеу болып кетпейді
    event.preventDefault();
    area.setSelectionRange(start + 1, start + 1);
  } else if (event.inputType === "deleteContentBackward" && before.endsWith("<") && next === ">") {
    event.preventDefault();
    area.setSelectionRange(start - 1, start + 1);
    insert("");
  }
}

export function CodeText({ code, lang, className }: { code: string; lang: EditorLang; className?: string }) {
  const tokens = useMemo(() => highlight(code, lang), [code, lang]);
  return (
    <pre className={cn(TEXT, className)}>
      {tokens.map((token, index) => (
        <span key={index} className={TOKEN_CLASSES[token.kind]}>
          {token.text}
        </span>
      ))}
      {/* Соңғы бос жол да биіктік алуы керек. "\n" жазуға болмайды: браузер <pre>
          басындағы жаңа жолды тастайды да, бос редакторда гидратация бұзылады */}
      <br />
    </pre>
  );
}

/**
 * Жеңіл код редакторы: мөлдір textarea боялған мәтіннің дәл үстінде жатады.
 * `<` жазылса, `>` өзі қосылады. Ал жабылатын тегті (`</p>`) оқушы өзі жазып үйренеді.
 */
export function CodeEditor({
  value,
  lang,
  label,
  onChange,
  onRun
}: {
  value: string;
  lang: EditorLang;
  label: string;
  onChange: (value: string) => void;
  onRun: () => void;
}) {
  const areaRef = useRef<HTMLTextAreaElement | null>(null);
  const escapedRef = useRef(false);
  const lineCount = value.split("\n").length;

  useEffect(() => {
    const area = areaRef.current;
    if (!area || (lang !== "html" && lang !== "php")) return;
    area.addEventListener("beforeinput", closeAngle);
    return () => area.removeEventListener("beforeinput", closeAngle);
  }, [lang]);

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const area = event.currentTarget;
    const { selectionStart: start, selectionEnd: end } = area;

    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      onRun();
      return;
    }

    // Esc басқаннан кейінгі Tab редактордан шығарады, әйтпесе пернетақтамен шығу мүмкін болмас еді
    if (event.key === "Escape") {
      escapedRef.current = true;
      return;
    }

    if (event.key === "Tab" && !escapedRef.current) {
      event.preventDefault();
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      if (start === end && !event.shiftKey) {
        insert("  ");
        return;
      }
      const block = value.slice(lineStart, end);
      const next = event.shiftKey ? block.replace(/^ {1,2}/gm, "") : block.replace(/^/gm, "  ");
      if (next !== block) {
        area.setSelectionRange(lineStart, end);
        insert(next);
        if (start === end) {
          const caret = Math.max(lineStart, start - (block.length - next.length));
          area.setSelectionRange(caret, caret);
        } else area.setSelectionRange(lineStart, lineStart + next.length);
      }
      return;
    }

    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      const line = value.slice(value.lastIndexOf("\n", start - 1) + 1, start);
      const indent = line.match(/^ */)?.[0] ?? "";
      const extra = /[{(:]\s*$/.test(line) && lang !== "sql" && lang !== "html" ? "  " : "";
      if (indent || extra) {
        event.preventDefault();
        insert(`\n${indent}${extra}`);
      }
    }
    escapedRef.current = false;
  };

  return (
    <div className="custom-scrollbar h-full overflow-auto bg-white focus-within:ring-2 focus-within:ring-inset focus-within:ring-sky-500/60 dark:bg-zinc-950 dark:focus-within:ring-cyan-400/60">
      <div className="flex min-h-full w-max min-w-full">
        <div
          aria-hidden="true"
          className="sticky left-0 z-10 select-none border-r border-slate-200 bg-slate-50 px-3 py-4 text-right font-mono text-base leading-6 text-slate-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 sm:text-sm sm:leading-6"
        >
          {Array.from({ length: lineCount }, (_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>
        <div className="relative flex-1">
          <CodeText code={value} lang={lang} className="pointer-events-none px-4 py-4 text-slate-900 dark:text-zinc-100" />
          <textarea
            ref={areaRef}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={onKeyDown}
            aria-label={label}
            title="Tab — шегініс, Esc содан кейін Tab — редактордан шығу, Ctrl+Enter — іске қосу"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            style={{ outline: "none" }}
            className={cn(
              TEXT,
              "absolute inset-0 h-full w-full resize-none overflow-hidden bg-transparent px-4 py-4 text-transparent caret-slate-900 selection:bg-sky-300/40 dark:caret-zinc-50"
            )}
          />
        </div>
      </div>
    </div>
  );
}
