import { code, has, htmlTask as task, test, text } from "@/lib/practice/dsl";
import type { PracticeTrack } from "@/lib/practice/types";

type EventDraft = {
  id: string;
  name: string;
  title: string;
  when: string;
  task: string;
  files: string;
  solution: string;
  selector: string;
  event: string;
  before?: string;
  expected: string;
  label: string;
};

/** Оқиға кестесінің әр жолына бір жаттығу: тексеру оқиғаны шынымен тудырады */
const eventTask = (draft: EventDraft) =>
  task({
    id: draft.id,
    title: draft.title,
    text: `\`${draft.name}\`: ${draft.when}\n\n${draft.task}`,
    files: draft.files,
    solution: draft.solution,
    hint: `Тегке \`${draft.name.toLowerCase()}="..."\` атрибутын қос. Қос тырнақшаның ішіндегі мәтінге апостроф қолдан.`,
    covers: [draft.name],
    checks: [
      has(`[${draft.name.toLowerCase()}]`, `\`${draft.name.toLowerCase()}\` атрибуты жазылды`),
      test(`(() => { ${draft.before ?? ""} fire("${draft.selector}", "${draft.event}"); return ${draft.expected}; })()`, draft.label)
    ]
  });

export const javascriptTrack: PracticeTrack = {
  id: "javascript",
  title: "JavaScript",
  description: "Скриптті бетке қосу, document.write, alert, prompt, confirm, функция және он төрт оқиға өңдегіш.",
  lang: "web",
  source: "JavaScript.pdf",
  sections: [
    {
      title: "Скриптті орналастыру",
      tasks: [
        task({
          id: "script-body",
          title: "Ішкі скрипт",
          text: "Скрипт `<script type=\"text/javascript\">` тегінің ішіне жазылады. `document.write()` бетке мәтін шығарады.\n\n`<body>` ішінде `Бұл Javascript мәтіні` сөзін скриптпен шығар.",
          files: "<html>\n<body>\n\n<br>Бұл қалыпты HTML құжат\n</body>\n</html>",
          solution: '<html>\n<body>\n<script type="text/javascript">\n  document.write("Бұл Javascript мәтіні");\n</script>\n<br>Бұл қалыпты HTML құжат\n</body>\n</html>',
          hint: "Мәтін тырнақшада тұрады, команда нүктелі үтірмен аяқталады.",
          covers: ["<script>", "<script type>", "document.write()"],
          checks: [has('body script[type="text/javascript" i]', '`<script type="text/javascript">` бар'), test('Array.from(document.body.childNodes).some((node) => node.nodeType === 3 && norm(node.data) === "Бұл Javascript мәтіні")', "Мәтін бетке скриптпен шықты"), code("document\\.write\\(", "`document.write()` қолданылды")]
        }),
        task({
          id: "script-head",
          title: "Скрипт head ішінде",
          text: "Скриптті `<head>` ішіне де қоюға болады. Онда ол бет көрінгенге дейін орындалады.\n\n`<head>` ішіне `Hello, World!` хабарламасын шығаратын `alert()` жаз.",
          files: "<html>\n<head>\n  <title>Hello</title>\n\n</head>\n<body>\n</body>\n</html>",
          solution: "<html>\n<head>\n  <title>Hello</title>\n  <script>\n    alert('Hello, World!');\n  </script>\n</head>\n<body>\n</body>\n</html>",
          hint: "`type` жазу міндетті емес, JavaScript әдепкі тіл.",
          covers: ["<head> ішіндегі скрипт", "alert()"],
          checks: [has("head > script", "Скрипт `<head>` ішінде"), test('alerts[0] === "Hello, World!"', "Терезеде «Hello, World!» шықты")]
        }),
        task({
          id: "script-src",
          title: "Сыртқы скрипт",
          text: "Скриптті `.js` файлына бөліп, `src` атрибутымен қосады.\n\n`myscript.js` файлында `document.write(\"Бұл JavaScript!\");` жаз да, оны `index.html` бетіне қос.",
          files: { "index.html": "<html>\n<head>\n\n</head>\n<body>\n</body>\n</html>", "myscript.js": "" },
          solution: { "index.html": '<html>\n<head>\n  <script src="myscript.js"></script>\n</head>\n<body>\n</body>\n</html>', "myscript.js": 'document.write("Бұл JavaScript!");' },
          hint: "Екі файлды да толтыр. `.js` файлының ішінде `<script>` тегі жазылмайды.",
          covers: ["<script src>", ".js файлы"],
          checks: [has('head > script[src="myscript.js"]', '`<script src="myscript.js">` бар'), test('!/<script/i.test(files["myscript.js"])', "`.js` файлында тег жоқ"), test('norm(document.body.textContent).includes("Бұл JavaScript!")', "Скрипт орындалды")]
        }),
        task({
          id: "script-language",
          title: "language атрибуты мен ескі браузер",
          text: "`language` атрибутын кейін `type` алмастырды. Ескі браузер кодты мәтін қылып шығармауы үшін скрипт `<!--` және `// -->` арасына алынатын.\n\n`language=\"javascript\"` атрибуты бар скрипт жаз, ішіндегі кодты осы белгілермен қорша. Код `Сәлем` сөзін `document.write()` арқылы шығарсын.",
          solution: '<script language="javascript">\n<!--\n  document.write("Сәлем");\n// -->\n</script>',
          hint: "`<!--` скрипттің бірінші жолы, `// -->` соңғы жолы.",
          covers: ["<script language>", "<!-- // -->"],
          checks: [has('script[language="javascript" i]', '`language="javascript"`'), test("/<script[^>]*>\\s*<!--[\\s\\S]*\\/\\/\\s*-->\\s*<\\/script>/i.test(src)", "Код `<!--` мен `// -->` арасында"), test('norm(document.body.textContent).includes("Сәлем")', "«Сәлем» бетке шықты")]
        }),
        task({
          id: "noscript",
          title: "noscript",
          text: "Браузер JavaScript-ті қолдамаса, `<noscript>` ішіндегі мәтін көрінеді.\n\n`<noscript>` ішіне ортаға тураланған азатжол жаз: `Сіздің браузер JavaScript-ті қолдамайды`.\n\nСенің браузерің қолдайды, сондықтан нәтижеде мәтін көрінбейді.",
          files: "<html>\n<body>\n\n</body>\n</html>",
          solution: '<html>\n<body>\n<noscript>\n  <p align="center">Сіздің браузер JavaScript-ті қолдамайды</p>\n</noscript>\n</body>\n</html>',
          hint: "`<p align=\"center\">` тегі `<noscript>` ішінде тұрады.",
          covers: ["<noscript>"],
          checks: [text('noscript p[align="center" i]', "Сіздің браузер JavaScript-ті қолдамайды", "Мәтін `<noscript>` ішіндегі `<p>` тегінде")]
        })
      ]
    },
    {
      title: "Функциялар",
      tasks: [
        task({
          id: "writeln",
          title: "document.writeln()",
          text: "`document.writeln()` мәтіннен кейін жаңа жолға көшіреді. Ол `<pre>` тегінің ішінде көрінеді.\n\n`<pre>` ішіндегі скриптпен `Алматы`, `Астана` сөздерін екі `writeln()` арқылы екі жолға шығар.",
          files: "<pre>\n<script>\n\n</script>\n</pre>",
          solution: '<pre>\n<script>\n  document.writeln("Алматы");\n  document.writeln("Астана");\n</script>\n</pre>',
          hint: "`write()` қолдансаң, екеуі бір жолда қалады.",
          covers: ["document.writeln()"],
          checks: [test('/Алматы\\r?\\n\\s*Астана/.test($("pre").innerText)', "Екі сөз екі жолда"), code("writeln\\([\\s\\S]*writeln\\(", "Екі `writeln()` бар")]
        }),
        task({
          id: "write-html",
          title: "Скриптпен тег шығару",
          text: "`document.write()` ішіне HTML тегін де жазуға болады.\n\nСкриптпен `JUZ40` деген `<h1>` тақырып пен `<b>` ішіндегі `қою мәтін` шығар.",
          files: "<script>\n\n</script>",
          solution: '<script>\n  document.write("<h1>JUZ40</h1>");\n  document.write("<b>қою мәтін</b>");\n</script>',
          hint: 'Тегті тырнақша ішіне жаз: `document.write("<h1>JUZ40</h1>");`.',
          covers: ["document.write() ішіндегі тег"],
          checks: [test('norm($("h1")?.textContent || "") === "JUZ40"', "Бетте `<h1>` пайда болды"), test('norm($("b")?.textContent || "") === "қою мәтін"', "Бетте `<b>` пайда болды"), test('!doc.querySelector("h1, b")', "Тегтер HTML-де емес, скриптте жазылды")]
        }),
        task({
          id: "prompt",
          title: "prompt()",
          text: "`result = prompt(title, default)` енгізу өрісі бар терезе ашады. OK басылса, енгізілген мәтін, Cancel басылса `null` қайтады.\n\nПайдаланушыдан `Сіздің есіміңіз кім?` деп сұра, әдепкі мәні `Оқушы` болсын. Жауабын `Сәлем, ` сөзінен кейін бетке шығар.",
          files: "<script>\n\n</script>",
          solution: '<script>\n  var result = prompt("Сіздің есіміңіз кім?", "Оқушы");\n  document.write("Сәлем, " + result);\n</script>',
          hint: "Нәтижені айнымалыға сақта, кейін `+` арқылы біріктір.",
          covers: ["prompt()"],
          answers: { prompt: "Аружан" },
          checks: [test('prompts.length === 1 && prompts[0][0] === "Сіздің есіміңіз кім?"', "Сұрақ дұрыс қойылды"), test('prompts[0][1] === "Оқушы"', "Әдепкі мәні «Оқушы»"), test('norm(document.body.textContent).includes("Сәлем, Аружан")', "Енгізілген есім бетке шықты")]
        }),
        task({
          id: "prompt-null",
          title: "prompt() және null",
          text: "Пайдаланушы Cancel немесе Esc басса, `prompt()` `null` қайтарады.\n\n`Қалаңыз?` деп сұра. Жауап `null` болса, `Енгізу тоқтатылды` деп, әйтпесе қаланың атын бетке шығар.",
          files: "<script>\n\n</script>",
          solution: '<script>\n  var city = prompt("Қалаңыз?");\n  if (city === null) {\n    document.write("Енгізу тоқтатылды");\n  } else {\n    document.write(city);\n  }\n</script>',
          hint: "`if (city === null) { ... } else { ... }`. Іске қосқанда Cancel басып көр.",
          covers: ["null"],
          answers: { prompt: null },
          checks: [test('norm(document.body.textContent).includes("Енгізу тоқтатылды")', "Cancel басылғанда хабарлама шықты"), code("null", "`null` тексерілді")]
        }),
        task({
          id: "confirm",
          title: "confirm()",
          text: "`confirm(question)` OK мен Cancel батырмасы бар терезе ашады. OK `true`, Cancel `false` қайтарады.\n\n`Сіз IT маманы болғыңыз келе ме?` деп сұрап, қайтқан мәнді бетке `document.write()` арқылы шығар.",
          files: "<script>\n\n</script>",
          solution: '<script>\n  var result = confirm("Сіз IT маманы болғыңыз келе ме?");\n  document.write(result);\n</script>',
          hint: "`var result = confirm(\"...\");`",
          covers: ["confirm()"],
          answers: { confirm: false },
          checks: [test('confirms[0] === "Сіз IT маманы болғыңыз келе ме?"', "Сұрақ дұрыс қойылды"), test('norm(document.body.textContent).includes("false")', "Cancel басылғанда бетке `false` шықты")]
        }),
        task({
          id: "confirm-link",
          title: "Жоюды растау",
          text: "Тегтің ішіндегі `onclick=\"return confirm(...)\"` сілтеменің ашылуын растатады: Cancel басылса, сілтеме ашылмайды.\n\n`Жою` сілтемесіне `Сіз сенімдісіз бе?` сұрағын қос.",
          files: '<a href="delete.php">Жою</a>',
          solution: "<a href=\"delete.php\" onclick=\"return confirm('Сіз сенімдісіз бе?');\">Жою</a>",
          hint: "`return` сөзі болмаса, Cancel сілтемені тоқтатпайды.",
          covers: ["return confirm()"],
          answers: { confirm: false },
          checks: [test('(() => { const open = fire("a", "click"); return confirms[0] === "Сіз сенімдісіз бе?" && open === false; })()', "Cancel сілтемені тоқтатады"), has('a[href="delete.php"][onclick]', "`href` сақталды")]
        }),
        task({
          id: "button",
          title: "Батырма жасау",
          text: "Батырма `<input type=\"button\">` арқылы жасалады: `value` жазуы, `name` аты.\n\nЖазуы `жай батырма`, аты `simple_butt` болатын батырма жаз. Басқанда `Сіз батырманы бастыңыз` хабарламасы шықсын.",
          solution: "<input type=\"button\" value=\"жай батырма\" name=\"simple_butt\" onclick=\"alert('Сіз батырманы бастыңыз');\">",
          hint: "`alert()` қос тырнақшада, ал оның ішіндегі мәтін апострофта тұрады.",
          covers: ['<input type="button">'],
          checks: [has('input[type="button" i][name="simple_butt"][value="жай батырма"]', "Батырманың жазуы мен аты дұрыс"), test('(() => { fire("input", "click"); return alerts[0] === "Сіз батырманы бастыңыз"; })()', "Басқанда хабарлама шығады")]
        }),
        task({
          id: "function",
          title: "Өз функцияңды жазу",
          text: "Кодты бөлек функцияға шығаруға болады: `function аты(параметр) { ... }`.\n\n`bring_alert(txt)` функциясын жаз, ол берілген мәтінді `alert()` арқылы шығарсын. Екі батырма оны `Бірінші` және `Екінші` мәтінімен шақырсын.",
          solution: "<script language=\"javascript\">\n  function bring_alert(txt) {\n    alert(txt);\n  }\n</script>\n<input type=\"button\" value=\"1\" onclick=\"bring_alert('Бірінші');\">\n<input type=\"button\" value=\"2\" onclick=\"bring_alert('Екінші');\">",
          hint: "Функция ішінде `alert(txt);`, батырмада `onclick=\"bring_alert('Бірінші');\"`.",
          covers: ["function"],
          checks: [code("function\\s+bring_alert\\s*\\(\\s*\\w+\\s*\\)", "`bring_alert` функциясы параметрмен жазылды"), test('(() => { $$("input, button").forEach((b) => fire(b, "click")); return alerts.join() === "Бірінші,Екінші"; })()', "Екі батырма екі мәтін шығарады")]
        })
      ]
    },
    {
      title: "Оқиға өңдегіштер",
      tasks: [
        eventTask({ id: "onload", name: "OnLoad", title: "Бет ашылғанда", when: "браузер HTML құжатын ашып болды.", task: "Бет ашылып болғанда `Бет дайын` хабарламасы шықсын.", files: "<body>\n  <h1>Сәлем</h1>\n</body>", solution: "<body onload=\"alert('Бет дайын')\">\n  <h1>Сәлем</h1>\n</body>", selector: "body", event: "noop", expected: 'alerts[0] === "Бет дайын"', label: "Бет ашылғанда хабарлама шықты" }),
        eventTask({ id: "onclick", name: "OnClick", title: "Бір шерту", when: "пайдаланушы элементті бір рет шертті.", task: "Азатжолды басқанда оның мәтін түсі қызыл болсын. Элементтің өзін `this` дейді: `this.style.color = 'red'`.", files: "<p>Мені бас</p>", solution: "<p onclick=\"this.style.color = 'red'\">Мені бас</p>", selector: "p", event: "click", expected: 'css("p", "color") === "rgb(255, 0, 0)"', label: "Басқанда түсі қызарады" }),
        eventTask({ id: "ondblclick", name: "OnDblClick", title: "Екі рет шерту", when: "пайдаланушы элементті екі рет шертті.", task: "Батырманы екі рет шерткенде `Екі рет` хабарламасы шықсын.", files: '<input type="button" value="Екі рет бас">', solution: "<input type=\"button\" value=\"Екі рет бас\" ondblclick=\"alert('Екі рет')\">", selector: "input", event: "dblclick", expected: 'alerts[0] === "Екі рет"', label: "Екі рет шерткенде хабарлама шығады" }),
        eventTask({ id: "onmousedown", name: "OnMouseDown", title: "Тінтуір батырмасы басылды", when: "пайдаланушы элементтің үстінде тінтуір батырмасын басты.", task: "Блоктың үстінде батырма басылғанда оның фоны сары болсын: `this.style.backgroundColor = 'yellow'`.", files: "<div>Осы жерде бас</div>", solution: "<div onmousedown=\"this.style.backgroundColor = 'yellow'\">Осы жерде бас</div>", selector: "div", event: "mousedown", expected: 'css("div", "background-color") === "rgb(255, 255, 0)"', label: "Басылғанда фоны сарғаяды" }),
        eventTask({ id: "onmouseover", name: "OnMouseOver", title: "Меңзер элементтің үстінде", when: "пайдаланушы тінтуірді элементтің үстіне апарды.", task: "Меңзер апарылғанда мәтін `Сәлем!` болып өзгерсін: `this.innerHTML = 'Сәлем!'`.", files: "<h2>Меңзерді апар</h2>", solution: "<h2 onmouseover=\"this.innerHTML = 'Сәлем!'\">Меңзерді апар</h2>", selector: "h2", event: "mouseover", expected: '$("h2").textContent === "Сәлем!"', label: "Меңзер апарылғанда мәтін өзгереді" }),
        eventTask({ id: "onmouseout", name: "OnMouseOut", title: "Меңзер кетті", when: "пайдаланушы тінтуірді элементтен алып кетті.", task: "Меңзер кеткенде мәтін `Сау бол!` болсын. `onmouseover` дайын тұр.", files: "<h2 onmouseover=\"this.innerHTML = 'Сәлем!'\">Меңзерді апар</h2>", solution: "<h2 onmouseover=\"this.innerHTML = 'Сәлем!'\" onmouseout=\"this.innerHTML = 'Сау бол!'\">Меңзерді апар</h2>", selector: "h2", event: "mouseout", expected: '$("h2").textContent === "Сау бол!"', label: "Меңзер кеткенде мәтін өзгереді" }),
        eventTask({ id: "onfocus", name: "OnFocus", title: "Фокус алды", when: "элемент енгізу фокусын алды, яғни өріске меңзер қойылды.", task: "Өріс фокус алғанда оның фоны `aqua` болсын.", files: '<input type="text">', solution: "<input type=\"text\" onfocus=\"this.style.backgroundColor = 'aqua'\">", selector: "input", event: "focus", expected: 'css("input", "background-color") === "rgb(0, 255, 255)"', label: "Фокус алғанда фоны өзгереді" }),
        eventTask({ id: "onblur", name: "OnBlur", title: "Фокус кетті", when: "элемент енгізу фокусын жоғалтты.", task: "Өрістен шыққанда ол бос болса, `Өрісті толтырыңыз` хабарламасы шықсын: `if (this.value == '') alert(...)`.", files: '<input type="text">', solution: "<input type=\"text\" onblur=\"if (this.value == '') alert('Өрісті толтырыңыз')\">", selector: "input", event: "blur", before: '$("input").value = "толық"; fire("input", "blur"); if (alerts.length) return false; $("input").value = "";', expected: 'alerts[0] === "Өрісті толтырыңыз"', label: "Тек бос өрісте хабарлама шығады" }),
        eventTask({ id: "onkeypress", name: "OnKeyPress", title: "Перне басылып, босатылды", when: "пайдаланушы пернені басып, қайта босатты.", task: "Өрісте перне басылған сайын `san` блогындағы сан бірге артсын: `document.getElementById('san').innerHTML++`.", files: '<input type="text">\n<p>Басылған перне: <b id="san">0</b></p>', solution: "<input type=\"text\" onkeypress=\"document.getElementById('san').innerHTML++\">\n<p>Басылған перне: <b id=\"san\">0</b></p>", selector: "input", event: "keypress", before: 'fire("input", "keypress");', expected: '$("#san").textContent === "2"', label: "Екі перне басылғанда сан 2 болады" }),
        eventTask({ id: "onkeydown", name: "OnKeyDown", title: "Перне басылды", when: "пайдаланушы пернені басты.", task: "Перне басылған сәтте өрістің мәтіні қызыл болсын.", files: '<input type="text" value="Жаз">', solution: "<input type=\"text\" value=\"Жаз\" onkeydown=\"this.style.color = 'red'\">", selector: "input", event: "keydown", expected: 'css("input", "color") === "rgb(255, 0, 0)"', label: "Перне басылғанда түсі өзгереді" }),
        eventTask({ id: "onkeyup", name: "OnKeyUp", title: "Перне босатылды", when: "пайдаланушы басылған пернені босатты.", task: "Өріске жазылған мәтін перне босатылған сайын `natije` блогында қайталансын: `document.getElementById('natije').innerHTML = this.value`.", files: '<input type="text">\n<p id="natije"></p>', solution: "<input type=\"text\" onkeyup=\"document.getElementById('natije').innerHTML = this.value\">\n<p id=\"natije\"></p>", selector: "input", event: "keyup", before: '$("input").value = "JUZ40";', expected: '$("#natije").textContent === "JUZ40"', label: "Жазылған мәтін блокта қайталанады" }),
        eventTask({ id: "onsubmit", name: "OnSubmit", title: "Форма жіберілді", when: "пішіндегі дерек web-серверге жіберіледі.", task: "Форма жіберілгенде `Дерек жіберілді` хабарламасы шықсын.", files: '<form action="form.php">\n  <input type="text" name="aty">\n  <input type="submit" value="Жіберу">\n</form>', solution: "<form action=\"form.php\" onsubmit=\"alert('Дерек жіберілді')\">\n  <input type=\"text\" name=\"aty\">\n  <input type=\"submit\" value=\"Жіберу\">\n</form>", selector: "form", event: "submit", expected: 'alerts[0] === "Дерек жіберілді"', label: "Жібергенде хабарлама шығады" }),
        eventTask({ id: "onreset", name: "OnReset", title: "Пішін тазаланды", when: "пішін тазаланады.", task: "Формаға тазалау батырмасын (`type=\"reset\"`) қос. Тазалағанда `Пішін тазаланды` хабарламасы шықсын.", files: '<form>\n  <input type="text" value="мәтін">\n\n</form>', solution: "<form onreset=\"alert('Пішін тазаланды')\">\n  <input type=\"text\" value=\"мәтін\">\n  <input type=\"reset\" value=\"Тазалау\">\n</form>", selector: '[type=reset]', event: "click", expected: 'alerts[0] === "Пішін тазаланды"', label: "Тазалау батырмасы хабарлама шығарады" }),
        eventTask({ id: "onselect", name: "OnSelect", title: "Мәтін таңдалды", when: "пайдаланушы өрістегі мәтінді белгіледі.", task: "Өрістегі мәтін белгіленгенде `Мәтін таңдалды` хабарламасы шықсын.", files: '<input type="text" value="Мені белгіле">', solution: "<input type=\"text\" value=\"Мені белгіле\" onselect=\"alert('Мәтін таңдалды')\">", selector: "input", event: "select", expected: 'alerts[0] === "Мәтін таңдалды"', label: "Белгілегенде хабарлама шығады" })
      ]
    }
  ]
};
