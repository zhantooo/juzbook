import { code, count, has, htmlTask as task, test, text } from "@/lib/practice/dsl";
import type { PracticeTrack } from "@/lib/practice/types";

const OLD = "Қазіргі браузерлер бұл тегті орындамайды, сондықтан тексеру кодтың өзіне қарайды. ҰБТ-да синтаксисі сұралады.";

export const multimediaTrack: PracticeTrack = {
  id: "multimedia",
  title: "HTML. Мультимедиа",
  description: "Сурет, дыбыс, бейне, анимация, форма элементтері және фреймдер.",
  lang: "web",
  source: "HTML. Мультимедиа.pdf",
  sections: [
    {
      title: "Графика",
      tasks: [
        task({
          id: "img",
          title: "Сурет қою",
          text: "`<img>` жұпсыз тег, `src` оның міндетті атрибуты. `<img>` кіріктірілген тег болғандықтан, оны блоктың ішіне жазады.\n\n`<p>` ішіне `abai.jpg` суретін қой.",
          solution: '<p><img src="abai.jpg"></p>',
          hint: 'Синтаксисі: `<p><img src="файл"></p>`.',
          covers: ["<img>", "<img src>"],
          checks: [has('p > img[src="abai.jpg"]', '`<p>` ішінде `<img src="abai.jpg">` бар')]
        }),
        task({
          id: "img-alt-title",
          title: "alt пен title",
          text: "`alt` сурет жүктелмесе көрінетін мәтін, `title` меңзерді апарғанда шығатын мәтін.\n\n`abai.jpg` суретіне `alt` мәнін `Абай фотосуреті`, `title` мәнін `Абай Құнанбайұлы` деп бер.",
          files: '<img src="abai.jpg">',
          solution: '<img src="abai.jpg" alt="Абай фотосуреті" title="Абай Құнанбайұлы">',
          hint: "Екі атрибут та `<img>` ішіне жазылады. Нәтижеде меңзерді суретке апарып көр.",
          covers: ["<img alt>", "<img title>"],
          checks: [has('img[alt="Абай фотосуреті"]', "`alt` дұрыс"), has('img[title="Абай Құнанбайұлы"]', "`title` дұрыс")]
        }),
        task({
          id: "img-size",
          title: "Суреттің өлшемі мен жиегі",
          text: "`width` ені, `height` биіктігі, `border` жиегінің қалыңдығы, бәрі пиксельмен (ені мен биіктігін пайызбен де беруге болады).\n\nСуреттің ені 210, биіктігі 111, жиегі 3 болсын.",
          files: '<img src="picture.jpg">',
          solution: '<img src="picture.jpg" width="210" height="111" border="3">',
          hint: "Санның жанына `px` жазылмайды.",
          covers: ["<img width>", "<img height>", "<img border>"],
          checks: [has('img[width="210"]', '`width="210"`'), has('img[height="111"]', '`height="111"`'), has('img[border="3"]', '`border="3"`')]
        }),
        task({
          id: "img-space",
          title: "Суреттің айналасындағы бос орын",
          text: "`vspace` жоғары мен төменгі, `hspace` сол мен оң жақтағы бос аймақ.\n\nСуретке тігінен 8, көлденеңінен 20 пиксель шегініс бер.",
          files: '<p>Мәтін <img src="smile.png"> мәтін</p>',
          solution: '<p>Мәтін <img src="smile.png" vspace="8" hspace="20"> мәтін</p>',
          hint: "vertical — тік, horizontal — көлденең.",
          covers: ["<img vspace>", "<img hspace>"],
          checks: [has('img[vspace="8"]', '`vspace="8"`'), has('img[hspace="20"]', '`hspace="20"`')]
        }),
        task({
          id: "img-align",
          title: "Суретті мәтінге туралау",
          text: "`align` мәндері: `top` жоғары, `middle` ортада, `bottom` төмен, `left` сол жақта, `right` оң жақта.\n\nБес азатжолдағы `smile.png` суретіне осы бес мәнді ретімен бер.",
          files: Array.from({ length: 5 }, () => '<p><img src="smile.png"> мәтін</p>').join("\n"),
          solution: ["top", "middle", "bottom", "left", "right"].map((v) => `<p><img src="smile.png" align="${v}"> мәтін</p>`).join("\n"),
          hint: '`<img src="smile.png" align="top">` деп бастап, қалғанын жалғастыр.',
          covers: ['<img align="top">', '<img align="middle">', '<img align="bottom">', '<img align="left">', '<img align="right">'],
          checks: ["top", "middle", "bottom", "left", "right"].map((v) => has(`img[align="${v}" i]`, `\`align="${v}"\``))
        }),
        task({
          id: "br-clear",
          title: "Мәтіннің суретті айналуын тоқтату",
          text: "`<br clear>` мәтіннің суретті айналып өтуін тоқтатады. Мәндері: `left`, `right`, `all`.\n\nҮш жерге ретімен `<br>` қой: сол жақтағы суреттен кейін `left`, оң жақтағыдан кейін `right`, екеуінен кейін `all`.",
          files: '<img src="smile.png" align="left"> Бірінші мәтін\n\nСуреттің астында\n<img src="smile.png" align="right"> Екінші мәтін\n\nСуреттің астында\n<img src="smile.png" align="left"><img src="smile.png" align="right"> Үшінші мәтін\n\nЕкеуінің астында',
          solution: '<img src="smile.png" align="left"> Бірінші мәтін\n<br clear="left">\nСуреттің астында\n<img src="smile.png" align="right"> Екінші мәтін\n<br clear="right">\nСуреттің астында\n<img src="smile.png" align="left"><img src="smile.png" align="right"> Үшінші мәтін\n<br clear="all">\nЕкеуінің астында',
          hint: 'Бос қалған жолдарға `<br clear="...">` жаз.',
          covers: ['<br clear="left">', '<br clear="right">', '<br clear="all">'],
          checks: [test('$$raw("br[clear]").map((e) => e.getAttribute("clear").toLowerCase()).join() === "left,right,all"', "Ретімен `left`, `right`, `all`")]
        }),
        task({
          id: "img-paths",
          title: "Суретке жол көрсету",
          text: "Үш сурет қой, үшеуінің де аты `picture.jpg`:\n\n1. құжаттың қасындағы `myfoto` бумасында\n\n2. құжаттан бір деңгей жоғары\n\n3. интернетте: `http://www.site.kz/foto/picture.jpg`\n\nҮшінші адрес мысал ғана, сондықтан сурет ашылмайды.",
          solution: '<img src="myfoto/picture.jpg">\n<img src="../picture.jpg">\n<img src="http://www.site.kz/foto/picture.jpg">',
          hint: "Бір деңгей жоғары шығу үшін `../` жазылады.",
          covers: ["бір деңгей төмен", "../", "толық URL"],
          checks: [has('img[src="myfoto/picture.jpg"]', "`myfoto/picture.jpg`"), has('img[src="../picture.jpg"]', "`../picture.jpg`"), has('img[src="http://www.site.kz/foto/picture.jpg"]', "Интернеттегі толық адрес")]
        }),
        task({
          id: "body-background",
          title: "Фондық сурет",
          text: "`<body>` тегінің `background` атрибуты кішкентай суретті қайталап, бүкіл терезені толтырады.\n\nБеттің фонына `fon.jpg` қой.",
          files: "<body>\n  <h1>Фондық сурет</h1>\n</body>",
          solution: '<body background="fon.jpg">\n  <h1>Фондық сурет</h1>\n</body>',
          hint: "`background` бар тег — `<body>`.",
          covers: ["<body background>"],
          checks: [has('body[background="fon.jpg"]', '`<body background="fon.jpg">`')]
        }),
        task({
          id: "img-map",
          title: "Сурет-карта",
          text: "`usemap` суретті `<map>` координаттарымен байланыстырады: суреттің әр бөлігі бөлек сілтеме болады. Серверлік картаны `ismap` атрибуты белгілейді.\n\n`map.jpg` суретін `#karta` картасына байланыстыр. Екінші `map.jpg` суретін `server.php` сілтемесінің ішіне салып, `ismap` қос.",
          files: '<img src="map.jpg">\n<map name="karta">\n  <area shape="rect" coords="0,0,120,160" href="batys.html" alt="Батыс">\n  <area shape="rect" coords="120,0,240,160" href="shygys.html" alt="Шығыс">\n</map>\n',
          solution: '<img src="map.jpg" usemap="#karta">\n<map name="karta">\n  <area shape="rect" coords="0,0,120,160" href="batys.html" alt="Батыс">\n  <area shape="rect" coords="120,0,240,160" href="shygys.html" alt="Шығыс">\n</map>\n<a href="server.php"><img src="map.jpg" ismap></a>',
          hint: "`usemap` мәні `#` белгісінен басталады. `ismap` мәнсіз жазылады.",
          covers: ["<img usemap>", "<map>", "<img ismap>"],
          checks: [has('img[usemap="#karta"]', '`usemap="#karta"`'), has('map[name="karta"]', '`<map name="karta">` сақталды'), has('a[href="server.php"] > img[ismap]', "`ismap` суреті сілтеменің ішінде")]
        })
      ]
    },
    {
      title: "Дыбыс пен бейне",
      tasks: [
        task({
          id: "bgsound",
          title: "Дыбыстық фон: bgsound",
          text: `\`<bgsound>\` бет ашылғанда дыбысты фонда қосады. \`loop\` қайталау саны, \`infinite\` тоқтаусыз.\n\n\`duet.mid\` файлын 5 рет ойнататын тег жаз, астына шексіз ойнататын екінші тегті қос.\n\n${OLD}`,
          solution: '<bgsound src="duet.mid" loop="5">\n<bgsound src="duet.mid" loop="infinite">',
          hint: 'Үлгі: `<bgsound src="..." loop="...">`.',
          covers: ["<bgsound>", "<bgsound src>", "<bgsound loop>"],
          checks: [has('bgsound[src="duet.mid"][loop="5"]', "5 рет ойнайды"), has('bgsound[src="duet.mid"][loop="infinite" i]', "Шексіз ойнайды")]
        }),
        task({
          id: "embed",
          title: "embed арқылы бейне қою",
          text: `\`<embed>\` бетке дыбыс не бейне орнатады.\n\n\`video.avi\` файлын ені 320, биіктігі 240 етіп, автоматты түрде ойналатындай (\`autostart\`) және басқару тақтасы көрінетіндей (\`hidden="false"\`) қой.\n\n${OLD}`,
          solution: '<embed src="video.avi" width="320" height="240" autostart="true" hidden="false">',
          hint: "`autostart` пен `hidden` мәндері: `true` немесе `false`.",
          covers: ["<embed>", "<embed src>", "<embed width>", "<embed height>", "<embed autostart>", "<embed hidden>"],
          checks: [
            has('embed[src="video.avi"]', '`src="video.avi"`'),
            has('embed[width="320"][height="240"]', "Ені 320, биіктігі 240"),
            has('embed[autostart="true" i]', '`autostart="true"`'),
            has('embed[hidden="false" i]', '`hidden="false"`')
          ]
        }),
        task({
          id: "embed-repeat",
          title: "embed: қайталау",
          text: "`repeat` қайталауға рұқсат береді, `play_loop` қайталау санын көрсетеді. `loop` атрибуты `true` немесе `false` мәнін алады.\n\nЕкі `<embed>` жаз: `duet.mid` 3 рет қайталансын (`repeat` + `play_loop`), `song.mp3` үшін `loop` қосулы болсын.",
          solution: '<embed src="duet.mid" repeat="true" play_loop="3">\n<embed src="song.mp3" loop="true">',
          hint: "`play_loop` тек `repeat=\"true\"` болғанда мағыналы.",
          covers: ["<embed repeat>", "<embed play_loop>", "<embed loop>"],
          checks: [has('embed[src="duet.mid"][repeat="true" i][play_loop="3"]', '`repeat="true"` және `play_loop="3"`'), has('embed[src="song.mp3"][loop="true" i]', '`loop="true"`')]
        }),
        task({
          id: "embed-extra",
          title: "embed: түрі, сапасы, плагині",
          text: "`type` файлдың түрі, `quality` сапасы, `alt` балама мазмұны, `pluginspage` плагин жүктелетін адрес.\n\n`Baiterek.swf` файлына мыналарды бер: түрі `application/x-shockwave-flash`, сапасы `high`, баламасы `Бәйтерек`, плагині `http://www.macromedia.com/go/getflashplayer`.",
          files: '<embed src="Baiterek.swf">',
          solution: '<embed src="Baiterek.swf" type="application/x-shockwave-flash" quality="high" alt="Бәйтерек" pluginspage="http://www.macromedia.com/go/getflashplayer">',
          hint: "Төрт атрибутты бос орынмен бөліп жаз.",
          covers: ["<embed type>", "<embed quality>", "<embed alt>", "<embed pluginspage>"],
          checks: [
            has('embed[type="application/x-shockwave-flash" i]', "`type` дұрыс"),
            has('embed[quality="high" i]', '`quality="high"`'),
            has('embed[alt="Бәйтерек"]', '`alt="Бәйтерек"`'),
            has('embed[pluginspage="http://www.macromedia.com/go/getflashplayer"]', "`pluginspage` дұрыс")
          ]
        }),
        task({
          id: "video-link",
          title: "Бейнеге сілтеме",
          text: "Бейнені бетке салмай, оған сілтеме ғана қоюға болады: `<a href=\"бейнефайл\">сипаттама</a>`.\n\n`nauryz.mpg` файлына `Наурыз тойы` деген сілтеме жаса.",
          solution: '<a href="nauryz.mpg">Наурыз тойы</a>',
          hint: "Бұл кәдімгі `<a>` сілтемесі, адресі бейнефайл.",
          covers: ["бейнеге гиперсілтеме"],
          checks: [text('a[href="nauryz.mpg"]', "Наурыз тойы", "`nauryz.mpg` файлына сілтеме бар")]
        }),
        task({
          id: "audio",
          title: "audio тегі",
          text: "`<audio>` жұпты тег. `controls` басқару тақтасын қосады, `loop` қайталайды, `muted` дыбысын өшіреді, `preload` файлды бетпен бірге жүктейді. Бұл атрибуттардың мәні жазылмаса да болады.\n\n`sound1.mp3` файлын осы төрт атрибутпен қой. Тег қолдау таппаса көрінетін `Браузер аудионы қолдамайды` мәтінін ішіне жаз.",
          solution: '<audio src="sound1.mp3" controls loop muted preload>Браузер аудионы қолдамайды</audio>',
          hint: "`<audio src=\"...\" controls loop muted preload>мәтін</audio>`.",
          covers: ["<audio>", "<audio src>", "<audio controls>", "<audio loop>", "<audio muted>", "<audio preload>"],
          checks: [
            has('audio[src="sound1.mp3"]', '`src="sound1.mp3"`'),
            ...["controls", "loop", "muted", "preload"].map((v) => has(`audio[${v}]`, `\`${v}\` бар`)),
            text("audio", "Браузер аудионы қолдамайды", "Балама мәтін жазылды")
          ]
        }),
        task({
          id: "audio-source",
          title: "Бірнеше формат: source",
          text: "Браузерлер әртүрлі форматты қолдайды. `<source>` бірнеше файл ұсынады, браузер біріншісінен бастап ойната алатынын таңдайды.\n\n`<audio controls autoplay>` ішіне `sound1.ogg`, одан кейін `sound1.mp3` дереккөзін қой.",
          solution: '<audio controls autoplay>\n  <source src="sound1.ogg">\n  <source src="sound1.mp3">\n</audio>',
          hint: "`<source>` жұпсыз тег. `<audio>` тегінің өзінде `src` болмайды.",
          covers: ["<source>", "<audio autoplay>"],
          checks: [
            has("audio[controls][autoplay]", "`controls` пен `autoplay` бар"),
            test('$$raw("audio > source").map((e) => e.getAttribute("src")).join() === "sound1.ogg,sound1.mp3"', "Екі `<source>` дұрыс ретпен")
          ]
        }),
        task({
          id: "video",
          title: "video тегі",
          text: "`<video>` бейне қояды. `poster` бейне ойнамай тұрғанда көрінетін сурет.\n\n`video1.mp4` файлын ені 320, биіктігі 180, постері `poster.jpg`, басқару тақтасы бар етіп қой.",
          solution: '<video src="video1.mp4" width="320" height="180" poster="poster.jpg" controls></video>',
          hint: "`<video ...></video>` жабылуы керек.",
          covers: ["<video>", "<video src>", "<video width>", "<video height>", "<video poster>", "<video controls>"],
          checks: [
            has('video[src="video1.mp4"]', '`src="video1.mp4"`'),
            has('video[width="320"][height="180"]', "Ені 320, биіктігі 180"),
            has('video[poster="poster.jpg"]', '`poster="poster.jpg"`'),
            has("video[controls]", "`controls` бар"),
            code("</video>", "`</video>` жабылды")
          ]
        }),
        task({
          id: "video-autoplay",
          title: "video: автоматты ойнату",
          text: "`autoplay` бет ашылғанда бірден ойнатады, `loop` аяқталған соң басынан бастайды.\n\nЕкі форматты бейне жаз: `video1.webm` және `video1.mp4`. Ол автоматты түрде ойнап, қайталанып тұрсын.",
          solution: '<video autoplay loop>\n  <source src="video1.webm">\n  <source src="video1.mp4">\n</video>',
          hint: "Екі формат үшін `<source>` қолдан.",
          covers: ["<video autoplay>", "<video loop>"],
          checks: [has("video[autoplay][loop]", "`autoplay` пен `loop` бар"), test('$$raw("video > source").map((e) => e.getAttribute("src")).join() === "video1.webm,video1.mp4"', "Екі `<source>` дұрыс ретпен")]
        })
      ]
    },
    {
      title: "Анимация",
      tasks: [
        task({
          id: "object",
          title: "object пен param",
          text: `\`<object>\` браузер өзі түсінбейтін объектіні қосады, \`<param>\` оған бастапқы мән береді.\n\nЕні 480, биіктігі 200 \`<object>\` жаз. Ішінде үш \`<param>\`: \`movie\` = \`Baiterek.swf\`, \`quality\` = \`high\`, \`bgcolor\` = \`#FFFFFF\`. Ескі браузерлер үшін ішіне \`<embed src="Baiterek.swf">\` қос.\n\n${OLD}`,
          solution: '<object width="480" height="200">\n  <param name="movie" value="Baiterek.swf">\n  <param name="quality" value="high">\n  <param name="bgcolor" value="#FFFFFF">\n  <embed src="Baiterek.swf">\n</object>',
          hint: 'Әр параметр бөлек тег: `<param name="movie" value="Baiterek.swf">`.',
          covers: ["<object>", '<param name="movie">', '<param name="quality">', '<param name="bgcolor">'],
          checks: [
            has('object[width="480"][height="200"]', "Ені 480, биіктігі 200"),
            has('object > param[name="movie"][value="Baiterek.swf"]', "`movie` параметрі"),
            has('object > param[name="quality"][value="high" i]', "`quality` параметрі"),
            has('object > param[name="bgcolor"][value="#FFFFFF" i]', "`bgcolor` параметрі"),
            has('object > embed[src="Baiterek.swf"]', "Ішінде `<embed>` бар")
          ]
        })
      ]
    },
    {
      title: "Форма элементтері",
      tasks: [
        task({
          id: "input-text",
          title: "Мәтін өрісі",
          text: "Форманың коды `<form>` ішінде тұрады, ең маңызды элементі `<input>`.\n\nФорма жаз: `Логин:` жазуы мен аты `login` болатын мәтін өрісі, келесі жолда `Құпиясөз:` жазуы мен аты `password` болатын өріс.",
          solution: '<form>\n  Логин:<br>\n  <input type="text" name="login"><br>\n  Құпиясөз:<br>\n  <input type="text" name="password">\n</form>',
          hint: '`<input type="text" name="login">`. Нағыз сайтта құпиясөзге `type="password"` қойған дұрыс, ол да қабылданады.',
          covers: ["<form>", '<input type="text">'],
          checks: [has('form input[type="text" i][name="login"]', '`type="text"`, `name="login"`'), has('form input[name="password"]', '`name="password"` өрісі'), test('/Логин[\\s\\S]*Құпиясөз/.test(doc.body.textContent)', "Екі өрістің де жазуы бар")]
        }),
        task({
          id: "input-radio",
          title: "Қосқыш: radio",
          text: "`radio` опциялардың біреуін ғана таңдатады. Ол үшін бәрінің `name` мәні бірдей болуы керек, `checked` алдын ала таңдап қояды.\n\n`gender` тобын жаз: `male` мәнді `Ер` (алдын ала таңдалған) және `female` мәнді `Әйел`.",
          solution: '<form>\n  <input type="radio" name="gender" value="male" checked> Ер<br>\n  <input type="radio" name="gender" value="female"> Әйел<br>\n</form>',
          hint: "`checked` тек бірінші `<input>`-та тұрады.",
          covers: ['<input type="radio">', "checked"],
          checks: [has('form input[type="radio" i][name="gender"][value="male"][checked]', "`male` нұсқасы алдын ала таңдалған"), has('form input[type="radio" i][name="gender"][value="female"]:not([checked])', "`female` нұсқасы бар")]
        }),
        task({
          id: "input-submit",
          title: "Жіберу батырмасы",
          text: "`submit` формадағы деректі серверге жібереді. `method` жіберу әдісі, `action` қабылдайтын скрипт.\n\nДеректі `POST` әдісімен `action_page.php` файлына жіберетін форма жаз, батырманың жазуы `OK` болсын.",
          solution: '<form method="post" action="action_page.php">\n  <input type="submit" value="OK">\n</form>',
          hint: "`method` пен `action` `<form>` тегіне жазылады.",
          covers: ['<input type="submit">', "<form method>", "<form action>"],
          checks: [has('form[method="post" i]', '`method="post"`'), has('form[action="action_page.php"]', '`action="action_page.php"`'), has('form input[type="submit" i][value="OK"]', "`OK` батырмасы")]
        }),
        task({
          id: "select",
          title: "Ашылмалы тізім",
          text: "`<select>` ашылмалы тізім, `<option>` оның жолы, `value` серверге кететін мән.\n\nАты `country` болатын тізім жаз. Бірінші жолы мәнсіз `Елді таңдаңдар`, содан кейін `Қазақстан`, `Ресей`, `Беларусь`, олардың `value` мәні де сол атау.",
          solution: '<select name="country">\n  <option>Елді таңдаңдар</option>\n  <option value="Қазақстан">Қазақстан</option>\n  <option value="Ресей">Ресей</option>\n  <option value="Беларусь">Беларусь</option>\n</select>',
          hint: "Әр `<option>` жабылуы керек.",
          covers: ["<select>", "<option>", "<option value>"],
          checks: [has('select[name="country"]', '`<select name="country">`'), count("select > option", 4, "Төрт `<option>` бар"), test('$$raw("option[value]").map((e) => e.getAttribute("value")).join() === "Қазақстан,Ресей,Беларусь"', "Үш елдің `value` мәні дұрыс")]
        })
      ]
    },
    {
      title: "Фреймдер",
      tasks: [
        task({
          id: "frameset-cols",
          title: "Терезені тік бөлу",
          text: "Фрейм құжатында `<body>` болмайды, оның орнына `<frameset>` тұрады. `cols` терезені бағандарға бөледі, `<frame src>` әр бөлікке құжат шақырады.\n\nСол жағы 25%, қалғаны (`*`) оң жақта болатын бет жаз. Сол жақта `panel.htm`, оң жақта `home1.htm` ашылсын.\n\nКонспектіде `<COLS=\"25%\">` бөлек тег сияқты басылған, дұрысы `<frameset>` тегінің атрибуты.",
          files: { "index.html": "<html>\n<head>\n  <title>Жаңалықтар</title>\n</head>\n\n</html>", "panel.htm": "<h3>Мәзір</h3>", "home1.htm": "<h1>Жаңалықтар</h1>" },
          solution: { "index.html": '<html>\n<head>\n  <title>Жаңалықтар</title>\n</head>\n<frameset cols="25%,*">\n  <frame src="panel.htm">\n  <frame src="home1.htm">\n</frameset>\n</html>', "panel.htm": "<h3>Мәзір</h3>", "home1.htm": "<h1>Жаңалықтар</h1>" },
          hint: '`<frameset cols="25%,*">`, ішінде екі `<frame>`. Бөлік саны фрейм санына тең болуы керек.',
          covers: ["<frameset>", "<frameset cols>", "<frame>", "<frame src>"],
          checks: [
            test('/^25%\\s*,\\s*(\\*|75%)$/.test(doc.querySelector("frameset")?.getAttribute("cols") || "")', "`cols` терезені 25% және қалғанына бөлді"),
            test('$$raw("frameset > frame").map((e) => e.getAttribute("src")).join() === "panel.htm,home1.htm"', "Екі `<frame>` дұрыс ретпен"),
            test("!/<body/i.test(files['index.html'])", "`<body>` тегі жоқ")
          ]
        }),
        task({
          id: "frameset-rows",
          title: "Көлденең бөлу және ішкі frameset",
          text: "`rows` терезені жолдарға бөледі. `<frameset>` ішіне тағы `<frameset>` салуға болады.\n\nТерезенің жоғарғы 100 пикселінде `top.htm` тұрсын. Қалған бөлігі екі бағанға бөлінсін: 30% `panel.htm`, қалғаны `home1.htm`.",
          files: { "index.html": "", "top.htm": "<h2>Мектеп сайты</h2>", "panel.htm": "<h3>Мәзір</h3>", "home1.htm": "<h1>Басты бет</h1>" },
          solution: { "index.html": '<frameset rows="100,*">\n  <frame src="top.htm">\n  <frameset cols="30%,*">\n    <frame src="panel.htm">\n    <frame src="home1.htm">\n  </frameset>\n</frameset>', "top.htm": "<h2>Мектеп сайты</h2>", "panel.htm": "<h3>Мәзір</h3>", "home1.htm": "<h1>Басты бет</h1>" },
          hint: "Сыртқы `rows=\"100,*\"` ішінде бір `<frame>` және бір `<frameset>` болады.",
          covers: ["<frameset rows>", "ішкі <frameset>"],
          checks: [
            test('/^100\\s*,\\s*\\*$/.test(doc.querySelector("frameset")?.getAttribute("rows") || "")', '`rows="100,*"`'),
            has('frameset > frame[src="top.htm"]', "Жоғарыда `top.htm`"),
            test('$$raw("frameset frameset[cols] > frame").map((e) => e.getAttribute("src")).join() === "panel.htm,home1.htm"', "Ішкі `<frameset cols>` ішінде екі фрейм")
          ]
        })
      ]
    }
  ]
};
