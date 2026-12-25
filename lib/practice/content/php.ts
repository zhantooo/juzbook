import { code, phpTask as task, probe, result, test } from "@/lib/practice/dsl";
import type { PracticeTrack } from "@/lib/practice/types";

const MUSIC = "kaz_mus_instruments";

const CONNECT = `$conn = mysql_connect("localhost", "root", "");
if (!$conn) {
  die('Did not connect: ' . mysql_error());
}
mysql_select_db("kaz_mus_instruments", $conn);
mysql_query("SET NAMES utf8", $conn);
`;

const FORM_PAGE = (php: string, form: string) => `<?php
${php}?>
<!DOCTYPE html>
<html>
<head>
  <title>Музыкалық аспаптар</title>
  <meta charset="UTF-8">
</head>
<body>
  <h1>Музыкалық аспаптар</h1>
${form}</body>
</html>`;

const FORM = `  <form method="post" action="<?php echo $_SERVER['PHP_SELF']; ?>">
    Аспаптың аты: <input type="text" name="name_ins" value="">
    <br>
    <input type="submit" value="Save">
  </form>
`;

const INSERT = `$name_ins = $_POST["name_ins"] ?? "";
if ($name_ins) {
  $conn = mysql_connect("localhost", "root", "");
  if (!$conn) {
    die('Did not connect: ' . mysql_error());
  }
  mysql_select_db("kaz_mus_instruments", $conn);
  $sSQL = "INSERT INTO name_instr VALUES (NULL, '$name_ins')";
  mysql_query($sSQL);
} else {
  echo "Бос мәліметтерді енгізуге болмайды";
}
`;

export const phpTrack: PracticeTrack = {
  id: "php",
  title: "PHP және MySQL",
  description: "Сценарий синтаксисі, mysqli арқылы қосылу, сұраныс жіберу, нәтижені шығару, дайын өрнектер (prepare).",
  lang: "php",
  source: "PHP.pdf, Php-сценарийлері.pdf",
  sections: [
    {
      title: "Сценарий синтаксисі",
      tasks: [
        task({
          id: "echo",
          title: "Бірінші сценарий",
          text: "PHP коды `<?php` белгісінен басталып, `?>` белгісімен аяқталады. `echo` мәтін шығарады.\n\n`Сәлем, PHP!` сөзін шығар.",
          files: "<?php\n\n?>",
          solution: '<?php\necho "Сәлем, PHP!";\n?>',
          hint: "Команда нүктелі үтірмен аяқталады.",
          covers: ["<?php ?>", "echo"],
          checks: [code("<\\?(php)?[\\s\\S]*echo", "`echo` PHP кодының ішінде"), result("«Сәлем, PHP!» шықты")]
        }),
        task({
          id: "html-php",
          title: "HTML ішіндегі PHP",
          text: "PHP файлы мәтіннен, HTML тегтерінен және PHP сценарийінен тұрады. HTML бөлігі өзгеріссіз шығады.\n\n`<h1>` ішіне PHP код жазып, `7 * 6` өрнегінің нәтижесін шығар.",
          files: "<html>\n<body>\n  <h1></h1>\n</body>\n</html>",
          solution: "<html>\n<body>\n  <h1><?php echo 7 * 6; ?></h1>\n</body>\n</html>",
          hint: "`<h1><?php echo ...; ?></h1>`",
          covers: ["HTML ішіндегі PHP"],
          checks: [code("<h1>\\s*<\\?", "PHP коды `<h1>` ішінде"), test('norm(doc.querySelector("h1")?.textContent || "") === "42"', "Браузерге дайын 42 саны келді"), code("7\\s*\\*\\s*6", "Нәтижені PHP есептеді")]
        }),
        task({
          id: "short-tag",
          title: "Қысқа тег <? ?>",
          text: "Кітаптағы кодта қысқа `<?` тегі де кездеседі, ол `<?php` сияқты істейді (сервер баптауында қосулы болса).\n\nҚысқа тегті қолданып, `JUZ40` сөзін шығар.",
          solution: '<? echo "JUZ40"; ?>',
          hint: "`<?` белгісінен кейін бос орын қалдыр.",
          covers: ["<? ?>"],
          checks: [code("<\\?\\s+(?!php)", "Қысқа тег `<?` қолданылды"), result("«JUZ40» шықты")]
        }),
        task({
          id: "variables",
          title: "Айнымалы және біріктіру",
          text: "PHP айнымалысы `$` белгісінен басталады. Мәтіндер нүктемен (`.`) біріктіріледі.\n\n`$name` айнымалысына `Домбыра`, `$price` айнымалысына 200000 мәнін беріп, `Домбыра 200000 теңге` деп шығар.",
          files: "<?php\n\n?>",
          solution: '<?php\n$name = "Домбыра";\n$price = 200000;\necho $name . " " . $price . " теңге";\n?>',
          hint: '`echo $name . " " . $price . " теңге";`',
          covers: ["$айнымалы", "нүкте операторы"],
          checks: [code("\\$name\\s*=", "`$name` айнымалысы бар"), code("\\$price\\s*=\\s*200000", "`$price` айнымалысы бар"), code("\\$name\\s*\\.|\\.\\s*\\$name|\\.\\s*\\$price", "Нүктемен біріктірілді"), result("«Домбыра 200000 теңге» шықты")]
        }),
        task({
          id: "comments-printf",
          title: "Түсініктеме және printf",
          text: "Түсініктеме `/* */` арасына жазылады. `printf()` мәнді үлгінің ішіне қояды: `%s` орнына мәтін, `\\n` жаңа жол.\n\nКодқа `/* Хабарлама шығару */` түсініктемесін қос та, `printf(\"Байланыс орнатылмады: %s\\n\", $error);` жолын жаз.",
          files: '<?php\n$error = "Access denied";\n\n?>',
          solution: '<?php\n$error = "Access denied";\n/* Хабарлама шығару */\nprintf("Байланыс орнатылмады: %s\\n", $error);\n?>',
          hint: "`%s` орнына `$error` мәні тұрады.",
          covers: ["/* түсініктеме */", "printf()"],
          checks: [test("/\\/\\*\\s*Хабарлама шығару\\s*\\*\\//.test(src)", "Түсініктеме жазылды"), code("printf\\s*\\(", "`printf()` қолданылды"), result("Хабарлама дұрыс шықты")]
        })
      ]
    },
    {
      title: "Ескі mysql_ функциялары",
      tasks: [
        task({
          id: "mysql-connect",
          title: "mysql_connect және die",
          text: "`mysql_connect(хост, пайдаланушы, құпиясөз)` серверге қосылады. Қосылмаса, `die()` хабарлама шығарып, сценарийді тоқтатады. `mysql_error()` қатенің себебін береді.\n\nҚұпиясөзді әдейі қате қой: `root`, `12345`. Қосылмағанда `Did not connect: ` сөзі мен қатені шығар.\n\nБұл функциялар PHP 7-ден бастап жойылған, бірақ оқулық пен ҰБТ-да кездеседі. Мұндағы орта оларды түсінеді.",
          files: "<?php\n\necho \"Қосылды\";\n?>",
          solution: "<?php\n$conn = mysql_connect(\"localhost\", \"root\", \"12345\");\nif (!$conn) {\n  die('Did not connect: ' . mysql_error());\n}\necho \"Қосылды\";\n?>",
          hint: "`if (!$conn) { die('Did not connect: ' . mysql_error()); }`",
          covers: ["mysql_connect()", "die()", "mysql_error()", "if (!$conn)"],
          checks: [code("mysql_connect\\s*\\(", "`mysql_connect()` шақырылды"), code("die\\s*\\([^;]*mysql_error\\s*\\(", "`die()` ішінде `mysql_error()` бар"), result("Қатенің себебі шығып, код тоқтады")]
        }),
        task({
          id: "mysql-query",
          title: "Өндірушілер тізімін шығару",
          text: "Реті: қосылу, `mysql_select_db()` дерекқорды таңдау, `mysql_query()` сұраныс, `while` ішінде `mysql_fetch_array()` әр жолды алу, `mysql_close()` жабу.\n\n`mysql_connect()` дайын. Қалғанын өзің жаз: `kaz_mus_instruments` базасын таңда, `SET NAMES utf8` сұранысымен кодтауды қой. `producers` кестесінің әр жолынан `id_producers`, `name`, `address` өрістерін бос орынмен бөліп шығар, әр жолдан кейін `<br />` қой.",
          database: MUSIC,
          files: `<?php\n${CONNECT.split("mysql_select_db")[0]}\n\n?>`,
          solution: `<?php\n${CONNECT}\n$result = mysql_query("SELECT * FROM producers");\nwhile ($row = mysql_fetch_array($result)) {\n  echo $row['id_producers'] . " " . $row['name'] . " " . $row['address'];\n  echo "<br />";\n}\nmysql_close($conn);\n?>`,
          hint: "`while ($row = mysql_fetch_array($result)) { echo $row['name']; }`",
          covers: ["mysql_select_db()", "mysql_query()", "SET NAMES utf8", "mysql_fetch_array()", "mysql_close()", "while"],
          checks: [code("mysql_select_db\\s*\\(\\s*[\"']kaz_mus_instruments", "Дерекқор таңдалды"), code("mysql_query\\s*\\(\\s*[\"']set\\s+names\\s+utf8", "Кодтау қойылды: `SET NAMES utf8`"), code("mysql_query\\s*\\(\\s*[\"']select", "`SELECT` сұранысы жіберілді"), code("while\\s*\\([^)]*mysql_fetch_array", "`while` ішінде `mysql_fetch_array()`"), code("mysql_close\\s*\\(", "Қосылым жабылды"), test('$$raw("br").length >= 5', "Әр жолдан кейін `<br />` бар"), result("Бес өндіруші шықты")]
        })
      ]
    },
    {
      title: "mysqli: қосылу",
      tasks: [
        task({
          id: "mysqli-object",
          title: "new mysqli",
          text: "Қазіргі PHP-де `mysqli` сыныбы қолданылады: `new mysqli(хост, пайдаланушы, пароль, дерекқор)`.\n\n`localhost` серверіндегі `db` базасына `student` (паролі `123`) болып қосыл. `connect_errno` қате болса, `Байланыс орнатылмады` деп шығарып, `exit()` қыл. Соңында `Қосылды` деп шығарып, қосылымды `close()` арқылы жап.",
          database: "db",
          files: "<?php\n\n?>",
          solution: '<?php\n$mysqli = new mysqli("localhost", "student", "123", "db");\nif ($mysqli->connect_errno) {\n  printf("Байланыс орнатылмады: %s\\n", $mysqli->connect_error);\n  exit();\n}\necho "Қосылды";\n$mysqli->close();\n?>',
          hint: "Нысанның қасиеті мен әдісі `->` арқылы шақырылады.",
          covers: ["new mysqli()", "connect_errno", "exit()", "$mysqli->close()"],
          checks: [code("new\\s+mysqli\\s*\\(\\s*[\"']localhost[\"']\\s*,\\s*[\"']student[\"']\\s*,\\s*[\"']123[\"']\\s*,\\s*[\"']db[\"']", "Қосылу параметрлері дұрыс"), code("->\\s*connect_errno", "`connect_errno` тексерілді"), code("exit", "`exit()` бар"), code("->\\s*close\\s*\\(", "`close()` шақырылды"), result("«Қосылды» шықты")]
        }),
        task({
          id: "mysqli-error",
          title: "Қосылу қатесін көрсету",
          text: "`connect_error` қатенің мәтінін сақтайды.\n\nЖоқ `mektep` базасына қосылып көр (`student`, `123`). `printf()` арқылы `Байланыс орнатылмады: %s` үлгісімен қатенің себебін шығар.",
          files: "<?php\n\n?>",
          solution: '<?php\n$mysqli = new mysqli("localhost", "student", "123", "mektep");\nif ($mysqli->connect_errno) {\n  printf("Байланыс орнатылмады: %s\\n", $mysqli->connect_error);\n  exit();\n}\n?>',
          hint: "`printf(\"Байланыс орнатылмады: %s\\n\", $mysqli->connect_error);`",
          covers: ["connect_error"],
          checks: [code("->\\s*connect_error", "`connect_error` қолданылды"), result("Себебі шықты: мұндай база жоқ")]
        }),
        task({
          id: "real-connect",
          title: "real_connect",
          text: "Нысанды бос құрып, кейін `real_connect()` арқылы қосылуға да болады.\n\n`new mysqli()` жазып, `real_connect()` арқылы `db` базасына қосыл (`student`, `123`). Сәтті болса, `Қосылды` деп шығар.",
          files: "<?php\n\n?>",
          solution: '<?php\n$mysqli = new mysqli();\n$mysqli->real_connect("localhost", "student", "123", "db");\nif (!$mysqli->connect_errno) {\n  echo "Қосылды";\n}\n$mysqli->close();\n?>',
          hint: "Алдымен `$mysqli = new mysqli();`.",
          covers: ["real_connect()"],
          checks: [code("new\\s+mysqli\\s*\\(\\s*\\)", "Нысан бос құрылды"), code("->\\s*real_connect\\s*\\(", "`real_connect()` шақырылды"), result("«Қосылды» шықты")]
        })
      ]
    },
    {
      title: "mysqli: сұраныс",
      tasks: [
        task({
          id: "mysqli-query",
          title: "Ең үлкен бес мемлекет",
          text: "Функциялық тәсіл: `mysqli_connect()`, `mysqli_query()`, `mysqli_fetch_assoc()`, `mysqli_free_result()`, `mysqli_close()`.\n\nҚосылу дайын. `country` кестесінен жер көлемі ең үлкен 5 мемлекеттің `name` мен `area` мәнін кему ретімен ал да, әр жолға `Ресей 17098246 км` үлгісімен шығар, соңына `<br>` қой.",
          database: "world",
          files: "<?php\n$link = mysqli_connect('localhost', 'user', 'password', 'world');\nif (!$link) {\n  echo \"Деректер базасына қосылмады \" . mysqli_connect_error();\n  exit;\n}\n\n\n?>",
          solution: "<?php\n$link = mysqli_connect('localhost', 'user', 'password', 'world');\nif (!$link) {\n  echo \"Деректер базасына қосылмады \" . mysqli_connect_error();\n  exit;\n}\n\nif ($result = mysqli_query($link, 'select name, area from country order by area desc limit 5')) {\n  while ($row = mysqli_fetch_assoc($result)) {\n    echo $row['name'] . \" \" . $row['area'] . \" км<br>\";\n  }\n  mysqli_free_result($result);\n}\nmysqli_close($link);\n?>",
          hint: "`limit 5` алғашқы бес жолды қалдырады. Жадты `mysqli_free_result()` босатады.",
          covers: ["mysqli_query()", "mysqli_fetch_assoc()", "mysqli_free_result()", "mysqli_close()", "LIMIT"],
          checks: [code("mysqli_query\\s*\\(", "`mysqli_query()` шақырылды"), code("limit\\s+5", "`limit 5` бар"), code("mysqli_fetch_assoc", "`mysqli_fetch_assoc()` қолданылды"), code("mysqli_free_result\\s*\\(", "Жад босатылды"), code("mysqli_close\\s*\\(", "Қосылым жабылды"), result("Бес мемлекет дұрыс ретпен шықты")]
        }),
        task({
          id: "mysqli-connect-fn",
          title: "mysqli_connect функциясы",
          text: "`mysqli_connect(хост, пайдаланушы, пароль, база)` қосыла алмаса, `false` қайтарады, себебін `mysqli_connect_error()`, нөмірін `mysqli_connect_errno()` береді.\n\n`user` болып, қате `000` паролімен `world` базасына қосыл. Қатенің нөмірін, бос орын, сосын себебін шығар.",
          files: "<?php\n\n?>",
          solution: "<?php\n$link = mysqli_connect('localhost', 'user', '000', 'world');\nif (!$link) {\n  echo mysqli_connect_errno() . \" \" . mysqli_connect_error();\n  exit;\n}\n?>",
          hint: "`if (!$link) { echo mysqli_connect_errno() . \" \" . mysqli_connect_error(); }`",
          covers: ["mysqli_connect()", "mysqli_connect_error()", "mysqli_connect_errno()"],
          checks: [code("mysqli_connect\\s*\\(", "`mysqli_connect()` шақырылды"), code("mysqli_connect_errno\\s*\\(", "Қате нөмірі алынды"), code("mysqli_connect_error\\s*\\(", "Қате себебі алынды"), result("Нөмірі 1045 және себебі шықты")]
        })
      ]
    },
    {
      title: "Сұрау үлгілері: prepare",
      tasks: [
        task({
          id: "prepare",
          title: "Параметрлі сұраныс",
          text: "Үлгіде мәннің орнына `?` тұрады, сондықтан ол қауіпсіз. Реті: `prepare()`, `bind_param()`, `execute()`, `bind_result()`, `fetch()`, `close()`.\n\nҚосылу дайын. Жер көлемі `$area`-дан кіші 5 мемлекетті ал (`where area < ? limit 5`), `$area = 100000`. Әр жолға `атауы ауданы көлемі` үлгісімен (`Грузия ауданы 69700`) шығар, соңына `<br>` қой.",
          database: "world",
          files: "<?php\n$mysqli = new mysqli('localhost', 'user', 'password', 'world');\nif (mysqli_connect_errno()) {\n  echo \"Қосылу қатесі: \" . mysqli_connect_error();\n  exit;\n}\n\nif ($stmt = $mysqli->prepare(\"select name, area from country where area < ? limit 5\")) {\n\n}\n$mysqli->close();\n?>",
          solution: "<?php\n$mysqli = new mysqli('localhost', 'user', 'password', 'world');\nif (mysqli_connect_errno()) {\n  echo \"Қосылу қатесі: \" . mysqli_connect_error();\n  exit;\n}\n\nif ($stmt = $mysqli->prepare(\"select name, area from country where area < ? limit 5\")) {\n  $stmt->bind_param(\"i\", $area);\n  $area = 100000;\n  $stmt->execute();\n  $stmt->bind_result($col1, $col2);\n  while ($stmt->fetch()) {\n    echo $col1 . \" ауданы \" . $col2 . \"<br>\";\n  }\n  $stmt->close();\n}\n$mysqli->close();\n?>",
          hint: "`\"i\"` бүтін сан дегенді білдіреді. `bind_result($col1, $col2)` нәтижені екі айнымалыға салады.",
          covers: ["prepare()", "bind_param()", "execute()", "bind_result()", "fetch()", "$stmt->close()"],
          checks: [code("bind_param\\s*\\(\\s*[\"']i[\"']", "`bind_param(\"i\", ...)`"), code("->\\s*execute\\s*\\(", "`execute()`"), code("bind_result\\s*\\(", "`bind_result()`"), code("->\\s*fetch\\s*\\(", "`fetch()`"), code("\\$stmt\\s*->\\s*close", "Өрнек жабылды"), result("Бес мемлекет шықты")]
        }),
        task({
          id: "prepare-string",
          title: "Мәтіндік параметр",
          text: "`bind_param()` ішінде `\"s\"` мәтін, `\"i\"` бүтін сан.\n\n`country` кестесінен `$name = 'Қазақстан'` мемлекетінің астанасын (`capital`) дайын өрнек арқылы тауып шығар.",
          database: "world",
          files: "<?php\n$mysqli = new mysqli('localhost', 'user', 'password', 'world');\n$name = 'Қазақстан';\n\n?>",
          solution: "<?php\n$mysqli = new mysqli('localhost', 'user', 'password', 'world');\n$name = 'Қазақстан';\n$stmt = $mysqli->prepare(\"select capital from country where name = ?\");\n$stmt->bind_param(\"s\", $name);\n$stmt->execute();\n$stmt->bind_result($capital);\n$stmt->fetch();\necho $capital;\n$stmt->close();\n$mysqli->close();\n?>",
          hint: "`where name = ?` деп жаз, `?` тырнақшаға алынбайды.",
          covers: ['bind_param("s")'],
          checks: [code("name\\s*=\\s*\\?", "Сұраныста `?` бар"), code("bind_param\\s*\\(\\s*[\"']s[\"']", "`bind_param(\"s\", ...)`"), result("«Астана» шықты")]
        })
      ]
    }
  ]
};

export const formsTrack: PracticeTrack = {
  id: "forms",
  title: "Формалар және web-есеп",
  description: "PHP формасы: $_POST, PHP_SELF, бос мәнді тексеру, базаға жазу. Музыкалық аспаптар есебін web-бет қылып шығару.",
  lang: "php",
  source: "Формалар.pdf, Есептер.pdf",
  sections: [
    {
      title: "Форма",
      tasks: [
        task({
          id: "form-html",
          title: "Форманың HTML бөлігі",
          text: "Форманың екі параметрі бар: `method` жіберу әдісі, `action` қабылдайтын скрипт. `<?php echo $_SERVER['PHP_SELF']; ?>` деректі осы беттің өзіне жібереді.\n\n`Аспаптың аты:` жазуы, аты `name_ins` болатын мәтін өрісі, `Save` батырмасы бар, `post` әдісімен өзіне жіберетін форма жаз.",
          solution: FORM.trimEnd().replace(/^ {2}/gm, ""),
          hint: "`<form method=\"post\" action=\"<?php echo $_SERVER['PHP_SELF']; ?>\">`",
          covers: ["method=post", "$_SERVER['PHP_SELF']", "action"],
          checks: [test('!!doc.querySelector("form[method=post i]")', '`method="post"`'), code("action\\s*=\\s*[\"']\\s*<\\?(php\\s+echo|=)\\s*\\$_SERVER\\s*\\[\\s*[\"']PHP_SELF", "`action` ішінде `PHP_SELF` бар"), test('!!new DOMParser().parseFromString(out, "text/html").querySelector("form input[type=text][name=name_ins]")', "`name_ins` өрісі бар"), test('!!new DOMParser().parseFromString(out, "text/html").querySelector("form input[type=submit][value=Save]")', "`Save` батырмасы бар")]
        }),
        task({
          id: "post",
          title: "$_POST: деректі алу",
          text: "Форма жіберілгенде өрістердің мәні `$_POST[\"өріс аты\"]` ішінде болады. `name` атрибуты айнымалының атын анықтайды.\n\nФорма жіберілсе (`isset($_POST[\"name_ins\"])`), `Сіз енгіздіңіз: ` сөзі мен енгізілген мәнді шығар.",
          files: `<?php\n\n?>\n<form method="post" action="">\n  <input type="text" name="name_ins">\n  <input type="submit" value="Save">\n</form>`,
          solution: `<?php\nif (isset($_POST["name_ins"])) {\n  echo "Сіз енгіздіңіз: " . $_POST["name_ins"];\n}\n?>\n<form method="post" action="">\n  <input type="text" name="name_ins">\n  <input type="submit" value="Save">\n</form>`,
          hint: "Іске қосып, нәтижедегі өріске сөз жаз да, `Save` бас.",
          covers: ["$_POST", "name параметрі"],
          runs: [{}, { method: "POST", post: { name_ins: "қобыз" } }],
          checks: [code("\\$_POST\\s*\\[", "`$_POST` қолданылды"), test('!/Сіз енгіздіңіз/.test(outs[0])', "Бет алғаш ашылғанда хабарлама жоқ"), test('/Сіз енгіздіңіз:\\s*қобыз/.test(outs[1])', "Жіберілген сөз шықты")]
        }),
        task({
          id: "post-empty",
          title: "Бос мәнді тексеру",
          text: "Базаға жазбас бұрын мәннің бос емесін тексеру міндетті.\n\n`$name_ins` бос болмаса, `Қабылданды` деп, бос болса, `Бос мәліметтерді енгізуге болмайды` деп шығар.",
          files: `<?php\n$name_ins = $_POST["name_ins"] ?? "";\n\n?>\n<form method="post" action="">\n  <input type="text" name="name_ins">\n  <input type="submit" value="Save">\n</form>`,
          solution: `<?php\n$name_ins = $_POST["name_ins"] ?? "";\nif ($name_ins) {\n  echo "Қабылданды";\n} else {\n  echo "Бос мәліметтерді енгізуге болмайды";\n}\n?>\n<form method="post" action="">\n  <input type="text" name="name_ins">\n  <input type="submit" value="Save">\n</form>`,
          hint: "`if ($name_ins) { ... } else { ... }`",
          covers: ["if / else", "бос мәнді тексеру"],
          runs: [{ method: "POST", post: { name_ins: "" } }, { method: "POST", post: { name_ins: "дабыл" } }],
          checks: [test('/Бос мәліметтерді енгізуге болмайды/.test(outs[0]) && !/Қабылданды/.test(outs[0])', "Бос мән қабылданбады"), test('/Қабылданды/.test(outs[1]) && !/Бос мәліметтер/.test(outs[1])', "Толтырылған мән қабылданды")]
        }),
        task({
          id: "form-insert",
          title: "Формадан базаға жазу",
          text: "Енді бәрін қос: форма жіберілгенде аспаптың аты `name_instr` кестесіне жазылсын.\n\n`$sSQL` айнымалысына `INSERT INTO name_instr VALUES (NULL, '$name_ins')` сұранысын салып, `mysql_query()` арқылы жібер. `NULL` орнына нөмір автоматты қойылады.",
          database: MUSIC,
          files: FORM_PAGE(INSERT.replace(/ {2}\$sSQL = .*\n {2}mysql_query.*\n/, "\n"), FORM),
          solution: FORM_PAGE(INSERT, FORM),
          hint: "Қос тырнақшадағы мәтін ішінде `$name_ins` өз мәніне ауысады. Нағыз сайтта мұндай жерде `prepare()` қолданған қауіпсіз.",
          covers: ["формадан INSERT", "$sSQL"],
          runs: [{ method: "POST", post: { name_ins: "" } }, { method: "POST", post: { name_ins: "асатаяқ" } }],
          probe: "SELECT * FROM name_instr;",
          checks: [code("insert\\s+into\\s+name_instr", "`INSERT` сұранысы бар"), code("mysql_query\\s*\\(", "Сұраныс жіберілді"), test("/Бос мәліметтерді енгізуге болмайды/.test(outs[0])", "Бос мән жазылмайды"), probe("Асатаяқ базаға 8-нөмірмен жазылды")]
        }),
        task({
          id: "form-list",
          title: "Форма мен тізім бір бетте",
          text: "Форманың астында кестедегі барлық аспап көрініп тұрсын.\n\nФормадан кейін `name_instr` кестесін оқып, әр жолға `id_name_ins` пен `name_instr` мәнін бос орынмен шығар, соңына `<br>` қой. Соңында қосылымды жап.",
          database: MUSIC,
          files: FORM_PAGE(INSERT, `${FORM}  <?php\n  ${CONNECT.trimEnd().replace(/\n/g, "\n  ")}\n\n  ?>\n`),
          solution: FORM_PAGE(INSERT, `${FORM}  <?php\n  ${CONNECT.trimEnd().replace(/\n/g, "\n  ")}\n  $result = mysql_query("SELECT * FROM name_instr");\n  while ($row = mysql_fetch_array($result)) {\n    echo $row['id_name_ins'] . ' ' . $row['name_instr'] . '<br>';\n  }\n  mysql_close($conn);\n  ?>\n`),
          hint: "Іске қосып, нәтижеде жаңа аспап енгізіп көр: ол тізімге бірден қосылады.",
          covers: ["форма мен тізім"],
          runs: [{}, { method: "POST", post: { name_ins: "асатаяқ" } }],
          checks: [code("select\\s+[^;]*from\\s+name_instr", "Кесте оқылды"), test("/7\\s+сазсырнай/.test(outs[0])", "Жеті аспап шықты"), test("/8\\s+асатаяқ/.test(outs[1])", "Жаңа аспап тізімге бірден қосылды"), result("Беттің мәтіні үлгімен бірдей")]
        })
      ]
    },
    {
      title: "Web-есеп",
      tasks: [
        task({
          id: "report-sum",
          title: "Нөмір мен қосынды",
          text: "Есепте `$i` реттік нөмір, `$sum` қосынды үшін қолданылады. Циклге дейін екеуі де 0 болады.\n\n1-ден 3-ке дейін нөмірлеп, бағаларды шығар да, соңында `Барлығы: 255000` деп қорыт. Үлгі: `1. 15000`.",
          database: MUSIC,
          files: `<?php\n${CONNECT}\n$res = mysql_query("SELECT price FROM instruments WHERE id_producers = 3");\n$i = 0;\n$sum = 0;\nwhile ($r = mysql_fetch_array($res)) {\n\n}\n\n?>`,
          solution: `<?php\n${CONNECT}\n$res = mysql_query("SELECT price FROM instruments WHERE id_producers = 3");\n$i = 0;\n$sum = 0;\nwhile ($r = mysql_fetch_array($res)) {\n  $i = $i + 1;\n  echo $i . ". " . $r[0] . "<br/>";\n  $sum = $sum + $r[0];\n}\necho "Барлығы: " . $sum;\n?>`,
          hint: "`$r[0]` — сұраныстағы бірінші баған. `$sum = $sum + $r[0];`",
          covers: ["$i, $sum", "$r[0]"],
          checks: [code("\\$sum\\s*(\\+=|=\\s*\\$sum\\s*\\+)", "`$sum` жинақталады"), result("Нөмірлер мен қосынды дұрыс")]
        }),
        task({
          id: "report-full",
          title: "Толық есеп: ішкі цикл",
          text: "Әр өндіруші үшін ішінде екінші сұраныс жүреді, сондықтан цикл ішінде цикл болады. Сұраныс `.=` арқылы бөліктеп жиналады.\n\nСыртқы цикл дайын. Ішкі сұраныстың нәтижесін айналып шық: `1. домбыра 200000 ` үлгісімен (нөмірі, атауы, бағасы, `sales` мәні) әр жолды шығар, қосындысын есепте.",
          database: MUSIC,
          files: `<h3>Өндірушілер бойынша музыкалық аспаптар</h3>\n<?php\n${CONNECT}\n$result = mysql_query("SELECT id_producers, name FROM producers");\nwhile ($row = mysql_fetch_array($result)) {\n  $i = 0;\n  $sum = 0;\n  echo "Өндіруші: " . $row['name'] . "<br/>";\n  $sSQL1 = "SELECT instruments.price, instruments.sales, name_instr.name_instr FROM instruments";\n  $sSQL1 .= " LEFT JOIN name_instr ON instruments.id_name_ins = name_instr.id_name_ins";\n  $sSQL1 .= " WHERE instruments.id_producers = $row[0]";\n  $res = mysql_query($sSQL1);\n\n\n  echo "Барлығы: " . $sum . "<br/><br/>";\n}\nmysql_close($conn);\n?>`,
          solution: `<h3>Өндірушілер бойынша музыкалық аспаптар</h3>\n<?php\n${CONNECT}\n$result = mysql_query("SELECT id_producers, name FROM producers");\nwhile ($row = mysql_fetch_array($result)) {\n  $i = 0;\n  $sum = 0;\n  echo "Өндіруші: " . $row['name'] . "<br/>";\n  $sSQL1 = "SELECT instruments.price, instruments.sales, name_instr.name_instr FROM instruments";\n  $sSQL1 .= " LEFT JOIN name_instr ON instruments.id_name_ins = name_instr.id_name_ins";\n  $sSQL1 .= " WHERE instruments.id_producers = $row[0]";\n  $res = mysql_query($sSQL1);\n  while ($r = mysql_fetch_array($res)) {\n    $i = $i + 1;\n    echo $i . ". " . $r[2] . " " . $r[0] . " " . $r[1] . "<br/>";\n    $sum = $sum + $r[0];\n  }\n  echo "Барлығы: " . $sum . "<br/><br/>";\n}\nmysql_close($conn);\n?>`,
          hint: "`$r[0]` бағасы, `$r[1]` жеңілдігі, `$r[2]` атауы.",
          covers: [".= операторы", "ішкі цикл", "Өндірушілер есебі"],
          checks: [test('(outs[0].match(/Барлығы: \\d+/g) || []).join() === "Барлығы: 200000,Барлығы: 260000,Барлығы: 255000,Барлығы: 280000,Барлығы: 80000"', "Бес өндірушінің қосындысы дұрыс"), result("Есеп үлгімен бірдей")]
        }),
        task({
          id: "report-table",
          title: "Есепті кестеге салу",
          text: "Есеп әдемі шығуы үшін дерек HTML кестеге толтырылады.\n\n3-өндірушінің аспаптарын кестеге шығар. Тақырып жолы дайын (№, Аспап атауы, Бағасы, Жеңілдік). Әр аспапқа бір `<tr>` және төрт `<td>` жаз.",
          database: MUSIC,
          files: `<?php\n${CONNECT}\n$i = 0;\n$res = mysql_query("SELECT instruments.price, instruments.sales, name_instr.name_instr FROM instruments LEFT JOIN name_instr ON instruments.id_name_ins = name_instr.id_name_ins WHERE instruments.id_producers = 3");\n?>\n<table border="1">\n  <tr><td>№</td><td>Аспап атауы</td><td>Бағасы</td><td>Жеңілдік</td></tr>\n<?php\n\n?>\n</table>`,
          solution: `<?php\n${CONNECT}\n$i = 0;\n$res = mysql_query("SELECT instruments.price, instruments.sales, name_instr.name_instr FROM instruments LEFT JOIN name_instr ON instruments.id_name_ins = name_instr.id_name_ins WHERE instruments.id_producers = 3");\n?>\n<table border="1">\n  <tr><td>№</td><td>Аспап атауы</td><td>Бағасы</td><td>Жеңілдік</td></tr>\n<?php\nwhile ($r = mysql_fetch_array($res)) {\n  $i = $i + 1;\n  echo "<tr><td>" . $i . "</td><td>" . $r[2] . "</td><td>" . $r[0] . "</td><td>" . $r[1] . "</td></tr>";\n}\n?>\n</table>`,
          hint: '`echo "<tr><td>" . $i . "</td><td>" . $r[2] . ...`',
          covers: ["есепті кестемен шығару"],
          checks: [test('new DOMParser().parseFromString(out, "text/html").querySelectorAll("table tr").length === 4', "Кестеде төрт жол бар"), test('Array.from(new DOMParser().parseFromString(out, "text/html").querySelectorAll("tr")).every((r) => r.cells.length === 4)', "Әр жолда төрт ұяшық бар"), result("Деректер дұрыс")]
        })
      ]
    }
  ]
};
