import { describe, expect, it } from "vitest";
import { PRACTICE_TRACKS, trackTasks } from "@/lib/practice";
import { decodeShare, encodeShare } from "@/lib/practice/share";

/**
 * Конспектілердегі элементтер тізімі. Әрқайсысын оқушы кемінде бір рет өзі
 * жазуы керек: үлгі шешімде бар, бірақ бастапқы файлда жоқ немесе аз болуы тиіс.
 */
const REQUIRED: Record<string, string> = {
  "HTML мен мультимедиа тегтері":
    "html head title body meta h1 h2 h3 h4 h5 h6 p hr br center b i u s strong em del ins sub sup ul ol li dl dt dd font basefont table caption tr th td a marquee img map area bgsound embed audio source video object param form input select option frameset frame div span link style script noscript",
  "HTML атрибуттары":
    "align size width color type start face bgcolor text link vlink alink background border cellpadding cellspacing height valign rules colspan rowspan href name id direction behavior loop scrollamount scrolldelay src alt title vspace hspace clear usemap ismap autostart hidden repeat play_loop quality pluginspage controls muted preload autoplay poster method action value checked cols rows http-equiv content charset",
  "HTML мәндері":
    "A a I i 1 disc circle square top middle bottom baseline left right center justify all alternate Red Blue Yellow #FF0000 #00FF00 #0000FF #FFFF00 #800080 Black Gray Silver White Fuchsia Maroon Olive Green Aqua Teal Navy &sect; &deg; &quot; &laquo; &raquo; &lt; &gt;",
  "CSS қасиеттері":
    "color font background background-color background-image border-style border-width border-color border border-top border-right border-bottom border-left border-left-style border-right-style position font-family font-weight font-size font-variant font-style text-decoration text-align text-indent text-transform list-style @import",
  "CSS мәндері":
    "transparent solid dashed dotted double static relative absolute fixed lighter bold bolder smaller small medium large larger small-caps italic normal none overline underline line-through capitalize uppercase lowercase",
  "JavaScript":
    "document.write document.writeln alert prompt confirm function return OnLoad OnClick OnDblClick OnMouseDown OnMouseOver OnMouseOut OnFocus OnBlur OnKeyPress OnKeyDown OnKeyUp OnSubmit OnReset OnSelect",
  "SQL":
    "SELECT DISTINCT FROM WHERE BETWEEN IN LIKE ORDER DESC ASC GROUP HAVING COUNT SUM AVG MIN MAX CREATE DATABASE TABLE AUTO_INCREMENT NOT NULL INT VARCHAR INSERT INTO VALUES UPDATE SET DELETE AND INNER LEFT RIGHT CROSS JOIN ON CONCAT LOCK UNLOCK TABLES READ WRITE",
  "PHP":
    "<?php echo printf mysql_connect mysql_error mysql_select_db mysql_query mysql_fetch_array mysql_close die exit while if else mysqli connect_errno connect_error real_connect mysqli_connect mysqli_connect_error mysqli_connect_errno mysqli_query mysqli_fetch_assoc mysqli_free_result mysqli_close prepare bind_param execute bind_result fetch $_POST PHP_SELF"
};

const all = PRACTICE_TRACKS.flatMap((track) => trackTasks(track).map((task) => ({ track, task })));

const occurrences = (source: string, item: string) => {
  const escaped = item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Сөз ғана сөздің ішінен табылмауы керек; &lt; немесе #FF0000 кез келген жерде тұра алады
  const before = /^\w/.test(item) ? "(?<![\\w-])" : "";
  const after = /\w$/.test(item) ? "(?![\\w-])" : "";
  return source.match(new RegExp(`${before}${escaped}${after}`, "gi"))?.length ?? 0;
};

describe("практика тапсырмалары", () => {
  it.each(Object.entries(REQUIRED))("%s: әр элементті оқушы өзі жазады", (_group, list) => {
    const missing = list.split(" ").filter(
      (item) =>
        !all.some(({ task }) =>
          Object.entries(task.solution).some(([name, code]) => occurrences(code, item) > occurrences(task.files[name] ?? "", item))
        )
    );
    expect(missing).toEqual([]);
  });

  it("идентификаторлар бөлім ішінде қайталанбайды", () => {
    const keys = all.map(({ track, task }) => `${track.id}/${task.id}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("әр тапсырма толық: мәтіні, кеңесі, талабы бар, шешімі бастапқы кодтан өзге", () => {
    for (const { task } of all) {
      expect(task.text && task.hint && task.covers.length && task.checks.length, task.id).toBeTruthy();
      expect(task.solution, task.id).not.toEqual(task.files);
      for (const check of task.checks) {
        expect(Boolean(check.test ?? check.re ?? check.result ?? check.probe), `${task.id}: ${check.label}`).toBe(true);
        if (check.re) expect(() => new RegExp(check.re as string, "iu"), task.id).not.toThrow();
        if (check.probe) expect(task.probe, task.id).toBeTruthy();
      }
    }
  });
});

describe("кодпен бөлісу", () => {
  it("қазақша мәтін сілтеме арқылы өзгеріссіз өтеді", () => {
    const value = { lang: "python", files: { "main.py": 'print("Сәлем, әлем 🙂")' } };
    expect(decodeShare(encodeShare(value))).toEqual(value);
  });

  it("бүлінген сілтеме қате шығармайды", () => {
    expect(decodeShare("бұл код емес")).toBeNull();
    expect(decodeShare("")).toBeNull();
  });
});
