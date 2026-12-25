/**
 * Браузердегі оқу MySQL-і.
 *
 * Негізінде SQLite (sql.js) жатыр, ал бұл файл оған MySQL мен MS Access-тің
 * оқулықта кездесетін синтаксисін түсіндіреді: CREATE DATABASE, USE,
 * AUTO_INCREMENT, VARCHAR(n) шектеуі, LIKE '[а-я]%', LOCK TABLES және т.б.
 * SQL және PHP жаттығулары осы бір қозғалтқышты бірге қолданады.
 */

import { SEEDS } from "./databases.mjs";

const BASE = new URL("./sql/", import.meta.url).href;

/** Жолдар мен түсініктемелерді бұзбай, SQL мәтінін бөлшектейді */
function tokenize(sql) {
  const tokens = [];
  let i = 0;
  const push = (type, end) => {
    tokens.push({ type, text: sql.slice(i, end) });
    i = end;
  };

  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];

    if ((ch === "-" && next === "-") || ch === "#") {
      const end = sql.indexOf("\n", i);
      push("comment", end < 0 ? sql.length : end);
    } else if (ch === "/" && next === "*") {
      const end = sql.indexOf("*/", i + 2);
      push("comment", end < 0 ? sql.length : end + 2);
    } else if (ch === "'" || ch === '"' || ch === "`") {
      let end = i + 1;
      while (end < sql.length) {
        if (sql[end] === "\\" && ch !== "`") {
          end += 2;
          continue;
        }
        if (sql[end] === ch) {
          if (sql[end + 1] === ch) {
            end += 2;
            continue;
          }
          break;
        }
        end += 1;
      }
      if (end >= sql.length) {
        throw new Error(`Тырнақша жабылмаған: ${sql.slice(i, i + 25)}`);
      }
      push(ch === "`" ? "ident" : "string", end + 1);
    } else if (/\s/.test(ch)) {
      push("space", i + sql.slice(i).match(/^\s+/)[0].length);
    } else if (/[\p{L}\p{N}_$]/u.test(ch)) {
      push("word", i + sql.slice(i).match(/^[\p{L}\p{N}_$]+/u)[0].length);
    } else {
      push("op", i + 1);
    }
  }

  return tokens;
}

/** MySQL жолын (қос тырнақша, \' экрандау) SQLite жолына айналдырады */
function toSqliteString(text) {
  const quote = text[0];
  const body = text
    .slice(1, -1)
    .split(quote + quote)
    .join(quote)
    .replace(/\\([\s\S])/g, (_, c) => ({ n: "\n", t: "\t", r: "\r", 0: "\0", "%": "\\%", _: "\\_" })[c] ?? c);
  return `'${body.replaceAll("'", "''")}'`;
}

function splitStatements(sql) {
  const statements = [];
  let current = [];
  for (const token of tokenize(sql)) {
    if (token.type === "comment") {
      current.push({ type: "space", text: " " });
    } else if (token.type === "op" && token.text === ";") {
      statements.push(current);
      current = [];
    } else {
      current.push(token.type === "string" ? { ...token, text: toSqliteString(token.text) } : token);
    }
  }
  statements.push(current);
  return statements.map((tokens) => tokens.map((t) => t.text).join("").trim()).filter(Boolean);
}

const unquote = (name) => name.replace(/^[`'"[]|[`'"\]]$/g, "");

/** Үтірмен бөледі, бірақ жақша мен тырнақшаның ішіне тимейді */
function splitTopLevel(text) {
  const parts = [];
  let depth = 0;
  let current = "";
  for (const token of tokenize(text)) {
    if (token.text === "(") depth += 1;
    if (token.text === ")") depth -= 1;
    if (token.text === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += token.text;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

const INTEGER = /^(tinyint|smallint|mediumint|int|integer|bigint|number|long)$/i;
const DECIMAL = /^(decimal|numeric|float|double|real|currency|money)$/i;
const BOOLEAN = /^(yesno|bit|logical|boolean|bool)$/i;
const KNOWN_TYPE =
  /^(tinyint|smallint|mediumint|int|integer|bigint|number|long|decimal|numeric|float|double|real|currency|money|yesno|bit|logical|boolean|bool|char|varchar|text|tinytext|mediumtext|longtext|memo|hyperlink|date|datetime|timestamp|time|year|blob|longblob|mediumblob|oleobject|image|counter|autoincrement|enum|json)$/i;

function translateCreateTable(statement) {
  const match = statement.match(/^create\s+table\s+(if\s+not\s+exists\s+)?([`\w\p{L}]+)\s*\(([\s\S]*)\)([^)]*)$/iu);
  if (!match) {
    return null;
  }

  const [, ifNotExists = "", rawName, body] = match;
  const parts = splitTopLevel(body);
  const autoColumn = parts
    .map((part) => part.match(/^([`\w\p{L}]+)\s+[\s\S]*\b(auto_increment|counter|autoincrement)\b/iu)?.[1])
    .find(Boolean);
  const columns = [];
  const result = [];

  for (const part of parts) {
    if (/^(unique\s+)?(key|index)\b/i.test(part)) {
      continue;
    }
    if (/^primary\s+key/i.test(part)) {
      if (!autoColumn) result.push(part);
      continue;
    }
    if (/^(foreign|constraint|unique|check)\b/i.test(part)) {
      result.push(part);
      continue;
    }

    const column = part.match(/^([`\w\p{L}]+)\s*([\w]*)\s*(\([^)]*\))?([\s\S]*)$/iu);
    const name = unquote(column?.[1] ?? "");
    const type = column?.[2] ?? "";
    if (!type || !KNOWN_TYPE.test(type)) {
      throw new Error(
        type ? `«${type}» деген дерек типі жоқ («${name}» өрісі)` : `«${name}» өрісінің дерек типі көрсетілмеген`
      );
    }

    const size = column[3] ?? "";
    let rest = (column[4] ?? "").replace(/\b(unsigned|zerofill)\b/gi, "").replace(/\bcomment\s+'(?:[^']|'')*'/gi, "");
    const isAuto = part.startsWith(autoColumn ?? "\0") && /\b(auto_increment|counter|autoincrement)\b/i.test(part);
    columns.push({
      name,
      type: `${type.toLowerCase()}${size}`,
      notNull: /\bnot\s+null\b/i.test(rest) || isAuto || /\bprimary\s+key\b/i.test(rest),
      primary: isAuto || /\bprimary\s+key\b/i.test(rest) || parts.some((p) => new RegExp(`^primary\\s+key\\s*\\(\\s*\`?${name}\\b`, "i").test(p)),
      auto: isAuto
    });

    if (isAuto) {
      result.push(`"${name}" INTEGER PRIMARY KEY AUTOINCREMENT`);
      continue;
    }

    const q = `"${name}"`;
    if (INTEGER.test(type)) {
      rest += ` CONSTRAINT "jz_int__${name}" CHECK (${q} IS NULL OR typeof(${q}) = 'integer')`;
    } else if (DECIMAL.test(type)) {
      rest += ` CONSTRAINT "jz_num__${name}" CHECK (${q} IS NULL OR typeof(${q}) IN ('integer','real'))`;
    } else if (BOOLEAN.test(type)) {
      rest += ` CONSTRAINT "jz_bool__${name}" CHECK (${q} IS NULL OR ${q} IN (0, 1, -1))`;
    } else if (/^date$/i.test(type)) {
      rest += ` CONSTRAINT "jz_date__${name}" CHECK (${q} IS NULL OR date(${q}) IS ${q})`;
    } else if (/^(var)?char$|^text$/i.test(type)) {
      const limit = size.match(/\d+/)?.[0];
      if (limit) rest += ` CONSTRAINT "jz_len__${name}" CHECK (length(${q}) <= ${limit})`;
    }

    // Affinity: SQLite тип атауына қарап мәнді өзі түрлендіреді
    const affinity = INTEGER.test(type) || BOOLEAN.test(type) ? "INTEGER" : DECIMAL.test(type) ? "NUMERIC" : "TEXT";
    result.push(`${q} ${affinity}${rest}`);
  }

  return { name: unquote(rawName), columns, sql: `CREATE TABLE ${ifNotExists}"${unquote(rawName)}" (${result.join(", ")})` };
}

/** LIKE үлгісін регулярлы өрнекке айналдырады: % _ [а-я] [^абв] */
function likeToRegExp(pattern) {
  let source = "";
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern[i];
    if (ch === "\\" && i + 1 < pattern.length) {
      i += 1;
      source += pattern[i].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    } else if (ch === "%") {
      source += "[\\s\\S]*";
    } else if (ch === "_") {
      source += "[\\s\\S]";
    } else if (ch === "[" && pattern.indexOf("]", i) > i + 1) {
      const end = pattern.indexOf("]", i);
      const set = pattern.slice(i + 1, end).replace(/[\\\]]/g, "\\$&");
      source += `[${set.replace(/^!/, "^")}]`;
      i = end;
    } else {
      source += ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
  }
  return new RegExp(`^${source}$`, "iu");
}

function explain(message, columns) {
  const check = message.match(/CHECK constraint failed: jz_(\w+?)__(.+)/);
  if (check) {
    const field = check[2];
    const type = columns.find((c) => c.name === field)?.type ?? "";
    return {
      int: `«${field}» өрісіне бүтін сан енгізу керек (${type})`,
      num: `«${field}» өрісіне сан енгізу керек (${type})`,
      bool: `«${field}» логикалық өріс: 1 (иә) не 0 (жоқ) жазылады`,
      date: `«${field}» өрісіндегі күн 'ЖЖЖЖ-АА-КК' форматында болуы керек`,
      len: `«${field}» өрісінің мәні тым ұзын: ${type} шегінен асты`
    }[check[1]];
  }

  const rules = [
    [/no such table: (?:main\.)?(.+)/, (m) => `«${m[1]}» деген кесте жоқ`],
    [/no such column: (.+)/, (m) => `«${m[1]}» деген баған жоқ`],
    [/no such function: (.+)/, (m) => `«${m[1]}» деген функция жоқ`],
    [/near "(.+)": syntax error/, (m) => `Синтаксис қатесі: «${m[1]}» маңын тексеріңіз`],
    [/incomplete input/, () => "Сұраныс аяқталмаған: бірдеңе жетпей тұр"],
    [/table "?(.+?)"? already exists/, (m) => `«${m[1]}» кестесі бұрыннан бар`],
    [/ambiguous column name: (.+)/, (m) => `«${m[1]}» бағаны бірнеше кестеде бар: кесте.баған деп жазыңыз`],
    [/NOT NULL constraint failed: (.+)/, (m) => `«${m[1]}» өрісі бос қалмауы керек (NOT NULL)`],
    [/UNIQUE constraint failed: (.+)/, (m) => `«${m[1]}» мәні қайталанып тұр, ол бірегей болуы керек`],
    [/table (.+) has (\d+) columns but (\d+) values were supplied/, (m) => `«${m[1]}» кестесінде ${m[2]} баған бар, ал сіз ${m[3]} мән бердіңіз`],
    [/(\d+) values for (\d+) columns/, (m) => `${m[2]} бағанға ${m[1]} мән берілді, саны тең болуы керек`]
  ];
  for (const [pattern, build] of rules) {
    const match = message.match(pattern);
    if (match) return build(match);
  }
  return message;
}

export async function loadSqlEngine() {
  if (!globalThis.__juzSql) {
    // sql.js кәдімгі скрипт: модуль ішінде оны функция ретінде орындаймыз
    const source = await (await fetch(`${BASE}sql-wasm-browser.js`)).text();
    const init = new Function(`${source}\nreturn initSqlJs;`)();
    globalThis.__juzSql = await init({ locateFile: (file) => BASE + file });
  }
  return globalThis.__juzSql;
}

const USERS = { root: "", student: "123", user: "password" };

export class MySqlServer {
  constructor(SQL) {
    this.SQL = SQL;
    this.databases = new Map();
    this.locks = new Map();
  }

  /** Дерекқорды алады; оқу дерекқоры алғаш сұралғанда ғана толтырылады */
  open(name) {
    const key = [...this.databases.keys(), ...Object.keys(SEEDS)].find((k) => k.toLowerCase() === String(name).toLowerCase());
    if (!key) return null;
    if (!this.databases.has(key)) {
      this.create(key);
      this.execute(SEEDS[key], key);
    }
    return this.databases.get(key);
  }

  create(name) {
    const db = new this.SQL.Database();
    db.create_function("like", (pattern, value) =>
      pattern === null || value === null ? null : likeToRegExp(String(pattern)).test(String(value)) ? 1 : 0
    );
    const today = () => new Date().toISOString();
    db.create_function("now", () => today().slice(0, 19).replace("T", " "));
    db.create_function("curdate", () => today().slice(0, 10));
    db.create_function("year", (value) => Number(String(value).slice(0, 4)));
    db.create_function("month", (value) => Number(String(value).slice(5, 7)));
    db.create_function("day", (value) => Number(String(value).slice(8, 10)));
    db.create_function("database", () => name);
    const entry = { db, meta: new Map() };
    this.databases.set(name, entry);
    return entry;
  }

  login(host, user, password) {
    if (!["localhost", "127.0.0.1", ""].includes(String(host ?? "").toLowerCase())) {
      return { code: 2002, message: `Unknown MySQL server host '${host}'` };
    }
    if (USERS[user] === undefined || USERS[user] !== String(password ?? "")) {
      return { code: 1045, message: `Access denied for user '${user}'@'localhost' (using password: ${password ? "YES" : "NO"})` };
    }
    return null;
  }

  split(sql) {
    return splitStatements(sql);
  }

  /**
   * Сұраныстарды кезекпен орындайды.
   * Қайтарады: { results, database } — results ішінде кесте не хабарлама.
   */
  execute(sql, database, params) {
    const results = [];
    let current = database ?? null;
    for (const statement of splitStatements(sql)) {
      const result = this.run(statement, current, params);
      if (result.use !== undefined) current = result.use;
      results.push(result);
    }
    return { results, database: current };
  }

  /** prepare() кезінде сұраныстың дұрыстығын орындамай-ақ тексереді */
  check(sql, database) {
    const entry = database ? this.open(database) : null;
    if (!entry) throw new Error("No database selected");
    try {
      entry.db.prepare(splitStatements(sql)[0] ?? "").free();
    } catch (error) {
      throw new Error(explain(String(error?.message ?? error), []));
    }
  }

  run(statement, database, params) {
    const ok = (message, extra = {}) => ({ statement, message, ...extra });
    const table = (columns, rows) => ({ statement, columns, rows });
    let match;

    if ((match = statement.match(/^create\s+database\s+(if\s+not\s+exists\s+)?([`\w\p{L}]+)/iu))) {
      const name = unquote(match[2]);
      if (this.open(name)) {
        if (match[1]) return ok(`«${name}» дерекқоры бұрыннан бар`);
        throw new Error(`«${name}» дерекқоры бұрыннан бар`);
      }
      this.create(name);
      return ok(`«${name}» дерекқоры құрылды`);
    }
    if ((match = statement.match(/^drop\s+database\s+(?:if\s+exists\s+)?([`\w\p{L}]+)$/iu))) {
      const name = unquote(match[1]);
      if (!this.databases.delete(name)) throw new Error(`«${name}» деген дерекқор жоқ`);
      return ok(`«${name}» дерекқоры жойылды`, name === database ? { use: null } : {});
    }
    if ((match = statement.match(/^use\s+([`\w\p{L}]+)$/iu))) {
      const name = unquote(match[1]);
      if (!this.open(name)) throw new Error(`«${name}» деген дерекқор жоқ`);
      return ok(`«${name}» дерекқоры таңдалды`, { use: name });
    }
    if (/^show\s+databases$/i.test(statement)) {
      const names = new Set([...Object.keys(SEEDS), ...this.databases.keys()]);
      return table(["Database"], [...names].sort().map((name) => [name]));
    }
    if (/^set\s+(names|character)/i.test(statement)) {
      return ok("Кодтау орнатылды");
    }

    const entry = database ? this.open(database) : null;
    if (!entry) {
      throw new Error("Дерекқор таңдалмаған: алдымен USE дерекқор_атауы; деп жазыңыз");
    }
    const { db, meta } = entry;

    const read = (query, values) => {
      const prepared = db.prepare(query);
      try {
        if (values?.length) prepared.bind(values);
        const rows = [];
        while (prepared.step()) rows.push(prepared.get());
        return { columns: prepared.getColumnNames(), rows };
      } finally {
        prepared.free();
      }
    };

    if (/^show\s+tables$/i.test(statement)) {
      const { rows } = read("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite\\_%' ORDER BY name");
      return table([`Tables_in_${database}`], rows);
    }
    if ((match = statement.match(/^(?:describe|desc|show\s+columns\s+from)\s+([`\w\p{L}]+)$/iu))) {
      const name = unquote(match[1]).toLowerCase();
      const columns = meta.get(name);
      if (!columns) throw new Error(`«${unquote(match[1])}» деген кесте жоқ`);
      return table(
        ["Field", "Type", "Null", "Key", "Extra"],
        columns.map((c) => [c.name, c.type, c.notNull ? "NO" : "YES", c.primary ? "PRI" : "", c.auto ? "auto_increment" : ""])
      );
    }
    if ((match = statement.match(/^lock\s+tables?\s+([\s\S]+)$/i))) {
      for (const item of match[1].split(",")) {
        const lock = item.trim().match(/^([`\w\p{L}]+)\s+(read|write)$/iu);
        if (!lock) throw new Error("LOCK TABLES кесте READ; не LOCK TABLES кесте WRITE; деп жазылады");
        this.locks.set(unquote(lock[1]).toLowerCase(), lock[2].toUpperCase());
      }
      return ok("Кесте бұғатталды");
    }
    if (/^unlock\s+tables?$/i.test(statement)) {
      this.locks.clear();
      return ok("Бұғат алынды");
    }

    const target = statement.match(/^(?:insert\s+into|update|delete\s+from|drop\s+table|truncate(?:\s+table)?)\s+([`\w\p{L}]+)/iu);
    if (target && this.locks.get(unquote(target[1]).toLowerCase()) === "READ") {
      throw new Error(`«${unquote(target[1])}» кестесі оқуға ғана бұғатталған (READ), оны өзгертуге болмайды`);
    }

    let query = statement
      .replace(/^start\s+transaction$/i, "BEGIN")
      .replace(/^truncate(?:\s+table)?\s+/i, "DELETE FROM ")
      .replace(/^(alter\s+table\s+\S+\s+)modify\b/i, "$1ALTER COLUMN")
      .replace(/^insert\s+ignore/i, "INSERT OR IGNORE");

    if (/^create\s+table/i.test(query)) {
      const created = translateCreateTable(query);
      if (!created) throw new Error("CREATE TABLE кесте (өріс типі, ...); үлгісін тексеріңіз");
      db.run(created.sql);
      meta.set(created.name.toLowerCase(), created.columns);
      return ok(`«${created.name}» кестесі құрылды`);
    }

    try {
      if (/^(select|with|values|explain|pragma)\b/i.test(query)) {
        const { columns, rows } = read(query, params);
        return table(columns, rows);
      }
      db.run(query, params);
    } catch (error) {
      const known = [...meta.values()].flat();
      throw new Error(explain(String(error?.message ?? error), known));
    }

    if (/^(insert|update|delete|replace)\b/i.test(query)) {
      const affected = db.getRowsModified();
      const insertId = read("SELECT last_insert_rowid()").rows[0][0];
      return ok(`Сұраныс орындалды: ${affected} жол өзгерді`, { affected, insertId });
    }
    return ok("Сұраныс орындалды");
  }

  /** Дерекқордағы барлық кесте: интерфейстің «Кестелер» тақтасы үшін */
  snapshot(database) {
    const entry = database ? this.open(database) : null;
    if (!entry) return [];
    const { results } = this.execute("SHOW TABLES", database);
    return results[0].rows.map(([name]) => {
      const data = entry.db.exec(`SELECT * FROM "${name}" LIMIT 50`)[0];
      const columns = entry.meta.get(String(name).toLowerCase()) ?? [];
      return {
        name,
        columns: data?.columns ?? columns.map((c) => c.name),
        types: columns.map((c) => c.type),
        rows: data?.values ?? []
      };
    });
  }
}

/**
 * Оқушының коды worker ішінде орындалады. Желіге шығатын құралдарды
 * алып тастаймыз: біреу жіберген сілтемедегі код сайтқа оқушының
 * атынан сұраныс жібере алмауы керек.
 */
export function lockDownWorker() {
  for (const name of [
    "fetch", "XMLHttpRequest", "WebSocket", "WebSocketStream", "WebTransport", "EventSource",
    "BroadcastChannel", "Worker", "SharedWorker", "importScripts", "indexedDB", "caches"
  ]) {
    for (let scope = globalThis; scope; scope = Object.getPrototypeOf(scope)) {
      if (Object.hasOwn(scope, name)) {
        Object.defineProperty(scope, name, { value: undefined, configurable: false, writable: false });
      }
    }
  }
}
