import { guide, step, type TrackGuide } from "@/lib/practice/guides/guide";

export const reportsGuide: TrackGuide = {
  producers: guide(
    "Музыкалық аспаптар есебі өндірушілер тізімінен басталады. Есеп дегеніміз — деректі керек түрде шығарып беретін сұраныс.",
    step("Екі баған ал: `id_producers`, `name`. Кестесі: `producers`.", "SELECT баған1, баған2 FROM кесте;")
  ),
  "report-left-join": guide(
    "Аспаптың бағасы `instruments` кестесінде, атауы `name_instr` кестесінде тұр. Екеуін `id_name_ins` өрісі байланыстырады.",
    step("Үш баған ал: `instruments.price`, `instruments.sales`, `name_instr.name_instr`. Бірінші кесте: `instruments`.", "SELECT кесте1.баған, кесте1.баған, кесте2.баған\nFROM кесте1", "select\\s+instruments\\.price\\s*,\\s*instruments\\.sales\\s*,\\s*name_instr\\.name_instr"),
    step("`LEFT JOIN` арқылы `name_instr` кестесін қос. Байланысы: екі кестенің `id_name_ins` мәні тең.", "LEFT JOIN кесте2 ON кесте1.баған = кесте2.баған"),
    step("Шарт қос: `instruments.id_producers` мәні 3.", "WHERE кесте.баған = сан;")
  ),
  "report-total": guide(
    "Есептің соңында әр өндірушінің жалпы сомасы тұрады. Оны `SUM` есептейді, ал `GROUP BY` әр өндірушіні бөлек топтайды.",
    step("Екі баған ал: `producers.name` және `instruments.price` қосындысы. Бірінші кесте: `producers`.", "SELECT кесте1.баған, SUM(кесте2.баған)\nFROM кесте1"),
    step("`INNER JOIN` арқылы `instruments` кестесін қос. Байланысы: екі кестенің `id_producers` мәні тең.", "INNER JOIN кесте2 ON кесте1.баған = кесте2.баған", "join\\s+(instruments|producers)"),
    step("`producers.name` бойынша топта.", "GROUP BY кесте.баған;")
  ),
  concat: guide(
    "`CONCAT` бірнеше мәтінді бір мәтінге қосады. Арасына бос орын қосу үшін `' '` жазылады. Бағаннан кейін жазылған сөз оның нәтижедегі аты болады.",
    step("`CONCAT` жазып, жақшаға үш бөлік сал: `fname`, бос орын `' '`, `lname`.", "SELECT CONCAT(баған1, ' ', баған2)"),
    step("Жақшадан кейін жаңа атын жаз: `name`. Кестесі: `employee`.", "SELECT CONCAT(…) жаңа_аты\nFROM кесте;")
  ),
  "bank-report": guide(
    "Бұл сұраныс төрт кестені қосады. Кестенің қысқа аты бар: `account a`, `employee e`, `branch b`, `product p`. Бірінші `JOIN` дайын. Кодты екі жерге жазасың: `FROM` алдындағы бос жолға және ең соңына.",
    step("Соңына екі кесте қос. `branch b`: `a.open_branch_id` мен `b.branch_id` тең. `product p`: `a.product_cd` мен `p.product_cd` тең.", "INNER JOIN кесте қысқа_аты\nON a.баған = қысқа_аты.баған"),
    step("`FROM` алдындағы бос жолға аты-жөнін қос: `e.fname`, бос орын, `e.lname`. Жаңа аты `name`, соңында үтір.", "CONCAT(баған1, ' ', баған2) жаңа_аты,", "concat\\s*\\(\\s*e\\.fname"),
    step("Оның астына қалдықтың қосындысын қос: `a.avail_balance`, жаңа аты `tot_deposits`. Соңында үтір болмайды.", "SUM(баған) жаңа_аты", "sum\\s*\\(\\s*a\\.avail_balance"),
    step("Ең соңына шарт қос: `p.product_type_cd` мәні `ACCOUNT`.", "WHERE баған = 'мәтін'", "where\\s+p\\.product_type_cd"),
    step("Төрт баған бойынша топта: `p.name`, `b.name`, `e.fname`, `e.lname`.", "GROUP BY баған1, баған2, баған3, баған4;", 2)
  ),
  "read-lock": guide(
    "Оқу бұғаты (`READ`) қойылғанда кестені оқуға болады, өзгертуге болмайды. Үш команданы үш жолға жазасың.",
    step("Бірінші жолға `account` кестесін оқу үшін бұғаттайтын команда, соңғы жолға бұғатты алатын команда жаз.", "LOCK TABLES кесте READ;\n…\nUNLOCK TABLES;"),
    step("Екеуінің арасына `avail_balance` бағанының қосындысын шығаратын сұраныс жаз.", "SELECT SUM(баған) FROM кесте;")
  ),
  "write-lock": guide(
    "Жазу бұғатын (`WRITE`) деректі өзгертетін адам алады. Ол біткенше басқалар күтіп тұрады.",
    step("Бірінші жолға `account` кестесін жазу үшін бұғаттайтын команда, соңғы жолға бұғатты алатын команда жаз.", "LOCK TABLES кесте WRITE;\n…\nUNLOCK TABLES;"),
    step("Екеуінің арасында `account_id` мәні 1 болатын шоттың `avail_balance` мәніне 10000 қос.", "UPDATE кесте SET баған = баған + сан WHERE баған = сан;")
  ),
  transaction: guide(
    "Транзакция бірнеше өзгерісті бір бүтін қылады: не бәрі орындалады, не бірде-бірі орындалмайды. Мысалы, ақша бір шоттан кетсе, екіншісіне міндетті түрде түсуі керек.",
    step("Бірінші жолға транзакцияны бастайтын, соңғы жолға оны сақтайтын команда жаз.", "START TRANSACTION;\n…\nCOMMIT;"),
    step("Арасына бірінші өзгерісті жаз: `account_id` мәні 1 болатын шоттан 50000 азайт.", "UPDATE account SET avail_balance = avail_balance - сан WHERE account_id = сан;", "avail_balance\\s*-\\s*50000"),
    step("Екінші өзгерісті жаз: `account_id` мәні 4 болатын шотқа 50000 қос.", "UPDATE account SET avail_balance = avail_balance + сан WHERE account_id = сан;")
  )
};
