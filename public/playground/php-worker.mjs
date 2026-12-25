/** PHP жаттығуларының worker-і: PHP 8.3 (WebAssembly) және оқу MySQL-і */
import { PhpBase } from "./php/PhpBase.mjs";
import { MySqlServer, loadSqlEngine, lockDownWorker } from "./mysql.mjs";
import { MYSQLI_PRELUDE } from "./mysqli.php.mjs";

const PHP_BASE = new URL("./php/", import.meta.url).href;

// php-wasm веб нұсқасы беттің ішінде жүремін деп ойлайды
self.window ??= self;
self.document ??= { currentScript: null, baseURI: PHP_BASE, addEventListener() {} };

let SQL = null;
let server = null;
let connections = [];
let output = "";

/** PHP жақтағы mysqli осы функция арқылы дерекқормен сөйлеседі */
self.__juzMysql = (request) => {
  const [method, args] = JSON.parse(request);
  try {
    if (method === "connect") {
      const [host, user, password, database] = args;
      const denied = server.login(host, user, password);
      if (denied) return JSON.stringify({ errno: denied.code, error: denied.message });
      if (database && !server.open(database)) {
        return JSON.stringify({ errno: 1049, error: `Unknown database '${database}'` });
      }
      connections.push(database || null);
      return JSON.stringify({ id: connections.length - 1 });
    }

    const [id, sql, params] = args;
    if (method === "select") {
      if (!server.open(sql)) return JSON.stringify({ errno: 1049, error: `Unknown database '${sql}'` });
      connections[id] = sql;
      return "{}";
    }
    if (method === "prepare") {
      server.check(sql, connections[id]);
      return "{}";
    }
    const { results, database } = server.execute(sql, connections[id], params);
    connections[id] = database;
    return JSON.stringify(results.at(-1) ?? { errno: 1065, error: "Query was empty" });
  } catch (error) {
    return JSON.stringify({ errno: 1064, error: String(error?.message ?? error) });
  }
};

const ready = (async () => {
  SQL = await loadSqlEngine();
  const php = new PhpBase(import("./php/php8.3-web.mjs"), {
    version: "8.3",
    locateFile: (file) => (file.endsWith(".wasm") ? PHP_BASE + file : undefined)
  });
  for (const type of ["output", "error"]) {
    php.addEventListener(type, (event) => {
      output += event.detail.join("");
    });
  }
  await php.binary;
  lockDownWorker();
  return php;
})();

ready.then(() => self.postMessage({ type: "ready" }), (error) => self.postMessage({ type: "failed", error: String(error) }));

const quote = (value) => `'${String(value).replaceAll("\\", "\\\\").replaceAll("'", "\\'")}'`;

self.onmessage = async ({ data }) => {
  const php = await ready;
  // reset: жаңа іске қосу; форма жіберілгенде дерекқор алдыңғы күйінде қалады
  if (data.reset || !server) server = new MySqlServer(SQL);
  connections = [];

  const request = data.request ?? {};
  let error = null;
  try {
    await php.refresh();
    for (const [name, content] of Object.entries(data.files)) {
      await php.writeFile(`/${name}`, content);
    }
    output = "";
    const boot = `<?php
error_reporting(E_ALL); ini_set('display_errors', '1'); ini_set('html_errors', '0'); date_default_timezone_set('Asia/Almaty');
${MYSQLI_PRELUDE}
JzBridge::$js = new Vrzno;
$_GET = json_decode(${quote(JSON.stringify(request.get ?? {}))}, true);
$_POST = json_decode(${quote(JSON.stringify(request.post ?? {}))}, true);
$_REQUEST = $_GET + $_POST;
$_SERVER['REQUEST_METHOD'] = ${quote(request.method ?? "GET")};
$_SERVER['PHP_SELF'] = $_SERVER['SCRIPT_NAME'] = ${quote(`/${data.entry}`)};
$_SERVER['HTTP_HOST'] = $_SERVER['SERVER_NAME'] = 'localhost';
chdir('/');
try { include ${quote(`/${data.entry}`)}; }
catch (ParseError $e) { echo "\\nParse error: ", $e->getMessage(), " (", basename($e->getFile()), ", ", $e->getLine(), "-жол)"; }
catch (Throwable $e) { echo "\\nFatal error: ", $e->getMessage(), " (", basename($e->getFile()), ", ", $e->getLine(), "-жол)"; }
`;
    await php.run(boot);
  } catch (caught) {
    error = String(caught?.message ?? caught);
  }

  let probe = null;
  if (data.probe) {
    try {
      probe = server.execute(data.probe.sql, data.probe.database).results;
    } catch (caught) {
      probe = [{ message: `probe: ${caught?.message ?? caught}` }];
    }
  }

  self.postMessage({ type: "result", id: data.id, output, error, probe });
};
