import { code, probe, result, sqlTask as task } from "@/lib/practice/dsl";
import type { AuthoredTask, PracticeTrack } from "@/lib/practice/types";

const START = "CREATE DATABASE mektep;\nUSE mektep;\n\n";

export const accessTrack: PracticeTrack<AuthoredTask> = {
  id: "access",
  title: "MS Access",
  description: "Өріс типтері, кілттік өріс, индекс, ДББЖ-ның үш функциясы. Access-тегі кесте конструкторының жұмысын SQL арқылы жасайсың.",
  lang: "sql",
  source: "MS-Access.pdf",
  sections: [
    {
      title: "Өріс типтері",
      tasks: [
        task({
          id: "text-type",
          title: "Мәтіндік тип",
          files: START,
          solution: `${START}CREATE TABLE okushylar (aty TEXT(20));\nINSERT INTO okushylar VALUES ('Айнұр');`,
          hint: "20 таңбадан ұзын мән енгізіп көр: дерекқор қабылдамайды.",
          covers: ["Мәтіндік тип", "өріс өлшемі"],
          probe: "DESCRIBE okushylar; SELECT * FROM okushylar;",
          checks: [code("aty\\s+(text|varchar)\\s*\\(\\s*20\\s*\\)", "Өрістің типі `TEXT(20)`"), probe("Кесте мен жазба дұрыс")]
        }),
        task({
          id: "number-date",
          title: "Сандық және Күні/уақыты типтері",
          files: START,
          solution: `${START}CREATE TABLE tabys (kuni DATE, somasy INT);\nINSERT INTO tabys VALUES ('2024-03-05', 15000);`,
          hint: "Екі мәнді ауыстырып енгізіп көр: ДББЖ типті тексеріп, қатені өзі ұстайды.",
          covers: ["Сандық тип", "Күні/уақыты типі"],
          probe: "DESCRIBE tabys; SELECT * FROM tabys;",
          checks: [probe("Типтер мен жазба дұрыс")]
        }),
        task({
          id: "currency",
          title: "Ақшалай тип",
          files: START,
          solution: `${START}CREATE TABLE tauar (aty TEXT(30), bagasy CURRENCY);\nINSERT INTO tauar VALUES ('Дәптер', 250.5);`,
          hint: "Ондық бөлшек нүктемен жазылады, тырнақша қойылмайды.",
          covers: ["Ақшалай тип"],
          probe: "DESCRIBE tauar; SELECT * FROM tauar;",
          checks: [code("bagasy\\s+currency", "`bagasy CURRENCY`"), probe("Кесте мен жазба дұрыс")]
        }),
        task({
          id: "counter",
          title: "Есептегіш типі және кілттік өріс",
          files: START,
          solution: `${START}CREATE TABLE kitaptar (kod COUNTER PRIMARY KEY, aty TEXT(50));\nINSERT INTO kitaptar (aty) VALUES ('Абай жолы'), ('Көшпенділер');\nSELECT * FROM kitaptar;`,
          hint: "`INSERT INTO kitaptar (aty) VALUES (...), (...);` деп жазсаң, нөмір өзі қойылады.",
          covers: ["Есептегіш типі", "кілттік өріс"],
          checks: [code("kod\\s+counter", "`kod COUNTER`"), result("Кітаптар 1 және 2 нөмірімен шықты")]
        }),
        task({
          id: "yesno",
          title: "Логикалық тип",
          files: START,
          solution: `${START}CREATE TABLE sabaq (aty TEXT(30), keldi YESNO);\nINSERT INTO sabaq VALUES ('Асқар', 1), ('Дана', 0);\nSELECT aty FROM sabaq WHERE keldi = 1;`,
          hint: "Шарт: `WHERE keldi = 1`.",
          covers: ["Логикалық тип"],
          probe: "SELECT * FROM sabaq;",
          checks: [code("keldi\\s+(yesno|bit)", "`keldi YESNO`"), probe("Екі жазба қосылды"), result("Тек Асқар шықты")]
        }),
        task({
          id: "memo-ole-link",
          title: "MEMO, OLE, Гиперсілтеме",
          files: START,
          solution: `${START}CREATE TABLE kitap (sipattama MEMO, muqaba OLEOBJECT, silteme HYPERLINK);\nDESCRIBE kitap;`,
          hint: "Үш өріс, өлшемі көрсетілмейді.",
          covers: ["MEMO типі", "OLE типі", "Гиперсілтеме"],
          checks: [result("Үш өрістің типі дұрыс")]
        }),
        task({
          id: "lookup",
          title: "Орналастыру шебері: кестелерді байланыстыру",
          files: `${START}CREATE TABLE synyp (id COUNTER PRIMARY KEY, ataui TEXT(10));\nINSERT INTO synyp (ataui) VALUES ('10А'), ('11Б');\nCREATE TABLE okushy (aty TEXT(30), synyp_id INT);\nINSERT INTO okushy VALUES ('Айнұр', 2), ('Асқар', 1);\n\n`,
          solution: `${START}CREATE TABLE synyp (id COUNTER PRIMARY KEY, ataui TEXT(10));\nINSERT INTO synyp (ataui) VALUES ('10А'), ('11Б');\nCREATE TABLE okushy (aty TEXT(30), synyp_id INT);\nINSERT INTO okushy VALUES ('Айнұр', 2), ('Асқар', 1);\n\nSELECT okushy.aty, synyp.ataui FROM okushy INNER JOIN synyp ON okushy.synyp_id = synyp.id;`,
          hint: "`ON okushy.synyp_id = synyp.id`",
          covers: ["Орналастыру шебері"],
          checks: [result("Нөмір орнына сынып атауы шықты")]
        }),
        task({
          id: "index",
          title: "Индекс",
          database: "shop",
          solution: "CREATE INDEX idx_tegi ON contacts (Last_Name);",
          hint: "MEMO, OLE және Гиперсілтеме өрістеріне Access-те индекс қойылмайды.",
          covers: ["Индекс"],
          probe: "SELECT name, tbl_name FROM sqlite_master WHERE type = 'index' AND name = 'idx_tegi';",
          checks: [code("create\\s+index\\s+idx_tegi\\s+on\\s+contacts\\s*\\(\\s*last_name\\s*\\)", "`CREATE INDEX` дұрыс жазылды"), probe("Индекс құрылды")]
        })
      ]
    },
    {
      title: "ДББЖ-ның үш функциясы",
      tasks: [
        task({
          id: "define",
          title: "Деректерді анықтау",
          files: START,
          solution: `${START}CREATE TABLE synyptastar (\n  id COUNTER PRIMARY KEY,\n  aty TEXT(40) NOT NULL,\n  tugan_kuni DATE\n);`,
          hint: "`id COUNTER PRIMARY KEY`",
          covers: ["Деректерді анықтау", "Кесте"],
          probe: "DESCRIBE synyptastar;",
          checks: [probe("Кестенің құрылымы дұрыс")]
        }),
        task({
          id: "process",
          title: "Деректерді өңдеу",
          database: "shop",
          solution: "INSERT INTO contacts VALUES (8, 'Erlan', 'Nurov', 'Oral');\nUPDATE contacts SET city = 'Almaty' WHERE id = 2;\nDELETE FROM contacts WHERE id = 5;\nSELECT First_Name FROM contacts WHERE city = 'Almaty';",
          hint: "Ретімен `INSERT`, `UPDATE`, `DELETE`, `SELECT`.",
          covers: ["Деректерді өңдеу", "Сұраныс"],
          probe: "SELECT * FROM contacts;",
          checks: [probe("Қосу, жаңарту, өшіру дұрыс"), result("Іздеу нәтижесі дұрыс")]
        }),
        task({
          id: "manage",
          title: "Деректерді басқару: кестені бұғаттау",
          database: "shop",
          solution: "LOCK TABLES contacts READ;\nSELECT COUNT(*) FROM contacts;\nUNLOCK TABLES;",
          hint: "Бұғат тұрғанда `UPDATE` жазып көр: сервер рұқсат бермейді.",
          covers: ["Деректерді басқару"],
          checks: [code("lock\\s+tables?\\s+contacts\\s+read[\\s\\S]+unlock\\s+tables?", "Кесте бұғатталып, кейін ашылды"), result("Жол саны оқылды")]
        })
      ]
    }
  ]
};
