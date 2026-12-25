/** Редактордағы түстер: тілдің ережесін толық білмейді, тек көзге көмектеседі */
export type EditorLang = "html" | "css" | "js" | "php" | "sql" | "python";

type Kind = "plain" | "comment" | "string" | "keyword" | "name" | "number" | "tag" | "attr";
export type Token = { text: string; kind: Kind };

type Rule = [Kind, RegExp];

const words = (list: string, flags = "y") => new RegExp(`(?:${list.trim().split(/\s+/).join("|")})(?![\\w$-])`, flags);

const STRING: Rule = ["string", /"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\.|[^`\\])*`?/y];
const NUMBER: Rule = ["number", /\d+(?:\.\d+)?(?:px|pt|em|rem|%)?/y];
const CALL: Rule = ["name", /[A-Za-z_]\w*(?=\s*\()/y];
const WORD: Rule = ["plain", /[\p{L}_][\p{L}\p{N}_]*/uy];

const RULES: Record<Exclude<EditorLang, "html">, Rule[]> = {
  css: [
    ["comment", /\/\*[\s\S]*?(?:\*\/|$)/y],
    STRING,
    ["number", /#[\da-f]{3,8}\b/iy],
    ["name", /[a-z-]+(?=\s*:[^{}]*(?:[;}]|$))/iy],
    ["keyword", /@[a-z-]+/iy],
    ["tag", /[.#]?[a-z][\w-]*(?=[^{}();]*\{)/iy],
    NUMBER,
    ["plain", /[\w-]+/y]
  ],
  js: [
    ["comment", /\/\/.*|\/\*[\s\S]*?(?:\*\/|$)|<!--.*/y],
    STRING,
    ["keyword", words("break case catch class const continue default do else false finally for function if in let new null of return switch this throw true try typeof undefined var while")],
    CALL,
    NUMBER,
    WORD
  ],
  php: [
    ["keyword", /<\?(?:php|=)?|\?>/y],
    ["comment", /(?:\/\/|#)(?:(?!\?>).)*|\/\*[\s\S]*?(?:\*\/|$)/y],
    ["string", /"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?/y],
    ["name", /\$\w+/y],
    ["keyword", words("array as break case class continue default die do echo else elseif exit false for foreach function if include new null print require return switch true while", "iy")],
    ["tag", /[A-Za-z_]\w*(?=\s*\()/y],
    NUMBER,
    WORD
  ],
  sql: [
    ["comment", /(?:--|#).*|\/\*[\s\S]*?(?:\*\/|$)/y],
    ["string", /'(?:''|\\.|[^'\\])*'?|"(?:\\.|[^"\\])*"?|`[^`]*`?/y],
    ["keyword", words("add all alter and as asc auto_increment begin between by check commit create cross database databases default delete desc describe distinct drop exists foreign from group having if in index inner insert into is join key left like limit lock not null on or order outer primary read references right rollback select set show start table tables transaction truncate union unique unlock update use values view where write", "iy")],
    ["tag", words("bigint bit char counter currency date datetime decimal double float int integer memo money oleobject text time timestamp tinyint varchar yesno", "iy")],
    CALL,
    NUMBER,
    WORD
  ],
  python: [
    ["comment", /#.*/y],
    ["string", /[rfb]?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)/iy],
    ["keyword", words("False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield")],
    CALL,
    NUMBER,
    WORD
  ]
};

function scan(code: string, rules: Rule[]): Token[] {
  const tokens: Token[] = [];
  let position = 0;
  while (position < code.length) {
    let text = code[position];
    let kind: Kind = "plain";
    for (const [candidate, pattern] of rules) {
      pattern.lastIndex = position;
      const match = pattern.exec(code)?.[0];
      if (match) {
        text = match;
        kind = candidate;
        break;
      }
    }
    const last = tokens.at(-1);
    if (last?.kind === kind) last.text += text;
    else tokens.push({ text, kind });
    position += text.length;
  }
  return tokens;
}

/** HTML ішінде CSS, JavaScript және PHP кездеседі — әрқайсысы өз ережесімен боялады */
function scanHtml(code: string): Token[] {
  const tokens: Token[] = [];
  const parts = /<\?[\s\S]*?(?:\?>|$)|<!--[\s\S]*?(?:-->|$)|(<(style|script)\b[^>]*>)([\s\S]*?)(?=<\/\2|$)|<\/?[a-z!][^<>]*>?|&#?\w+;/giy;
  let position = 0;
  while (position < code.length) {
    parts.lastIndex = position;
    const match = parts.exec(code);
    if (!match) {
      const next = code.slice(position + 1).search(/[<&]/);
      const end = next < 0 ? code.length : position + 1 + next;
      tokens.push({ text: code.slice(position, end), kind: "plain" });
      position = end;
      continue;
    }
    const [whole, open, name, inner] = match;
    if (whole.startsWith("<?")) tokens.push(...scan(whole, RULES.php));
    else if (whole.startsWith("<!--")) tokens.push({ text: whole, kind: "comment" });
    else if (whole.startsWith("&")) tokens.push({ text: whole, kind: "number" });
    else if (open) tokens.push(...scanTag(open), ...scan(inner, name.toLowerCase() === "style" ? RULES.css : RULES.js));
    else tokens.push(...scanTag(whole));
    position += whole.length;
  }
  return tokens;
}

const TAG_RULES: Rule[] = [
  ["string", /"[^"]*"?|'[^']*'?/y],
  ["tag", /<\/?[a-z!][\w-]*|>/iy],
  ["attr", /[a-z][\w-]*/iy]
];

const scanTag = (tag: string) => scan(tag, TAG_RULES);

export function highlight(code: string, lang: EditorLang): Token[] {
  if (lang === "html" || lang === "php") return scanHtml(code);
  return scan(code, RULES[lang]);
}

export const TOKEN_CLASSES: Record<Kind, string> = {
  plain: "",
  comment: "italic text-slate-500 dark:text-zinc-400",
  string: "text-emerald-700 dark:text-emerald-300",
  keyword: "font-semibold text-sky-700 dark:text-cyan-300",
  name: "text-violet-700 dark:text-violet-300",
  number: "text-amber-700 dark:text-amber-300",
  tag: "text-sky-700 dark:text-cyan-300",
  attr: "text-violet-700 dark:text-violet-300"
};

export function langOfFile(name: string): EditorLang {
  const extension = name.split(".").pop()?.toLowerCase();
  if (extension === "py") return "python";
  if (extension === "css" || extension === "js" || extension === "php" || extension === "sql") return extension;
  return "html";
}
