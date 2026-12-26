import { guide, step, type TrackGuide } from "@/lib/practice/guides/guide";

const OLD = " Қазіргі браузерлер бұл тегті орындамайды, сондықтан экранда ештеңе ойнамайды. ҰБТ-да жазылуы сұралады.";
const imageAlign = (place: string, value: string, meaning: string) =>
  step(`${place} азатжолдағы \`<img>\` тегіне \`align\` атрибутын \`${value}\` мәнімен қос: ${meaning}.`, '<img src="smile.png" align="орны">');

export const multimediaGuide: TrackGuide = {
  img: guide("`<img>` бетке сурет қояды. `src` ішіне суреттің файл атын жазасың. Тег жабылмайды.", step("`<p>` азатжолын ашып, ішіне `abai.jpg` суретін қой.", '<p><img src="сурет.jpg"></p>')),
  "img-alt-title": guide(
    "`alt` сурет ашылмай қалса көрінетін мәтін. `title` тінтуірді суретке апарғанда шығатын мәтін.",
    step("Дайын `<img>` тегіне `alt` қос, мәні: `Абай фотосуреті`.", 'alt="мәтін"'),
    step("Сол тегке `title` қос, мәні: `Абай Құнанбайұлы`.", 'title="мәтін"')
  ),
  "img-size": guide(
    "Суреттің ені, биіктігі және жиегі `<img>` атрибуттарымен беріледі. Сандар пиксельді білдіреді, `px` жазылмайды.",
    step("`<img>` тегіне енін қос: `width` мәні `210`.", 'width="сан"'),
    step("Биіктігін қос: `height` мәні `111`.", 'height="сан"'),
    step("Жиегін қос: `border` мәні `3`.", 'border="сан"')
  ),
  "img-space": guide(
    "`vspace` суреттің үсті мен астынан, `hspace` екі бүйірінен бос орын қалдырады.",
    step("`<img>` тегіне `vspace` атрибутын `8` мәнімен қос.", 'vspace="сан"'),
    step("Сол тегке `hspace` атрибутын `20` мәнімен қос.", 'hspace="сан"')
  ),
  "img-align": guide(
    "`align` сурет пен мәтіннің бір-біріне қалай орналасатынын айтады.",
    imageAlign("Бірінші", "top", "мәтін суреттің жоғарғы шетінде"),
    imageAlign("Екінші", "middle", "мәтін суреттің ортасында"),
    imageAlign("Үшінші", "bottom", "мәтін суреттің төменгі шетінде"),
    imageAlign("Төртінші", "left", "сурет сол жақта"),
    imageAlign("Бесінші", "right", "сурет оң жақта")
  ),
  "br-clear": guide(
    "Сурет бүйірде тұрса, мәтін оны айналып өтеді. `<br clear>` мәтінді суреттің астынан бастайды. Мәні сурет тұрған жақты көрсетеді.",
    step("Үш бос жолға үш `<br>` жаз. Бірінші мәтіннен кейін `clear` мәні `left`, екіншісінен кейін `right`, үшіншісінен кейін `all`.", '<br clear="жағы">')
  ),
  "img-paths": guide(
    "Суреттің адресі оның қайда тұрғанына байланысты. Үш суреттің де файл аты `picture.jpg`, тек орны әртүрлі.",
    step("Бірінші сурет `myfoto` бумасының ішінде. Буманың аты, `/`, сосын файлдың аты жазылады.", '<img src="бума/файл.jpg">'),
    step("Екінші сурет бір деңгей жоғарыда тұр. Жоғары шығу `../` деп жазылады.", '<img src="../файл.jpg">'),
    step("Үшінші сурет интернетте. Толық адресін жаз: `http://www.site.kz/foto/picture.jpg`. Бұл мысал адрес, сурет ашылмайды.", '<img src="http://сайт/бума/файл.jpg">')
  ),
  "body-background": guide("`<body>` тегінің `background` атрибуты суретті қайталап, бүкіл беттің фонын толтырады.", step("`<body>` тегіне `background` қос, мәні: `fon.jpg`.", '<body background="сурет.jpg">')),
  "img-map": guide(
    "Сурет-картада суреттің әр бөлігі бөлек сілтеме болады. Бөліктердің координаты `<map>` ішінде дайын тұр.",
    step("Бірінші `<img>` тегін картаға байла: `usemap` мәні `#karta`.", '<img src="map.jpg" usemap="#картаның аты">'),
    step("Дайын тұрған `<map name=\"karta\">` бөлігін өзгертпе.", '<map name="картаның аты">'),
    step("`</body>` жолының алдына `server.php` сілтемесін жаз. Ішіне тағы бір `map.jpg` суретін қойып, оған мәнсіз `ismap` атрибутын қос.", '<a href="файл.php"><img src="сурет.jpg" ismap></a>')
  ),
  bgsound: guide(
    `\`<bgsound>\` бет ашылғанда фонда дыбыс ойнатады. \`loop\` неше рет ойнайтынын айтады.${OLD}`,
    step("Бірінші тегті жаз: `src` мәні `duet.mid`, `loop` мәні `5`.", '<bgsound src="дыбыс.mid" loop="сан">'),
    step("Екінші тегті жаз: файлы сол `duet.mid`, `loop` мәні `infinite` (тоқтамайды).", '<bgsound src="дыбыс.mid" loop="мәні">')
  ),
  embed: guide(
    `\`<embed>\` бетке бейне не дыбыс қояды. Барлық атрибутты бір тегке жазасың.${OLD}`,
    step("`<embed>` тегін жазып, `src` мәнін `video.avi` қыл.", '<embed src="бейне.avi">'),
    step("Енін `320`, биіктігін `240` қыл.", 'width="сан" height="сан"'),
    step("Өзі ойнала бастауы үшін `autostart` мәнін `true` қыл.", 'autostart="true немесе false"'),
    step("Басқару тақтасы жасырылмауы үшін `hidden` мәнін `false` қыл.", 'hidden="true немесе false"')
  ),
  "embed-repeat": guide(
    `\`repeat\` қайталауды қосады, \`play_loop\` қайталау санын береді. \`loop\` тек қосады не өшіреді.${OLD}`,
    step("Бірінші `<embed>` жаз: `src` мәні `duet.mid`, `repeat` мәні `true`, `play_loop` мәні `3`.", '<embed src="дыбыс.mid" repeat="true" play_loop="сан">'),
    step("Екінші `<embed>` жаз: `src` мәні `song.mp3`, `loop` мәні `true`.", '<embed src="дыбыс.mp3" loop="true немесе false">')
  ),
  "embed-extra": guide(
    `Дайын \`<embed>\` тегіне төрт атрибут қосасың.${OLD}`,
    step("Файлдың түрін бер: `type` мәні `application/x-shockwave-flash`.", 'type="файл түрі"'),
    step("Сапасын бер: `quality` мәні `high`.", 'quality="сапасы"'),
    step("Балама мәтінін бер: `alt` мәні `Бәйтерек`.", 'alt="мәтін"'),
    step("Плагин жүктелетін адресті бер: `pluginspage` мәні `http://www.macromedia.com/go/getflashplayer`.", 'pluginspage="http://адрес"')
  ),
  "video-link": guide("Бейнені бетке қоймай, оған сілтеме жасауға болады. Басқанда файл ашылады.", step("Сілтеме жаз. Файлы: `nauryz.mpg`, мәтіні: `Наурыз тойы`.", '<a href="бейне.mpg">мәтін</a>')),
  audio: guide(
    "`<audio>` дыбыс ойнатқыш қояды. `src` атрибутынан басқаларына мән жазылмайды, тек аты жазылады.",
    step("`<audio>` тегін ашып, жап. `src` мәні `sound1.mp3`.", '<audio src="дыбыс.mp3"></audio>'),
    step("Ойнату батырмалары көрінуі үшін `controls` қос.", '<audio src="дыбыс.mp3" controls>'),
    step("Дыбыс қайталануы үшін `loop` қос.", "controls loop"),
    step("Дыбыс өшірулі тұруы үшін `muted` қос.", "controls loop muted"),
    step("Файл бетпен бірге жүктелуі үшін `preload` қос.", "controls loop muted preload"),
    step("`<audio>` мен `</audio>` арасына мәтін жаз: `Браузер аудионы қолдамайды`.", "<audio …>мәтін</audio>")
  ),
  "audio-source": guide(
    "Бір дыбыстың бірнеше форматын `<source>` арқылы беруге болады. Браузер өзі түсінетін біріншісін ойнатады.",
    step("`<audio>` тегін жазып, `controls` және `autoplay` атрибуттарын қос. Бұл жолы `src` жазылмайды.", "<audio controls autoplay>\n\n</audio>"),
    step("Ішіне екі `<source>` жаз: алдымен `sound1.ogg`, сосын `sound1.mp3`.", '<source src="дыбыс.ogg">')
  ),
  video: guide(
    "`<video>` бейне ойнатқыш қояды. Барлық атрибутты ашылатын тегке жазасың.",
    step("`<video>` тегін жаз, `src` мәні `video1.mp4`.", '<video src="бейне.mp4">'),
    step("Енін `320`, биіктігін `180` қыл.", 'width="сан" height="сан"'),
    step("Ойнағанша көрінетін суретті қос: `poster` мәні `poster.jpg`.", 'poster="сурет.jpg"'),
    step("Ойнату батырмалары көрінуі үшін мәнсіз `controls` қос.", "<video … controls>"),
    step("Соңында `</video>` деп жап.", "<video …></video>")
  ),
  "video-autoplay": guide(
    "`autoplay` бейнені бет ашылғанда қосады, `loop` аяқталған соң қайта бастайды.",
    step("`<video>` тегін жазып, мәнсіз `autoplay` және `loop` атрибуттарын қос.", "<video autoplay loop>\n\n</video>"),
    step("Ішіне екі `<source>` жаз: алдымен `video1.webm`, сосын `video1.mp4`.", '<source src="бейне.webm">')
  ),
  object: guide(
    `\`<object>\` бетке анимация сияқты сыртқы нысан қояды. \`<param>\` оған баптау береді: \`name\` баптаудың аты, \`value\` мәні.${OLD}`,
    step("`<object>` тегін ашып, жап. Ені `480`, биіктігі `200`.", '<object width="сан" height="сан">\n\n</object>'),
    step("Ішіне бірінші `<param>` жаз: аты `movie`, мәні `Baiterek.swf`.", '<param name="аты" value="мәні">'),
    step("Екінші `<param>` жаз: аты `quality`, мәні `high`.", '<param name="аты" value="мәні">'),
    step("Үшінші `<param>` жаз: аты `bgcolor`, мәні `#FFFFFF`.", '<param name="аты" value="мәні">'),
    step("`<object>` ішіне, `<param>` жолдарынан кейін, `<embed>` жаз: `src` мәні `Baiterek.swf`.", '<embed src="файл.swf">')
  ),
  "input-text": guide(
    "Форма `<form>` ішінде тұрады. `<input type=\"text\">` бір жолдық мәтін өрісін жасайды, `name` өрістің аты.",
    step("`<form>` ашып, ішіне мәтін өрісін жаз: `type` мәні `text`, `name` мәні `login`.", '<form>\n  <input type="text" name="аты">\n</form>'),
    step("`<br>` қойып, келесі жолға екінші өрісті жаз: `name` мәні `password`.", '<br>\n<input type="text" name="аты">'),
    step("Бірінші өрістің алдына `Логин:`, екіншісінің алдына `Құпиясөз:` деп жаз.", 'Жазуы: <input type="text" name="аты">')
  ),
  "input-radio": guide(
    "`radio` бірнеше нұсқаның біреуін ғана таңдатады. Ол үшін барлық нұсқаның `name` мәні бірдей болады.",
    step("Бірінші нұсқаны жаз: `name` мәні `gender`, `value` мәні `male`, соңына мәнсіз `checked` қос. Тегтен кейін `Ер` деп жаз.", '<input type="radio" name="топ" value="мәні" checked> жазуы'),
    step("Екінші нұсқаны жаз: `name` мәні сол `gender`, `value` мәні `female`. Тегтен кейін `Әйел` деп жаз.", '<input type="radio" name="топ" value="мәні"> жазуы')
  ),
  "input-submit": guide(
    "Форманың `method` атрибуты деректі қалай, `action` қайда жіберетінін айтады. `submit` батырмасы форманы жібереді.",
    step("`<form>` тегін жазып, `method` мәнін `post` қыл.", '<form method="әдіс">\n\n</form>'),
    step("Сол `<form>` тегіне `action` қос, мәні: `action_page.php`.", '<form method="әдіс" action="файл.php">'),
    step("Форманың ішіне жіберу батырмасын жаз: `type` мәні `submit`, `value` мәні `OK`.", '<input type="submit" value="жазуы">')
  ),
  select: guide(
    "`<select>` ашылмалы тізім, әр жолы `<option>`. `value` серверге жіберілетін мән.",
    step("`<select>` тегін ашып, жап. `name` мәні `country`.", '<select name="аты">\n\n</select>'),
    step("Ішіне төрт `<option>` жаз. Мәтіндері: `Елді таңдаңдар`, `Қазақстан`, `Ресей`, `Беларусь`.", "<option>мәтін</option>"),
    step("Үш елдің `<option>` тегіне `value` қос, мәні елдің атымен бірдей. `Елді таңдаңдар` жолына `value` керек емес.", '<option value="ел">ел</option>')
  ),
  "frameset-cols": guide(
    "`<frameset>` терезені бөліктерге бөледі, әр бөлікте бөлек бет ашылады. `cols` тік бағандардың енін береді, `*` қалған бөлік дегенді білдіреді. Кейбір конспектіде ол бөлек тег болып қате басылған.",
    step("`</head>` тегінен кейінгі бос жолға `<frameset>` жаз, `cols` мәні `25%,*`.", '<frameset cols="сан%,*">\n\n</frameset>'),
    step("Ішіне екі `<frame>` жаз: алдымен `panel.htm` (сол жақ), сосын `home1.htm` (оң жақ).", '<frame src="бет.htm">'),
    step("`<body>` тегін жазба: фреймді бетте оның орнында `<frameset>` тұрады.", "<html>\n<head>…</head>\n<frameset …>…</frameset>\n</html>")
  ),
  "frameset-rows": guide(
    "`rows` терезені көлденең жолдарға бөледі. Бір бөлікті қайта бөлу үшін `<frame>` орнына екінші `<frameset>` жазылады.",
    step("`</head>` тегінен кейінгі бос жолға `<frameset>` жаз, `rows` мәні `100,*`: жоғарғы жол 100 пиксель, төменгісі қалғаны.", '<frameset rows="сан,*">\n\n</frameset>'),
    step("Ішіне бірінші `<frame>` жаз: `top.htm`.", '<frame src="бет.htm">'),
    step("Оның астына екінші `<frameset>` жаз, `cols` мәні `30%,*`. Ішіне екі `<frame>`: `panel.htm`, `home1.htm`.", '<frameset cols="сан%,*">\n  <frame src="бет.htm">\n  <frame src="бет.htm">\n</frameset>')
  )
};
