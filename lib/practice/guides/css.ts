import { guide, step, type StepGuide, type TrackGuide } from "@/lib/practice/guides/guide";

/** «.a блогына мына қасиетті бер» түріндегі қадам */
const rule = (selector: string, property: string, value: string, meaning: string): StepGuide =>
  step(`\`${selector}\` ережесін жаз да, \`${property}\` қасиетіне \`${value}\` мәнін бер: ${meaning}.`, `${selector} {\n  ${property}: мән;\n}`);

export const cssGuide: TrackGuide = {
  inline: guide(
    "Ішкі стиль тегтің өзіне `style` атрибутымен жазылады және тек сол тегке әсер етеді. Қасиеттер нүктелі үтірмен бөлінеді.",
    step("Бірінші `<p>` тегіне `style` атрибутын қос.", '<p style="қасиет: мән; қасиет: мән">'),
    step("`style` ішіне мәтін түсін жаз: `color` мәні `#cd66cc`.", "color: #код;"),
    step("Қарпін жаз: `font-family` мәні `monospace`.", "font-family: қаріп;"),
    step("Өлшемін жаз: `font-size` мәні `120%`.", "font-size: сан%;"),
    step("Екінші `<p>` тегін өзгертпе.", "<p>мәтін</p>")
  ),
  "style-tag": guide(
    "`<style>` тегіне жазылған ережелер бүкіл бетке әсер етеді. `ul li` деген селектор `<ul>` ішіндегі `<li>` дегенді білдіреді.",
    step("`<head>` ішіндегі бос жолға `<style>` тегін ашып, жап. Қалған ережелерді соның ішіне жазасың.", "<style>\n\n</style>"),
    step("`ul li` ережесін жаз: `font-size` мәні `36px`.", "ul li {\n  font-size: өлшем;\n}"),
    step("Сол ережеге `color` қос, мәні `green`.", "color: түс;"),
    step("Бөлек `ol li` ережесін жаз: `font-size` мәні `20px`.", "ol li {\n  font-size: өлшем;\n}"),
    step("Сол ережеге `color` қос, мәні `blue`.", "color: түс;")
  ),
  link: guide(
    "Сыртқы стиль бөлек `.css` файлында тұрады. Оны бетке `<link>` тегі қосады. `style.css` дайын, оны өзгертпейсің.",
    step("`index.html` ішінде `<head>` бөлігіне `<link>` жаз. Үш атрибуты бар: `rel` мәні `stylesheet`, `type` мәні `text/css`, `href` мәні `style.css`.", '<link rel="stylesheet" type="text/css" href="файл.css">'),
    step("Іске қосып қара: `<h1>` қызыл, `<h2>` жасыл болса, файл қосылды.", '<link rel="…" type="…" href="…">')
  ),
  import: guide(
    "`@import` бір стильдің ішіне басқа `.css` файлын қосады. Ол басқа ережелерден бұрын жазылады.",
    step("`<style>` ішіндегі бос жолға `@import` жолын жаз. Файлы: `colors.css`. Соңына нүктелі үтір қой.", '@import url("файл.css");'),
    step("Іске қосып қара: тақырып күлгін түске боялады.", '@import url("файл.css");')
  ),
  priority: guide(
    "Бір тегке екі стиль бірдей келсе, тегтің өзіндегі `style` атрибуты жеңеді. Мұнда барлық `<p>` көк болып тұр.",
    step("Бірінші `<p>` тегіне тиіспе, ол көк болып қалады.", "<p>мәтін</p>"),
    step("Екінші `<p>` тегіне `style` атрибутын қосып, түсін `red` қыл.", '<p style="color: түс">'),
    step("`<style>` ішіндегі `p { color: blue; }` ережесін өзгертпе.", "p { color: blue; }")
  ),
  element: guide(
    "CSS ережесі екі бөліктен тұрады: селектор (кімге) және `{ }` ішіндегі қасиеттер (не істеу керек). Элемент селекторы — тегтің аты, `< >` белгісіз.",
    step("`style.css` ішіне `h1` ережесін жаз: `color` мәні `red`.", "h1 {\n  color: түс;\n}"),
    step("Сол `{ }` ішіне екінші қасиетті қос: `font-size` мәні `14px`.", "font-size: өлшем;")
  ),
  "font-shorthand": guide(
    "`font` бірнеше қаріп қасиетін бір жолға жинайды. Реті қатаң: стилі, өлшемі, атауы. Арасында бос орын тұрады, үтір қойылмайды.",
    step("`p` ережесін жазып, `font` қасиетіне үш мәнді осы ретпен бер: `normal`, `14pt`, `Arial`.", "p {\n  font: стиль өлшем қаріп;\n}", 2)
  ),
  class: guide(
    "Сынып селекторы нүктеден басталады. `.green` ережесі `class=\"green\"` жазылған тегтерге ғана әсер етеді. `index.html` дайын.",
    step("`.green` ережесін жаз: `color` мәні `green`.", ".сынып {\n  color: түс;\n}"),
    step("`.big_red` ережесін жаз: `color` мәні `red`.", ".сынып {\n  color: түс;\n}"),
    step("`.big_red` ережесіне екінші қасиетті қос: `font-size` мәні `28px`.", "font-size: өлшем;"),
    step("`p { … }` ережесін жазба: сыныбы жоқ азатжол қара күйінде қалады.", ".сынып { … }")
  ),
  "element-class": guide(
    "Тег аты мен сынып бірге жазылса (`тег.сынып`, арасында бос орын жоқ), ереже сол сыныбы бар сол тегке ғана әсер етеді.",
    step("Селекторы `p.blue` болатын ереже жаз: `color` мәні `blue`.", "тег.сынып {\n  color: түс;\n}"),
    step("Селекторды `.blue` деп қысқартпа: әйтпесе сол сыныбы бар `<h2>` та көк болып кетеді.", "тег.сынып { … }")
  ),
  id: guide(
    "Идентификатор селекторы `#` белгісінен басталады. Ол `id` атрибуты бар бір ғана элементке әсер етеді.",
    step("Идентификаторы `pink` болатын элементке ереже жаз: `color` мәні `maroon`.", "#аты {\n  color: түс;\n}"),
    step("Барлық азатжолға `p` ережесін жаз: `color` мәні `black`.", "p {\n  color: түс;\n}"),
    step("Селектор дәл `#pink` деп жазылсын, `.pink` емес.", "#аты { … }")
  ),
  context: guide(
    "Екі селектордың арасына бос орын қойсаң, ереже біріншінің ішіндегі екіншіге ғана әсер етеді. Мысалы, `div i` дегені `<div>` ішіндегі `<i>`.",
    step("`<p>` ішіндегі `<b>` тегіне ереже жаз: селекторы `p b`, `color` мәні `navy`.", "сыртқы ішкі {\n  color: түс;\n}"),
    step("Сол ережеге `font-family` қос, мәні: `Times, serif`.", "font-family: бірінші, екінші;"),
    step("Селекторды жалғыз `b` деп жазба: `<div>` ішіндегі `<b>` өзгермеуі керек.", "сыртқы ішкі { … }")
  ),
  "page-colors": guide(
    "Бір файлда бірнеше ереже қатар жазылады. Әрқайсысының өз селекторы және өз `{ }` жақшасы болады.",
    step("`body` ережесін жаз: `background` мәні `aqua` (беттің фоны).", "body {\n  background: түс;\n}"),
    step("Сол `body` ережесіне `color` қос, мәні `blue`.", "color: түс;"),
    step("Бөлек `h1` ережесін жаз: `color` мәні `red`.", "h1 {\n  color: түс;\n}"),
    step("Бөлек `h2` ережесін жаз: `color` мәні `green`.", "h2 {\n  color: түс;\n}"),
    step("Бөлек `p` ережесін жаз: `color` мәні `black`.", "p {\n  color: түс;\n}")
  ),
  comment: guide(
    "`/*` мен `*/` арасындағы код орындалмайды. Осылай жолды өшірмей-ақ уақытша тоқтатуға болады.",
    step("`style.css` ішіндегі `color: blue;` жолын өзгертпе.", "color: түс;"),
    step("`color: red;` жолының алдына `/*`, соңына `*/` қой. Мәтін көк түске боялады.", "/* қасиет: мән; */")
  ),
  "div-span": guide(
    "`<span>` сөйлемнің ішіндегі бір сөзді бөліп алады. `<div>` бөлек блок болып, жаңа жолдан басталады.",
    step("Сөйлемдегі `қызыл` сөзін `<span>` тегімен қорша.", "<span>сөз</span>"),
    step("Сол `<span>` тегіне `style` атрибутын қос: `color` мәні `red`.", '<span style="color: түс">сөз</span>'),
    step("Азатжолдың астына `<div>` жаз, `style` ішінде `background-color` мәні `yellow` болсын. Мәтіні өзіңнен.", '<div style="background-color: түс">мәтін</div>')
  ),
  "background-color": guide(
    "`background-color` элементтің фонын бояйды. `transparent` мәні фонды мөлдір қылады. Екі ереже ашық тұр, ішін толтырасың.",
    step("`.col { }` ішіне жаз: `background-color` мәні `red`.", "background-color: түс;"),
    step("`div.clear { }` ішіне жаз: `background-color` мәні `transparent`.", "background-color: түс;")
  ),
  "background-image": guide(
    "`background-image` элементтің фонына сурет қояды. Суреттің адресі `url(\"…\")` ішіне жазылады.",
    step("`.cat { }` ішіне жаз: `background-image` қасиеті, суреті `img/picture.jpg`.", 'background-image: url("бума/сурет.jpg");', 2),
    step("`div.empty { }` ішіне жаз: `background-image` мәні `none`. Сонда ондағы фон жоғалады.", "background-image: мән;")
  ),
  "border-style": guide(
    "`border-style` шегараның түрін береді. `.a` ережесі ашық тұр, қалған үшеуін өзің жазасың.",
    rule(".a", "border-style", "solid", "тұтас сызық"),
    rule(".b", "border-style", "dashed", "үзік сызық"),
    rule(".c", "border-style", "dotted", "нүктелер"),
    rule(".d", "border-style", "double", "қос сызық")
  ),
  "border-style-four": guide(
    "`border-style` қасиетіне төрт мән берсең, олар сағат тілімен таралады: жоғары, оң, төмен, сол.",
    step("`.box` ережесін жаз. `border-style` ішіндегі бірінші мән (жоғарғы жағы): `solid`.", ".box {\n  border-style: жоғары оң төмен сол;\n}"),
    step("Екінші мән (оң жағы): `dotted`. Мәндердің арасына бос орын қойылады.", "border-style: жоғары оң төмен сол;"),
    step("Үшінші мән (төменгі жағы): `dashed`.", "border-style: жоғары оң төмен сол;"),
    step("Төртінші мән (сол жағы): `double`. Соңына нүктелі үтір қой.", "border-style: жоғары оң төмен сол;")
  ),
  "border-style-two": guide(
    "Екі мән берілсе: біріншісі жоғары мен төменге, екіншісі екі бүйірге. Үш мән берілсе: жоғары, екі бүйір, төмен.",
    step("`.two` ережесін жаз. Жоғары мен төмені `solid`, екі бүйірі `dotted`. `border-style` ішінде екі ғана мән болады.", ".two {\n  border-style: жоғары-төмен бүйірлер;\n}"),
    step("`.three` ережесін жаз. Жоғарысы `solid`, екі бүйірі `dashed`, төмені `double`. `border-style` ішінде үш мән болады.", ".three {\n  border-style: жоғары бүйірлер төмен;\n}")
  ),
  "border-width-color": guide(
    "Шегара көрінуі үшін үш қасиет керек: қалыңдығы, түсі, стилі. Стилі жазылмаса, сызық шықпайды.",
    step("`.borl` ережесін жаз: `border-width` мәні `2px`.", ".borl {\n  border-width: өлшем;\n}"),
    step("Сол ережеге `border-color` қос, мәні `red`.", "border-color: түс;"),
    step("Сол ережеге `border-style` қос, мәні `solid`.", "border-style: стиль;")
  ),
  "border-shorthand": guide(
    "`border` үш қасиетті бір жолға жинайды: қалыңдығы, стилі, түсі. Арасында бос орын тұрады.",
    step("`.bor3` ережесін жазып, ішіне бір ғана `border` қасиетін аш.", ".bor3 {\n  border: қалыңдық стиль түс;\n}"),
    step("Бірінші мәні: қалыңдығы `2px`.", "border: қалыңдық стиль түс;"),
    step("Екінші және үшінші мәні: стилі `solid`, түсі `blue`.", "border: қалыңдық стиль түс;")
  ),
  "border-sides": guide(
    "Әр жақтың шегарасын бөлек беруге болады. Төрт қасиет те бір `.box` ережесінің ішіне жазылады.",
    step("`.box` ережесін жаз. Жоғарғы жағы: `border-top`, қалыңдығы `1px`, стилі `solid`, түсі `red`.", ".box {\n  border-top: қалыңдық стиль түс;\n}"),
    step("Оң жағы: `border-right`, `2px`, `solid`, `green`.", "border-right: қалыңдық стиль түс;"),
    step("Төменгі жағы: `border-bottom`, `3px`, `solid`, `blue`.", "border-bottom: қалыңдық стиль түс;"),
    step("Сол жағы: `border-left`, `4px`, `solid`, `black`.", "border-left: қалыңдық стиль түс;")
  ),
  "border-side-style": guide(
    "`border-left-style` тек сол жақтың, `border-right-style` тек оң жақтың сызығын қосады.",
    step("`.bor3` ережесін жаз: `border-left-style` мәні `solid`.", ".bor3 {\n  border-left-style: стиль;\n}"),
    step("Сол ережеге `border-right-style` қос, мәні `solid`.", "border-right-style: стиль;"),
    step("`border-style` қасиетін қолданба: жоғарғы және төменгі сызық шықпауы керек.", "border-жағы-style: стиль;"),
    step("Қалыңдығын қос: `border-width` мәні `2px`.", "border-width: өлшем;")
  ),
  "position-static": guide(
    "`static` элемент кәдімгі орнында тұрады. `relative` элемент сол кәдімгі орнынан жылжиды: `top` төмен, `left` оңға итереді.",
    step("`.a` ережесін жаз: `position` мәні `static`.", ".a {\n  position: мән;\n}"),
    step("`.b` ережесін жаз: `position` мәні `relative`.", ".b {\n  position: мән;\n}"),
    step("`.b` ережесіне жылжуын қос: `top` мәні `20px`, `left` мәні `30px`.", "top: өлшем;\nleft: өлшем;")
  ),
  "position-absolute": guide(
    "`absolute` элементті беттің шетінен есептелген нақты нүктеге қояды.",
    step("`.box` ережесін жаз: `position` мәні `absolute`.", ".box {\n  position: мән;\n}"),
    step("Сол ережеге орнын қос: `top` мәні `50px`, `left` мәні `100px`.", "top: өлшем;\nleft: өлшем;")
  ),
  "position-fixed": guide(
    "`fixed` элементті терезеге бекітеді: бет айналса да, ол орнынан қозғалмайды.",
    step("`.menu` ережесін жаз: `position` мәні `fixed`.", ".menu {\n  position: мән;\n}"),
    step("Жоғарғы сол бұрышқа қой: `top` мәні `0`, `left` мәні `0`. Іске қосып, бетті төмен айналдырып көр.", "top: 0;\nleft: 0;")
  ),
  "font-family": guide(
    "`font-family` қаріптің атын береді. Үтірмен бірнешеуін жазсаң, біріншісі компьютерде болмаған жағдайда келесісі алынады.",
    step("`p { }` ішіне `font-family` жаз. Үш қаріп осы ретпен, үтір арқылы: `Arial`, `Verdana`, `sans-serif`.", "font-family: бірінші, екінші, үшінші;")
  ),
  "font-weight": guide(
    "`font-weight` әріптің қалыңдығын береді. Үш азатжолдың сыныптары дайын: `.a`, `.b`, `.c`.",
    rule(".a", "font-weight", "lighter", "жіңішке"),
    rule(".b", "font-weight", "bold", "қою"),
    rule(".c", "font-weight", "bolder", "одан да қою")
  ),
  "font-size-units": guide(
    "Әріп өлшемі үш бірлікпен беріледі: `px` пиксель, `%` пайыз, `pt` тармақ. Сан мен бірліктің арасында бос орын болмайды.",
    rule(".a", "font-size", "24px", "пиксельмен"),
    rule(".b", "font-size", "150%", "пайызбен"),
    rule(".c", "font-size", "12pt", "тармақпен")
  ),
  "font-size-words": guide(
    "Әріп өлшемін санмен емес, сөзбен де беруге болады.",
    rule(".a", "font-size", "smaller", "айналасындағы мәтіннен кіші"),
    rule(".b", "font-size", "small", "кіші"),
    rule(".c", "font-size", "medium", "орташа"),
    rule(".d", "font-size", "large", "үлкен"),
    rule(".e", "font-size", "larger", "айналасындағы мәтіннен үлкен")
  ),
  "font-variant": guide(
    "Капитель — кіші әріптердің орнына кішірейтілген бас әріп қойылатын жазу. Екі ереже ашық тұр, ішін толтырасың.",
    step("`.a { }` ішіне жаз: `font-variant` мәні `small-caps`.", "font-variant: мән;"),
    step("`p.b { }` ішіне жаз: `font-variant` мәні `normal`. Мәтін қарапайым күйіне қайтады.", "font-variant: мән;")
  ),
  "font-style": guide(
    "`font-style` мәтінді көлбеу қылады не түзетеді: `italic` көлбеу, `normal` тік.",
    step("`p` ережесін жаз: `font-style` мәні `italic`.", "p {\n  font-style: мән;\n}"),
    step("`i` ережесін жаз: `font-style` мәні `normal`. `<i>` ішіндегі мәтін тік болады.", "i {\n  font-style: мән;\n}")
  ),
  "text-decoration": guide(
    "`text-decoration` мәтінге сызық қосады немесе сызықты алып тастайды.",
    rule(".a", "text-decoration", "overline", "сызық мәтіннің үстінде"),
    rule(".b", "text-decoration", "underline", "сызық мәтіннің астында"),
    rule(".c", "text-decoration", "line-through", "мәтін сызылған"),
    rule("a", "text-decoration", "none", "сілтеменің астындағы сызық жоғалады")
  ),
  "text-align": guide(
    "`text-align` мәтінді блоктың ішінде туралайды.",
    rule(".a", "text-align", "left", "солға"),
    rule(".b", "text-align", "right", "оңға"),
    rule(".c", "text-align", "center", "ортаға"),
    rule(".d", "text-align", "justify", "екі шетіне")
  ),
  "text-indent": guide(
    "`text-indent` азатжолдың бірінші жолын ғана оңға шегіндіреді.",
    step("`p { }` ішіне жаз: `text-indent` мәні `40px`.", "text-indent: өлшем;")
  ),
  "text-transform": guide(
    "`text-transform` мәтінді қайта термей, әріптерін үлкейтеді не кішірейтеді.",
    rule(".a", "text-transform", "capitalize", "әр сөз бас әріптен басталады"),
    rule(".b", "text-transform", "uppercase", "бәрі бас әріп"),
    rule(".c", "text-transform", "lowercase", "бәрі кіші әріп"),
    rule(".d", "text-transform", "none", "өзгеріссіз")
  )
};
