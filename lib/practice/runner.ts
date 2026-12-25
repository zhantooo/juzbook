import type { PracticeFiles, PracticeRequest } from "@/lib/practice/types";

export type SqlResult = { statement?: string; columns?: string[]; rows?: unknown[][]; message?: string };
export type SqlTable = { name: string; columns: string[]; types: string[]; rows: unknown[][] };
export type SqlOutcome = { results: SqlResult[]; error: string | null; probe: SqlResult[] | null; tables: SqlTable[]; database: string | null };
export type PhpOutcome = { output: string; error: string | null; probe: SqlResult[] | null };
export type PythonOutcome = { output: string; error: string | null; needsInput: boolean };

type Kind = "sql" | "php" | "python";

const RUN_LIMIT_MS: Record<Kind, number> = { sql: 8_000, php: 10_000, python: 15_000 };
const LOAD_LIMIT_MS = 120_000;

/**
 * Әр тілдің бір worker-і бар. Код уақытынан асса (мысалы, шексіз цикл),
 * worker жойылып, келесі іске қосуда жаңасы ашылады — бет қатып қалмайды.
 */
class RuntimeWorker {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private nextId = 1;

  constructor(private readonly kind: Kind) {}

  load(): Promise<void> {
    if (!this.ready) {
      const worker = new Worker(`/playground/${this.kind}-worker.mjs`, { type: "module" });
      this.worker = worker;
      this.ready = new Promise<void>((resolve, reject) => {
        const fail = () => {
          this.stop();
          reject(new Error("Орындау ортасы жүктелмеді. Интернетті тексеріп, қайта көріңіз."));
        };
        const timer = setTimeout(fail, LOAD_LIMIT_MS);
        worker.addEventListener("error", fail, { once: true });
        worker.addEventListener("message", ({ data }) => {
          if (data.type === "ready") {
            clearTimeout(timer);
            resolve();
          } else if (data.type === "failed") {
            clearTimeout(timer);
            fail();
          }
        });
      });
    }
    return this.ready;
  }

  stop() {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
  }

  run<T>(payload: Record<string, unknown>): Promise<T> {
    const job = async (): Promise<T> => {
      await this.load();
      const worker = this.worker;
      if (!worker) throw new Error("Орындау тоқтатылды.");
      const id = this.nextId++;
      return new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => {
          worker.removeEventListener("message", onMessage);
          this.stop();
          reject(new Error("Код тым ұзақ орындалды да, тоқтатылды. Шексіз цикл жоқ па, тексеріңіз."));
        }, RUN_LIMIT_MS[this.kind]);
        const onMessage = ({ data }: MessageEvent) => {
          if (data.type !== "result" || data.id !== id) return;
          clearTimeout(timer);
          worker.removeEventListener("message", onMessage);
          resolve(data as T);
        };
        worker.addEventListener("message", onMessage);
        worker.postMessage({ ...payload, id });
      });
    };
    const next = this.queue.then(job, job);
    this.queue = next.catch(() => undefined);
    return next;
  }
}

const workers = new Map<Kind, RuntimeWorker>();

function runtime(kind: Kind): RuntimeWorker {
  let worker = workers.get(kind);
  if (!worker) {
    worker = new RuntimeWorker(kind);
    workers.set(kind, worker);
  }
  return worker;
}

/** Орындау ортасын алдын ала жүктейді, сонда алғашқы «Іске қосу» күттірмейді */
export function warmUp(kind: Kind) {
  void runtime(kind).load().catch(() => undefined);
}

export const runSql = (payload: { code: string; database?: string; probe?: string }) => runtime("sql").run<SqlOutcome>(payload);

export const runPhp = (payload: {
  files: PracticeFiles;
  entry: string;
  request?: PracticeRequest;
  reset: boolean;
  probe?: { sql: string; database: string };
}) => runtime("php").run<PhpOutcome>(payload);

export const runPython = (payload: { code: string; answers: string[]; seed: number }) => runtime("python").run<PythonOutcome>(payload);
