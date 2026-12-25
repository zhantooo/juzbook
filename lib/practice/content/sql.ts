import { code, probe, result, sqlTask as task } from "@/lib/practice/dsl";
import type { AuthoredTask, PracticeTrack } from "@/lib/practice/types";

const SHOP = "shop";

export const sqlTrack: PracticeTrack<AuthoredTask> = {
  id: "sql",
  title: "SQL",
  description: "SELECT, сүзгілеу, сұрыптау, топтау, LIKE, дерекқор мен кесте құру, INSERT, UPDATE, DELETE, ішкі сұраныс, JOIN.",
  lang: "sql",
  source: "SQL.pdf",
  sections: [
    {
      title: "SELECT: деректі таңдау",
      tasks: [
        task({
          id: "select-all",
          title: "Барлық өріс",
          database: SHOP,
          solution: "SELECT * FROM products;",
          hint: "`table_name` орнына `products` жаз.",
          covers: ["SELECT", "*", "FROM"],
          checks: [code("select\\s+\\*", "`SELECT *` қолданылды"), result()]
        }),
        task({
          id: "select-column",
          title: "Бір баған",
          database: SHOP,
          solution: "SELECT price FROM products;",
          hint: "`SELECT баған FROM кесте;`",
          covers: ["SELECT баған"],
          checks: [result("Тек `price` бағаны шықты")]
        }),
        task({
          id: "select-columns",
          title: "Бірнеше баған",
          database: SHOP,
          solution: "SELECT price, name, model FROM products;",
          hint: "Соңғы бағаннан кейін үтір қойылмайды.",
          covers: ["SELECT бірнеше баған"],
          checks: [result("Үш баған дұрыс ретпен шықты")]
        }),
        task({
          id: "distinct",
          title: "Қайталанбайтын мәндер",
          database: SHOP,
          solution: "SELECT DISTINCT price FROM products WHERE price > 100;",
          hint: "`DISTINCT` `SELECT` сөзінен кейін бірден жазылады.",
          covers: ["DISTINCT"],
          checks: [code("select\\s+distinct", "`DISTINCT` қолданылды"), result("600 бір-ақ рет шықты")]
        })
      ]
    },
    {
      title: "WHERE: шарт қою",
      tasks: [
        task({
          id: "where-greater",
          title: "Үлкен: >",
          database: SHOP,
          solution: "SELECT price FROM products WHERE price > 100;",
          hint: "`WHERE price > 100`",
          covers: ["WHERE", ">"],
          checks: [code("where", "`WHERE` бар"), result()]
        }),
        task({
          id: "where-less",
          title: "Кіші: <",
          database: SHOP,
          solution: "SELECT name, price FROM products WHERE price < 100;",
          hint: "`<` белгісі тең мәнді қоспайды.",
          covers: ["<"],
          checks: [result()]
        }),
        task({
          id: "where-equal",
          title: "Тең: =",
          database: SHOP,
          solution: "SELECT Last_Name FROM contacts WHERE First_Name = 'Maira';",
          hint: "`WHERE First_Name = 'Maira'`",
          covers: ["="],
          checks: [result("Майралардың тегі шықты")]
        }),
        task({
          id: "where-not-equal",
          title: "Тең емес: <>",
          database: SHOP,
          solution: "SELECT name, model FROM products WHERE name <> 'Apple';",
          hint: "SQL-де «тең емес» `<>` деп жазылады.",
          covers: ["<>"],
          checks: [code("<>", "`<>` қолданылды"), result()]
        }),
        task({
          id: "where-ge",
          title: "Үлкен немесе тең: >=",
          database: SHOP,
          solution: "SELECT name FROM products WHERE price >= 600;",
          hint: "`>=` екі белгісінің арасында бос орын болмайды.",
          covers: [">="],
          checks: [code("price\\s*>=\\s*600", "`>= 600` шарты бар"), result()]
        }),
        task({
          id: "where-le",
          title: "Кіші немесе тең: <=",
          database: SHOP,
          solution: "SELECT name FROM products WHERE price <= 100;",
          hint: "`<=` екі белгісінің арасында бос орын болмайды.",
          covers: ["<="],
          checks: [code("price\\s*<=\\s*100", "`<= 100` шарты бар"), result()]
        }),
        task({
          id: "between",
          title: "BETWEEN: аралық",
          database: SHOP,
          solution: "SELECT price FROM products WHERE price BETWEEN 400 AND 600;",
          hint: "`WHERE price BETWEEN 400 AND 600`",
          covers: ["BETWEEN"],
          checks: [code("between\\s+400\\s+and\\s+600", "`BETWEEN 400 AND 600`"), result()]
        }),
        task({
          id: "in",
          title: "IN: тізімнен",
          database: SHOP,
          solution: "SELECT price FROM products WHERE price IN (400, 600);",
          hint: "Мәндер жақшада, үтір арқылы.",
          covers: ["IN"],
          checks: [code("in\\s*\\(\\s*\\d+\\s*,", "`IN (...)` қолданылды"), result("550 нәтижеге кірмеді")]
        })
      ]
    },
    {
      title: "LIKE: үлгі бойынша іздеу",
      tasks: [
        task({
          id: "like-percent",
          title: "% кез келген ұзындық",
          database: SHOP,
          solution: "SELECT First_Name FROM contacts WHERE First_Name LIKE 'M%';",
          hint: "`'M%'` — М-нан басталады, ары қарай бәрібір.",
          covers: ["LIKE", "%"],
          checks: [code("like\\s+'", "`LIKE` қолданылды"), result()]
        }),
        task({
          id: "like-contains",
          title: "Ішінде бар",
          database: SHOP,
          solution: "SELECT Last_Name FROM contacts WHERE Last_Name LIKE '%ova%';",
          hint: "`'%ova%'`",
          covers: ["%мәтін%"],
          checks: [code("like\\s+'%ova%?'", "`LIKE '%ova%'`"), result()]
        }),
        task({
          id: "like-underscore",
          title: "_ бір таңба",
          database: SHOP,
          solution: "SELECT First_Name FROM contacts WHERE First_Name LIKE 'M_rat';",
          hint: "Белгісіз әріптің орнына `_` қой: `'M_rat'`.",
          covers: ["_"],
          checks: [code("like\\s+'[^']*_", "Үлгіде `_` бар"), result("Murat пен Marat шықты")]
        }),
        task({
          id: "like-set",
          title: "[] таңбалар ауқымы",
          database: SHOP,
          solution: "SELECT First_Name FROM contacts WHERE First_Name LIKE '[A-D]%';",
          hint: "`'[A-D]%'`: бірінші таңба A, B, C не D.",
          covers: ["[]"],
          checks: [code("like\\s+'\\[[^^\\]]", "Үлгіде `[ ]` бар"), result()]
        }),
        task({
          id: "like-not-set",
          title: "[^] ауқымнан тыс",
          database: SHOP,
          solution: "SELECT First_Name FROM contacts WHERE First_Name LIKE '[^A-D]%';",
          hint: "Алдыңғы үлгіде жақшаның ішіне `^` қос.",
          covers: ["[^]"],
          checks: [code("like\\s+'\\[\\^", "Үлгіде `[^ ]` бар"), result()]
        })
      ]
    },
    {
      title: "Сұрыптау мен топтау",
      tasks: [
        task({
          id: "order-desc",
          title: "Кему ретімен",
          database: SHOP,
          solution: "SELECT price FROM products ORDER BY price DESC;",
          hint: "`ORDER BY` сұраныстың соңында тұрады.",
          covers: ["ORDER BY", "DESC"],
          checks: [code("order\\s+by\\s+\\w+\\s+desc", "`ORDER BY ... DESC`"), result("Реті дұрыс")]
        }),
        task({
          id: "order-asc",
          title: "Өсу ретімен",
          database: SHOP,
          solution: "SELECT price FROM products ORDER BY price ASC;",
          hint: "`ORDER BY price ASC`",
          covers: ["ASC"],
          checks: [code("order\\s+by\\s+\\w+\\s+asc", "`ORDER BY ... ASC`"), result("Реті дұрыс")]
        }),
        task({
          id: "order-two",
          title: "Екі баған бойынша",
          database: SHOP,
          solution: "SELECT price, name FROM products ORDER BY price DESC, name ASC;",
          hint: "`ORDER BY price DESC, name ASC`",
          covers: ["ORDER BY бірнеше баған"],
          checks: [result("Реті дұрыс")]
        }),
        task({
          id: "group-by",
          title: "GROUP BY: топтау",
          database: SHOP,
          solution: "SELECT city, COUNT(*) FROM contacts GROUP BY city;",
          hint: "`SELECT city, COUNT(*) ... GROUP BY city`",
          covers: ["GROUP BY", "COUNT()"],
          checks: [code("group\\s+by", "`GROUP BY` бар"), result()]
        }),
        task({
          id: "having",
          title: "HAVING: топқа шарт",
          database: SHOP,
          solution: "SELECT city, COUNT(*) FROM contacts GROUP BY city HAVING COUNT(*) >= 2;",
          hint: "`HAVING COUNT(*) >= 2` `GROUP BY` бөлігінен кейін жазылады.",
          covers: ["HAVING"],
          checks: [code("having", "`HAVING` бар"), result()]
        }),
        task({
          id: "aggregates",
          title: "Статистикалық функциялар",
          database: SHOP,
          solution: "SELECT category_id, SUM(price), AVG(price), MIN(price), MAX(price) FROM products GROUP BY category_id;",
          hint: "Функциялар `SELECT` ішінде үтірмен тізіледі.",
          covers: ["SUM()", "AVG()", "MIN()", "MAX()"],
          checks: [result()]
        }),
        task({
          id: "all-clauses",
          title: "Бәрі бірге",
          database: SHOP,
          solution: "SELECT name, COUNT(*)\nFROM products\nWHERE price > 50\nGROUP BY name\nHAVING COUNT(*) >= 2\nORDER BY name;",
          hint: "Алты блоктың бәрі керек, реті өзгермейді.",
          covers: ["блоктар реті"],
          checks: [code("where[\\s\\S]+group\\s+by[\\s\\S]+having[\\s\\S]+order\\s+by", "Блоктар дұрыс ретпен"), result()]
        })
      ]
    },
    {
      title: "Дерекқор мен кесте құру",
      tasks: [
        task({
          id: "create-database",
          title: "CREATE DATABASE",
          solution: "CREATE DATABASE musical_instruments;\nSHOW DATABASES;",
          hint: "Екі команда, әрқайсысы `;` белгісімен аяқталады.",
          covers: ["CREATE DATABASE"],
          checks: [code("create\\s+database\\s+musical_instruments", "`CREATE DATABASE` жазылды"), result("Дерекқор тізімде тұр")]
        }),
        task({
          id: "create-table",
          title: "CREATE TABLE",
          files: "CREATE DATABASE musical;\nUSE musical;\n\n",
          solution: "CREATE DATABASE musical;\nUSE musical;\n\nCREATE TABLE instruments (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  name VARCHAR(50) NOT NULL,\n  price INT\n);\nDESCRIBE instruments;",
          hint: "Өрістер үтірмен бөлінеді, соңғысынан кейін үтір жоқ.",
          covers: ["CREATE TABLE", "AUTO_INCREMENT", "NOT NULL", "INT", "VARCHAR"],
          probe: "DESCRIBE instruments;",
          checks: [code("create\\s+table\\s+instruments", "`CREATE TABLE` жазылды"), probe("Үш өрістің типі мен параметрі дұрыс")]
        })
      ]
    },
    {
      title: "Қосу, жою, өзгерту",
      tasks: [
        task({
          id: "insert",
          title: "INSERT INTO",
          database: SHOP,
          solution: "INSERT INTO students VALUES (1, 'Қуаныш', '1995-05-23');\nSELECT * FROM students;",
          hint: "Мәндердің реті бағандардың ретімен бірдей: id, name, birth_date.",
          covers: ["INSERT INTO", "VALUES", "күн форматы"],
          probe: "SELECT * FROM students;",
          checks: [code("insert\\s+into\\s+students", "`INSERT INTO` жазылды"), probe("Жол кестеге дұрыс қосылды")]
        }),
        task({
          id: "insert-columns",
          title: "Бағандарын көрсетіп қосу",
          database: SHOP,
          solution: "INSERT INTO products (name, model, price) VALUES ('Canon', 'G3010', 180);",
          hint: "`INSERT INTO products (name, model, price) VALUES (...)`",
          covers: ["INSERT INTO (бағандар)"],
          probe: "SELECT * FROM products;",
          checks: [probe("Жаңа тауар 11-нөмірмен қосылды")]
        }),
        task({
          id: "update",
          title: "UPDATE",
          database: SHOP,
          solution: "UPDATE products SET price = 120 WHERE id = 3;",
          hint: "`WHERE` қоймасаң, барлық тауардың бағасы өзгеріп кетеді.",
          covers: ["UPDATE", "SET"],
          probe: "SELECT * FROM products;",
          checks: [code("update\\s+products\\s+set", "`UPDATE ... SET` жазылды"), probe("Тек 3-тауардың бағасы өзгерді")]
        }),
        task({
          id: "update-all",
          title: "UPDATE шартсыз",
          database: SHOP,
          solution: "UPDATE products SET price = price + 10;",
          hint: "`SET price = price + 10`",
          covers: ["UPDATE шартсыз"],
          probe: "SELECT * FROM products;",
          checks: [probe("Барлық баға 10-ға артты")]
        }),
        task({
          id: "delete",
          title: "DELETE",
          database: SHOP,
          solution: "DELETE FROM products WHERE price < 100;",
          hint: "Алдымен `SELECT` арқылы қай жолдар жойылатынын тексерген дұрыс.",
          covers: ["DELETE"],
          probe: "SELECT * FROM products;",
          checks: [code("delete\\s+from\\s+products", "`DELETE FROM` жазылды"), probe("Тек керек жолдар жойылды")]
        }),
        task({
          id: "delete-all",
          title: "DELETE шартсыз",
          database: SHOP,
          solution: "DELETE FROM students;\nSELECT COUNT(*) FROM students;",
          hint: "Екі команда керек.",
          covers: ["DELETE шартсыз"],
          probe: "SELECT * FROM students;",
          checks: [probe("Кесте бос"), result("Жол саны 0")]
        })
      ]
    },
    {
      title: "Ішкі сұраныс",
      tasks: [
        task({
          id: "subquery",
          title: "Сұраныс ішіндегі сұраныс",
          database: "kaz_mus_instruments",
          solution: "SELECT id_name_ins, price\nFROM instruments\nWHERE id_name_ins IN (SELECT id_name_ins FROM name_instr WHERE name_instr = 'домбыра');",
          hint: "Ішкі сұраныс `домбыра` сөзінің `id_name_ins` нөмірін табады.",
          covers: ["ішкі сұраныс"],
          checks: [code("in\\s*\\(\\s*select", "`IN (SELECT ...)` қолданылды"), result("200000 және 150000 шықты")]
        }),
        task({
          id: "two-tables",
          title: "Екі кестені WHERE арқылы байланыстыру",
          database: "kaz_mus_instruments",
          solution: "SELECT instruments.id_name_ins, instruments.price\nFROM instruments, name_instr\nWHERE instruments.id_name_ins = name_instr.id_name_ins\n  AND name_instr.name_instr = 'домбыра';",
          hint: "Екі шарт `AND` арқылы қосылады: байланыс және атауы.",
          covers: ["кесте.баған", "AND", "FROM table1, table2"],
          checks: [code("from\\s+(instruments\\s*,\\s*name_instr|name_instr\\s*,\\s*instruments)", "Екі кесте үтірмен жазылды"), result("200000 және 150000 шықты")]
        }),
        task({
          id: "table-star",
          title: "table1.*",
          database: SHOP,
          solution: "SELECT products.*\nFROM products, categories\nWHERE products.category_id = categories.id;",
          hint: "`SELECT products.* FROM products, categories WHERE ...`",
          covers: ["table1.*"],
          checks: [code("products\\s*\\.\\s*\\*", "`products.*` қолданылды"), result()]
        })
      ]
    },
    {
      title: "JOIN",
      tasks: [
        task({
          id: "inner-join",
          title: "INNER JOIN",
          database: SHOP,
          solution: "SELECT products.name, categories.title\nFROM products\nINNER JOIN categories ON products.category_id = categories.id;",
          hint: "`ON` кейін екі кестені байланыстыратын бағандар тұрады.",
          covers: ["INNER JOIN", "ON"],
          checks: [code("inner\\s+join", "`INNER JOIN` қолданылды"), result("Санаты жоқ Logitech шықпады")]
        }),
        task({
          id: "left-join",
          title: "LEFT JOIN",
          database: SHOP,
          solution: "SELECT products.name, categories.title\nFROM products\nLEFT JOIN categories ON products.category_id = categories.id;",
          hint: "Сол жақ кесте — `FROM` кейінгі кесте.",
          covers: ["LEFT JOIN", "NULL"],
          checks: [code("left\\s+(outer\\s+)?join", "`LEFT JOIN` қолданылды"), result("Logitech `NULL` санатпен шықты")]
        }),
        task({
          id: "right-join",
          title: "RIGHT JOIN",
          database: SHOP,
          solution: "SELECT products.name, categories.title\nFROM products\nRIGHT JOIN categories ON products.category_id = categories.id;",
          hint: "Оң жақ кесте — `JOIN` сөзінен кейінгі кесте.",
          covers: ["RIGHT JOIN"],
          checks: [code("right\\s+(outer\\s+)?join", "`RIGHT JOIN` қолданылды"), result("Принтер `NULL` тауармен шықты")]
        }),
        task({
          id: "cross-join",
          title: "CROSS JOIN",
          database: SHOP,
          solution: "SELECT categories.title, students.name\nFROM categories\nCROSS JOIN students;",
          hint: "Шарт (`ON`) жазылмайды.",
          covers: ["CROSS JOIN"],
          checks: [code("cross\\s+join", "`CROSS JOIN` қолданылды"), result("8 жұп шықты")]
        })
      ]
    }
  ]
};
