# Кодты орындайтын орталар

Практика мен компилятор беттерінің worker-лері және олар қолданатын ашық
кітапханалар. Бәрі оқушының браузерінде жүреді, серверге код жіберілмейді.

| Бума | Не | Нұсқа | Лицензия |
|---|---|---|---|
| `sql/` | sql.js (SQLite) | 1.17 | MIT |
| `php/` | php-wasm (PHP 8.3) | 0.2.0 | Apache-2.0, `php/LICENSE`, `php/NOTICE` |
| `python/` | Pyodide (CPython) | 314.0.8 | MPL-2.0, негізі: https://github.com/pyodide/pyodide |

`mysql.mjs` — SQLite үстіндегі MySQL/Access үйлесімділігі, `mysqli.php.mjs` —
PHP-ге арналған `mysqli` мен ескі `mysql_*` функциялары, `databases.mjs` —
оқу дерекқорлары. `php/`, `sql/`, `python/` ішіндегі файлдар қолмен өзгертілмейді.
