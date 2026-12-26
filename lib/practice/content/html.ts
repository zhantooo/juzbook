import { bareHtmlTask, code, count, has, htmlTask as task, test, text } from "@/lib/practice/dsl";
import type { AuthoredTask, PracticeTrack } from "@/lib/practice/types";

const listTask = (id: string, type: string, title: string) =>
  task({
    id,
    title,
    solution: `<ol type="${type}">\n  <li>Астана</li>\n  <li>Алматы</li>\n  <li>Атырау</li>\n</ol>`,
    hint: `Тізімді \`<ol type="${type}">\` тегімен баста, әр қаланы \`<li>\` ішіне жаз.`,
    covers: [`<ol type="${type}">`],
    checks: [
      test(`doc.querySelector("ol")?.getAttribute("type") === "${type}"`, `\`<ol type="${type}">\` жазылды`),
      count("ol > li", 3, "Тізімде үш `<li>` бар")
    ]
  });

export const htmlTrack: PracticeTrack<AuthoredTask> = {
  id: "html",
  title: "HTML",
  description: "Құжат құрылымы, мәтін, тізім, қаріп пен түс, кесте, сілтеме, сырғымалы жол, арнайы символдар.",
  lang: "web",
  source: "HTML.pdf",
  sections: [
    {
      title: "Құжат құрылымы",
      tasks: [
        bareHtmlTask({
          id: "structure",
          title: "Бірінші бет",
          files: "<!DOCTYPE html>\n",
          solution: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Менің бетім</title>\n</head>\n<body>\n  Сәлем, JUZ40!\n</body>\n</html>",
          hint: "Реті: `<html>`, оның ішінде `<head>` (ішінде `<title>`), содан кейін `<body>`. Әр тегті жабуды ұмытпа.",
          covers: ["<html>", "<head>", "<title>", "<body>"],
          checks: [
            code("<html[^>]*>[\\s\\S]*</html>", "`<html>` ашылып, жабылды"),
            code("<head>[\\s\\S]*</head>", "`<head>` ашылып, жабылды"),
            code("<body[^>]*>[\\s\\S]*</body>", "`<body>` ашылып, жабылды"),
            test('norm(doc.title) === "Менің бетім"', "`<title>` ішінде «Менің бетім» тұр"),
            test('norm(doc.body.textContent) === "Сәлем, JUZ40!"', "Денеде «Сәлем, JUZ40!» мәтіні бар")
          ]
        }),
        task({
          id: "charset",
          title: "Кодтау: meta charset",
          files: "<html>\n<head>\n\n  <title>Қазақ тілі</title>\n</head>\n<body>\n  Ә, Ғ, Қ, Ң, Ө, Ұ, Ү, Һ, І\n</body>\n</html>",
          solution: '<html>\n<head>\n  <meta charset="utf-8">\n  <title>Қазақ тілі</title>\n</head>\n<body>\n  Ә, Ғ, Қ, Ң, Ө, Ұ, Ү, Һ, І\n</body>\n</html>',
          hint: "`<meta>` жұпсыз тег, оны жабудың қажеті жоқ.",
          covers: ["<meta charset>"],
          checks: [has('head > meta[charset="utf-8" i]', '`<head>` ішінде `<meta charset="utf-8">` бар')]
        }),
        bareHtmlTask({
          id: "doctype",
          title: "DOCTYPE және http-equiv",
          files: "\n<html>\n<head>\n  <title>Толық құжат</title>\n\n</head>\n<body>\n  Сәлем!\n</body>\n</html>",
          solution: '<!DOCTYPE html>\n<html>\n<head>\n  <title>Толық құжат</title>\n  <meta http-equiv="Content-Type" content="text/html; charset=utf-8">\n</head>\n<body>\n  Сәлем!\n</body>\n</html>',
          hint: "DOCTYPE жабылмайды және ол `<html>` тегінен бұрын тұрады.",
          covers: ["<!DOCTYPE html>", "<meta http-equiv>"],
          checks: [
            code("^\\s*<!doctype html>", "Құжат `<!DOCTYPE html>` жолынан басталады"),
            has('head > meta[http-equiv="content-type" i]', '`http-equiv="Content-Type"` жазылды'),
            test('/text\\/html;\\s*charset=utf-8/i.test(doc.querySelector("meta[http-equiv]")?.content)', "`content` мәні дұрыс")
          ]
        })
      ]
    },
    {
      title: "Тақырып, азатжол, сызық",
      tasks: [
        task({
          id: "headings",
          title: "Алты деңгейлі тақырып",
          files: "<h1>JUZ40</h1>\n",
          solution: "<h1>JUZ40</h1>\n<h2>JUZ40</h2>\n<h3>JUZ40</h3>\n<h4>JUZ40</h4>\n<h5>JUZ40</h5>\n<h6>JUZ40</h6>",
          hint: "Тегтің ішіндегі санды 1-ден 6-ға дейін өзгертіп шық.",
          covers: ["<h1>", "<h2>", "<h3>", "<h4>", "<h5>", "<h6>"],
          checks: [1, 2, 3, 4, 5, 6].map((n) => text(`h${n}`, "JUZ40", `\`<h${n}>\` бар`))
        }),
        task({
          id: "paragraph-align",
          title: "Азатжолды туралау",
          solution: '<p align="left">Сол жақ</p>\n<p align="right">Оң жақ</p>\n<p align="center">Ортасы</p>\n<p align="justify">Екі шеті бойынша тураланған азатжол</p>',
          hint: 'Үлгі: `<p align="right">Мәтін</p>`.',
          covers: ["<p>", '<p align="left">', '<p align="right">', '<p align="center">', '<p align="justify">'],
          checks: ["left", "right", "center", "justify"].map((v) => has(`p[align="${v}" i]`, `\`<p align="${v}">\` бар`))
        }),
        task({
          id: "hr",
          title: "Көлденең сызық",
          solution: '<hr>\n<hr size="5" width="50%" color="red" align="right">',
          hint: "Қалыңдық `size`, ен `width`, түс `color`, туралау `align` атрибутымен беріледі.",
          covers: ["<hr>", "<hr size>", "<hr width>", "<hr color>", "<hr align>"],
          checks: [
            count("hr", 2, "Екі `<hr>` бар"),
            has('hr[size="5"]', 'Қалыңдығы: `size="5"`'),
            has('hr[width="50%"]', 'Ені: `width="50%"`'),
            has('hr[color="red" i]', 'Түсі: `color="red"`'),
            has('hr[align="right" i]', 'Туралануы: `align="right"`')
          ]
        }),
        task({
          id: "br",
          title: "Жаңа жолға көшу",
          files: "<p>Ғылым таппай мақтанба, Орын таппай баптанба, Құмарланып шаттанба</p>",
          solution: "<p>Ғылым таппай мақтанба,<br> Орын таппай баптанба,<br> Құмарланып шаттанба</p>",
          hint: "Әр үтірден кейін `<br>` қой. Оның жабылатын жұбы жоқ.",
          covers: ["<br>"],
          checks: [
            count("p br", 2, "Азатжол ішінде екі `<br>` бар"),
            test('doc.querySelectorAll("p").length === 1', "Мәтін бір `<p>` ішінде қалды")
          ]
        }),
        task({
          id: "center",
          title: "Ортаға орналастыру",
          files: "<h2>Наурыз</h2>\n<p>Ұлыстың ұлы күні</p>",
          solution: "<center>\n  <h2>Наурыз</h2>\n  <p>Ұлыстың ұлы күні</p>\n</center>",
          hint: "`<center>` екі элементтің алдында ашылып, екеуінен кейін жабылады.",
          covers: ["<center>"],
          checks: [has("center > h2", "`<h2>` тегі `<center>` ішінде"), has("center > p", "`<p>` тегі `<center>` ішінде")]
        })
      ]
    },
    {
      title: "Мәтінді форматтау",
      tasks: [
        task({
          id: "physical",
          title: "Физикалық форматтау",
          files: "<p>қою курсив асты үсті</p>",
          solution: "<p><b>қою</b> <i>курсив</i> <u>асты</u> <s>үсті</s></p>",
          hint: "Мысалы: `<b>қою</b>`.",
          covers: ["<b>", "<i>", "<u>", "<s>"],
          checks: [
            text("b", "қою", "`<b>қою</b>`"),
            text("i", "курсив", "`<i>курсив</i>`"),
            text("u", "асты", "`<u>асты</u>`"),
            text("s", "үсті", "`<s>үсті</s>`")
          ]
        }),
        task({
          id: "logical",
          title: "Логикалық форматтау",
          files: "<p><b>маңызды</b> <i>ерекше</i> <s>ескі баға</s> <u>жаңа баға</u></p>",
          solution: "<p><strong>маңызды</strong> <em>ерекше</em> <del>ескі баға</del> <ins>жаңа баға</ins></p>",
          hint: "Ашылатын тегті де, жабылатын тегті де өзгерту керек. Көрінісі өзгермейді, мағынасы өзгереді.",
          covers: ["<strong>", "<em>", "<del>", "<ins>"],
          checks: [
            text("strong", "маңызды", "`<strong>` маңызды мәтінде"),
            text("em", "ерекше", "`<em>` ерекше мәтінде"),
            text("del", "ескі баға", "`<del>` ескі бағада"),
            text("ins", "жаңа баға", "`<ins>` жаңа бағада"),
            test('!doc.querySelector("b, i, s, u")', "Физикалық тегтер қалмады")
          ]
        }),
        task({
          id: "sub-sup",
          title: "Төменгі және жоғарғы индекс",
          files: "<p>H2O</p>\n<p>a2 + b2 = c2</p>",
          solution: "<p>H<sub>2</sub>O</p>\n<p>a<sup>2</sup> + b<sup>2</sup> = c<sup>2</sup></p>",
          hint: "Тек 2 цифрын тегке ал: `H<sub>2</sub>O`.",
          covers: ["<sub>", "<sup>"],
          checks: [
            text("sub", "2", "Формулада `<sub>2</sub>` бар"),
            count("sup", 3, "Теоремада үш `<sup>` бар"),
            test('norm(doc.body.textContent).includes("H2O")', "«H2O» мәтіні бұзылмады")
          ]
        })
      ]
    },
    {
      title: "Тізімдер",
      tasks: [
        task({
          id: "ul-ol",
          title: "Маркерленген және нөмірленген тізім",
          solution: "<ol>\n  <li>Html</li>\n  <li>CSS</li>\n  <li>JS</li>\n</ol>\n<ul>\n  <li>PHP</li>\n  <li>Django</li>\n  <li>Spring</li>\n</ul>",
          hint: "Екі бөлек тізім керек, әрқайсысында үш `<li>`.",
          covers: ["<ul>", "<ol>", "<li>"],
          checks: [
            test('$$raw("ol > li").map((e) => norm(e.textContent)).join() === "Html,CSS,JS"', "`<ol>` ішінде Html, CSS, JS"),
            test('$$raw("ul > li").map((e) => norm(e.textContent)).join() === "PHP,Django,Spring"', "`<ul>` ішінде PHP, Django, Spring")
          ]
        }),
        listTask("ol-1", "1", "Араб сандары"),
        listTask("ol-A", "A", "Латынның бас әріптері"),
        listTask("ol-a", "a", "Латынның кіші әріптері"),
        listTask("ol-I", "I", "Үлкен рим сандары"),
        listTask("ol-i", "i", "Кіші рим сандары"),
        task({
          id: "ol-start",
          title: "Басқа нөмірден бастау",
          files: "<ol>\n  <li>Бесінші сұрақ</li>\n  <li>Алтыншы сұрақ</li>\n</ol>",
          solution: '<ol start="5">\n  <li>Бесінші сұрақ</li>\n  <li>Алтыншы сұрақ</li>\n</ol>',
          hint: "`start` атрибуты `<ol>` тегінің ішіне жазылады.",
          covers: ["<ol start>"],
          checks: [has('ol[start="5"]', '`<ol start="5">` жазылды'), count("ol > li", 2, "Тізім элементтері сақталды")]
        }),
        task({
          id: "ul-type",
          title: "Маркердің түрі",
          solution: '<ul type="disc"><li>Астана</li></ul>\n<ul type="circle"><li>Алматы</li></ul>\n<ul type="square"><li>Атырау</li></ul>',
          hint: 'Үш бөлек `<ul>` жаз: `<ul type="disc">`, `<ul type="circle">`, `<ul type="square">`.',
          covers: ['<ul type="disc">', '<ul type="circle">', '<ul type="square">'],
          checks: ["disc", "circle", "square"].map((v) => has(`ul[type="${v}" i] > li`, `\`<ul type="${v}">\` бар`))
        }),
        task({
          id: "list-style",
          title: "Маркерді list-style арқылы өзгерту",
          files: "<ul>\n  <li>Домбыра</li>\n  <li>Қобыз</li>\n</ul>",
          solution: '<ul style="list-style: square">\n  <li>Домбыра</li>\n  <li>Қобыз</li>\n</ul>',
          hint: '`<ul style="list-style: ...">` деп жаз.',
          covers: ["list-style"],
          checks: [test('css("ul", "list-style-type") === "square"', "Маркер шаршыға айналды"), code("list-style", "`list-style` қолданылды")]
        }),
        task({
          id: "dl",
          title: "Көпсатылы тізім",
          solution: "<dl>\n  <dt>FrontEnd</dt>\n  <dd>Html</dd>\n  <dd>CSS</dd>\n  <dt>BackEnd</dt>\n  <dd>PHP</dd>\n</dl>",
          hint: "`<dt>` мен `<dd>` бәрі бір `<dl>` ішінде қатар тұрады.",
          covers: ["<dl>", "<dt>", "<dd>"],
          checks: [
            test('$$raw("dl > dt").map((e) => norm(e.textContent)).join() === "FrontEnd,BackEnd"', "Екі `<dt>` бар: FrontEnd, BackEnd"),
            test('$$raw("dl > dd").map((e) => norm(e.textContent)).join() === "Html,CSS,PHP"', "Үш `<dd>` бар: Html, CSS, PHP")
          ]
        }),
        task({
          id: "nested-list",
          title: "Тізім ішіндегі тізім",
          solution: "<ul>\n  <li>Абай Құнанбайұлы\n    <ol>\n      <li>Қара сөздері</li>\n      <li>Көзімнің қарасы</li>\n    </ol>\n  </li>\n</ul>",
          hint: "Ішкі `<ol>` сыртқы `<li>` жабылмай тұрып басталады.",
          covers: ["кірістірілген тізім"],
          checks: [count("ul > li > ol > li", 2, "`<ol>` тізімі `<ul>` элементінің ішінде тұр")]
        })
      ]
    },
    {
      title: "Қаріп пен түс",
      tasks: [
        task({
          id: "font-size",
          title: "Қаріп өлшемі",
          solution: '<font size="6">H</font><font size="1">yper</font>',
          hint: 'Екі `<font>` керек: `<font size="6">H</font>`.',
          covers: ["<font>", "<font size>"],
          checks: [text('font[size="6"]', "H", '`<font size="6">H</font>`'), text('font[size="1"]', "yper", '`<font size="1">yper</font>`')]
        }),
        task({
          id: "font-relative",
          title: "Салыстырмалы өлшем",
          solution: '<font size="+2">Үлкен</font>\n<font size="-1">Кіші</font>',
          hint: "Таңбаны тырнақша ішіне жаз: `size=\"+2\"`.",
          covers: ['<font size="+n">'],
          checks: [
            text('font[size="+2"]', "Үлкен", '`size="+2"`'),
            text('font[size="-1"]', "Кіші", '`size="-1"`'),
            test('css("font[size=\\"+2\\"]", "font-size") === (() => { const f = document.createElement("font"); f.size = "5"; document.body.append(f); const s = css(f, "font-size"); f.remove(); return s; })()', "Браузерде өлшемі 5-ке тең шықты")
          ]
        }),
        task({
          id: "font-face-color",
          title: "Қаріп түрі мен түсі",
          solution: '<font face="Arial" color="RED">Қызыл мәтін</font>\n<font face="Courier" color="#0000FF">Көк мәтін</font>',
          hint: 'Бір тегте екі атрибут болады: `<font face="Arial" color="RED">`.',
          covers: ["<font face>", "<font color>", "түс атауы", "#RRGGBB"],
          checks: [has('font[face="Arial" i][color="red" i]', "Arial, түсі `RED`"), has('font[face="Courier" i][color="#0000ff" i]', "Courier, түсі `#0000FF`")]
        }),
        task({
          id: "rgb-codes",
          title: "Түстердің он алтылық коды",
          files: '<font color="">қызыл</font><br>\n<font color="">lime</font><br>\n<font color="">көк</font><br>\n<font color="">сары</font><br>\n<font color="">purple</font>',
          solution: '<font color="#FF0000">қызыл</font><br>\n<font color="#00FF00">lime</font><br>\n<font color="#0000FF">көк</font><br>\n<font color="#FFFF00">сары</font><br>\n<font color="#800080">purple</font>',
          hint: "255 = FF, 128 = 80, 0 = 00. Мысалы, 128, 0, 128 → `#800080`.",
          covers: ["Red", "Lime", "Blue", "Yellow", "Purple"],
          checks: [["#ff0000", "қызыл"], ["#00ff00", "lime"], ["#0000ff", "көк"], ["#ffff00", "сары"], ["#800080", "purple"]].map(([c, t]) =>
            text(`font[color="${c}" i]`, t, `«${t}» түсі дұрыс кодпен берілді`)
          )
        }),
        task({
          id: "color-names",
          title: "Базалық 16 түс",
          files: '<font color="black">black</font>\n',
          solution: ["black", "gray", "silver", "white", "fuchsia", "maroon", "olive", "green", "aqua", "teal", "navy"].map((c) => `<font color="${c}">${c}</font>`).join("\n"),
          hint: "Бір жолды көшіріп, екі жердегі атауды өзгерт. Ақ түсті көру үшін мәтінді белгілеп көр.",
          covers: ["Black", "Gray", "Silver", "White", "Fuchsia", "Maroon", "Olive", "Green", "Aqua", "Teal", "Navy"],
          checks: ["black", "gray", "silver", "white", "fuchsia", "maroon", "olive", "green", "aqua", "teal", "navy"].map((c) => text(`font[color="${c}" i]`, c, `\`${c}\``))
        }),
        task({
          id: "body-colors",
          title: "Беттің фоны мен мәтін түсі",
          files: "<body>\n  <h1>Түнгі режим</h1>\n</body>",
          solution: '<body bgcolor="navy" text="#FFFFFF">\n  <h1>Түнгі режим</h1>\n</body>',
          hint: "Екі атрибут та `<body>` тегінің ішіне жазылады.",
          covers: ["<body bgcolor>", "<body text>"],
          checks: [has('body[bgcolor="navy" i]', '`bgcolor="navy"`'), has('body[text="#ffffff" i]', '`text="#FFFFFF"`')]
        }),
        task({
          id: "basefont",
          title: "Негізгі қаріп: basefont",
          files: "\n<p>Негізгі мәтін</p>",
          solution: '<basefont size="5" face="Tahoma">\n<p>Негізгі мәтін</p>',
          hint: '`<basefont size="..." face="...">`, жабылмайды.',
          covers: ["<basefont>", "<basefont size>", "<basefont face>"],
          checks: [has('basefont[size="5"]', '`size="5"`'), has('basefont[face="Tahoma" i]', '`face="Tahoma"`'), test("!/<\\/basefont/i.test(src)", "Жабылатын тег жазылмады")]
        })
      ]
    },
    {
      title: "Кесте",
      tasks: [
        task({
          id: "table",
          title: "Қарапайым кесте",
          solution: "<table>\n  <caption>Сынып тізімі</caption>\n  <tr>\n    <th>Аты</th>\n    <th>Тегі</th>\n  </tr>\n  <tr>\n    <td>Айнұр</td>\n    <td>Исаева</td>\n  </tr>\n</table>",
          hint: "`<caption>` кестенің ішінде, бірінші `<tr>` алдында тұрады.",
          covers: ["<table>", "<caption>", "<tr>", "<th>", "<td>"],
          checks: [
            text("table caption", "Сынып тізімі", "`<caption>` бар"),
            test('$$raw("tr").length === 2', "Екі `<tr>` бар"),
            test('$$raw("tr:first-child th").map((e) => norm(e.textContent)).join() === "Аты,Тегі"', "Тақырыптар `<th>` ішінде"),
            test('$$raw("td").map((e) => norm(e.textContent)).join() === "Айнұр,Исаева"', "Деректер `<td>` ішінде")
          ]
        }),
        task({
          id: "table-border",
          title: "Жиек пен аралық",
          files: "<table>\n  <tr><td>Асқар</td><td>Ахметов</td></tr>\n  <tr><td>Айнұр</td><td>Исаева</td></tr>\n</table>",
          solution: '<table border="2" cellpadding="10" cellspacing="5">\n  <tr><td>Асқар</td><td>Ахметов</td></tr>\n  <tr><td>Айнұр</td><td>Исаева</td></tr>\n</table>',
          hint: "Үш атрибутты бос орынмен бөліп, `<table ...>` ішіне жаз.",
          covers: ["<table border>", "<table cellpadding>", "<table cellspacing>"],
          checks: [has('table[border="2"]', '`border="2"`'), has('table[cellpadding="10"]', '`cellpadding="10"`'), has('table[cellspacing="5"]', '`cellspacing="5"`')]
        }),
        task({
          id: "table-size-color",
          title: "Өлшемі, фоны, туралануы",
          files: '<table border="1">\n  <tr><th>Тауар</th><th>Бағасы</th></tr>\n  <tr><td>Нан</td><td>120</td></tr>\n</table>',
          solution: '<table border="1" width="80%" height="200">\n  <tr bgcolor="yellow"><th>Тауар</th><th>Бағасы</th></tr>\n  <tr><td>Нан</td><td align="right">120</td></tr>\n</table>',
          hint: "`width` пен `height` `<table>`-ға, `bgcolor` бірінші `<tr>`-ға, `align` соңғы `<td>`-ға жазылады.",
          covers: ["<table width>", "<table height>", "кесте bgcolor", "кесте align"],
          checks: [
            has('table[width="80%"]', '`width="80%"`'),
            has('table[height="200"]', '`height="200"`'),
            has('tr:first-child[bgcolor="yellow" i]', 'Бірінші жолда `bgcolor="yellow"`'),
            text('td[align="right" i]', "120", '«120» ұяшығында `align="right"`')
          ]
        }),
        task({
          id: "table-valign",
          title: "Тік туралау",
          files: '<table border="1" height="120">\n  <tr>\n    <td>жоғары</td>\n    <td>төмен</td>\n    <td>негізгі сызық</td>\n  </tr>\n</table>',
          solution: '<table border="1" height="120">\n  <tr>\n    <td valign="top">жоғары</td>\n    <td valign="bottom">төмен</td>\n    <td valign="baseline">негізгі сызық</td>\n  </tr>\n</table>',
          hint: "Әр `<td>` тегіне өз `valign` мәнін жаз.",
          covers: ['valign="top"', 'valign="bottom"', 'valign="baseline"'],
          checks: ["top", "bottom", "baseline"].map((v, i) => has(`td:nth-child(${i + 1})[valign="${v}" i]`, `${i + 1}-ұяшықта \`valign="${v}"\``))
        }),
        task({
          id: "table-background",
          title: "Кестеге фондық сурет",
          files: '<table border="1" cellpadding="20">\n  <tr><td>Суретті фон</td></tr>\n</table>',
          solution: '<table border="1" cellpadding="20" background="fon.jpg">\n  <tr><td>Суретті фон</td></tr>\n</table>',
          hint: "`background` мәніне файлдың атауы жазылады.",
          covers: ["кесте background"],
          checks: [has('table[background="fon.jpg"], tr[background="fon.jpg"], td[background="fon.jpg"]', '`background="fon.jpg"`')]
        }),
        task({
          id: "table-rules",
          title: "Ішкі сызықтар: rules",
          files: "<table>\n  <tr><td>1</td><td>2</td></tr>\n  <tr><td>3</td><td>4</td></tr>\n</table>\n<br>\n<table>\n  <tr><td>1</td><td>2</td></tr>\n  <tr><td>3</td><td>4</td></tr>\n</table>\n<br>\n<table>\n  <tr><td>1</td><td>2</td></tr>\n  <tr><td>3</td><td>4</td></tr>\n</table>",
          solution: '<table rules="rows">\n  <tr><td>1</td><td>2</td></tr>\n  <tr><td>3</td><td>4</td></tr>\n</table>\n<br>\n<table rules="cols">\n  <tr><td>1</td><td>2</td></tr>\n  <tr><td>3</td><td>4</td></tr>\n</table>\n<br>\n<table rules="all">\n  <tr><td>1</td><td>2</td></tr>\n  <tr><td>3</td><td>4</td></tr>\n</table>',
          hint: "`rules` тек `<table>` тегіне жазылады.",
          covers: ['rules="rows"', 'rules="cols"', 'rules="all"'],
          checks: [test('$$raw("table").map((t) => (t.getAttribute("rules") || "").toLowerCase()).join() === "rows,cols,all"', "Үш кестеде ретімен `rows`, `cols`, `all`")]
        }),
        task({
          id: "colspan",
          title: "Бағандарды біріктіру",
          files: '<table border="1">\n  <tr></tr>\n  <tr><td>Телефон</td><td>Пошта</td></tr>\n</table>',
          solution: '<table border="1">\n  <tr><th colspan="2">Байланыс</th></tr>\n  <tr><td>Телефон</td><td>Пошта</td></tr>\n</table>',
          hint: "Бір ғана `<th>` жазып, оған `colspan=\"2\"` бер.",
          covers: ["colspan"],
          checks: [text('tr:first-child > [colspan="2"]', "Байланыс", '«Байланыс» ұяшығында `colspan="2"`')]
        }),
        task({
          id: "rowspan",
          title: "Жолдарды біріктіру",
          solution: '<table border="1">\n  <tr>\n    <td rowspan="2">Дүйсенбі</td>\n    <td>Алгебра</td>\n  </tr>\n  <tr>\n    <td>Физика</td>\n  </tr>\n</table>',
          hint: "Екінші `<tr>` ішінде тек бір `<td>` болады, себебі бірінші орынды `Дүйсенбі` алып тұр.",
          covers: ["rowspan"],
          checks: [
            text('tr:first-child > [rowspan="2"]', "Дүйсенбі", '«Дүйсенбі» ұяшығында `rowspan="2"`'),
            test('$$raw("tr:nth-child(2) > *").map((e) => norm(e.textContent)).join() === "Физика"', "Екінші жолда тек «Физика» бар")
          ]
        })
      ]
    },
    {
      title: "Сілтемелер",
      tasks: [
        task({
          id: "a-external",
          title: "Сайтқа, бетке, файлға сілтеме",
          solution: '<a href="https://kk.wikipedia.org">Уикипедия</a>\n<a href="2_bet.html">Екінші бет</a>\n<a href="files/kitap.pdf">Кітапты ашу</a>',
          hint: "Бір бумадағы бетке толық адрес керек емес, файл атауы жеткілікті.",
          covers: ["<a href>", "сайтқа сілтеме", "бетке сілтеме", "файлға сілтеме"],
          checks: [has('a[href^="https://kk.wikipedia.org"]', "Уикипедияға сілтеме"), has('a[href="2_bet.html"]', "`2_bet.html` бетіне сілтеме"), has('a[href="files/kitap.pdf"]', "`files/kitap.pdf` файлына сілтеме")]
        }),
        task({
          id: "a-folder",
          title: "Бумадағы бетке сілтеме",
          solution: '<a href="website/2_bet.html">Екінші бетке ауысу</a>',
          hint: "Алдымен буманың аты, `/`, содан кейін файлдың аты.",
          covers: ["салыстырмалы жол"],
          checks: [text('a[href="website/2_bet.html"]', "Екінші бетке ауысу", "`website/2_bet.html` жолы дұрыс")]
        }),
        task({
          id: "a-image",
          title: "Суретті сілтемеге айналдыру",
          solution: '<a href="comp.html"><img src="comp.jpg" alt="Компьютер"></a>',
          hint: "`<a>` ашылады, ішінде `<img>`, содан кейін `</a>`.",
          covers: ["графикалық сілтеме"],
          checks: [has('a[href="comp.html"] > img[src="comp.jpg"]', "Сурет `comp.html` сілтемесінің ішінде"), has('img[alt="Компьютер"]', '`alt="Компьютер"`')]
        }),
        task({
          id: "a-name",
          title: "Якорь: name",
          files: "\n<p>Кіріспе</p>\n<br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br>\nҚорытынды",
          solution: '<a href="#sony">Соңына өту</a>\n<p>Кіріспе</p>\n<br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br>\n<a name="sony">Қорытынды</a>',
          hint: "`name` ішінде `#` жазылмайды, ол тек `href` ішінде керек.",
          covers: ["<a name>", 'href="#якорь"'],
          checks: [text('a[name="sony"]', "Қорытынды", '`<a name="sony">Қорытынды</a>`'), has('a[href="#sony"]', 'Сілтеме: `href="#sony"`')]
        }),
        task({
          id: "a-id",
          title: "id арқылы ішкі сілтеме",
          files: "<h1>Бас тақырып</h1>\n<br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br>\n",
          solution: '<h1 id="heading1">Бас тақырып</h1>\n<br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br>\n<a href="#heading1">Бас тақырыпқа сілтеме</a>',
          hint: '`<h1 id="heading1">` және `<a href="#heading1">`.',
          covers: ["id атрибуты"],
          checks: [has("h1#heading1", '`<h1 id="heading1">`'), text('a[href="#heading1"]', "Бас тақырыпқа сілтеме", 'Сілтеме: `href="#heading1"`')]
        }),
        task({
          id: "a-mailto",
          title: "Электрондық поштаға сілтеме",
          solution: '<a href="mailto:mektep@example.kz">Маған жазыңыз</a>',
          hint: "`mailto:` мен адрестің арасында бос орын болмайды.",
          covers: ["mailto:"],
          checks: [text('a[href="mailto:mektep@example.kz"]', "Маған жазыңыз", '`href="mailto:mektep@example.kz"`')]
        }),
        task({
          id: "link-colors",
          title: "Сілтеме түстері",
          files: '<body>\n  <a href="https://kk.wikipedia.org">Уикипедия</a>\n</body>',
          solution: '<body link="green" vlink="gray" alink="red">\n  <a href="https://kk.wikipedia.org">Уикипедия</a>\n</body>',
          hint: "Үш атрибут та `<body>` ішіне жазылады. Әдепкі түстері: көк, күлгін, қызыл.",
          covers: ["<body link>", "<body vlink>", "<body alink>"],
          checks: [has('body[link="green" i]', '`link="green"`'), has('body[vlink="gray" i]', '`vlink="gray"`'), has('body[alink="red" i]', '`alink="red"`')]
        })
      ]
    },
    {
      title: "Сырғымалы жол",
      tasks: [
        task({
          id: "marquee-direction",
          title: "Сырғу бағыты",
          solution: '<marquee direction="left">Солға сырғу</marquee>\n<marquee direction="right">Оңға сырғу</marquee>',
          hint: 'Екеуінде де бағытты анық жаз: `direction="left"`, `direction="right"`.',
          covers: ["<marquee>", 'direction="left"', 'direction="right"'],
          checks: [has('marquee[direction="left" i]', '`direction="left"`'), has('marquee[direction="right" i]', '`direction="right"`')]
        }),
        task({
          id: "marquee-behavior",
          title: "Екі жаққа кезек сырғу",
          solution: '<marquee behavior="alternate" bgcolor="yellow">Екі жаққа</marquee>',
          hint: "`behavior` пен `bgcolor` бір тегтің ішінде қатар тұрады.",
          covers: ['behavior="alternate"', "<marquee bgcolor>"],
          checks: [has('marquee[behavior="alternate" i]', '`behavior="alternate"`'), has('marquee[bgcolor="yellow" i]', '`bgcolor="yellow"`')]
        }),
        task({
          id: "marquee-size",
          title: "Жолдың өлшемі мен қайталануы",
          solution: '<marquee width="50%" height="40" loop="3">Үш рет</marquee>\n<marquee loop="infinite">Шексіз</marquee>',
          hint: "Екінші жолға тек `loop=\"infinite\"` жеткілікті.",
          covers: ["<marquee width>", "<marquee height>", "<marquee loop>"],
          checks: [has('marquee[width="50%"][height="40"]', "Ені 50%, биіктігі 40"), has('marquee[loop="3"]', '`loop="3"`'), has('marquee[loop="infinite" i]', '`loop="infinite"`')]
        }),
        task({
          id: "marquee-speed",
          title: "Сырғу жылдамдығы",
          solution: '<marquee scrollamount="20" scrolldelay="100">Жылдам жол</marquee>',
          hint: "Екі атрибуттың мәні де бүтін сан, өлшем бірлігі жазылмайды.",
          covers: ["<marquee scrollamount>", "<marquee scrolldelay>"],
          checks: [has('marquee[scrollamount="20"]', '`scrollamount="20"`'), has('marquee[scrolldelay="100"]', '`scrolldelay="100"`')]
        }),
        task({
          id: "marquee-align",
          title: "Сырғымалы жолды мәтінге туралау",
          solution: 'Мәтін <marquee align="top" width="200">жоғары</marquee>\nМәтін <marquee align="middle" width="200">ортада</marquee>\nМәтін <marquee align="bottom" width="200">төмен</marquee>',
          hint: 'Үлгі: `<marquee align="top">`.',
          covers: ['<marquee align="top">', '<marquee align="middle">', '<marquee align="bottom">'],
          checks: ["top", "middle", "bottom"].map((v) => has(`marquee[align="${v}" i]`, `\`align="${v}"\``))
        })
      ]
    },
    {
      title: "Арнайы символдар",
      tasks: [
        task({
          id: "entities",
          title: "Символдардың коды",
          files: "<p>5</p>\n<p>25</p>\n<p>Абай жолы</p>\n<p>JUZ40</p>",
          solution: "<p>&sect; 5</p>\n<p>25&deg;</p>\n<p>&laquo;Абай жолы&raquo;</p>\n<p>&quot;JUZ40&quot;</p>",
          hint: "Параграф `&sect;`, градус `&deg;`, « `&laquo;`, » `&raquo;`, \" `&quot;`.",
          covers: ["&sect;", "&deg;", "&quot;", "&laquo;", "&raquo;"],
          checks: [
            test("/&sect;?\\s*5/.test(src)", "`&sect;` 5 санының алдында"),
            test("/25\\s*&deg/.test(src)", "`&deg;` 25 санынан кейін"),
            test("/&laquo;?\\s*Абай жолы\\s*&raquo/.test(src)", "`&laquo;` мен `&raquo;` тырнақшалары"),
            test("/&quot;\\s*JUZ40\\s*&quot/.test(src)", "`&quot;` екі жағынан")
          ]
        }),
        task({
          id: "entities-tag",
          title: "Тегті мәтін қылып көрсету",
          files: "<b>JUZ40</b>",
          solution: "&lt;b&gt;JUZ40&lt;/b&gt;",
          hint: "Әр `<` орнына `&lt;`, әр `>` орнына `&gt;` жаз.",
          covers: ["&lt;", "&gt;"],
          checks: [test('norm(doc.body.textContent) === "<b>JUZ40</b>"', "Экранда `<b>JUZ40</b>` мәтін болып шықты"), test('!doc.querySelector("b")', "Нағыз `<b>` тегі қалмады")]
        })
      ]
    }
  ]
};
