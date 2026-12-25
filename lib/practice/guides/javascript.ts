import { guide, step, type TrackGuide } from "@/lib/practice/guides/guide";

const ALERT = "alert('мәтін')";

export const javascriptGuide: TrackGuide = {
  "script-body": guide(
    "JavaScript коды `<script>` тегінің ішіне жазылады. `document.write(\"…\")` тырнақша ішіндегі мәтінді бетке шығарады.",
    step("`<body>` ішіндегі бос жолға `<script>` тегін ашып, жап. `type` мәні `text/javascript`.", '<script type="text/javascript">\n\n</script>'),
    step("Скрипт бетке мына мәтінді шығарсын: `Бұл Javascript мәтіні`. Мәтін екі тырнақшаның арасында тұрады.", 'document.write("мәтін");'),
    step("Мәтінді HTML-ге тікелей жазба, оны `document.write()` шығаруы керек.", 'document.write("мәтін");')
  ),
  "script-head": guide(
    "`<head>` ішіндегі скрипт бет көрінбей тұрып орындалады. `alert('…')` хабарлама терезесін ашады.",
    step("`<title>` жолынан кейінгі бос жолға `<script>` тегін ашып, жап.", "<script>\n\n</script>"),
    step("Ішіне `alert()` жаз. Терезедегі мәтін: `Hello, World!`", "alert('мәтін');")
  ),
  "script-src": guide(
    "Скриптті бөлек `.js` файлына жазуға болады. Бетке оны `<script src>` қосады. Файлдарды редактордың үстіндегі қойындымен ауыстырасың.",
    step("`index.html` ішінде `<head>` бөліміне сыртқы скриптті қос: `src` мәні `myscript.js`. Тегтің ішіне ештеңе жазылмайды.", '<script src="файл.js"></script>'),
    step("`myscript.js` файлын аш. Онда `<script>` тегі жазылмайды, тек кодтың өзі тұрады.", 'document.write("мәтін");'),
    step("`myscript.js` ішіне бетке `Бұл JavaScript!` мәтінін шығаратын жол жаз.", 'document.write("мәтін");')
  ),
  "script-language": guide(
    "Ескі беттерде `type` орнына `language` жазылған. JavaScript-ті білмейтін браузер кодты мәтін қылып шығармауы үшін код `<!--` және `// -->` белгілерінің арасына алынған.",
    step("`<script>` тегін ашып, жап. `language` мәні `javascript`.", '<script language="тіл">\n\n</script>'),
    step("Ішіндегі бірінші жолға `<!--`, соңғы жолға `// -->` жаз.", "<!--\n…\n// -->"),
    step("Екеуінің арасына бетке `Сәлем` сөзін шығаратын жол жаз.", 'document.write("мәтін");')
  ),
  noscript: guide(
    "`<noscript>` ішіндегі мәтін JavaScript өшірулі браузерде ғана көрінеді. Сенде JavaScript қосулы, сондықтан нәтижеде мәтін шықпайды, бұл дұрыс.",
    step("`<body>` ішіне `<noscript>` ашып, жап. Ішіне `align` мәні `center` болатын `<p>` жаз. Мәтіні: `Сіздің браузер JavaScript-ті қолдамайды`.", '<noscript>\n  <p align="жағы">мәтін</p>\n</noscript>')
  ),
  writeln: guide(
    "`document.writeln()` мәтінді шығарып, келесі жолға түседі. Жаңа жол көрінуі үшін ол `<pre>` ішінде тұрады.",
    step("`<script>` ішіне екі жол жаз: біріншісі `Алматы`, екіншісі `Астана` сөзін шығарсын.", 'document.writeln("мәтін");'),
    step("Екі сөзге екі бөлек `document.writeln()` қолдан.", 'document.writeln("бірінші");\ndocument.writeln("екінші");')
  ),
  "write-html": guide(
    "`document.write()` ішіндегі тырнақшаға тегті де жазуға болады. Браузер оны нағыз тег қылып шығарады.",
    step("`<script>` ішіне `<h1>` тегімен қоса `JUZ40` сөзін шығаратын жол жаз.", 'document.write("<тег>мәтін</тег>");'),
    step("Келесі жолға `<b>` тегімен қоса `қою мәтін` сөзін шығаратын жол жаз.", 'document.write("<тег>мәтін</тег>");'),
    step("Екі тег те `<script>` ішінде, тырнақшада тұрсын. Скрипттің сыртына жазба.", 'document.write("<тег>мәтін</тег>");')
  ),
  prompt: guide(
    "`prompt(сұрақ, дайын жауап)` пайдаланушыдан мәтін сұрайды. Оның жауабын айнымалыға сақтап, кейін қолданасың.",
    step("Айнымалыға `prompt()` нәтижесін сақта. Бірінші мәні сұрақ: `Сіздің есіміңіз кім?`", 'var aty = prompt("сұрақ", "дайын жауап");'),
    step("`prompt()` екінші мәні: `Оқушы`. Ол өрісте дайын тұрады.", 'prompt("сұрақ", "дайын жауап")'),
    step("Бетке `Сәлем, ` сөзін және айнымалыны шығар. Екеуі `+` белгісімен қосылады.", 'document.write("мәтін " + айнымалы);')
  ),
  "prompt-null": guide(
    "Пайдаланушы Cancel батырмасын басса, `prompt()` мәтін емес, `null` қайтарады. Оны `if` арқылы тексеруге болады.",
    step("`prompt()` арқылы `Қалаңыз?` деп сұрап, жауабын айнымалыға сақта.", 'var qala = prompt("сұрақ");', "prompt\\(\\s*[\"']Қалаңыз\\?"),
    step("Жауап `null` болса, бетке `Енгізу тоқтатылды` деп шығар.", 'if (айнымалы == null) {\n  document.write("мәтін");\n}', 2),
    step("Әйтпесе (`else`) айнымалының өзін, яғни қаланың атын шығар.", "else {\n  document.write(айнымалы);\n}", "\\belse\\b")
  ),
  confirm: guide(
    "`confirm(сұрақ)` OK және Cancel батырмасы бар терезе ашады. OK басылса `true`, Cancel басылса `false` қайтарады.",
    step("Айнымалыға `confirm()` нәтижесін сақта. Сұрағы: `Сіз IT маманы болғыңыз келе ме?`", 'var jauap = confirm("сұрақ");'),
    step("Айнымалыны `document.write()` арқылы бетке шығар. OK басып та, Cancel басып та көр.", "document.write(айнымалы);")
  ),
  "confirm-link": guide(
    "`onclick=\"return confirm('…')\"` сілтемені басқанда алдымен сұрақ қояды. Cancel басылса, сілтеме ашылмайды. `return` сөзі міндетті.",
    step("Дайын `<a>` тегіне `onclick` атрибутын қос. Сұрағы: `Сіз сенімдісіз бе?`", `<a href="…" onclick="return confirm('сұрақ')">`),
    step("`href=\"delete.php\"` мәнін өзгертпе.", '<a href="delete.php" …>')
  ),
  button: guide(
    "`<input type=\"button\">` батырма жасайды. `onclick` ішіндегі код батырма басылғанда орындалады.",
    step("Батырма жаз: `type` мәні `button`, `name` мәні `simple_butt`, `value` мәні `жай батырма`.", '<input type="button" name="аты" value="жазуы">'),
    step("Сол тегке `onclick` қос. Басқанда мына хабарлама шықсын: `Сіз батырманы бастыңыз`", `onclick="${ALERT}"`)
  ),
  function: guide(
    "Функция — аты бар код бөлігі. Оны бір рет жазып, бірнеше жерден шақырасың. Жақшадағы сөз (параметр) шақырғанда берілген мәнді алады.",
    step("`<script>` ішіне `bring_alert` функциясын жаз. Параметрі `txt`, ішінде бір жол: `alert(txt)`.", "<script>\nfunction аты(параметр) {\n  alert(параметр);\n}\n</script>"),
    step("Екі батырма жаз. Біріншісінің `onclick` коды `bring_alert('Бірінші')`, екіншісінікі `bring_alert('Екінші')`.", `<input type="button" value="жазуы" onclick="аты('мәтін')">`)
  ),
  onload: guide(
    "`onload` бет толық ашылып болғанда орындалады. Ол `<body>` тегіне жазылады.",
    step("`<body>` тегіне `onload` атрибутын қос.", `<body onload="код">`),
    step("Оның ішінде `alert()` болсын. Мәтіні: `Бет дайын`.", ALERT)
  ),
  onclick: guide(
    "`onclick` элементті бір рет басқанда орындалады. `this` сөзі сол элементтің өзін білдіреді.",
    step("`<p>` тегіне `onclick` атрибутын қос.", '<p onclick="код">'),
    step("Ішіне мәтіннің түсін `red` қылатын код жаз.", "this.style.color = 'түс'")
  ),
  ondblclick: guide(
    "`ondblclick` элементті тез екі рет басқанда орындалады.",
    step("Батырманың тегіне `ondblclick` атрибутын қос.", '<input … ondblclick="код">'),
    step("Ішінде `alert()` болсын. Мәтіні: `Екі рет`.", ALERT)
  ),
  onmousedown: guide(
    "`onmousedown` тінтуірдің батырмасы басылған сәтте, жіберілмей тұрып орындалады.",
    step("`<div>` тегіне `onmousedown` атрибутын қос.", '<div onmousedown="код">'),
    step("Ішіне фонды `yellow` қылатын код жаз.", "this.style.backgroundColor = 'түс'")
  ),
  onmouseover: guide(
    "`onmouseover` тінтуір меңзері элементтің үстіне келгенде орындалады. `innerHTML` — тегтің ішіндегі мәтін.",
    step("`<h2>` тегіне `onmouseover` атрибутын қос.", '<h2 onmouseover="код">'),
    step("Ішіне тақырыптың мәтінін `Сәлем!` қылатын код жаз.", "this.innerHTML = 'мәтін'")
  ),
  onmouseout: guide(
    "`onmouseout` меңзер элементтің үстінен кеткенде орындалады. `onmouseover` дайын тұр, оған тиіспе.",
    step("Сол `<h2>` тегіне екінші атрибутты қос: `onmouseout`.", `<h2 onmouseover="…" onmouseout="код">`),
    step("Ішіне тақырыптың мәтінін `Сау бол!` қылатын код жаз.", "this.innerHTML = 'мәтін'")
  ),
  onfocus: guide(
    "`onfocus` өрісті басып, ішіне жазуға дайын болғанда орындалады.",
    step("`<input>` тегіне `onfocus` атрибутын қос.", '<input type="text" onfocus="код">'),
    step("Ішіне өрістің фонын `aqua` қылатын код жаз.", "this.style.backgroundColor = 'түс'")
  ),
  onblur: guide(
    "`onblur` пайдаланушы өрістен шығып, басқа жерді басқанда орындалады. `this.value` — өріске жазылған мәтін.",
    step("`<input>` тегіне `onblur` атрибутын қос.", '<input type="text" onblur="код">'),
    step("Ішіне шарт жаз: өріс бос болса ғана `Өрісті толтырыңыз` хабарламасы шықсын.", "if (this.value == '') alert('мәтін')")
  ),
  onkeypress: guide(
    "`onkeypress` өрісте таңба пернесі басылғанда орындалады. `document.getElementById('аты')` беттен `id` бойынша элемент табады.",
    step("`<input>` тегіне `onkeypress` атрибутын қос.", '<input type="text" onkeypress="код">'),
    step("Ішіне `san` блогындағы санды 1-ге арттыратын код жаз. `++` белгісі 1 қосады.", "document.getElementById('id').innerHTML++")
  ),
  onkeydown: guide(
    "`onkeydown` перне басылған сәтте, әлі жіберілмей тұрып орындалады.",
    step("`<input>` тегіне `onkeydown` атрибутын қос.", '<input … onkeydown="код">'),
    step("Ішіне өрістегі мәтіннің түсін `red` қылатын код жаз.", "this.style.color = 'түс'")
  ),
  onkeyup: guide(
    "`onkeyup` басылған перне жіберілгенде орындалады. Осы сәтте өрістің мәні жаңарып тұрады.",
    step("`<input>` тегіне `onkeyup` атрибутын қос.", '<input type="text" onkeyup="код">'),
    step("Ішіне `natije` блогына өрістегі мәтінді көшіретін код жаз.", "document.getElementById('id').innerHTML = this.value")
  ),
  onsubmit: guide(
    "`onsubmit` форма жіберілгенде орындалады. Ол батырмаға емес, `<form>` тегіне жазылады.",
    step("`<form>` тегіне `onsubmit` атрибутын қос.", '<form action="form.php" onsubmit="код">'),
    step("Ішінде `alert()` болсын. Мәтіні: `Дерек жіберілді`.", ALERT)
  ),
  onreset: guide(
    "`type=\"reset\"` батырмасы форманы бастапқы күйіне қайтарады. Сол кезде `<form>` тегіндегі `onreset` орындалады.",
    step("`<form>` тегіне `onreset` атрибутын қос.", '<form onreset="код">'),
    step("Ішіндегі `alert()` мәтіні: `Пішін тазаланды`. Форманың ішіне `reset` түріндегі батырма қос.", `<input type="reset" value="жазуы">`)
  ),
  onselect: guide(
    "`onselect` өрістегі мәтін тінтуірмен белгіленгенде орындалады.",
    step("`<input>` тегіне `onselect` атрибутын қос.", '<input … onselect="код">'),
    step("Ішінде `alert()` болсын. Мәтіні: `Мәтін таңдалды`.", ALERT)
  )
};
