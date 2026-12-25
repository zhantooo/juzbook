import { code, cssTask, has, htmlTask, style, test } from "@/lib/practice/dsl";
import type { PracticeTrack } from "@/lib/practice/types";

const P = "<p>Ғылым таппай мақтанба</p>";

/** Бір қасиетті бір блокқа қолданатын қысқа жаттығу */
const property = (
  id: string,
  title: string,
  intro: string,
  selector: string,
  html: string,
  rows: [string, string][],
  covers: string[],
  hint: string
) =>
  cssTask({
    id,
    title,
    text: intro,
    html,
    css: `${selector} {\n\n}`,
    solution: `${selector} {\n${rows.map(([name, value]) => `  ${name}: ${value};`).join("\n")}\n}`,
    hint,
    covers,
    checks: rows.map(([name, value]) => style(selector, name, value))
  });

export const cssTrack: PracticeTrack = {
  id: "css",
  title: "CSS",
  description: "Селекторлар, стильді қосу тәсілдері, фон, шегара, позициялау, қаріп және азатжол қасиеттері.",
  lang: "web",
  source: "CSS.pdf",
  sections: [
    {
      title: "Стильді қосу тәсілдері",
      tasks: [
        htmlTask({
          id: "inline",
          title: "Ішкі стиль: style атрибуты",
          text: "Ішкі стиль бір ғана элементке `style` атрибутымен беріледі және ең жоғары басымдыққа ие.\n\nБірінші азатжолдың өлшемі 120%, қарпі `monospace`, түсі `#cd66cc` болсын. Екіншісі өзгермесін.",
          files: "<p>Абзацқа ішкі CSS стильді қолдану</p>\n<p>Бұл қалыпты абзац</p>",
          solution: '<p style="font-size: 120%; font-family: monospace; color: #cd66cc">Абзацқа ішкі CSS стильді қолдану</p>\n<p>Бұл қалыпты абзац</p>',
          hint: "Қасиет пен мән қос нүктемен, қасиеттер нүктелі үтірмен бөлінеді.",
          covers: ["style атрибуты", "ішкі стиль"],
          checks: [
            has("p:first-of-type[style]", "Бірінші `<p>` тегінде `style` бар"),
            test('css("p", "color") === "rgb(205, 102, 204)"', "Түсі `#cd66cc`"),
            test('css("p", "font-family") === "monospace"', "Қарпі `monospace`"),
            test('/font-size\\s*:\\s*120%/i.test(doc.querySelector("p").getAttribute("style") || "")', "Өлшемі `120%`"),
            has("p:nth-of-type(2):not([style])", "Екінші абзац өзгермеді")
          ]
        }),
        htmlTask({
          id: "style-tag",
          title: "Құжат деңгейіндегі стиль",
          text: "Құжат деңгейіндегі стиль `<head>` ішіндегі `<style>` тегінде жазылып, бүкіл бетке әсер етеді.\n\n`<style>` қосып, `ul li` мәтінін 36px, жасыл, ал `ol li` мәтінін 20px, көк қыл.",
          files: "<html>\n<head>\n\n</head>\n<body>\n  <ul>\n    <li>Абай Құнанбайұлы\n      <ol>\n        <li>Қара сөздері</li>\n      </ol>\n    </li>\n  </ul>\n</body>\n</html>",
          solution: "<html>\n<head>\n  <style>\n    ul li {font-size: 36px; color: green;}\n    ol li {font-size: 20px; color: blue;}\n  </style>\n</head>\n<body>\n  <ul>\n    <li>Абай Құнанбайұлы\n      <ol>\n        <li>Қара сөздері</li>\n      </ol>\n    </li>\n  </ul>\n</body>\n</html>",
          hint: "`ol li` ережесін `ul li` ережесінен кейін жаз, сонда ішкі тізім соңғысын алады.",
          covers: ["<style>", "құжат деңгейіндегі стиль"],
          checks: [has("head > style", "`<style>` `<head>` ішінде"), style("ul > li", "font-size", "36px"), style("ul > li", "color", "green"), style("ol > li", "font-size", "20px"), style("ol > li", "color", "blue")]
        }),
        htmlTask({
          id: "link",
          title: "Сыртқы стиль: link",
          text: "Сыртқы стиль `.css` файлында сақталады, оны `<head>` ішіндегі `<link>` қосады. Бір файл бірнеше бетке ортақ болады.\n\n`style.css` дайын тұр. Оны бетке қос: `rel`, `type`, `href` атрибуттарының үшеуін де жаз.",
          files: { "index.html": "<html>\n<head>\n  <title>HTML-ге CSS жалғау</title>\n\n</head>\n<body>\n  <h1>Бірінші деңгейлі тақырып</h1>\n  <h2>Екінші деңгейлі тақырып</h2>\n</body>\n</html>", "style.css": "h1 { color: red; }\nh2 { color: green; }" },
          solution: { "index.html": '<html>\n<head>\n  <title>HTML-ге CSS жалғау</title>\n  <link rel="stylesheet" type="text/css" href="style.css">\n</head>\n<body>\n  <h1>Бірінші деңгейлі тақырып</h1>\n  <h2>Екінші деңгейлі тақырып</h2>\n</body>\n</html>', "style.css": "h1 { color: red; }\nh2 { color: green; }" },
          hint: '`<link rel="stylesheet" type="text/css" href="...">`.',
          covers: ["<link>", "<link rel>", "<link type>", "<link href>", "сыртқы стиль"],
          checks: [has('head > link[rel="stylesheet" i][type="text/css" i][href="style.css"]', "`<link>` толық жазылды"), style("h1", "color", "red", "Стиль бетке қолданылды")]
        }),
        htmlTask({
          id: "import",
          title: "Импортталған стиль",
          text: "Бір стиль ішінен екіншісін `@import` арқылы қосуға болады. Ол стильдің ең басында тұрады.\n\n`<style>` тегінің ішінде `colors.css` файлын импортта.",
          files: { "index.html": "<style>\n\n</style>\n<h1>Импортталған стиль</h1>", "colors.css": "h1 { color: purple; }" },
          solution: { "index.html": '<style>\n  @import url("colors.css");\n</style>\n<h1>Импортталған стиль</h1>', "colors.css": "h1 { color: purple; }" },
          hint: '`@import url("файл.css");`',
          covers: ["@import"],
          checks: [code("@import\\s+(url\\(\\s*)?[\"']?colors\\.css", "`@import` жазылды"), style("h1", "color", "purple", "Импортталған түс қолданылды")]
        }),
        htmlTask({
          id: "priority",
          title: "Стильдердің басымдығы",
          text: "Бір элементке бірнеше стиль қолданылса, ішкі стиль (`style` атрибуты) жеңеді.\n\n`<style>` ережесін өзгертпей, тек екінші азатжолды `style` атрибутымен қызыл қыл.",
          files: "<style>\n  p { color: blue; }\n</style>\n<p>Бірінші</p>\n<p>Екінші</p>",
          solution: '<style>\n  p { color: blue; }\n</style>\n<p>Бірінші</p>\n<p style="color: red">Екінші</p>',
          hint: "Екінші `<p>` тегіне `style` қос.",
          covers: ["стиль басымдығы"],
          checks: [style("p:nth-of-type(1)", "color", "blue", "Бірінші азатжол көк күйінде"), style("p:nth-of-type(2)", "color", "red", "Екінші азатжол қызыл"), code("p\\s*\\{\\s*color:\\s*blue", "`<style>` ережесі өзгермеді")]
        })
      ]
    },
    {
      title: "Селекторлар",
      tasks: [
        cssTask({
          id: "element",
          title: "Элемент бойынша селектор",
          text: "Ереже селектордан және `{ }` ішіндегі «қасиет: мән;» жұптарынан тұрады. Элемент селекторы — тегтің аты.\n\n`h1` тақырыбын қызыл түсті, 14px өлшемді қыл.",
          html: "<h1>JUZ40</h1>\n<p>Азатжол өзгермейді</p>",
          solution: "h1 {\n  color: red;\n  font-size: 14px;\n}",
          hint: "`h1 { color: red; font-size: 14px; }`",
          covers: ["элемент селекторы", "color"],
          checks: [style("h1", "color", "red"), style("h1", "font-size", "14px")]
        }),
        cssTask({
          id: "font-shorthand",
          title: "font қысқа жазуы",
          text: "`font` бірнеше қаріп қасиетін бір жолда береді: стилі, өлшемі, атауы.\n\nБарлық `p` мәтінін қалыпты (`normal`), 14pt, `Arial` қарпімен жаз.",
          html: P,
          solution: "p {\n  font: normal 14pt Arial;\n}",
          hint: "Реті: `font: стиль өлшем атауы;`.",
          covers: ["font"],
          checks: [code("font\\s*:\\s*normal\\s+14pt\\s+[\"']?Arial", "`font: normal 14pt Arial`"), style("p", "font-size", "14pt")]
        }),
        cssTask({
          id: "class",
          title: "Сынып бойынша селектор",
          text: "Сынып селекторы нүктемен жазылады: `.аты`. Бір сыныпты бірнеше элементке беруге болады.\n\n`.green` сыныбын жасыл, `.big_red` сыныбын 28px және қызыл қыл. `index.html` өзгермейді.",
          html: '<p>Қарапайым азатжол</p>\n<p class="green">Жасыл азатжол</p>\n<p class="big_red">Үлкен қызыл азатжол</p>',
          solution: ".green {\n  color: green;\n}\n.big_red {\n  font-size: 28px;\n  color: red;\n}",
          hint: "Нүктені ұмытпа: `.green { ... }`.",
          covers: ["сынып селекторы", "class атрибуты"],
          checks: [style(".green", "color", "green"), style(".big_red", "color", "red"), style(".big_red", "font-size", "28px"), test('css("p:not([class])", "color") === "rgb(0, 0, 0)"', "Қарапайым азатжол өзгермеді")]
        }),
        cssTask({
          id: "element-class",
          title: "Тег пен сынып бірге",
          text: "`p.blue` тек `blue` сыныбы бар `<p>` элементтерін таңдайды.\n\n`p.blue` селекторымен азатжолдарды көк қыл, ал сондай сыныбы бар `<h2>` қара қалпында қалсын.",
          html: '<h2 class="blue">Тақырып</h2>\n<p class="blue">Бірінші азатжол</p>\n<p class="blue">Екінші азатжол</p>',
          solution: "p.blue {\n  color: blue;\n}",
          hint: "Тег пен нүктенің арасында бос орын болмайды.",
          covers: ["p.class"],
          checks: [style("p.blue", "color", "blue"), test('css("h2", "color") === "rgb(0, 0, 0)"', "`<h2>` өзгермеді")]
        }),
        cssTask({
          id: "id",
          title: "Идентификатор бойынша селектор",
          text: "Идентификатор бетте бір-ақ рет кездеседі, селекторы `#` белгісімен жазылады.\n\nБарлық `p` қара болсын, тек `#pink` идентификаторы бар азатжол `maroon` түсті болсын.",
          html: '<p>Бірінші</p>\n<p id="pink">Идентификаторы бар азатжол</p>\n<p>Үшінші</p>',
          solution: "p {\n  color: black;\n}\np#pink {\n  color: maroon;\n}",
          hint: "`#pink` немесе `p#pink` деп жазуға болады.",
          covers: ["идентификатор селекторы"],
          checks: [style("#pink", "color", "maroon"), test('css("p:first-of-type", "color") === "rgb(0, 0, 0)"', "Қалған азатжолдар қара"), code("#pink\\s*\\{", "`#pink` селекторы қолданылды")]
        }),
        cssTask({
          id: "context",
          title: "Контекстік селектор",
          text: "Контекстік селектор бос орынмен жазылады: `p b` тек `<p>` ішіндегі `<b>` тегін таңдайды.\n\nТек азатжол ішіндегі `<b>` мәтіні `navy` түсті, `Times` қарпімен (қоры `serif`) шықсын.",
          html: "<div><b>div ішіндегі қою мәтін</b></div>\n<p><b>p ішіндегі қою мәтін</b></p>",
          solution: "p b {\n  font-family: Times, serif;\n  color: navy;\n}",
          hint: "Қаріптер үтірмен бөлінеді: `Times, serif`.",
          covers: ["контекстік селектор"],
          checks: [style("p b", "color", "navy"), style("p b", "font-family", "Times, serif"), test('css("div b", "color") === "rgb(0, 0, 0)"', "`<div>` ішіндегі `<b>` өзгермеді")]
        }),
        cssTask({
          id: "page-colors",
          title: "Беттің түстері",
          text: "Бірнеше ережені бірге жаз:\n\n`body` фоны (`background`) `aqua`, мәтіні көк\n\n`h1` қызыл, `h2` жасыл, `p` қара",
          html: "<h1>Бірінші тақырып</h1>\n<h2>Екінші тақырып</h2>\n<p>Азатжол</p>",
          solution: "body {\n  background: aqua;\n  color: blue;\n}\nh1 {\n  color: red;\n}\nh2 {\n  color: green;\n}\np {\n  color: black;\n}",
          hint: "Төрт бөлек ереже керек.",
          covers: ["background"],
          checks: [style("body", "background-color", "aqua"), style("body", "color", "blue"), style("h1", "color", "red"), style("h2", "color", "green"), style("p", "color", "black")]
        }),
        cssTask({
          id: "comment",
          title: "CSS түсініктемесі",
          text: "Түсініктеме `/*` мен `*/` арасына жазылады, браузер оны орындамайды.\n\n`color: red;` жолын түсініктемеге айналдыр, сонда мәтін көк болып қалады.",
          html: P,
          css: "p {\n  color: blue;\n  color: red;\n}",
          solution: "p {\n  color: blue;\n  /* color: red; */\n}",
          hint: "Жолды өшірме, екі жағынан `/*` және `*/` қой.",
          covers: ["/* */"],
          checks: [style("p", "color", "blue"), test("/\\/\\*[\\s\\S]*color:\\s*red;?[\\s\\S]*\\*\\//.test(files['style.css'])", "`color: red` түсініктеме ішінде")]
        }),
        htmlTask({
          id: "div-span",
          title: "div пен span",
          text: "`<div>` блок болып, жаңа жолдан басталады. `<span>` жолдың ішінде қалады, жеке сөзге стиль беруге ыңғайлы.\n\nСөйлемдегі `қызыл` сөзін `<span>` ішіне алып, қызыл қыл. Астына фоны `yellow` болатын `<div>` қос. Екеуіне де `style` атрибутын қолдан.",
          files: "<p>Мына сөз қызыл болады</p>\n",
          solution: '<p>Мына сөз <span style="color: red">қызыл</span> болады</p>\n<div style="background-color: yellow">Блок</div>',
          hint: '`<span style="color: red">қызыл</span>`.',
          covers: ["<div>", "<span>"],
          checks: [test('norm(doc.querySelector("p span")?.textContent || "") === "қызыл"', "«қызыл» сөзі `<span>` ішінде"), style("p span", "color", "red"), style("div", "background-color", "yellow")]
        })
      ]
    },
    {
      title: "Фон мен шегара",
      tasks: [
        cssTask({
          id: "background-color",
          title: "Фон түсі",
          text: "`background-color` элементті түспен толтырады, `transparent` түссіз фон береді.\n\n`.col` фонын `red`, ал `.clear` фонын `transparent` қыл.",
          html: '<div class="col">Қызыл фон</div>\n<div class="clear" bgcolor="yellow">Түссіз фон</div>\n<style>.clear { background-color: yellow; }</style>',
          css: ".col {\n\n}\ndiv.clear {\n\n}",
          solution: ".col {\n  background-color: red;\n}\ndiv.clear {\n  background-color: transparent;\n}",
          hint: "Екі ережеде де бір қасиет, мәні ғана бөлек.",
          covers: ["background-color", "transparent"],
          checks: [style(".col", "background-color", "red"), style(".clear", "background-color", "transparent")]
        }),
        cssTask({
          id: "background-image",
          title: "Фондық сурет",
          text: "`background-image` суретті фон қылады: `url(\"жол\")` суретке жол, `none` суретсіз.\n\n`.cat` блогына `img/picture.jpg` суретін қой, `.empty` блогында сурет болмасын.",
          html: '<style>.empty { background-image: linear-gradient(yellow, red); }</style>\n<div class="cat" style="height:160px">Суретті блок</div>\n<div class="empty">Суретсіз блок</div>',
          css: ".cat {\n\n}\ndiv.empty {\n\n}",
          solution: '.cat {\n  background-image: url("img/picture.jpg");\n}\ndiv.empty {\n  background-image: none;\n}',
          hint: 'Жол жақшаның ішіндегі тырнақшаға жазылады: `url("img/picture.jpg")`.',
          covers: ["background-image", "url()", "background-image: none"],
          checks: [code("background-image\\s*:\\s*url\\(\\s*[\"']?img/picture\\.jpg", "`url(\"img/picture.jpg\")`"), test('css(".cat", "background-image") !== "none"', "Сурет блокқа қойылды"), style(".empty", "background-image", "none")]
        }),
        cssTask({
          id: "border-style",
          title: "Шегара стильдері",
          text: "`border-style` мәндері: `solid` тұтас, `dashed` үзік сызық, `dotted` нүкте, `double` қос сызық.\n\nТөрт блокқа ретімен осы төрт стильді бер.",
          html: '<p class="a">solid</p>\n<p class="b">dashed</p>\n<p class="c">dotted</p>\n<p class="d">double</p>',
          css: ".a {\n\n}",
          solution: ".a {\n  border-style: solid;\n}\n.b {\n  border-style: dashed;\n}\n.c {\n  border-style: dotted;\n}\n.d {\n  border-style: double;\n}",
          hint: "Әр сыныпқа бөлек ереже жаз.",
          covers: ["border-style: solid", "border-style: dashed", "border-style: dotted", "border-style: double"],
          checks: [["a", "solid"], ["b", "dashed"], ["c", "dotted"], ["d", "double"]].map(([c, v]) => style(`.${c}`, "border-top-style", v, `\`.${c}\` шегарасы \`${v}\``))
        }),
        cssTask({
          id: "border-style-four",
          title: "Бір жолда төрт стиль",
          text: "`border-style` ішінде төрт мән жазсаң, олар жоғары, оң, төмен, сол жаққа кезекпен қолданылады.\n\n`.box` блогына бір қасиетпен `solid dotted dashed double` бер.",
          html: '<div class="box">Төрт түрлі шегара</div>',
          solution: ".box {\n  border-style: solid dotted dashed double;\n}",
          hint: "Мәндер бос орынмен бөлінеді, үтір қойылмайды.",
          covers: ["border-style (4 мән)"],
          checks: [["top", "solid"], ["right", "dotted"], ["bottom", "dashed"], ["left", "double"]].map(([s, v]) => style(".box", `border-${s}-style`, v))
        }),
        cssTask({
          id: "border-style-two",
          title: "Екі және үш мән",
          text: "Екі мән: бірінші жоғары мен төменге, екіншісі оң мен солға. Үш мән: жоғары, оң мен сол, төмен.\n\n`.two`: жоғары мен төмені `solid`, екі бүйірі `dotted`.\n\n`.three`: жоғарысы `solid`, екі бүйірі `dashed`, төмені `double`.\n\nЕкеуін де `border-style` қасиетінің қысқа түрімен жаз.",
          html: '<p class="two">Екі мән</p>\n<p class="three">Үш мән</p>',
          solution: ".two {\n  border-style: solid dotted;\n}\n.three {\n  border-style: solid dashed double;\n}",
          hint: "`.two` үшін екі сөз, `.three` үшін үш сөз жеткілікті.",
          covers: ["border-style (2 мән)", "border-style (3 мән)"],
          checks: [
            code("\\.two\\s*\\{[^}]*border-style\\s*:\\s*solid\\s+dotted\\s*[;}]", "`.two`: екі мән"),
            code("\\.three\\s*\\{[^}]*border-style\\s*:\\s*solid\\s+dashed\\s+double\\s*[;}]", "`.three`: үш мән")
          ]
        }),
        cssTask({
          id: "border-width-color",
          title: "Шегараның қалыңдығы мен түсі",
          text: "`border-width` қалыңдығы, `border-color` түсі. `border-style` болмаса, шегара көрінбейді.\n\n`.borl` блогына тұтас, 2px, қызыл шегара бер. Үш бөлек қасиет қолдан.",
          html: '<div class="borl">Қызыл шегара</div>',
          solution: ".borl {\n  border-style: solid;\n  border-width: 2px;\n  border-color: red;\n}",
          hint: "Үш жол: стиль, ені, түсі.",
          covers: ["border-width", "border-color"],
          checks: [code("border-width\\s*:\\s*2px", "`border-width: 2px`"), code("border-color\\s*:\\s*red", "`border-color: red`"), style(".borl", "border-top-style", "solid", "`border-style: solid`")]
        }),
        cssTask({
          id: "border-shorthand",
          title: "border қысқа жазуы",
          text: "`border` қалыңдықты, стильді, түсті бір жолға біріктіреді.\n\n`.bor3` блогына 2px, тұтас, көк шегараны бір қасиетпен бер.",
          html: '<div class="bor3">Қысқа жазу</div>',
          solution: ".bor3 {\n  border: 2px solid blue;\n}",
          hint: "`border: ені стилі түсі;`",
          covers: ["border"],
          checks: [code("border\\s*:\\s*[^;}]*2px", "`border` қасиеті қолданылды"), test('css(".bor3", "border-left-width") === "2px"', "Қалыңдығы 2px"), test('css(".bor3", "border-left-style") === "solid" && css(".bor3", "border-left-color") === "rgb(0, 0, 255)"', "Тұтас әрі көк")]
        }),
        cssTask({
          id: "border-sides",
          title: "Әр жақтың шегарасы",
          text: "Әр жақтың өз қасиеті бар: `border-top`, `border-right`, `border-bottom`, `border-left`.\n\n`.box` блогының жоғарысы 1px қызыл, оң жағы 2px жасыл, төмені 3px көк, сол жағы 4px қара болсын. Бәрі `solid`.",
          html: '<div class="box">Төрт жақ</div>',
          solution: ".box {\n  border-top: 1px solid red;\n  border-right: 2px solid green;\n  border-bottom: 3px solid blue;\n  border-left: 4px solid black;\n}",
          hint: "Төрт қасиет, әрқайсысында ені, стилі, түсі.",
          covers: ["border-top", "border-right", "border-bottom", "border-left"],
          checks: [["top", "1px", "255, 0, 0"], ["right", "2px", "0, 128, 0"], ["bottom", "3px", "0, 0, 255"], ["left", "4px", "0, 0, 0"]].map(([s, w, c]) =>
            test(`css(".box", "border-${s}-width") === "${w}" && css(".box", "border-${s}-color") === "rgb(${c})"`, `\`border-${s}\` дұрыс`)
          )
        }),
        cssTask({
          id: "border-side-style",
          title: "Тек екі бүйір",
          text: "`border-left-style` пен `border-right-style` екі бүйірдің ғана стилін береді.\n\n`.bor3` блогының тек сол және оң жағында 2px тұтас сызық болсын.",
          html: '<p class="bor3">Екі бүйірі ғана</p>',
          solution: ".bor3 {\n  border-left-style: solid;\n  border-right-style: solid;\n  border-width: 2px;\n}",
          hint: "Стилі жоқ жақ сызылмайды, сондықтан енін бәріне бірдей бере бер.",
          covers: ["border-left-style", "border-right-style"],
          checks: [style(".bor3", "border-left-style", "solid"), style(".bor3", "border-right-style", "solid"), style(".bor3", "border-top-style", "none", "Жоғарғы шегара жоқ"), test('css(".bor3", "border-left-width") === "2px"', "Қалыңдығы 2px")]
        })
      ]
    },
    {
      title: "Позициялау",
      tasks: [
        cssTask({
          id: "position-static",
          title: "static пен relative",
          text: "`static` қалыпты орналасу. `relative` элементті өзінің қалыпты орнына қатысты жылжытады.\n\n`.a` блогына `static` бер. `.b` блогын `relative` қылып, жоғарыдан (`top`) 20px, сол жақтан (`left`) 30px жылжыт.",
          html: '<p class="a">static</p>\n<p class="b">relative</p>',
          solution: ".a {\n  position: static;\n}\n.b {\n  position: relative;\n  top: 20px;\n  left: 30px;\n}",
          hint: "`top` пен `left` `static` элементке әсер етпейді.",
          covers: ["position: static", "position: relative"],
          checks: [code("\\.a\\s*\\{[^}]*position\\s*:\\s*static", "`.a`: `position: static`"), style(".b", "position", "relative"), test('css(".b", "top") === "20px" && css(".b", "left") === "30px"', "20px төмен, 30px оңға жылжыды")]
        }),
        cssTask({
          id: "position-absolute",
          title: "absolute",
          text: "`absolute` элементті беттің нақты нүктесіне қояды.\n\n`.box` блогын жоғарыдан 50px, сол жақтан 100px орынға қой.",
          html: '<p>Кәдімгі мәтін</p>\n<div class="box" style="background: yellow">absolute</div>',
          solution: ".box {\n  position: absolute;\n  top: 50px;\n  left: 100px;\n}",
          hint: "Үш қасиет: `position`, `top`, `left`.",
          covers: ["position: absolute"],
          checks: [style(".box", "position", "absolute"), test('$(".box").getBoundingClientRect().top === 50 && $(".box").getBoundingClientRect().left === 100', "Орны: 50px, 100px")]
        }),
        cssTask({
          id: "position-fixed",
          title: "fixed",
          text: "`fixed` элемент бетті айналдырғанда да орнында тұрады.\n\n`.menu` блогын терезенің жоғарғы сол бұрышына (`top: 0`, `left: 0`) бекіт. Нәтижеде бетті төмен айналдырып көр.",
          html: `<div class="menu" style="background: yellow">Мәзір</div>\n${"<p>Ұзын мәтін</p>\n".repeat(20)}`,
          solution: ".menu {\n  position: fixed;\n  top: 0;\n  left: 0;\n}",
          hint: "`position: fixed;`",
          covers: ["position: fixed"],
          checks: [style(".menu", "position", "fixed"), test('css(".menu", "top") === "0px" && css(".menu", "left") === "0px"', "Жоғарғы сол бұрышта")]
        })
      ]
    },
    {
      title: "Қаріп қасиеттері",
      tasks: [
        property("font-family", "Қаріп атауы", "`font-family` қаріпті немесе қаріп тобын береді.\n\n`p` мәтіні `Arial`, ол болмаса `Verdana`, ол да болмаса `sans-serif` қарпімен шықсын.", "p", P, [["font-family", "Arial, Verdana, sans-serif"]], ["font-family"], "Үш атауды үтірмен бөліп жаз."),
        cssTask({
          id: "font-weight",
          title: "Қаріп қалыңдығы",
          text: "`font-weight` мәндері: `lighter` жеңіл, `bold` жартылай қалың, `bolder` қалыңырақ.\n\nҮш азатжолға ретімен осы мәндерді бер.",
          html: '<p class="a">lighter</p>\n<p class="b">bold</p>\n<p class="c">bolder</p>',
          solution: ".a {\n  font-weight: lighter;\n}\n.b {\n  font-weight: bold;\n}\n.c {\n  font-weight: bolder;\n}",
          hint: "Үш ереже: `.a`, `.b`, `.c`.",
          covers: ["font-weight: lighter", "font-weight: bold", "font-weight: bolder"],
          checks: [["a", "lighter"], ["b", "bold"], ["c", "bolder"]].map(([c, v]) => code(`\\.${c}\\s*\\{[^}]*font-weight\\s*:\\s*${v}\\s*[;}]`, `\`.${c}\`: \`${v}\``))
        }),
        cssTask({
          id: "font-size-units",
          title: "Өлшем: пиксель, пайыз, тармақ",
          text: "`font-size` пиксельмен (`px`), пайызбен (`%`), тармақпен (`pt`) беріледі.\n\n`.a` 24px, `.b` 150%, `.c` 12pt болсын.",
          html: '<p class="a">24px</p>\n<p class="b">150%</p>\n<p class="c">12pt</p>',
          solution: ".a {\n  font-size: 24px;\n}\n.b {\n  font-size: 150%;\n}\n.c {\n  font-size: 12pt;\n}",
          hint: "Сан мен бірліктің арасында бос орын болмайды.",
          covers: ["font-size: px", "font-size: %", "font-size: pt"],
          checks: [["a", "24px"], ["b", "150%"], ["c", "12pt"]].map(([c, v]) => code(`\\.${c}\\s*\\{[^}]*font-size\\s*:\\s*${v}`, `\`.${c}\`: \`${v}\``))
        }),
        cssTask({
          id: "font-size-words",
          title: "Өлшем: сөзбен",
          text: "Өлшемді сөзбен де беруге болады: `smaller`, `small`, `medium`, `large`, `larger`.\n\nБес азатжолға (`.a`–`.e`) осы мәндерді ретімен бер.",
          html: '<p class="a">smaller</p>\n<p class="b">small</p>\n<p class="c">medium</p>\n<p class="d">large</p>\n<p class="e">larger</p>',
          solution: ["smaller", "small", "medium", "large", "larger"].map((v, i) => `.${"abcde"[i]} {\n  font-size: ${v};\n}`).join("\n"),
          hint: "Бес ереже керек, алғашқысы `.a { font-size: smaller; }`.",
          covers: ["font-size: smaller", "font-size: small", "font-size: medium", "font-size: large", "font-size: larger"],
          checks: ["smaller", "small", "medium", "large", "larger"].map((v, i) => code(`\\.${"abcde"[i]}\\s*\\{[^}]*font-size\\s*:\\s*${v}\\s*[;}]`, `\`.${"abcde"[i]}\`: \`${v}\``))
        }),
        cssTask({
          id: "font-variant",
          title: "Капитель",
          text: "`font-variant: small-caps` кіші әріптерді кішірейтілген бас әріппен жазады, `normal` қарапайым түрі.\n\n`.a` капитель, `.b` қарапайым болсын.",
          html: '<style>.b { font-variant: small-caps; }</style>\n<p class="a">Абай жолы</p>\n<p class="b">Абай жолы</p>',
          css: ".a {\n\n}\np.b {\n\n}",
          solution: ".a {\n  font-variant: small-caps;\n}\np.b {\n  font-variant: normal;\n}",
          hint: "Мәні: `small-caps`.",
          covers: ["font-variant"],
          checks: [test('css(".a", "font-variant-caps") === "small-caps"', "`.a`: `small-caps`"), test('css(".b", "font-variant-caps") === "normal"', "`.b`: `normal`")]
        }),
        cssTask({
          id: "font-style",
          title: "Курсив",
          text: "`font-style: italic` курсив, `normal` өзгеріссіз.\n\n`p` мәтінін курсив қыл, ал `<i>` ішіндегі мәтінді керісінше қалыпты қыл.",
          html: "<p>Бұл курсив</p>\n<i>Бұл қалыпты</i>",
          solution: "p {\n  font-style: italic;\n}\ni {\n  font-style: normal;\n}",
          hint: "`<i>` тегінің әдепкі стилін `normal` басып кетеді.",
          covers: ["font-style: italic", "font-style: normal"],
          checks: [style("p", "font-style", "italic"), style("i", "font-style", "normal")]
        })
      ]
    },
    {
      title: "Азатжол қасиеттері",
      tasks: [
        cssTask({
          id: "text-decoration",
          title: "Сызықпен безендіру",
          text: "`text-decoration` мәндері: `none` жоқ, `overline` үстін сызу, `underline` астын сызу, `line-through` сызып тастау.\n\n`.a` үсті, `.b` асты, `.c` сызылған болсын. Сілтеменің (`a`) астындағы сызықты алып таста.",
          html: '<p class="a">overline</p>\n<p class="b">underline</p>\n<p class="c">line-through</p>\n<a href="#">Сызықсыз сілтеме</a>',
          solution: ".a {\n  text-decoration: overline;\n}\n.b {\n  text-decoration: underline;\n}\n.c {\n  text-decoration: line-through;\n}\na {\n  text-decoration: none;\n}",
          hint: "Сілтемеге тег селекторы керек: `a { ... }`, нүктесіз.",
          covers: ["text-decoration: none", "text-decoration: overline", "text-decoration: underline", "text-decoration: line-through"],
          checks: [[".a", "overline"], [".b", "underline"], [".c", "line-through"], ["a", "none"]].map(([s, v]) => style(s, "text-decoration-line", v, `\`${s}\`: \`${v}\``))
        }),
        cssTask({
          id: "text-align",
          title: "Туралау",
          text: "`text-align` мәндері: `left`, `right`, `center`, `justify`.\n\n`.a`, `.b`, `.c`, `.d` азатжолдарына осы ретпен бер.",
          html: '<p class="a">Сол</p>\n<p class="b">Оң</p>\n<p class="c">Орта</p>\n<p class="d">Екі шеті бойынша тураланатын ұзын мәтін екі жолға түскенде ғана айырмасы көрінеді, сондықтан ол ұзынырақ болуы керек.</p>',
          solution: ".a {\n  text-align: left;\n}\n.b {\n  text-align: right;\n}\n.c {\n  text-align: center;\n}\n.d {\n  text-align: justify;\n}",
          hint: "Төрт ереже керек.",
          covers: ["text-align: left", "text-align: right", "text-align: center", "text-align: justify"],
          checks: [[".a", "left"], [".b", "right"], [".c", "center"], [".d", "justify"]].map(([s, v]) => style(s, "text-align", v, `\`${s}\`: \`${v}\``))
        }),
        property("text-indent", "Бірінші жолдың шегінісі", "`text-indent` азатжолдың бірінші жолын ғана шегіндіреді.\n\n`p` азатжолына 40px шегініс бер.", "p", P, [["text-indent", "40px"]], ["text-indent"], "Мәні пиксельмен жазылады."),
        cssTask({
          id: "text-transform",
          title: "Әріп түрін өзгерту",
          text: "`text-transform` мәндері: `capitalize` әр сөздің бас әрпі, `uppercase` бәрі бас әріп, `lowercase` бәрі кіші, `none` өзгеріссіз.\n\n`.a`, `.b`, `.c`, `.d` азатжолдарына осы ретпен бер.",
          html: '<p class="a">абай жолы</p>\n<p class="b">абай жолы</p>\n<p class="c">АБАЙ ЖОЛЫ</p>\n<p class="d">Абай Жолы</p>',
          solution: ".a {\n  text-transform: capitalize;\n}\n.b {\n  text-transform: uppercase;\n}\n.c {\n  text-transform: lowercase;\n}\n.d {\n  text-transform: none;\n}",
          hint: "HTML мәтіні өзгермейді, тек көрінісі өзгереді.",
          covers: ["text-transform: capitalize", "text-transform: uppercase", "text-transform: lowercase", "text-transform: none"],
          checks: [["a", "capitalize"], ["b", "uppercase"], ["c", "lowercase"], ["d", "none"]].map(([c, v]) => code(`\\.${c}\\s*\\{[^}]*text-transform\\s*:\\s*${v}`, `\`.${c}\`: \`${v}\``))
        })
      ]
    }
  ]
};
