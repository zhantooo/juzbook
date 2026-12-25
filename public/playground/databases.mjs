/**
 * Жаттығуларға арналған оқу дерекқорлары.
 *
 * kaz_mus_instruments пен world оқулықтағы PHP мысалдарында қолданылады,
 * bank — «Есептер» тақырыбындағы үлкен сұраныстың кестелері, shop пен
 * contacts — SELECT жаттығулары. Адам аттары ойдан алынған.
 */
export const SEEDS = {
  kaz_mus_instruments: `
    CREATE TABLE producers (id_producers INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100), address VARCHAR(100));
    INSERT INTO producers VALUES
      (1, 'Турдығұлов Ж.', 'Алматы қ.'), (2, 'Абрамкин В.', 'Астана қ.'), (3, '«Sapaly Saz»', 'Шымкент қ.'),
      (4, '«Лира» ЖШС', 'Қарағанды қ.'), (5, '«Юпитер» зауыты', 'Тараз қ.');
    CREATE TABLE name_instr (id_name_ins INT AUTO_INCREMENT PRIMARY KEY, name_instr VARCHAR(50));
    INSERT INTO name_instr VALUES (1, 'домбыра'), (2, 'қобыз'), (3, 'жетіген'), (4, 'сыбызғы'), (5, 'дабыл'), (6, 'шертер'), (7, 'сазсырнай');
    CREATE TABLE instruments (id_instruments INT AUTO_INCREMENT PRIMARY KEY, id_name_ins INT, id_producers INT, price INT, sales INT);
    INSERT INTO instruments VALUES
      (1, 1, 1, 200000, NULL), (2, 2, 2, 150000, NULL), (3, 2, 2, 110000, NULL), (4, 7, 3, 15000, 20), (5, 1, 3, 150000, 28),
      (6, 6, 3, 90000, NULL), (7, 3, 4, 180000, NULL), (8, 6, 4, 100000, 40), (9, 4, 5, 20000, 30), (10, 5, 5, 60000, NULL);`,
  world: `
    CREATE TABLE country (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(60), capital VARCHAR(60), area INT);
    INSERT INTO country (name, capital, area) VALUES
      ('Қазақстан', 'Астана', 2724900), ('Ресей', 'Мәскеу', 17098246), ('Канада', 'Оттава', 9984670), ('Қытай', 'Пекин', 9596960),
      ('АҚШ', 'Вашингтон', 9833517), ('Бразилия', 'Бразилиа', 8515767), ('Австралия', 'Канберра', 7692024),
      ('Үндістан', 'Нью-Дели', 3287263), ('Грузия', 'Тбилиси', 69700), ('Армения', 'Ереван', 29743), ('Кипр', 'Никосия', 9251),
      ('Қатар', 'Доха', 11586), ('Люксембург', 'Люксембург', 2586), ('Әзербайжан', 'Баку', 86600);`,
  shop: `
    CREATE TABLE categories (id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(50));
    INSERT INTO categories VALUES (1, 'Телефон'), (2, 'Ноутбук'), (3, 'Құлаққап'), (4, 'Принтер');
    CREATE TABLE products (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(50), model VARCHAR(50), price INT, category_id INT);
    INSERT INTO products VALUES
      (1, 'Samsung', 'A15', 400, 1), (2, 'Apple', 'iPhone 13', 600, 1), (3, 'Xiaomi', 'Redmi 12', 100, 1), (4, 'Lenovo', 'IdeaPad 3', 550, 2),
      (5, 'Asus', 'VivoBook', 600, 2), (6, 'Apple', 'MacBook Air', 1200, 2), (7, 'Sony', 'WH-500', 90, 3), (8, 'JBL', 'Tune 510', 60, 3),
      (9, 'Samsung', 'Buds', 100, 3), (10, 'Logitech', 'M185', 20, NULL);
    CREATE TABLE contacts (id INT AUTO_INCREMENT PRIMARY KEY, First_Name VARCHAR(50), Last_Name VARCHAR(50), city VARCHAR(50));
    INSERT INTO contacts VALUES
      (1, 'Maira', 'Saparova', 'Almaty'), (2, 'Murat', 'Akhmetov', 'Astana'), (3, 'Aigul', 'Serikova', 'Almaty'), (4, 'Marat', 'Ospanov', 'Taraz'),
      (5, 'Dana', 'Kairatova', 'Atyrau'), (6, 'Askar', 'Bekov', 'Astana'), (7, 'Maira', 'Omarova', 'Aktau');
    CREATE TABLE students (id INT, name VARCHAR(50), birth_date DATE);
    INSERT INTO students VALUES (2, 'Айнұр', '1996-02-14'), (3, 'Асқар', '1995-11-30');`,
  bank: `
    CREATE TABLE branch (branch_id INT PRIMARY KEY, name VARCHAR(50));
    INSERT INTO branch VALUES (1, 'Алматы'), (2, 'Астана');
    CREATE TABLE employee (emp_id INT PRIMARY KEY, fname VARCHAR(50), lname VARCHAR(50));
    INSERT INTO employee VALUES (1, 'Айнұр', 'Исаева'), (2, 'Асқар', 'Ахметов');
    CREATE TABLE product (product_cd VARCHAR(10) PRIMARY KEY, name VARCHAR(50), product_type_cd VARCHAR(20));
    INSERT INTO product VALUES ('SAV', 'Жинақ шоты', 'ACCOUNT'), ('CHK', 'Ағымдағы шот', 'ACCOUNT'), ('MRT', 'Ипотека', 'LOAN');
    CREATE TABLE account (account_id INT PRIMARY KEY, product_cd VARCHAR(10), open_branch_id INT, open_emp_id INT, avail_balance INT);
    INSERT INTO account VALUES
      (1, 'SAV', 1, 1, 500000), (2, 'SAV', 1, 1, 250000), (3, 'CHK', 1, 1, 90000), (4, 'CHK', 2, 2, 120000), (5, 'SAV', 2, 2, 800000), (6, 'MRT', 2, 2, 15000000);`,
  db: `
    CREATE TABLE students (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(50), birth_date DATE);
    INSERT INTO students VALUES (1, 'Қуаныш', '1995-05-23'), (2, 'Айнұр', '1996-02-14');`
};
