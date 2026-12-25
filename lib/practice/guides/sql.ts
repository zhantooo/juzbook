import { guide, step, type StepGuide, type TrackGuide } from "@/lib/practice/guides/guide";

/** «Мына бағандарды мына кестеден ал» қадамы: код мәтіні бойынша тексеріледі */
const select = (columns: string, table: string, use: number | string): StepGuide =>
  step(`\`SELECT\` сөзінен кейін керек бағандарды жаз: ${columns}. \`FROM\` сөзінен кейін кестенің атын жаз: \`${table}\`.`, "SELECT баған1, баған2\nFROM кесте", use);

const from = (table: string) => `select\\s+[\\s\\S]*from\\s+[\`"]?${table}\\b`;
const RUN = "Сұранысты нүктелі үтірмен аяқта. Нәтижең оң жақтағы «Керек нәтиже» кестесімен бірдей болуы керек";

export const sqlGuide: TrackGuide = {
  "select-all": guide(
    "`SELECT` не алу керегін, `FROM` қай кестеден алу керегін айтады. `*` белгісі барлық бағанды білдіреді.",
    step("Барлық бағанды алатын сұранысты баста: `SELECT` және `*`.", "SELECT *"),
    step("Кестенің атын қос: `products`. Соңына нүктелі үтір қой.", "SELECT * FROM кесте;")
  ),
  "select-column": guide(
    "Бір ғана баған керек болса, `*` орнына сол бағанның аты жазылады.",
    select("тек `price`", "products", from("products")),
    step(`${RUN}: бір ғана \`price\` бағаны.`, "SELECT баған FROM кесте;")
  ),
  "select-columns": guide(
    "Бірнеше баған үтірмен бөлініп жазылады. Нәтижеде олар сен жазған ретпен шығады.",
    select("`price`, `name`, `model`, дәл осы ретпен", "products", from("products")),
    step(`${RUN}: үш баған.`, "SELECT баған1, баған2, баған3 FROM кесте;")
  ),
  distinct: guide(
    "`DISTINCT` нәтижедегі бірдей жолдардың біреуін ғана қалдырады. Ол `SELECT` сөзінен кейін бірден жазылады.",
    step("`products` кестесінен `price` бағанын қайталанбайтындай қылып ал.", "SELECT DISTINCT баған\nFROM кесте"),
    step("Шарт қос: бағасы 100-ден үлкен. Содан кейін іске қос: 600 бір-ақ рет шығуы керек.", "WHERE баған > сан;")
  ),
  "where-greater": guide(
    "`WHERE` шартқа сай жолдарды ғана қалдырады. Ол `FROM кесте` бөлігінен кейін жазылады.",
    select("тек `price`", "products", from("products")),
    step("`WHERE` қосып, шарт жаз: `price` мәні 100-ден үлкен. Сан тырнақшасыз жазылады.", "WHERE баған > сан;", 2)
  ),
  "where-less": guide(
    "`<` белгісі «кіші» дегенді білдіреді. Мәннің өзі кірмейді: 100-ден кіші дегенге 100 жатпайды.",
    select("`name`, `price`", "products", from("products")),
    step("`WHERE` қосып, шарт жаз: `price` мәні 100-ден кіші.", "WHERE баған < сан;")
  ),
  "where-equal": guide(
    "`=` белгісі мән дәл тең жолдарды табады. Мәтін бір тырнақшаға алынады: `'мәтін'`.",
    select("тек `Last_Name` (тегі)", "contacts", from("contacts")),
    step("`WHERE` қосып, шарт жаз: `First_Name` (аты) `Maira` сөзіне тең.", "WHERE баған = 'мәтін';")
  ),
  "where-not-equal": guide(
    "`<>` белгісі «тең емес» дегенді білдіреді.",
    select("`name`, `model`", "products", from("products")),
    step("`WHERE` қосып, шарт жаз: `name` мәні `Apple` сөзіне тең емес.", "WHERE баған <> 'мәтін';", 2)
  ),
  "where-ge": guide(
    "`>=` белгісі «үлкен немесе тең» дегенді білдіреді. Мәннің өзі де кіреді.",
    select("тек `name`", "products", from("products")),
    step("`WHERE` қосып, шарт жаз: `price` мәні 600-ге тең немесе одан үлкен.", "WHERE баған >= сан;", 2)
  ),
  "where-le": guide(
    "`<=` белгісі «кіші немесе тең» дегенді білдіреді. Мәннің өзі де кіреді.",
    select("тек `name`", "products", from("products")),
    step("`WHERE` қосып, шарт жаз: `price` мәні 100-ге тең немесе одан кіші.", "WHERE баған <= сан;", 2)
  ),
  between: guide(
    "`BETWEEN a AND b` екі санның арасындағы мәндерді табады. Екі шеткі сан да кіреді.",
    select("тек `price`", "products", from("products")),
    step("`WHERE` қосып, шарт жаз: `price` мәні 400 бен 600 аралығында.", "WHERE баған BETWEEN сан AND сан;", 2)
  ),
  in: guide(
    "`IN (…)` тек жақшада жазылған мәндерді табады. `BETWEEN` сияқты аралықты емес, дәл сол сандарды алады.",
    select("тек `price`", "products", from("products")),
    step("`WHERE` қосып, шарт жаз: `price` мәні 400 немесе 600. `IN` қолдан.", "WHERE баған IN (сан, сан);", 2)
  ),
  "like-percent": guide(
    "`LIKE` мәтінді үлгімен салыстырады. `%` белгісі кез келген жалғасты білдіреді: `'D%'` D әрпінен басталатын сөздерді табады.",
    select("тек `First_Name`", "contacts", from("contacts")),
    step("`WHERE` қосып, шарт жаз: `First_Name` мәні `M` әрпінен басталады.", "WHERE баған LIKE 'әріп%';", 2)
  ),
  "like-contains": guide(
    "`%` екі жағына да қойылса, сөз мәтіннің кез келген жерінен ізделеді: `'%ar%'`.",
    select("тек `Last_Name`", "contacts", from("contacts")),
    step("`WHERE` қосып, шарт жаз: `Last_Name` ішінде `ova` бар.", "WHERE баған LIKE '%сөз%';", 2)
  ),
  "like-underscore": guide(
    "`_` белгісі дәл бір белгісіз әріптің орнына тұрады. `'D_na'` үлгісі Dana мен Dina сөздерін табады.",
    select("тек `First_Name`", "contacts", from("contacts")),
    step("Бір үлгімен `Murat` пен `Marat` есімдерін тап. Екі есім тек екінші әрпінде бөлек, сондықтан сол әріптің орнына `_` қой.", "WHERE баған LIKE 'М_қалғаны';", 2)
  ),
  "like-set": guide(
    "`[K-N]` белгісі К мен N аралығындағы бір әріпті білдіреді. Ол Access пен SQL Server-де жұмыс істейді, MySQL-де жоқ. Мұндағы жаттығуда істейді.",
    select("тек `First_Name`", "contacts", from("contacts")),
    step("`WHERE` қосып, шарт жаз: `First_Name` мәні A, B, C немесе D әрпінен басталады. Жақшадан кейін `%` қой.", "WHERE баған LIKE '[әріп-әріп]%';", 2)
  ),
  "like-not-set": guide(
    "Жақша ішіндегі `^` белгісі «бұдан басқа» дегенді білдіреді: `[^K-N]` К мен N аралығына кірмейтін әріп.",
    select("тек `First_Name`", "contacts", from("contacts")),
    step("`WHERE` қосып, шарт жаз: `First_Name` мәні A, B, C, D әріптерінен басқа әріптен басталады.", "WHERE баған LIKE '[^әріп-әріп]%';", 2)
  ),
  "order-desc": guide(
    "`ORDER BY` нәтижені реттейді. `DESC` үлкенінен кішісіне қарай дегенді білдіреді.",
    select("тек `price`", "products", from("products")),
    step("`ORDER BY` қосып, `price` бойынша кему ретімен сұрыпта.", "ORDER BY баған DESC;", 2)
  ),
  "order-asc": guide(
    "`ASC` кішісінен үлкеніне қарай дегенді білдіреді.",
    select("тек `price`", "products", from("products")),
    step("`ORDER BY` қосып, `price` бойынша өсу ретімен сұрыпта. `ASC` сөзін де жаз.", "ORDER BY баған ASC;", 2)
  ),
  "order-two": guide(
    "`ORDER BY` ішіне екі баған жазуға болады. Біріншісі тең болып қалған жолдарды екіншісі реттейді.",
    select("`price`, `name`", "products", from("products")),
    step("Бірінші реттейтін баған: `price`, кему ретімен.", "ORDER BY баған DESC, …", "order\\s+by\\s+(products\\.)?price\\s+desc"),
    step("Үтірден кейін екінші баған: `name`, өсу ретімен.", "ORDER BY баған1 DESC, баған2 ASC;")
  ),
  "group-by": guide(
    "`GROUP BY` бірдей мәні бар жолдарды бір топқа жинайды. `COUNT(*)` сол топта неше жол барын санайды.",
    select("`city`, `COUNT(*)`", "contacts", from("contacts")),
    step("`GROUP BY` қосып, `city` бойынша топта. Нәтижеде әр қала және ондағы адам саны шығады.", "GROUP BY баған;", 2)
  ),
  having: guide(
    "`HAVING` дайын топтарға шарт қояды. Ол `GROUP BY` бөлігінен кейін жазылады.",
    select("`city`, `COUNT(*)`", "contacts", from("contacts")),
    step("`city` бойынша топта.", "GROUP BY баған", "group\\s+by\\s+city"),
    step("`HAVING` қос: топтағы жол саны (`COUNT(*)`) 2-ге тең немесе одан көп.", "HAVING COUNT(*) >= сан;", 2)
  ),
  aggregates: guide(
    "Төрт функция сандар тобынан бір мән шығарады: `SUM` қосындысы, `AVG` орташасы, `MIN` ең кішісі, `MAX` ең үлкені. Бағанның аты жақшаға жазылады.",
    step("`products` кестесінен бірінші баған қылып `category_id` ал.", "SELECT баған, …\nFROM кесте", "select\\s+(products\\.)?category_id\\s*,"),
    step("Екінші баған: `price` қосындысы.", "SUM(баған)", "sum\\s*\\(\\s*price"),
    step("Үшінші баған: `price` орташасы.", "AVG(баған)", "avg\\s*\\(\\s*price"),
    step("Төртінші баған: ең кіші `price`.", "MIN(баған)", "min\\s*\\(\\s*price"),
    step("Бесінші баған: ең үлкен `price`.", "MAX(баған)", "max\\s*\\(\\s*price"),
    step("`category_id` бойынша топта.", "SELECT баған, SUM(…), AVG(…), MIN(…), MAX(…)\nFROM кесте\nGROUP BY баған;")
  ),
  "all-clauses": guide(
    "Сұраныстың бөліктері әрқашан осы ретпен жазылады: `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`. Ретін ауыстырса, қате шығады.",
    select("`name`, `COUNT(*)`", "products", from("products")),
    step("Жолдарға шарт: `price` мәні 50-ден үлкен.", "WHERE баған > сан", "where\\s+price\\s*>\\s*50"),
    step("`name` бойынша топта.", "GROUP BY баған", "group\\s+by\\s+name"),
    step("Топтарға шарт: жол саны 2-ге тең немесе одан көп.", "HAVING COUNT(*) >= сан", "having\\s+count"),
    step("Соңында `name` бойынша өсу ретімен сұрыпта.", "ORDER BY баған;", 2)
  ),
  "create-database": guide(
    "`CREATE DATABASE` жаңа дерекқор жасайды. `SHOW DATABASES` барлық дерекқордың тізімін шығарады.",
    step("Аты `musical_instruments` болатын дерекқор құр.", "CREATE DATABASE атауы;"),
    step("Келесі жолға дерекқорлардың тізімін шығаратын команда жаз.", "SHOW DATABASES;")
  ),
  "create-table": guide(
    "`CREATE TABLE` кесте жасайды. Жақша ішінде әр өріс үтірмен бөлінеді: алдымен аты, сосын типі, сосын қосымша шарты. Бірінші екі жол дайын, соның астына жазасың.",
    step("Аты `instruments` болатын кесте аш.", "CREATE TABLE кесте (\n\n);"),
    step("Бірінші өріс: `id`, типі `INT`, шарты `AUTO_INCREMENT PRIMARY KEY` (өзі нөмірленеді).", "id INT AUTO_INCREMENT PRIMARY KEY,", "\\bid\\s+int(eger)?\\b[^,]*(auto_increment|primary)"),
    step("Екінші өріс: `name`, типі `VARCHAR(50)`, шарты `NOT NULL` (бос қалмайды).", "өріс VARCHAR(ұзындық) NOT NULL,", "\\bname\\s+varchar\\s*\\(\\s*50\\s*\\)\\s+not\\s+null"),
    step("Үшінші өріс: `price`, типі `INT`. Соңғы өрістен кейін үтір қойылмайды. Кестені `);` белгісімен жап.", "өріс INT\n);")
  ),
  insert: guide(
    "`INSERT INTO … VALUES` кестеге жаңа жол қосады. Мәндер кестедегі бағандардың ретімен жазылады. Мәтін мен күн тырнақшада, сан тырнақшасыз. Күннің түрі: `'жыл-ай-күн'`.",
    step("`students` кестесіне қосатын команданы баста.", "INSERT INTO кесте"),
    step("Үш мәнді осы ретпен жаз: нөмірі `1`, аты `Қуаныш`, туған күні 1995 жылғы 23 мамыр (`1995-05-23`).", "VALUES (сан, 'мәтін', 'ЖЖЖЖ-АА-КК');")
  ),
  "insert-columns": guide(
    "Барлық бағанды толтырмайтын болсаң, кестенің атынан кейін керек бағандарды жақшаға жазасың. `id` өзі қойылады.",
    step("`products` кестесінен кейін жақшаға үш баған жаз: `name`, `model`, `price`.", "INSERT INTO кесте (баған1, баған2, баған3)", "insert\\s+into\\s+products\\s*\\(\\s*name\\s*,\\s*model\\s*,\\s*price\\s*\\)"),
    step("Мәндерін сол ретпен жаз: `Canon`, `G3010`, 180.", "VALUES ('мәтін', 'мәтін', сан);")
  ),
  update: guide(
    "`UPDATE` кестедегі бар мәнді өзгертеді. `SET` жаңа мәнді, `WHERE` қай жолды өзгерту керегін айтады.",
    step("`products` кестесінде `price` мәнін 120 қыл.", "UPDATE кесте SET баған = мән"),
    step("Шарт қос: тек `id` мәні 3 болатын жол өзгерсін.", "WHERE баған = сан;")
  ),
  "update-all": guide(
    "`WHERE` жазылмаса, `UPDATE` кестенің барлық жолын өзгертеді. Жаңа мәнді ескі мәннен есептеуге болады: `sany = sany * 2`.",
    step("`products` кестесіндегі барлық `price` мәніне 10 қос. `WHERE` жазба.", "UPDATE кесте SET баған = баған + сан;")
  ),
  delete: guide(
    "`DELETE FROM` кестеден жолдарды жояды. `WHERE` қай жолдар жойылатынын айтады.",
    step("`products` кестесінен жоятын команданы баста.", "DELETE FROM кесте"),
    step("Шарт қос: `price` мәні 100-ден кіші жолдар ғана жойылсын.", "WHERE баған < сан;")
  ),
  "delete-all": guide(
    "`WHERE` жазылмаса, кестедегі барлық жол жойылады. Кестенің өзі орнында қалады, тек іші бос болады.",
    step("`students` кестесінің барлық жолын жой.", "DELETE FROM кесте;"),
    step("Келесі жолға кестеде неше жол қалғанын санайтын сұраныс жаз. Нәтижесі 0 болуы керек.", "SELECT COUNT(*) FROM кесте;")
  ),
  subquery: guide(
    "Сұраныстың ішіне екінші сұраныс жазуға болады. Алдымен жақшадағы сұраныс орындалады. Мұнда домбыраның бағасы керек, бірақ `instruments` кестесінде аты жоқ, тек нөмірі (`id_name_ins`) бар. Аты `name_instr` кестесінде тұр.",
    select("`id_name_ins`, `price`", "instruments", from("instruments")),
    step("`WHERE id_name_ins IN ( )` жаз да, жақшаға екінші сұранысты сал: ол `name_instr` кестесінен `id_name_ins` алады.", "WHERE баған IN (\n  SELECT баған FROM кесте2 …\n)"),
    step("Жақшадағы сұранысқа шарт қос: `name_instr` мәні `домбыра`.", "WHERE баған = 'мәтін'\n);")
  ),
  "two-tables": guide(
    "`FROM` ішіне екі кестені үтірмен жазып, `WHERE` арқылы байланыстыруға болады. Бағанның алдына кестенің аты жазылады: `кесте.баған`.",
    step("Екі баған ал: `instruments.id_name_ins`, `instruments.price`.", "SELECT кесте.баған1, кесте.баған2", "select\\s+instruments\\.id_name_ins\\s*,\\s*instruments\\.price"),
    step("Екі кестені үтірмен жаз: `instruments`, `name_instr`.", "FROM кесте1, кесте2"),
    step("Екі кестені байланыстыр: екеуінің `id_name_ins` мәні тең. `AND` арқылы екінші шарт қос: `name_instr.name_instr` мәні `домбыра`.", "WHERE кесте1.баған = кесте2.баған\n  AND кесте2.баған = 'мәтін';")
  ),
  "table-star": guide(
    "Екі кесте қатар тұрғанда `кесте.*` сол бір кестенің ғана барлық бағанын береді.",
    step("Тек `products` кестесінің барлық бағанын ал.", "SELECT кесте.*"),
    step("Екі кестені үтірмен жаз (`products`, `categories`) және `WHERE` арқылы байланыстыр: `products.category_id` мен `categories.id` тең.", "FROM кесте1, кесте2\nWHERE кесте1.баған = кесте2.баған;")
  ),
  "inner-join": guide(
    "`INNER JOIN` екі кестені қосады да, екеуінде де жұбы бар жолдарды ғана қалдырады. `ON` қай бағандар тең болуы керегін айтады.",
    step("Екі баған ал: `products.name`, `categories.title`. Бірінші кесте: `products`.", "SELECT кесте1.баған, кесте2.баған\nFROM кесте1", "select\\s+products\\.name\\s*,\\s*categories\\.title"),
    step("`INNER JOIN` арқылы `categories` кестесін қос.", "INNER JOIN кесте2"),
    step("Байланысын жаз: `products.category_id` мен `categories.id` тең.", "ON кесте1.баған = кесте2.баған;")
  ),
  "left-join": guide(
    "`LEFT JOIN` сол жақтағы (бірінші) кестенің барлық жолын қалдырады. Жұбы табылмаса, орнына `NULL` қояды.",
    step("Екі баған ал: `products.name`, `categories.title`. Бірінші кесте: `products`.", "SELECT кесте1.баған, кесте2.баған\nFROM кесте1", "select\\s+products\\.name\\s*,\\s*categories\\.title"),
    step("`LEFT JOIN` арқылы `categories` кестесін қос.", "LEFT JOIN кесте2"),
    step("Байланысын жаз: `products.category_id` мен `categories.id` тең. Санаты жоқ Logitech `NULL` болып шығады.", "ON кесте1.баған = кесте2.баған;")
  ),
  "right-join": guide(
    "`RIGHT JOIN` керісінше оң жақтағы (екінші) кестенің барлық жолын қалдырады.",
    step("Екі баған ал: `products.name`, `categories.title`. Бірінші кесте: `products`.", "SELECT кесте1.баған, кесте2.баған\nFROM кесте1", "select\\s+products\\.name\\s*,\\s*categories\\.title"),
    step("`RIGHT JOIN` арқылы `categories` кестесін қос.", "RIGHT JOIN кесте2"),
    step("Байланысын жаз: `products.category_id` мен `categories.id` тең. Тауары жоқ Принтер де шығады.", "ON кесте1.баған = кесте2.баған;")
  ),
  "cross-join": guide(
    "`CROSS JOIN` бірінші кестенің әр жолын екіншісінің әр жолымен жұптайды. Байланыс (`ON`) жазылмайды.",
    step("Екі баған ал: `categories.title`, `students.name`. Бірінші кесте: `categories`.", "SELECT кесте1.баған, кесте2.баған\nFROM кесте1", "select\\s+categories\\.title\\s*,\\s*students\\.name"),
    step("`CROSS JOIN` арқылы `students` кестесін қос. 4 санат пен 2 оқушыдан 8 жұп шығады.", "CROSS JOIN кесте2;", 2)
  )
};
