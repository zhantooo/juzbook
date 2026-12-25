import { count, has, htmlTask as task, test, text } from "@/lib/practice/dsl";
import type { PracticeTrack } from "@/lib/practice/types";

export const webTrack: PracticeTrack = {
  id: "web",
  title: "Web-программалау",
  description: "Web-беттің бес бөлігін құру, сайттың физикалық құрылымы және тестілеу: дайын сайттың қатесін табу.",
  lang: "web",
  source: "Web-программалау.pdf",
  sections: [
    {
      title: "Web-беттің құрылымы",
      tasks: [
        task({
          id: "layout",
          title: "Беттің бес бөлігі",
          text: "Кез келген web-бет стандартты бөліктерден тұрады: тақырып, навигациялық мәзір, негізгі мазмұн, бүйір панель, төменгі колонтитул (футер).\n\nБес `<div>` жазып, оларға осы ретпен мына `id` мәндерін бер: `header`, `nav`, `main`, `sidebar`, `footer`. Әрқайсысына бір сөйлем жаз.",
          solution: '<div id="header">JUZ мектебі</div>\n<div id="nav">Мәзір</div>\n<div id="main">Негізгі мәтін</div>\n<div id="sidebar">Пайдалы сілтемелер</div>\n<div id="footer">Байланыс: Алматы қ.</div>',
          hint: 'Үлгі: `<div id="header">Сайт атауы</div>`.',
          covers: ["тақырып", "навигациялық мәзір", "негізгі мазмұны", "бүйір панель", "төменгі колонтитул"],
          checks: [
            test('$$raw("div[id]").map((e) => e.id).join() === "header,nav,main,sidebar,footer"', "Бес бөлік дұрыс ретпен тұр"),
            test('$$raw("div[id]").length === 5 && $$raw("div[id]").every((e) => norm(e.textContent))', "Бос бөлік жоқ")
          ]
        }),
        task({
          id: "navigation",
          title: "Навигациялық мәзір",
          text: "Навигация сайттың негізгі бөлімдеріне апарады және барлық бетте бірдей тұрады.\n\n`nav` блогына үш сілтеме жаз: `index.html` (Басты бет), `sabaq.html` (Сабақтар), `bailanys.html` (Байланыс).",
          files: '<div id="nav">\n\n</div>',
          solution: '<div id="nav">\n  <a href="index.html">Басты бет</a>\n  <a href="sabaq.html">Сабақтар</a>\n  <a href="bailanys.html">Байланыс</a>\n</div>',
          hint: "Үш `<a href>` керек.",
          covers: ["навигациялық құрылым"],
          checks: [text('#nav a[href="index.html"]', "Басты бет", "Басты бетке сілтеме"), text('#nav a[href="sabaq.html"]', "Сабақтар", "Сабақтарға сілтеме"), text('#nav a[href="bailanys.html"]', "Байланыс", "Байланысқа сілтеме")]
        }),
        task({
          id: "folders",
          title: "Сайттың физикалық құрылымы",
          text: "Сайттың файлдары бумаларға бөлінеді. Біздің сайтта `index.html` түбірде, суреттер `img`, стильдер `css`, скриптер `js` бумасында.\n\n`index.html` ішінен үшеуін де қос: `css/style.css`, `js/main.js`, `img/picture.jpg`.",
          files: "<html>\n<head>\n\n</head>\n<body>\n\n</body>\n</html>",
          solution: '<html>\n<head>\n  <link rel="stylesheet" href="css/style.css">\n  <script src="js/main.js"></script>\n</head>\n<body>\n  <img src="img/picture.jpg">\n</body>\n</html>',
          hint: "Стиль `<link rel=\"stylesheet\">`, скрипт `<script src>`, сурет `<img src>`.",
          covers: ["сайттың физикалық құрылымы"],
          checks: [has('link[rel="stylesheet" i][href="css/style.css"]', "`css/style.css` қосылды"), has('script[src="js/main.js"]', "`js/main.js` қосылды"), has('img[src="img/picture.jpg"]', "`img/picture.jpg` қосылды")]
        })
      ]
    },
    {
      title: "Тестілеу",
      tasks: [
        task({
          id: "testing",
          title: "Сайттың қатесін тап",
          text: "Тестілеу кезеңінде сілтеме, мәтін, графика және форма тексеріледі.\n\nБұл бетте төрт қате бар:\n\n1. сілтеменің адресі `href` атрибутымен берілмеген\n\n2. суреттің файл атауы қате: дұрысы `picture.jpg`\n\n3. `Мектеп` сөзінде әріп қатесі бар\n\n4. формада жіберу батырмасы жоқ\n\nБәрін түзет.",
          files: '<h1>Біздің мектп</h1>\n<a hre="sabaq.html">Сабақтар</a>\n<img src="pikture.jpg" alt="Алатау">\n<form method="post" action="form.php">\n  <input type="text" name="aty">\n</form>',
          solution: '<h1>Біздің мектеп</h1>\n<a href="sabaq.html">Сабақтар</a>\n<img src="picture.jpg" alt="Алатау">\n<form method="post" action="form.php">\n  <input type="text" name="aty">\n  <input type="submit" value="Жіберу">\n</form>',
          hint: "Бетті іске қосып, сілтемені басып көр, суретке қара, форманы жіберіп көр.",
          covers: ["сілтеменің жұмысы", "мәтіндегі қателер", "графикалық файлдардың ашылуы", "форманың дұрыстығы"],
          checks: [
            text('a[href="sabaq.html"]', "Сабақтар", "Сілтеме жұмыс істейді"),
            has('img[src="picture.jpg"]', "Сурет ашылады"),
            text("h1", "Біздің мектеп", "Мәтіндегі қате түзелді"),
            has('form input[type="submit" i], form button:not([type="button"])', "Форманың жіберу батырмасы бар")
          ]
        }),
        task({
          id: "full-page",
          title: "Қорытынды: толық бет",
          text: "Сайттың негізгі бетін нөлден жаз. Онда мыналар болсын: `<title>` атауы, `<h1>` тақырып, кемінде екі сілтемелі мәзір, кемінде бір `<p>` мәтін, `<img>` суреті (`alt` мәтінімен) және беттің соңында `mailto:` сілтемесі.",
          files: "",
          solution: '<html>\n<head>\n  <meta charset="utf-8">\n  <title>Менің сайтым</title>\n</head>\n<body>\n  <h1>Менің сайтым</h1>\n  <a href="index.html">Басты бет</a>\n  <a href="suret.html">Суреттер</a>\n  <p>Сайтыма қош келдіңіз!</p>\n  <img src="picture.jpg" alt="Алатау">\n  <hr>\n  <a href="mailto:mektep@example.kz">Маған жазыңыз</a>\n</body>\n</html>',
          hint: "Алдымен `<html>`, `<head>`, `<body>` қаңқасын жазып ал.",
          covers: ["сайтты программалау"],
          checks: [
            test('norm(doc.title) !== ""', "`<title>` бар"),
            has("body h1", "`<h1>` бар"),
            count('a[href]:not([href^="mailto:"])', 2, "Мәзірде кемінде екі сілтеме бар"),
            has("p", "`<p>` мәтіні бар"),
            has('img[src][alt]:not([alt=""])', "Суретте `alt` мәтіні бар"),
            has('a[href^="mailto:"]', "`mailto:` сілтемесі бар")
          ]
        })
      ]
    }
  ]
};
