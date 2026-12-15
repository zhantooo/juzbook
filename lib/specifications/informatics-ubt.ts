/**
 * ҰБТ информатика спецификациясы: оқу мақсаттары, оқулық беттері және
 * платформадағы сәйкес тақырыптар.
 *
 * Тақырыптар оқулық беттері бойынша (Алматыкітап, Арман-ПВ) табылып, қолмен
 * тексерілді. Атамұра мен Мектеп оқулықтары платформада жоқ, олардың беттері
 * тек анықтама ретінде көрсетіледі.
 *
 * Әкімші бетіндегі «Дайын спецификацияны жүктеу» батырмасы осы тізімді
 * дерекқорға жазады (бар болса — жаңартады).
 */

export type SpecPresetRef = { publisher: string; grade: number; from: number; to: number };
export type SpecPresetObjective = { code: string; text: string; refs: SpecPresetRef[] };
export type SpecPreset = {
  title: string;
  /** Спецификациядағы үлкен бөлім */
  part: string;
  objectives: SpecPresetObjective[];
  topicIds: string[];
};

export const INFORMATICS_UBT_SPEC: SpecPreset[] = [
  {
    "title": "Компьютердің құрылғылары",
    "part": "Компьютерлік жүйелер",
    "objectives": [
      {
        "code": "9.1.1.1",
        "text": "Мақсатына байланысты компьютердің конфигурациясын таңдау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 8,
            "from": 12,
            "to": 17
          },
          {
            "publisher": "Алматыкітап",
            "grade": 9,
            "from": 22,
            "to": 25
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 9,
            "from": 32,
            "to": 35
          },
          {
            "publisher": "Атамұра",
            "grade": 9,
            "from": 38,
            "to": 46
          },
          {
            "publisher": "Мектеп",
            "grade": 9,
            "from": 22,
            "to": 24
          }
        ]
      },
      {
        "code": "7.1.1.1",
        "text": "Компьютердің жады түрлерінің мақсаттарын сипаттау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 7,
            "from": 9,
            "to": 11
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 16,
            "to": 20
          },
          {
            "publisher": "Атамұра",
            "grade": 7,
            "from": 17,
            "to": 24
          }
        ]
      }
    ],
    "topicIds": [
      "cmtzrook2000brnlk6ebmihvk",
      "cmtzs60hr000jrnh8k7cqbbwp",
      "cmu057s1i000jrnwsv4qi2gbs",
      "cmty8k1tb0009rnv8kvrqhrck",
      "cmty8k2h70009rn54imwp2wwj"
    ]
  },
  {
    "title": "Компьютерлік желілер. Компьютерлік желілерді ұйымдастыру",
    "part": "Компьютерлік жүйелер",
    "objectives": [
      {
        "code": "7.1.3.1",
        "text": "Компьютерлік желілерді жіктеу",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 7,
            "from": 24,
            "to": 28
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 48,
            "to": 51
          },
          {
            "publisher": "Атамұра",
            "grade": 7,
            "from": 41,
            "to": 47
          }
        ]
      },
      {
        "code": "8.1.3.1",
        "text": "Желінің өткізу қабілетін анықтау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 8,
            "from": 25,
            "to": 28
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 8,
            "from": 24,
            "to": 30
          },
          {
            "publisher": "Атамұра",
            "grade": 8,
            "from": 20,
            "to": 24
          }
        ]
      },
      {
        "code": "10.6.1.1",
        "text": "Желілік компоненттердің қызметін сипаттау (коммутатор т.б.)",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 4,
            "to": 10
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 6,
            "to": 9
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 4,
            "to": 7
          }
        ]
      },
      {
        "code": "10.6.1.2",
        "text": "IP адрестің жазылуы мен қызметтерін, ұсынылуын түсіндіре алу",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 11,
            "to": 18
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 11,
            "to": 19
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 9,
            "to": 12
          }
        ]
      },
      {
        "code": "10.6.1.3",
        "text": "Домен аттар жүйесінің қызметтерін сипаттау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 11,
            "to": 18
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 11,
            "to": 19
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 9,
            "to": 12
          }
        ]
      }
    ],
    "topicIds": [
      "cmty8k1tm000jrnv8mvjp8ouo",
      "cmty8k2hm000lrn54of505rmy",
      "cmtzrookc000frnlk6uz7dxj9",
      "cmu013v63000drnf0bnfbdhfm",
      "cmu05o4kt0007rnl8viqgkjqn",
      "cmu05o4kz0009rnl8bpnj1eac",
      "cmu05o4l1000brnl8low7qiqd",
      "cmu05o4l3000drnl8ccvig6e9",
      "cmu05oqnr0007rn9ktyk5lri2",
      "cmu05oqnw0009rn9knctdgnwk"
    ]
  },
  {
    "title": "Ақпараттық қауіпсіздік",
    "part": "Компьютерлік жүйелер",
    "objectives": [
      {
        "code": "10.6.2.1",
        "text": "«Ақпараттық қауіпсіздік», «құпиялық», «тұтастық» және «қолжетімділік» терминдерінің мағынасын түсіндіру",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 20,
            "to": 22
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 21,
            "to": 25
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 19,
            "to": 23
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 15,
            "to": 17
          }
        ]
      },
      {
        "code": "11.3.4.6",
        "text": "Қазақстанда цифрландыру процесінің ағымдағы үрдістерін талдау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 206,
            "to": 225
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 220,
            "to": 235
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 164,
            "to": 177
          }
        ]
      },
      {
        "code": "11.6.2.1",
        "text": "Ақпараттарды немесе зияткерлік меншікті қорғау қажеттіліктерін дәлелдеу",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 206,
            "to": 225
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 220,
            "to": 235
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 164,
            "to": 177
          }
        ]
      },
      {
        "code": "11.3.4.5",
        "text": "Blockchain (блокчейн) технологиясының мақсаты мен жұмысын түсіндіру",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 206,
            "to": 225
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 220,
            "to": 235
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 164,
            "to": 177
          }
        ]
      }
    ],
    "topicIds": [
      "cmu05o4l5000frnl8udqj55lx",
      "cmu05oqny000brn9kii5a2kpq",
      "cmu05ktzz002jrn0o8r22g8nl",
      "cmu05ku02002lrn0ojsg3ky64",
      "cmu05ku05002nrn0ojgoagyw6",
      "cmu05mubk002drn9wjqz5w6x8",
      "cmu05mubm002frn9w2ofo2mmx",
      "cmu05mubo002hrn9wepa393mr"
    ]
  },
  {
    "title": "Ақпаратты ұсыну және өлшеу",
    "part": "Ақпараттық процестер",
    "objectives": [
      {
        "code": "7.2.1.1",
        "text": "Ақпаратты өлшеу бірліктері, ақпаратты бір өлшем бірлігінен басқаға аударуды жүзеге асыру",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 7,
            "from": 4,
            "to": 6
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 6,
            "to": 10
          },
          {
            "publisher": "Атамұра",
            "grade": 7,
            "from": 6,
            "to": 15
          }
        ]
      },
      {
        "code": "8.2.1.1",
        "text": "Ақпараттың көлемін анықтағанда алфавиттік тәсілді қолдану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 8,
            "from": 4,
            "to": 11
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 8,
            "from": 6,
            "to": 9
          },
          {
            "publisher": "Атамұра",
            "grade": 8,
            "from": 7,
            "to": 10
          }
        ]
      }
    ],
    "topicIds": [
      "cmty8k1sd0007rnv8akti5pph",
      "cmty8k2h10007rn546bfobwjl",
      "cmtzrooj30007rnlko8ovkkbg",
      "cmtzroojy0009rnlkdbjcbo35",
      "cmu013v4i0007rnf0jkpqcc3b"
    ]
  },
  {
    "title": "Ақпаратты кодтау",
    "part": "Ақпараттық процестер",
    "objectives": [
      {
        "code": "10.2.3.1",
        "text": "Unicode және ASCII символдарын кодтау кестесін салыстыру",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 56,
            "to": 59
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 59,
            "to": 61
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 57,
            "to": 60
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 55,
            "to": 58
          }
        ]
      }
    ],
    "topicIds": [
      "cmu05o4lp0013rnl8mv3uo0iq",
      "cmu05oqob000trn9kw26lvfxb"
    ]
  },
  {
    "title": "Есептеу жүйелері",
    "part": "Ақпараттық процестер",
    "objectives": [
      {
        "code": "10.2.1.1",
        "text": "Ондық жүйедегі бүтін сандарды екілік, сегіздік, он алтылық санау жүйесіне аудару және кері аудару",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 30,
            "to": 38
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 38,
            "to": 40
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 38,
            "to": 44
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 27,
            "to": 32
          }
        ]
      }
    ],
    "topicIds": [
      "cmu05o4ld000prnl8gjgy3bz1",
      "cmu05o4le000rrnl8220lpfax",
      "cmu05o4lg000trnl8sfv6fezb",
      "cmu05oqo5000lrn9kmzqcbas1"
    ]
  },
  {
    "title": "Компьютердің логикалық негіздері",
    "part": "Ақпараттық процестер",
    "objectives": [
      {
        "code": "10.2.2.1",
        "text": "Логикалық операцияларды қолдану (дизъюнкция, конъюнкция, инверсия)",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 40,
            "to": 50
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 41,
            "to": 45
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 42,
            "to": 52
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 35,
            "to": 45
          }
        ]
      },
      {
        "code": "10.2.2.3",
        "text": "Негізгі логикалық элементтердің нысаналы мақсатын түсіндіру: конъюнктор, дизъюнктор, инвертор",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 40,
            "to": 50
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 41,
            "to": 45
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 42,
            "to": 52
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 35,
            "to": 45
          }
        ]
      }
    ],
    "topicIds": [
      "cmu05o4li000vrnl8z6vwj80m",
      "cmu05o4lk000xrnl8rw8j8wip",
      "cmu05o4ll000zrnl8l4earwzt",
      "cmu05oqo7000nrn9kqqymlljz",
      "cmu05oqo8000prn9kjw5ogbt9"
    ]
  },
  {
    "title": "Python программалау тілінде алгоритмдерді программалау",
    "part": "Компьютерлік ойлау",
    "objectives": [
      {
        "code": "7.3.2.1",
        "text": "Python программалау тілінде тармақталған алгоритмдерді жазу",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 7,
            "from": 115,
            "to": 127
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 148,
            "to": 165
          },
          {
            "publisher": "Атамұра",
            "grade": 7,
            "from": 132,
            "to": 154
          }
        ]
      },
      {
        "code": "7.3.3.2",
        "text": "Python программалау тіліндегі кірістірілген шарттарды қолдану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 7,
            "from": 115,
            "to": 127
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 148,
            "to": 165
          },
          {
            "publisher": "Атамұра",
            "grade": 7,
            "from": 132,
            "to": 154
          }
        ]
      },
      {
        "code": "7.3.3.3",
        "text": "Python программалау тіліндегі күрделі шарттарды қолдану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 7,
            "from": 115,
            "to": 127
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 148,
            "to": 165
          },
          {
            "publisher": "Атамұра",
            "grade": 7,
            "from": 132,
            "to": 154
          }
        ]
      },
      {
        "code": "8.3.2.1",
        "text": "Алгоритмнің трассировкасын жүзеге асыру",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 8,
            "from": 103,
            "to": 106
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 8,
            "from": 147,
            "to": 149
          },
          {
            "publisher": "Атамұра",
            "grade": 8,
            "from": 126,
            "to": 130
          }
        ]
      },
      {
        "code": "9.3.2.1",
        "text": "Сұрыптау алгоритмдерін қолдану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 92,
            "to": 96
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 104,
            "to": 107
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 109,
            "to": 114
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 84,
            "to": 87
          }
        ]
      },
      {
        "code": "8.3.3.1",
        "text": "While цикл операторын пайдалану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 8,
            "from": 87,
            "to": 89
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 8,
            "from": 120,
            "to": 123
          },
          {
            "publisher": "Атамұра",
            "grade": 8,
            "from": 98,
            "to": 103
          }
        ]
      },
      {
        "code": "8.3.3.2",
        "text": "For цикл операторын пайдалану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 8,
            "from": 78,
            "to": 85
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 8,
            "from": 126,
            "to": 128
          },
          {
            "publisher": "Атамұра",
            "grade": 8,
            "from": 104,
            "to": 110
          }
        ]
      },
      {
        "code": "8.3.3.3",
        "text": "Цикл басқару нұсқаулығын қолдану (continue, break, else)",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 8,
            "from": 91,
            "to": 101
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 8,
            "from": 134,
            "to": 144
          },
          {
            "publisher": "Атамұра",
            "grade": 8,
            "from": 111,
            "to": 125
          }
        ]
      },
      {
        "code": "9.3.3.1",
        "text": "Бір өлшемді массивті пайдаланып Python программалау тілінде программалар жасау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 9,
            "from": 71,
            "to": 79
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 9,
            "from": 86,
            "to": 91
          },
          {
            "publisher": "Атамұра",
            "grade": 9,
            "from": 120,
            "to": 132
          },
          {
            "publisher": "Мектеп",
            "grade": 9,
            "from": 54,
            "to": 65
          }
        ]
      },
      {
        "code": "9.3.3.2",
        "text": "Екі өлшемді массивтерді пайдаланып Python программалау тілінде программалар жасау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 9,
            "from": 103,
            "to": 118
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 9,
            "from": 111,
            "to": 115
          },
          {
            "publisher": "Атамұра",
            "grade": 9,
            "from": 142,
            "to": 164
          },
          {
            "publisher": "Мектеп",
            "grade": 9,
            "from": 67,
            "to": 80
          }
        ]
      }
    ],
    "topicIds": [
      "cmty8k1un001frnv8zcw14xkn",
      "cmty8k1up001hrnv8p04r3fvt",
      "cmty8k1us001jrnv8vbacijx2",
      "cmty8k2iu001hrn54a8959ugp",
      "cmty8k2iw001jrn54s9w7jydd",
      "cmty8k2iy001lrn54323zuqy5",
      "cmtzroolq001nrnlkc137vvjz",
      "cmu013v7l001trnf09wtcd9rt",
      "cmu05o4m3001nrnl80i09ud6i",
      "cmu05oqor001frn9kkywtadcj",
      "cmu05oqos001hrn9k104s8e20",
      "cmtzroolb001brnlk41vuaqay",
      "cmtzroolf001drnlk2sy8uktj",
      "cmtzroolh001frnlkcd4lkmdd",
      "cmtzroolj001hrnlkz28rhggp",
      "cmtzrooll001jrnlks72r3v92",
      "cmtzroolo001lrnlkjpzyl48o",
      "cmu013v7c001jrnf0ixkziims",
      "cmu013v7f001lrnf0paxu6ar6",
      "cmu013v7h001nrnf0znmsxlmr",
      "cmu013v7i001prnf0xtjqlfrx",
      "cmu013v7k001rrnf0fqa87hee",
      "cmtzs60ih001brnh8xo5twjdt",
      "cmtzs60ii001drnh8yl4oem8e",
      "cmu057s23001brnws9zelromj",
      "cmtzs60j1001nrnh81da68gct",
      "cmtzs60j3001prnh8kokl7u4q",
      "cmtzs60j4001rrnh8x0y5stmh",
      "cmu057s2j001lrnwsz35f59o1",
      "cmu057s2l001nrnws42x1pooo"
    ]
  },
  {
    "title": "Алгоритмдер және программалау (функция, рекурсия, жолдармен және файлдармен жұмыс, сұрыптау, граф)",
    "part": "Компьютерлік ойлау",
    "objectives": [
      {
        "code": "10.5.1.1",
        "text": "Функциялар мен процедураларды пайдаланып бағдарламалау тілінде кодты жазу",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 61,
            "to": 73
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 66,
            "to": 79
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 67,
            "to": 85
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 63,
            "to": 69
          }
        ]
      },
      {
        "code": "10.5.1.2",
        "text": "Жолдарды өңдеу үшін процедуралар мен функцияларды пайдалану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 75,
            "to": 83
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 80,
            "to": 95
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 86,
            "to": 98
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 70,
            "to": 77
          }
        ]
      },
      {
        "code": "10.5.1.3",
        "text": "Ақпаратты оқу және жазу үшін файлдарды пайдалану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 7,
            "from": 105,
            "to": 113
          },
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 88,
            "to": 90
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 134,
            "to": 142
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 96,
            "to": 100
          },
          {
            "publisher": "Атамұра",
            "grade": 7,
            "from": 124,
            "to": 131
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 99,
            "to": 107
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 78,
            "to": 83
          }
        ]
      },
      {
        "code": "10.5.1.5",
        "text": "Практикалық есептерді шешу үшін іздеу алгоритмдерін іске асыру",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 98,
            "to": 103
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 114,
            "to": 120
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 116,
            "to": 124
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 92,
            "to": 95
          }
        ]
      }
    ],
    "topicIds": [
      "cmu05o4ls0019rnl8z0al28hx",
      "cmu05o4lu001brnl8bjff2vf0",
      "cmu05o4lv001drnl8u0mqrfnf",
      "cmu05oqof000zrn9kyso3be5e",
      "cmu05oqoh0011rn9k2l13zkmx",
      "cmu05oqoj0013rn9kepqq82nz",
      "cmu05o4lw001frnl87pxc8pfh",
      "cmu05o4ly001hrnl80yypi994",
      "cmu05o4lz001jrnl8jwfq6ewg",
      "cmu05oqok0015rn9k0eykkpeu",
      "cmu05oqom0017rn9kltr557cc",
      "cmu05oqon0019rn9kn9711l6v",
      "cmty8k1ui001brnv8h56mwnpi",
      "cmty8k1uk001drnv8n583x6e2",
      "cmu05o4m1001lrnl8k6pi38y3",
      "cmty8k2ir001frn54v31webd4",
      "cmu05oqop001brn9kppz8dvzl",
      "cmu05oqoq001drn9kko5qr62u",
      "cmu05o4m5001prnl8trdaawbg",
      "cmu05o4m6001rrnl8cpmw7x2z",
      "cmu05oqov001jrn9kudv8rhjj"
    ]
  },
  {
    "title": "Аппараттық және программалық қамтамасыз ету",
    "part": "Аппараттық және программалық қамтамасыз ету",
    "objectives": [
      {
        "code": "8.1.1.1",
        "text": "Процессордың функцияларын және оның негізгі сипаттамаларын қарапайым деңгейде түсіндіру",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 8,
            "from": 19,
            "to": 23
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 8,
            "from": 12,
            "to": 21
          },
          {
            "publisher": "Атамұра",
            "grade": 8,
            "from": 13,
            "to": 19
          }
        ]
      },
      {
        "code": "9.1.2.1",
        "text": "Пайдаланушының қажеттілігіне қарай программалық жасақтаманы таңдау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 9,
            "from": 27,
            "to": 31
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 9,
            "from": 40,
            "to": 42
          },
          {
            "publisher": "Атамұра",
            "grade": 9,
            "from": 47,
            "to": 53
          },
          {
            "publisher": "Мектеп",
            "grade": 9,
            "from": 25,
            "to": 27
          }
        ]
      },
      {
        "code": "10.1.1.1",
        "text": "БҚ, АЛҚ және жад регистрінің процессордың бір бөлігі ретінде функциясын сипаттау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 51,
            "to": 54
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 56,
            "to": 57
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 54,
            "to": 57
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 46,
            "to": 48
          }
        ]
      },
      {
        "code": "11.1.2.1",
        "text": "Виртуалды машиналардың мақсатын сипаттау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 104,
            "to": 123
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 86,
            "to": 97
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 71,
            "to": 87
          }
        ]
      },
      {
        "code": "11.1.1.1",
        "text": "Мобильді құрылғылардың негізгі компоненттерінің сипаттамаларын салыстыру: планшеттер, телефондар",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 104,
            "to": 123
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 86,
            "to": 97
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 71,
            "to": 87
          }
        ]
      }
    ],
    "topicIds": [
      "cmtzrook7000drnlktqqxrkzd",
      "cmu013v5h0009rnf056rj1w9t",
      "cmu013v5o000brnf0uw9m99s5",
      "cmtzs60hu000lrnh8y8yzstx8",
      "cmu057s1m000lrnwsto8di8nh",
      "cmu05o4ln0011rnl8j3146up3",
      "cmu05oqoa000rrn9kbgsa4dpj",
      "cmu05ktyw001brn0okzhxrbc6",
      "cmu05ktyy001drn0obszrhcxw",
      "cmu05ktz0001frn0o8a9d3d27",
      "cmu05muam0015rn9wldmpk5nm",
      "cmu05muao0017rn9w1ica6yq2"
    ]
  },
  {
    "title": "Реляциялық деректер қоры",
    "part": "Ақпараттық процестер мен жүйелер",
    "objectives": [
      {
        "code": "10.3.1.1",
        "text": "«Реляциялық деректер қоры» ұғымын түсіндіру",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 9,
            "from": 37,
            "to": 40
          },
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 162,
            "to": 170
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 9,
            "from": 58,
            "to": 64
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 186,
            "to": 198
          },
          {
            "publisher": "Атамұра",
            "grade": 9,
            "from": 72,
            "to": 77
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 191,
            "to": 198
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 239,
            "to": 243
          },
          {
            "publisher": "Мектеп",
            "grade": 9,
            "from": 36,
            "to": 38
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 100,
            "to": 114
          }
        ]
      },
      {
        "code": "10.3.1.2",
        "text": "Жол, жазба, индекс терминдерінің анықтамасын құрастыру",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 9,
            "from": 37,
            "to": 40
          },
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 162,
            "to": 170
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 9,
            "from": 58,
            "to": 64
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 186,
            "to": 198
          },
          {
            "publisher": "Атамұра",
            "grade": 9,
            "from": 72,
            "to": 77
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 191,
            "to": 198
          },
          {
            "publisher": "Мектеп",
            "grade": 9,
            "from": 36,
            "to": 38
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 100,
            "to": 114
          }
        ]
      },
      {
        "code": "10.3.1.3",
        "text": "Деректер қорында бірінші кілтті анықтау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 9,
            "from": 37,
            "to": 40
          },
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 162,
            "to": 170
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 9,
            "from": 58,
            "to": 64
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 186,
            "to": 198
          },
          {
            "publisher": "Атамұра",
            "grade": 9,
            "from": 72,
            "to": 77
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 191,
            "to": 198
          },
          {
            "publisher": "Мектеп",
            "grade": 9,
            "from": 36,
            "to": 38
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 100,
            "to": 114
          }
        ]
      }
    ],
    "topicIds": [
      "cmtzs60i0000trnh82zmywbgv",
      "cmu057s1s000trnws7wjypsfc",
      "cmu057s1t000vrnws5j1upvgk",
      "cmu05o4n1002zrnl8rq34or5n",
      "cmu05o4n40033rnl80i6djc62",
      "cmu05oqph002frn9k6wv6yzrm",
      "cmu05oqpj002hrn9kautjo43j"
    ]
  },
  {
    "title": "Мәліметтер қорын жасау. Құрылымдалған сұраныстар (SQL)",
    "part": "Ақпараттық процестер мен жүйелер",
    "objectives": [
      {
        "code": "10.3.2.1",
        "text": "Деректер қорында мәліметтер типін анықтау (SQL)",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 171,
            "to": 188
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 201,
            "to": 210
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 200,
            "to": 213
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 115,
            "to": 128
          }
        ]
      },
      {
        "code": "10.3.2.2",
        "text": "Біркестелі деректер қорын құру (SQL)",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 171,
            "to": 188
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 201,
            "to": 210
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 200,
            "to": 213
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 115,
            "to": 128
          }
        ]
      },
      {
        "code": "10.3.2.3",
        "text": "Көпкестелі деректер қорын құру (SQL)",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 171,
            "to": 188
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 201,
            "to": 210
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 200,
            "to": 213
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 115,
            "to": 128
          }
        ]
      },
      {
        "code": "10.3.2.4",
        "text": "Деректерді енгізуге арналған форма жасау (SQL)",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 189,
            "to": 194
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 211,
            "to": 213
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 230,
            "to": 234
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 128,
            "to": 132
          }
        ]
      },
      {
        "code": "10.3.2.5",
        "text": "Алынған мәліметтерді қолдана отырып, есептерді жасау (SQL)",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 195,
            "to": 198
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 222,
            "to": 225
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 235,
            "to": 238
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 134,
            "to": 134
          }
        ]
      },
      {
        "code": "10.3.3.1",
        "text": "Конструктордың көмегімен іріктеуге бағытталған сұраныстарды жасау (SQL)",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 204,
            "to": 210
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 216,
            "to": 220
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 216,
            "to": 223
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 134,
            "to": 134
          }
        ]
      },
      {
        "code": "10.3.3.2",
        "text": "Web-парақша мен деректер қорының байланысын орнату",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 156,
            "to": 157
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 228,
            "to": 231
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 225,
            "to": 229
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 175,
            "to": 175
          }
        ]
      }
    ],
    "topicIds": [
      "cmu05o4n30031rnl8iq263jyv",
      "cmu05o4n60035rnl8boxepow1",
      "cmu05o4n80037rnl8i40oefmp",
      "cmu05oqpl002jrn9kmzbmhzrj",
      "cmu05o4n90039rnl8fw9cuft9",
      "cmu05o4nb003brnl8jg2p4tcj",
      "cmu05oqpn002lrn9kvrqkyxui",
      "cmu05o4nc003drnl8eurj61jw",
      "cmu05o4no003frnl8p504akbl",
      "cmu05o4nr003hrnl8ubk2lgp3",
      "cmu05oqpo002nrn9kn24blw1v",
      "cmu05oqpq002prn9k74991us7",
      "cmu05o4mu002prnl867d9ux0q",
      "cmu05oqps002rrn9khsx0nwgr"
    ]
  },
  {
    "title": "Ақпараттық технологияларды дамытудағы қазіргі заманғы үрдістер. IT Startup",
    "part": "Ақпараттық процестер мен жүйелер",
    "objectives": [
      {
        "code": "11.3.4.1",
        "text": "Машиналық оқыту принциптерін, нейрондық желілерді (нейрондар және синапстар) түсіндіру",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 16,
            "to": 53
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 6,
            "to": 45
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 4,
            "to": 30
          }
        ]
      },
      {
        "code": "11.3.4.2",
        "text": "Өнеркәсіпте, білім беруде, ойын индустриясында, қоғамда жасанды интеллектіні қолдану саласын сипаттау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 16,
            "to": 53
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 6,
            "to": 45
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 4,
            "to": 30
          }
        ]
      },
      {
        "code": "11.3.4.4",
        "text": "Жасанды интеллектіні әзірлеуде «мұғаліммен оқыту» әдісін қолдану ауқымын сипаттау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 16,
            "to": 53
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 6,
            "to": 45
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 4,
            "to": 30
          }
        ]
      },
      {
        "code": "11.3.4.3",
        "text": "Дайын алгоритмдермен математикалық модельдеудің электрондық кестелеріндегі нейрондық желілерді жобалау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 16,
            "to": 53
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 6,
            "to": 45
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 4,
            "to": 30
          }
        ]
      },
      {
        "code": "11.5.3.1",
        "text": "Startup түсінігін баяндау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 178,
            "to": 181
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 184,
            "to": 187
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 138,
            "to": 141
          }
        ]
      },
      {
        "code": "11.5.3.2",
        "text": "Crowdfunding (краудфандинг) платформаларының жұмыс істеу қағидаларын сипаттау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 183,
            "to": 186
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 189,
            "to": 192
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 142,
            "to": 142
          }
        ]
      },
      {
        "code": "11.5.3.3",
        "text": "Өнімді насихаттау және сату жолдарын сипаттау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 188,
            "to": 191
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 194,
            "to": 198
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 144,
            "to": 148
          }
        ]
      },
      {
        "code": "11.4.1.1",
        "text": "Виртуалды және кеңейтілген шындықтың мақсатын түсіндіру",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 68,
            "to": 78
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 54,
            "to": 64
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 37,
            "to": 47
          }
        ]
      },
      {
        "code": "11.4.1.2",
        "text": "Виртуалды және кеңейтілген шындықтың психикалық және физикалық денсаулыққа әсері туралы айту",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 11,
            "from": 68,
            "to": 78
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 11,
            "from": 54,
            "to": 64
          },
          {
            "publisher": "Атамұра",
            "grade": 11,
            "from": 37,
            "to": 47
          }
        ]
      }
    ],
    "topicIds": [
      "cmu05ktx50007rn0ow4ys2c2v",
      "cmu05ktxq0009rn0o7fdfukl0",
      "cmu05ktxt000brn0ov5a849uv",
      "cmu05ktxw000drn0ocl0lsq4t",
      "cmu05kty0000frn0ot2rqneuv",
      "cmu05kty3000hrn0o8c60tx6d",
      "cmu05kty6000jrn0op03to35s",
      "cmu05kty8000lrn0ouhrjwstv",
      "cmu05mu9l0007rn9wcmn61lxs",
      "cmu05mu9r0009rn9w8loeu18p",
      "cmu05mu9u000brn9w849ba1uh",
      "cmu05mu9z000frn9wwzcnnusj",
      "cmu05mua3000jrn9wg0e1f03t",
      "cmu05ktyg000vrn0oz62ijrun",
      "cmu05ktyi000xrn0odnxah03r",
      "cmu05muac000rrn9wsx67fmwk",
      "cmu05muae000trn9wmf63j98e",
      "cmu05ktzn0025rn0osuvcsd0p",
      "cmu05ktzo0027rn0oki9xt3w3",
      "cmu05ktzr0029rn0on6z0nf4c",
      "cmu05mubb001zrn9w01topn6a",
      "cmu05mubc0021rn9wswaxs9gn",
      "cmu05mube0023rn9wdcdlns23",
      "cmu05mubg0025rn9w8npqg3hc"
    ]
  },
  {
    "title": "Ақпараттық объектілерді құру және түрлендіру (электрондық кестелер)",
    "part": "Ақпараттық объектілерді құру және түрлендіру",
    "objectives": [
      {
        "code": "7.2.2.3",
        "text": "Электрондық кестеде диаграммаларды жасау",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 7,
            "from": 65,
            "to": 85
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 95,
            "to": 124
          },
          {
            "publisher": "Атамұра",
            "grade": 7,
            "from": 91,
            "to": 113
          }
        ]
      },
      {
        "code": "7.2.2.4",
        "text": "Электрондық кестеде шартты пішімдеуді қолдану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 7,
            "from": 65,
            "to": 85
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 95,
            "to": 124
          },
          {
            "publisher": "Атамұра",
            "grade": 7,
            "from": 91,
            "to": 113
          }
        ]
      },
      {
        "code": "7.2.2.5",
        "text": "Электрондық кестеде деректердің әртүрлі түрлерін қолдану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 7,
            "from": 65,
            "to": 85
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 95,
            "to": 124
          },
          {
            "publisher": "Атамұра",
            "grade": 7,
            "from": 91,
            "to": 113
          }
        ]
      },
      {
        "code": "8.2.2.3",
        "text": "Электрондық кестелерді қолдану арқылы есептерді шешу үшін кірістірілген функцияларды пайдалану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 8,
            "from": 51,
            "to": 59
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 8,
            "from": 76,
            "to": 88
          },
          {
            "publisher": "Атамұра",
            "grade": 8,
            "from": 54,
            "to": 58
          }
        ]
      },
      {
        "code": "8.2.2.1",
        "text": "Электрондық кестелерде мәселелерді шешу үшін түрлі деректер пішімдерін пайдалану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 7,
            "from": 60,
            "to": 62
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 87,
            "to": 92
          },
          {
            "publisher": "Атамұра",
            "grade": 7,
            "from": 80,
            "to": 87
          }
        ]
      },
      {
        "code": "8.2.2.2",
        "text": "Абсолютті және салыстырмалы сілтемелерді пайдалану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 8,
            "from": 40,
            "to": 50
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 8,
            "from": 62,
            "to": 66
          },
          {
            "publisher": "Атамұра",
            "grade": 8,
            "from": 45,
            "to": 50
          }
        ]
      },
      {
        "code": "7.2.2.6",
        "text": "Электрондық кестеде есептеулер үшін формулаларды жасау",
        "refs": [
          {
            "publisher": "Арман-ПВ",
            "grade": 7,
            "from": 103,
            "to": 108
          }
        ]
      }
    ],
    "topicIds": [
      "cmty8k1u3000xrnv85g35xx9u",
      "cmty8k1u5000zrnv8epa7pynh",
      "cmty8k1u70011rnv8xe684vmy",
      "cmty8k1ua0013rnv8yv2801gw",
      "cmty8k2i0000zrn54nb71i58c",
      "cmty8k2i20011rn54sbhoxelx",
      "cmty8k2i50013rn54t5d6uqyv",
      "cmty8k2i80015rn54q07iejol",
      "cmty8k2ik0017rn54jpy5lkhr",
      "cmtzrookp000trnlkljri8iwm",
      "cmtzrookr000vrnlkrl0cr5a9",
      "cmtzrooku000xrnlkkgtoeazm",
      "cmtzrookx000zrnlkv8fbopwt",
      "cmu013v6q000xrnf09q6357sa",
      "cmu013v6u0011rnf03454l3yc",
      "cmu013v6y0013rnf0jsye7cey",
      "cmu013v700015rnf0qqzw16lg"
    ]
  },
  {
    "title": "Web-жобалау",
    "part": "Ақпараттық объектілерді құру және түрлендіру",
    "objectives": [
      {
        "code": "10.4.2.1",
        "text": "Web-парақшаларды жасауда HTML-тегтерін қолдану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 105,
            "to": 127
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 124,
            "to": 153
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 129,
            "to": 155
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 151,
            "to": 160
          }
        ]
      },
      {
        "code": "10.4.2.2",
        "text": "Web-парақшаларды жасауда CSS қолдану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 129,
            "to": 136
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 154,
            "to": 166
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 157,
            "to": 175
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 162,
            "to": 166
          }
        ]
      },
      {
        "code": "10.4.2.3",
        "text": "Web-парақшаларды жасауда дайын скриптерді қолдану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 143,
            "to": 146
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 176,
            "to": 182
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 177,
            "to": 180
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 172,
            "to": 173
          }
        ]
      },
      {
        "code": "10.4.2.4",
        "text": "Web-бетке мультимедиа нысандарын кірістіру үшін HTML тегтерін қолдану",
        "refs": [
          {
            "publisher": "Алматыкітап",
            "grade": 10,
            "from": 105,
            "to": 127
          },
          {
            "publisher": "Арман-ПВ",
            "grade": 10,
            "from": 124,
            "to": 153
          },
          {
            "publisher": "Атамұра",
            "grade": 10,
            "from": 129,
            "to": 155
          },
          {
            "publisher": "Мектеп",
            "grade": 10,
            "from": 151,
            "to": 160
          }
        ]
      }
    ],
    "topicIds": [
      "cmu05o4m9001xrnl84rudijng",
      "cmu05o4mb001zrnl8btfjefr7",
      "cmu05o4mc0021rnl8o70xgic0",
      "cmu05o4md0023rnl804iekpql",
      "cmu05o4mf0025rnl8su4dg2gr",
      "cmu05o4mh0029rnl8qrmghmw0",
      "cmu05o4mo002hrnl8jgq4ck8z",
      "cmu05o4mk002brnl8udyyltn8",
      "cmu05o4ml002drnl8qyisl8yt",
      "cmu05o4mn002frnl8o8wzpger",
      "cmu05o4mq002jrnl8w3gd68uj",
      "cmu05oqoy001prn9k3tt59d5y",
      "cmu05oqp1001trn9k7urkcp9p",
      "cmu05oqp3001vrn9kqhg5muw1",
      "cmu05oqp5001zrn9k7zfj5evt",
      "cmu05oqp70021rn9knror3ero",
      "cmu05oqpa0025rn9ks64ajeky"
    ]
  }
];

/** Пән бойынша дайын спецификациялар. */
export const SPEC_PRESETS: Record<string, { label: string; items: SpecPreset[] }> = {
  informatics: { label: "ҰБТ информатика спецификациясы", items: INFORMATICS_UBT_SPEC }
};

export function presetDescription(item: SpecPreset) {
  return `${item.part}. Оқу мақсаттары: ${item.objectives.map((objective) => objective.code).join(", ")}.`;
}

/** Атауы мен пәні бойынша дайын спецификацияны табады (оқу мақсаттарын көрсету үшін). */
export function findSpecPreset(subjectId: string, title: string) {
  return SPEC_PRESETS[subjectId]?.items.find((item) => item.title === title) ?? null;
}

export function formatPresetRef(ref: SpecPresetRef) {
  const pages = ref.from === ref.to ? `${ref.from}` : `${ref.from}–${ref.to}`;
  return `${ref.publisher}, ${ref.grade}-сынып, ${pages} б.`;
}

/** Платформадағы оқулықтар: баспа + сынып → кітап және кез келген тақырыбы (сілтеме үшін). */
const PRESET_BOOKS: Record<string, { bookId: string; topicId: string }> = {
  "Алматыкітап:7": { bookId: "cmty8k1qp0001rnv8jsx87gs6", topicId: "cmty8k1sd0007rnv8akti5pph" },
  "Арман-ПВ:7": { bookId: "cmty8k2go0001rn54hxnqf234", topicId: "cmty8k2h10007rn546bfobwjl" },
  "Алматыкітап:8": { bookId: "cmtzroohs0001rnlk31mziq5t", topicId: "cmtzrooj30007rnlko8ovkkbg" },
  "Арман-ПВ:8": { bookId: "cmu013v3i0001rnf0bsx5ebfb", topicId: "cmu013v4i0007rnf0jkpqcc3b" },
  "Алматыкітап:9": { bookId: "cmtzs60ge0001rnh8h0d021tu", topicId: "cmtzs60gu0007rnh8b50ushn7" },
  "Арман-ПВ:9": { bookId: "cmu057ryv0001rnwsstx7rlb9", topicId: "cmu057s0j0007rnwst8n5gdie" },
  "Алматыкітап:10": { bookId: "cmu05o4ki0001rnl8ejbvbv5a", topicId: "cmu05o4kt0007rnl8viqgkjqn" },
  "Арман-ПВ:10": { bookId: "cmu05oqnh0001rn9ktp1hr9gm", topicId: "cmu05oqnr0007rn9ktyk5lri2" },
  "Алматыкітап:11": { bookId: "cmu05ktwf0001rn0oydoy8n3p", topicId: "cmu05ktx50007rn0ow4ys2c2v" },
  "Арман-ПВ:11": { bookId: "cmu05mu9a0001rn9wcdbjpsme", topicId: "cmu05mu9l0007rn9wcmn61lxs" }
};

/** Оқулық беті платформада бар болса — сол бетке тура ашатын сілтеме. */
export function presetRefHref(ref: SpecPresetRef, subjectId: string) {
  const book = PRESET_BOOKS[`${ref.publisher}:${ref.grade}`];
  if (!book) {
    return null;
  }
  return `/books/${book.bookId}/chapters/${book.topicId}?subject=${subjectId}&page=${ref.from}`;
}

/**
 * Кіріктірілген спецификация: базада әкімші әлі ештеңе жүктемесе де оқушы көреді.
 * Идентификаторы: preset-<пән>-<реттік нөмір, 1-ден>.
 */
const PRESET_ID_PREFIX = "preset-";

export function presetSpecId(subjectId: string, index: number) {
  return `${PRESET_ID_PREFIX}${subjectId}-${index + 1}`;
}

export function parsePresetSpecId(id: string) {
  if (!id.startsWith(PRESET_ID_PREFIX)) {
    return null;
  }
  const rest = id.slice(PRESET_ID_PREFIX.length);
  const dash = rest.lastIndexOf("-");
  const subjectId = rest.slice(0, dash);
  const index = Number(rest.slice(dash + 1)) - 1;
  const item = SPEC_PRESETS[subjectId]?.items[index];
  return item ? { subjectId, index, item } : null;
}

export function builtinSpecCards(subjectId: string) {
  return (SPEC_PRESETS[subjectId]?.items ?? []).map((item, index) => ({
    id: presetSpecId(subjectId, index),
    title: item.title,
    description: presetDescription(item),
    topicCount: item.topicIds.length
  }));
}
