import { code, probe, result, sqlTask as task } from "@/lib/practice/dsl";
import type { AuthoredTask, PracticeTrack } from "@/lib/practice/types";

export const reportsTrack: PracticeTrack<AuthoredTask> = {
  id: "reports",
  title: "Есептер және бұғаттау",
  description: "Бірнеше кестеден есеп құру: CONCAT, SUM, GROUP BY, үш JOIN. Кестені бұғаттау және транзакция.",
  lang: "sql",
  source: "Есептер.pdf",
  sections: [
    {
      title: "Есептің сұранысы",
      tasks: [
        task({
          id: "producers",
          title: "Өндірушілер тізімі",
          database: "kaz_mus_instruments",
          solution: "SELECT id_producers, name FROM producers;",
          hint: "Екі баған, шартсыз.",
          covers: ["есептің негізі"],
          checks: [result()]
        }),
        task({
          id: "report-left-join",
          title: "Бір өндірушінің аспаптары",
          database: "kaz_mus_instruments",
          solution: "SELECT instruments.price, instruments.sales, name_instr.name_instr\nFROM instruments\nLEFT JOIN name_instr ON instruments.id_name_ins = name_instr.id_name_ins\nWHERE instruments.id_producers = 3;",
          hint: "`ON instruments.id_name_ins = name_instr.id_name_ins`",
          covers: ["есептегі LEFT JOIN"],
          checks: [code("left\\s+join", "`LEFT JOIN` қолданылды"), result("Сазсырнай, домбыра, шертер шықты")]
        }),
        task({
          id: "report-total",
          title: "Барлығы: SUM",
          database: "kaz_mus_instruments",
          solution: "SELECT producers.name, SUM(instruments.price)\nFROM producers\nINNER JOIN instruments ON producers.id_producers = instruments.id_producers\nGROUP BY producers.name;",
          hint: "`SUM(instruments.price)` және `GROUP BY producers.name`.",
          covers: ["қорытынды сома"],
          checks: [code("sum\\s*\\(", "`SUM()` қолданылды"), result("Қосындылар есептегі сандармен бірдей")]
        }),
        task({
          id: "concat",
          title: "CONCAT: мәтінді біріктіру",
          database: "bank",
          solution: "SELECT CONCAT(e.fname, ' ', e.lname) name FROM employee e;",
          hint: "`CONCAT(fname, ' ', lname) name`",
          covers: ["CONCAT()", "баған атауы (alias)"],
          checks: [code("concat\\s*\\(", "`CONCAT()` қолданылды"), result("Аты-жөні бір бағанда")]
        }),
        task({
          id: "bank-report",
          title: "Банк есебі: үш JOIN",
          database: "bank",
          files: "SELECT p.name product, b.name branch,\n\nFROM account a INNER JOIN employee e\nON a.open_emp_id = e.emp_id\n",
          solution: "SELECT p.name product, b.name branch,\n  CONCAT(e.fname, ' ', e.lname) name,\n  SUM(a.avail_balance) tot_deposits\nFROM account a INNER JOIN employee e\nON a.open_emp_id = e.emp_id\nINNER JOIN branch b\nON a.open_branch_id = b.branch_id\nINNER JOIN product p\nON a.product_cd = p.product_cd\nWHERE p.product_type_cd = 'ACCOUNT'\nGROUP BY p.name, b.name, e.fname, e.lname;",
          hint: "Топтау төрт баған бойынша: `p.name, b.name, e.fname, e.lname`.",
          covers: ["үш JOIN", "кесте атауы (alias)"],
          checks: [code("join[\\s\\S]+join[\\s\\S]+join", "Үш `JOIN` бар"), code("group\\s+by", "`GROUP BY` бар"), result("Есеп дұрыс, ипотека кірмеді")]
        })
      ]
    },
    {
      title: "Бұғаттау",
      tasks: [
        task({
          id: "read-lock",
          title: "Оқу бұғаты: read lock",
          database: "bank",
          solution: "LOCK TABLES account READ;\nSELECT SUM(avail_balance) FROM account;\nUNLOCK TABLES;",
          hint: "`LOCK TABLES кесте READ;` ... `UNLOCK TABLES;`",
          covers: ["read lock", "Кестені бұғаттау", "UNLOCK TABLES"],
          checks: [code("lock\\s+tables?\\s+account\\s+read[\\s\\S]+unlock", "Оқу бұғаты қойылып, алынды"), result("Жалпы қалдық шықты")]
        }),
        task({
          id: "write-lock",
          title: "Жазу бұғаты: write lock",
          database: "bank",
          solution: "LOCK TABLES account WRITE;\nUPDATE account SET avail_balance = avail_balance + 10000 WHERE account_id = 1;\nUNLOCK TABLES;",
          hint: "`READ` бұғатында бұл `UPDATE` өтпес еді.",
          covers: ["write lock"],
          probe: "SELECT * FROM account;",
          checks: [code("lock\\s+tables?\\s+account\\s+write[\\s\\S]+unlock", "Жазу бұғаты қойылып, алынды"), probe("Тек 1-шот өзгерді")]
        }),
        task({
          id: "transaction",
          title: "Нұсқаны бақылау: транзакция",
          database: "bank",
          solution: "START TRANSACTION;\nUPDATE account SET avail_balance = avail_balance - 50000 WHERE account_id = 1;\nUPDATE account SET avail_balance = avail_balance + 50000 WHERE account_id = 4;\nCOMMIT;",
          hint: "Екі `UPDATE` `START TRANSACTION` мен `COMMIT` арасында тұрады.",
          covers: ["нұсқаны бақылау", "Жолды бұғаттау"],
          probe: "SELECT * FROM account;",
          checks: [code("(start\\s+transaction|begin)[\\s\\S]+commit", "Транзакция ашылып, сақталды"), probe("Ақша аударылды")]
        })
      ]
    }
  ]
};
