import { guide, step, type TrackGuide } from "@/lib/practice/guides/guide";

const TABLE = "CREATE TABLE кесте (\n  өріс ТИП,\n  өріс ТИП\n);";

export const accessGuide: TrackGuide = {
  "text-type": guide(
    "Access-те мәтін сақталатын өрістің типі «Мәтіндік». SQL-де ол `TEXT(ұзындық)` деп жазылады. Дайын екі жолдың астына жаз.",
    step("Аты `okushylar` болатын кесте құр. Ішінде бір өріс: `aty`, типі `TEXT`, ұзындығы 20.", "CREATE TABLE кесте (өріс TEXT(ұзындық));"),
    step("Кестеге бір жазба қос: `Айнұр`.", "INSERT INTO кесте VALUES ('мәтін');")
  ),
  "number-date": guide(
    "Сан сақтайтын тип `INT`, күн сақтайтын тип `DATE`. Күн тырнақшада, `'жыл-ай-күн'` түрінде жазылады.",
    step("Аты `tabys` болатын кесте құр. Бірінші өріс: `kuni`, типі `DATE`.", TABLE, "create\\s+table\\s+tabys\\s*\\(\\s*kuni\\s+date"),
    step("Екінші өріс: `somasy`, типі `INT`.", "өріс INT", "somasy\\s+int"),
    step("Бір жазба қос: күні 2024 жылғы 5 наурыз (`2024-03-05`), сомасы 15000.", "INSERT INTO кесте VALUES ('ЖЖЖЖ-АА-КК', сан);")
  ),
  currency: guide(
    "Ақша сомасына арналған тип «Ақшалай», SQL-де `CURRENCY`. Бөлшек сан нүктемен жазылады: `99.9`.",
    step("Аты `tauar` болатын кесте құр. Бірінші өріс: `aty`, типі `TEXT(30)`.", TABLE, "create\\s+table\\s+tauar\\s*\\(\\s*aty\\s+(text|varchar)\\s*\\(\\s*30"),
    step("Екінші өріс: `bagasy`, типі `CURRENCY`.", "өріс CURRENCY"),
    step("Бір жазба қос: `Дәптер`, 250.5.", "INSERT INTO кесте VALUES ('мәтін', сан);")
  ),
  counter: guide(
    "«Есептегіш» типі (`COUNTER`) әр жазбаға нөмірді өзі береді. `PRIMARY KEY` өрісті кілттік қылады: оның мәні қайталанбайды.",
    step("Аты `kitaptar` болатын кесте құр. Бірінші өріс: `kod`, типі `COUNTER`, шарты `PRIMARY KEY`.", "CREATE TABLE кесте (\n  өріс COUNTER PRIMARY KEY,\n  …\n);"),
    step("Екінші өріс: `aty`, типі `TEXT(50)`.", "өріс TEXT(ұзындық)", "aty\\s+(text|varchar)\\s*\\(\\s*50"),
    step("Екі кітап қос: `Абай жолы`, `Көшпенділер`. Нөмірді жазбайсың, сондықтан жақшада тек `aty` бағанын көрсет.", "INSERT INTO кесте (өріс) VALUES ('бірінші'), ('екінші');", "insert\\s+into\\s+kitaptar\\s*\\(\\s*aty\\s*\\)"),
    step("Кестенің барлық бағанын шығар. Кітаптар 1 және 2 нөмірін алған болады.", "SELECT * FROM кесте;")
  ),
  yesno: guide(
    "«Логикалық» типте (`YESNO`) екі ғана мән бар: 1 — иә, 0 — жоқ.",
    step("Аты `sabaq` болатын кесте құр. Өрістері: `aty` типі `TEXT(30)`, `keldi` типі `YESNO`.", "CREATE TABLE кесте (\n  өріс TEXT(ұзындық),\n  өріс YESNO\n);"),
    step("Екі жазба қос: `Асқар` келді (1), `Дана` келмеді (0).", "INSERT INTO кесте VALUES ('аты', 1), ('аты', 0);"),
    step("Келгендердің (`keldi` мәні 1) тек `aty` бағанын шығар.", "SELECT өріс FROM кесте WHERE өріс = 1;")
  ),
  "memo-ole-link": guide(
    "`MEMO` ұзын мәтінге, `OLEOBJECT` сурет сияқты нысанға, `HYPERLINK` сілтемеге арналған тип.",
    step("Аты `kitap` болатын кесте құр. Бірінші өріс: `sipattama`, типі `MEMO`.", TABLE, "create\\s+table\\s+kitap\\s*\\(\\s*sipattama\\s+memo"),
    step("Екінші өріс: `muqaba`, типі `OLEOBJECT`.", "өріс OLEOBJECT", "muqaba\\s+oleobject"),
    step("Үшінші өріс: `silteme`, типі `HYPERLINK`.", "өріс HYPERLINK", "silteme\\s+hyperlink"),
    step("Кестенің құрылымын шығаратын команда жаз.", "DESCRIBE кесте;")
  ),
  lookup: guide(
    "Access-тегі «Орналастыру шебері» нөмірдің орнына екінші кестедегі атауды көрсетеді. SQL-де соны `JOIN` жасайды. Екі кесте дайын: `okushy` (аты, сыныбының нөмірі) және `synyp` (нөмірі, атауы).",
    step("Екі баған ал: `okushy.aty`, `synyp.ataui`. Бірінші кесте: `okushy`.", "SELECT кесте1.өріс, кесте2.өріс\nFROM кесте1", "select\\s+okushy\\.aty\\s*,\\s*synyp\\.ataui"),
    step("`INNER JOIN` арқылы `synyp` кестесін қос. Байланысы: `okushy.synyp_id` мен `synyp.id` тең.", "INNER JOIN кесте2 ON кесте1.өріс = кесте2.өріс;")
  ),
  index: guide(
    "Индекс кестеден іздеуді тездетеді. Оған ат беріп, қай өріске қойылатынын көрсетесің.",
    step("Аты `idx_tegi` болатын индекс құр. Кестесі `contacts`, өрісі `Last_Name`.", "CREATE INDEX индекс ON кесте (өріс);", 2)
  ),
  define: guide(
    "ДББЖ-ның бірінші функциясы — деректерді анықтау, яғни кестенің құрылымын жасау.",
    step("Аты `synyptastar` болатын кесте құр. Бірінші өріс: `id`, типі `COUNTER`, шарты `PRIMARY KEY`.", "CREATE TABLE кесте (\n  өріс COUNTER PRIMARY KEY,\n  …\n);", "create\\s+table\\s+synyptastar\\s*\\(\\s*id\\s+counter\\s+primary\\s+key"),
    step("Екінші өріс: `aty`, типі `TEXT(40)`, шарты `NOT NULL` (бос қалмайды).", "өріс TEXT(ұзындық) NOT NULL", "aty\\s+(text|varchar)\\s*\\(\\s*40\\s*\\)\\s+not\\s+null"),
    step("Үшінші өріс: `tugan_kuni`, типі `DATE`.", "өріс DATE")
  ),
  process: guide(
    "ДББЖ-ның екінші функциясы — деректерді өңдеу: қосу, өзгерту, жою, іздеу. Төрт команданы төрт жолға жазасың, бәрі `contacts` кестесінде.",
    step("Жаңа жазба қос: `8`, `Erlan`, `Nurov`, `Oral`.", "INSERT INTO кесте VALUES (сан, 'аты', 'тегі', 'қала');", "insert\\s+into\\s+contacts"),
    step("`id` мәні 2 болатын адамның `city` мәнін `Almaty` қыл.", "UPDATE кесте SET өріс = 'мәтін' WHERE id = сан;", "update\\s+contacts\\s+set\\s+city"),
    step("`id` мәні 5 болатын жазбаны жой.", "DELETE FROM кесте WHERE id = сан;"),
    step("`city` мәні `Almaty` болатындардың `First_Name` бағанын шығар.", "SELECT өріс FROM кесте WHERE өріс = 'мәтін';")
  ),
  manage: guide(
    "ДББЖ-ның үшінші функциясы — деректерді басқару. Кестені бұғаттасаң, оны уақытша ешкім өзгерте алмайды. Үш команданы үш жолға жазасың.",
    step("Алдымен `contacts` кестесін оқу үшін (`READ`) бұғатта. Ең соңғы жолға бұғатты алатын команда жаз.", "LOCK TABLES кесте READ;\n…\nUNLOCK TABLES;"),
    step("Екеуінің арасына кестедегі жол санын шығаратын сұраныс жаз.", "SELECT COUNT(*) FROM кесте;")
  )
};
