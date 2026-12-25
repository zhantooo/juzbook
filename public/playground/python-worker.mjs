/**
 * Python компиляторының worker-і (Pyodide).
 *
 * input() браузерде тоса алмайды. Сондықтан жауап жетпесе, программа
 * тоқтатылады, интерфейс жауапты сұрайды да, код басынан бастап барлық
 * жауаппен қайта жүреді. Кездейсоқ сандар өзгермеуі үшін seed бекітіледі.
 */
import { loadPyodide } from "./python/pyodide.mjs";
import { lockDownWorker } from "./mysql.mjs";

const LIMIT = 200_000;

const ready = (async () => {
  const pyodide = await loadPyodide({ indexURL: new URL("./python/", import.meta.url).href });
  lockDownWorker();
  return pyodide;
})();

ready.then(() => self.postMessage({ type: "ready" }), (error) => self.postMessage({ type: "failed", error: String(error) }));

const RUNNER = `
import sys, builtins, traceback, random
class __NeedInput(BaseException): pass
def __run(code, answers, seed, write, need):
    queue = list(answers)
    def ask(prompt=""):
        write(str(prompt))
        if not queue:
            need()
            raise __NeedInput()
        value = queue.pop(0)
        write(value + "\\n")
        return value
    builtins.input = ask
    random.seed(seed)
    scope = {"__name__": "__main__"}
    try:
        exec(compile(code, "main.py", "exec"), scope)
    except __NeedInput:
        return ""
    except SystemExit:
        return ""
    except BaseException as error:
        frames = traceback.extract_tb(error.__traceback__)
        own = [f for f in frames if f.filename == "main.py"]
        lines = traceback.format_exception_only(type(error), error)
        place = "" if isinstance(error, SyntaxError) or not own else "main.py, %d-жол\\n" % own[-1].lineno
        return place + "".join(lines)
    return ""
__run
`;

self.onmessage = async ({ data }) => {
  const pyodide = await ready;
  let output = "";
  let needsInput = false;
  const write = (text) => {
    if (needsInput) return;
    if (output.length > LIMIT) throw new Error("Нәтиже тым ұзын: цикл тоқтамай тұрған сияқты");
    output += text;
  };
  const decoder = { out: new TextDecoder(), err: new TextDecoder() };
  pyodide.setStdout({ write: (bytes) => (write(decoder.out.decode(bytes, { stream: true })), bytes.length) });
  pyodide.setStderr({ write: (bytes) => (write(decoder.err.decode(bytes, { stream: true })), bytes.length) });

  let error = null;
  try {
    const run = pyodide.runPython(RUNNER);
    const flushed = (text) => {
      pyodide.runPython("sys.stdout.flush()");
      write(text);
    };
    error = run(data.code, pyodide.toPy(data.answers ?? []), data.seed ?? 1, flushed, () => {
      needsInput = true;
    });
    pyodide.runPython("sys.stdout.flush()");
    run.destroy();
  } catch (caught) {
    error = String(caught?.message ?? caught);
  }

  self.postMessage({ type: "result", id: data.id, output, error: needsInput ? null : error || null, needsInput });
};
