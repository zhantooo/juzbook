"use client";

import { useState } from "react";
import { Check, FolderPlus, PencilLine, Trash2, X } from "lucide-react";
import type { HighlightFolder } from "@/lib/types";

/** Маркерлер тізіміндегі сүзгі: барлығы, қалтасыз немесе нақты бір қалта. */
export type HighlightFolderFilter = "all" | "none" | string;

const CHIP_BASE =
  "inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition";
const CHIP_IDLE =
  "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700";

/**
 * Маркер қалталарының жолағы: қалта таңдау, жаңасын ашу, атын өзгерту, өшіру.
 * Қалталар оқушыға ортақ — кез келген кітаптың маркерін бір қалтаға салуға болады.
 */
export function HighlightFolderBar({
  folders,
  counts,
  active,
  onSelect,
  onCreate,
  onRename,
  onRemove,
  accentColor
}: {
  folders: HighlightFolder[];
  /** Әр сүзгідегі маркер саны (осы тізім бойынша). */
  counts: Record<string, number>;
  active: HighlightFolderFilter;
  onSelect: (filter: HighlightFolderFilter) => void;
  onCreate: (name: string) => string | null;
  onRename: (folderId: string, name: string) => void;
  onRemove: (folderId: string) => void;
  accentColor: string;
}) {
  const [mode, setMode] = useState<"idle" | "create" | "rename">("idle");
  const [draft, setDraft] = useState("");
  const activeFolder = folders.find((folder) => folder.id === active) ?? null;

  function submit() {
    const name = draft.trim();
    if (!name) {
      setMode("idle");
      return;
    }
    if (mode === "create") {
      const id = onCreate(name);
      if (id) {
        onSelect(id);
      }
    } else if (mode === "rename" && activeFolder) {
      onRename(activeFolder.id, name);
    }
    setDraft("");
    setMode("idle");
  }

  function chip(filter: HighlightFolderFilter, label: string) {
    const selected = active === filter;
    return (
      <button
        key={filter}
        type="button"
        onClick={() => onSelect(filter)}
        className={`${CHIP_BASE} ${selected ? "text-white" : CHIP_IDLE}`}
        style={selected ? { background: accentColor, borderColor: accentColor } : undefined}
      >
        <span className="truncate">{label}</span>
        <span className={`tabular-nums ${selected ? "text-white/80" : "text-slate-400 dark:text-zinc-500"}`}>
          {counts[filter] ?? 0}
        </span>
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {chip("all", "Барлығы")}
        {folders.map((folder) => chip(folder.id, folder.name))}
        {folders.length ? chip("none", "Қалтасыз") : null}
        <button
          type="button"
          onClick={() => {
            setDraft("");
            setMode(mode === "create" ? "idle" : "create");
          }}
          className={`${CHIP_BASE} border-dashed ${CHIP_IDLE}`}
          title="Жаңа қалта"
        >
          <FolderPlus className="h-3.5 w-3.5" />
          Қалта
        </button>
      </div>

      {mode !== "idle" ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="flex items-center gap-1.5"
        >
          <input
            autoFocus
            value={draft}
            maxLength={60}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setMode("idle");
              }
            }}
            placeholder={mode === "create" ? "Қалтаның атауы, мысалы: Абылай хан" : "Жаңа атауы"}
            className="h-9 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-sky-300 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-cyan-500/50"
          />
          <button
            type="submit"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-white"
            style={{ background: accentColor }}
            title="Сақтау"
            aria-label="Сақтау"
          >
            <Check className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMode("idle")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 dark:border-zinc-800 dark:text-zinc-400"
            title="Болдырмау"
            aria-label="Болдырмау"
          >
            <X className="h-4 w-4" />
          </button>
        </form>
      ) : activeFolder ? (
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
          <span className="min-w-0">
            Жаңа маркерлер <b className="text-slate-700 dark:text-zinc-200">«{activeFolder.name}»</b> қалтасына түседі.
          </span>
          <span className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setDraft(activeFolder.name);
                setMode("rename");
              }}
              className="rounded-full p-1 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              title="Атын өзгерту"
              aria-label="Атын өзгерту"
            >
              <PencilLine className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onRemove(activeFolder.id);
                onSelect("all");
              }}
              className="rounded-full p-1 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
              title="Қалтаны өшіру (маркерлер сақталады)"
              aria-label="Қалтаны өшіру"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </span>
        </div>
      ) : null}
    </div>
  );
}
