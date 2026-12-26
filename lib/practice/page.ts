const HEAD = '  <meta charset="utf-8">\n  <title>Менің бетім</title>';
const OPENING_TAG = /<([a-z]\w*)\b[^>]*>$/i;
const VOID_TAG = /^(br|hr|img|input|meta|link|embed|source|param|frame|area|basefont|bgsound)$/i;

/** Екі бос орынға жылжытады. <pre> ішіндегі мәтінге тимейді: онда бос орын экранда көрінеді */
function indent(html: string): string {
  let inPre = false;
  let previous = "";
  return html
    .split("\n")
    .map((line) => {
      const fixed = inPre;
      if (/<pre\b/i.test(line)) inPre = true;
      if (/<\/pre>/i.test(line)) inPre = false;
      if (fixed) return line;
      if (line.trim()) {
        previous = line;
        return `  ${line}`;
      }
      // Бос жол — оқушы жазатын орын, меңзер бірден дұрыс шегіністе тұрсын
      const parent = previous.match(OPENING_TAG)?.[1];
      return `  ${previous.match(/^ */)?.[0] ?? ""}${parent && !VOID_TAG.test(parent) ? "  " : ""}`;
    })
    .join("\n");
}

/**
 * HTML үзіндісін толық бетке айналдырады: оқушы коды беттің қай жерінде тұратынын
 * көруі керек. Толық жазылған бетке тек DOCTYPE қосылады.
 */
export function asPage(html: string): string {
  if (/<!doctype/i.test(html)) {
    return html;
  }
  if (/<html/i.test(html)) {
    const full = /<head/i.test(html) ? html : html.replace(/<html>\n/i, `<html>\n<head>\n${HEAD}\n</head>\n`);
    return `<!DOCTYPE html>\n${full}`;
  }
  const styles = html.match(/^(?:<link\b[^>]*>\n?|<style>[\s\S]*?<\/style>\n?)*/i)?.[0] ?? "";
  const rest = html.slice(styles.length);
  const head = styles ? `${HEAD}\n${indent(styles.trimEnd())}` : HEAD;
  const own = rest.match(/^(<body[^>]*>)\n?([\s\S]*?)\n?<\/body>$/i);
  const content = own ? own[2].replace(/^ {2}/gm, "") : rest;
  const body = /^<frameset/i.test(rest) ? rest : `${own?.[1] ?? "<body>"}\n${indent(content)}\n</body>`;
  return `<!DOCTYPE html>\n<html>\n<head>\n${head}\n</head>\n${body}\n</html>`;
}
