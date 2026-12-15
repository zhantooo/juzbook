"""Оқулықтың оригинал PDF-ін сайтта бет-бетімен ашылатын жеңіл суреттерге айналдырады.

Не жасайды (әр кітапқа):
  1. Сайттың каталогынан кітаптың тақырыптар ағашын алады (`/api/catalog`).
  2. Оригинал PDF-ті сайттан жүктейді (`/api/catalog/books/<id>/pdf`).
  3. Әр бетті WebP суретке айналдырады: 800 px және 1200 px.
  4. Беттің мәтінін (сөздің орнымен) бөлек JSON-ға жазады: оқушы мәтінді
     белгілеп, көшіре алуы үшін көрінбейтін қабат ретінде қолданылады.
  5. Сайттағы әр тақырыптың PDF ішіндегі бетін табады (тақырып атауын
     беттің мәтінінен іздейді).
  6. Бәрін `<out>/books/pages/<bookId>/` қалтасына жазады, ең соңында
     `manifest.json`. Манифест болса ғана кітап дайын деп саналады.

`--upload` берілсе, әр кітап дайын болған сайын R2 қоймасына жүктеледі
(`aws s3 cp`, R2-нің S3 үйлесімді мекенжайы арқылы). Сонда ұзақ жұмыс
ортасында тоқтаса да, біткен кітаптар жоғалмайды.

Жұмыс қайталанса, қоймада осы нұсқадағы манифесті бар кітап өткізіліп
кетеді (`--force` берілмесе). Яғни скриптті қанша рет іске қосса да,
тек жаңа не өзгерген кітаптар өңделеді.

Қолданылуы:
  python scripts/book_pages_build.py [--subjects informatics,kazakh-history] \
      --out generated/book-pages [--books <id,id>] [--upload] [--force]

Орта айнымалылары (--upload үшін):
  R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET
  NEXT_PUBLIC_BOOKS_BLOB_HOST — қоймадағы бар манифесті тексеру үшін.

Тәуелділіктер: PyMuPDF (`pymupdf`), Pillow. Авторлық құқық: шыққан файлдар
репозиторийге ешқашан салынбайды (`generated/` gitignore-да).
"""

import argparse
import concurrent.futures
import difflib
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

try:
    import pymupdf as fitz
except ImportError:  # ескі нұсқа
    import fitz

from PIL import Image

# Нұсқа өзгерсе, барлық кітап қайта өңделеді.
# Кітаптарды қайта жасату үшін өседі. Оқу беті 1-ден жоғары барлық нұсқаны қабылдайды,
# сондықтан манифест пішімі өзгерсе, оқу бетіндегі тексерісті де жаңарту керек.
PIPELINE_VERSION = 3
WIDTHS = (800, 1200)
WEBP_QUALITY = 45
RENDER_WIDTH = 1400
TEXT_CHUNK = 16
# Сканерленген кітаптарда PDF ішінде мәтін жоқ не бұзық, сондықтан әр бет
# Tesseract-пен де танылады. Тақырып беттерін іздеу мен мәтін қабаты үшін
# екі көздің қайсысы жақсы шықса, сол алынады.
OCR_LANGS = "kaz"  # қазақ моделі орыс әріптерін де таниды; көп тіл баяулатады
OCR_WORKERS = max(1, (os.cpu_count() or 2))
# PDF мәтінімен тақырыптардың осынша үлесі табылса, OCR керек емес (уақыт үнемі).
PDF_TEXT_GOOD_ENOUGH = 0.8
USER_AGENT = "juzbook-book-pages/1"

FOLD = str.maketrans("әөүұқғіңһё", "аоуукгинхе")


def log(*parts):
    print(*parts, flush=True)


def http_get(url, timeout=120):
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read()


def http_exists(url):
    request = urllib.request.Request(url, method="GET", headers={"User-Agent": USER_AGENT, "Cache-Control": "no-cache"})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return response.read()
    except urllib.error.HTTPError:
        return None
    except Exception:
        return None


# ── Каталог ─────────────────────────────────────────────────────────


def load_catalog(site, catalog_file=""):
    if catalog_file:
        with io.open(catalog_file, encoding="utf-8") as handle:
            data = json.load(handle)
    else:
        data = json.loads(http_get(f"{site}/api/catalog").decode("utf-8"))
    return data.get("subjects", data)


def walk_topics(book):
    """Тақырыптарды кітаптағы ретімен береді (бөлім → тарау → тақырып)."""
    for section in book.get("sections") or []:
        for group in section.get("chapters") or []:
            for topic in group.get("topics") or []:
                yield section, group, topic


# ── Мәтін және тақырып беттері ──────────────────────────────────────


def norm(text):
    text = (text or "").lower().translate(FOLD)
    text = re.sub(r"[^0-9a-zа-я]+", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def title_keys(title):
    words = norm(re.sub(r"^\s*§?\s*\d+[.)]?\s*", "", title or "")).split()
    keys = []
    for count in (7, 5, 3):
        if len(words) >= count or (count == 3 and words):
            phrase = " ".join(words[:count])
            if len(phrase) >= 8 and phrase not in keys:
                keys.append(phrase)
    return keys


LEADING_NUMBER = re.compile(r"^(?:\d{1,3}\s+)+")  # norm() нүкте мен §-ты бос орынға айналдырады


def find_topic_pages(topics, page_line_texts):
    """Әр тақырыптың бетін табады. Тақырыптар ретімен жүреді, бет кері кетпейді.

    - Әр бетте қайталанатын жолдар (колонтитул: бөлім атауы, бет нөмірі) алынып тасталады.
    - Мазмұн беті (бір бетте көп тақырып атауы тұрған бет) есептен шығарылады.
    - Алдымен тақырыпша сияқты қысқа жол ізделеді, табылмаса — беттің кез келген жерінен.
    """
    total = len(page_line_texts)
    frequency = {}
    for lines in page_line_texts:
        for line in set(lines):
            frequency[line] = frequency.get(line, 0) + 1
    repeated = {line for line, count in frequency.items() if count >= max(4, total // 10) and len(line) > 2}
    clean_lines = [[line for line in lines if line and line not in repeated] for lines in page_line_texts]
    # Қатар тұрған екі жолды біріктіреміз: ұзын тақырып екі жолға бөлініп кетуі мүмкін.
    heading_lines = []
    for lines in clean_lines:
        joined = list(lines) + [f"{a} {b}" for a, b in zip(lines, lines[1:])]
        heading_lines.append(joined)
    page_texts = [" ".join(lines) for lines in clean_lines]

    hits_per_page = [0] * total
    keyed = [(topic, title_keys(topic.get("title")), norm(re.sub(r"^\s*§?\s*\d+[.)]?\s*", "", topic.get("title") or "")))
             for topic in topics]
    for _, keys, _ in keyed:
        if not keys:
            continue
        for index, text in enumerate(page_texts):
            if keys[0] in text:
                hits_per_page[index] += 1
    contents_pages = {index for index, hits in enumerate(hits_per_page) if hits >= 4}

    def is_heading(line, full, key):
        # Жолдың басындағы параграф нөмірін («§ 34.», «2.1») алып тастаймыз.
        line = LEADING_NUMBER.sub("", line)
        if len(line) > len(full) + 24:
            return False
        if line.startswith(key):
            return True
        # Танылған мәтінде бір-екі әріп қате болуы мүмкін.
        # Тек жол тақырыптың өзі ғана болса (ұзындығы шамалас) — әйтпесе
        # «Электрондық кесте арқылы...» сияқты басқа жол «Электрондық кестелер»-ге ұқсап кетеді.
        if len(full) >= 8 and abs(len(line) - len(full)) <= max(3, len(full) // 6):
            return difflib.SequenceMatcher(None, line, full).ratio() >= 0.86
        return False

    # Әр тақырыптың үміткер беттері: тақырыпша болып тұрған бет — 3 ұпай,
    # атауы мәтін ішінде ғана кездескен бет — 1 ұпай.
    scores = []
    for topic, keys, full in keyed:
        row = {}
        for index in range(total):
            if index in contents_pages or not keys:
                continue
            if any(is_heading(line, full, key) for key in keys for line in heading_lines[index]):
                row[index] = 3
            elif any(key in page_texts[index] for key in keys):
                row[index] = 1
        scores.append(row)

    # Тақырыптар кітапта ретімен келеді, сондықтан беттер кемімеуі керек.
    # Ұпайы ең көп өспелі тізбекті динамикалық бағдарламалаумен таңдаймыз:
    # кітаптың соңындағы мазмұн не сөздік бетіне «табылып» қалған бір тақырып
    # қалғандарының бәрін бұзбайды.
    # Күй: соңғы тағайындалған бет + 1 (0 — әлі ешқайсысы жоқ).
    best = [0] + [-1] * total
    choices = []
    for row in scores:
        prefix = []
        running, running_at = -1, 0
        for state in range(total + 1):
            if best[state] > running:
                running, running_at = best[state], state
            prefix.append((running, running_at))
        new_best = list(best)
        choice = [None] * (total + 1)  # None — тақырып өткізілді
        for index, value in row.items():
            state = index + 1
            base, base_at = prefix[state]
            if base < 0:
                continue
            candidate = base + value
            if candidate > new_best[state]:
                new_best[state] = candidate
                choice[state] = base_at
        best = new_best
        choices.append(choice)
    state = max(range(total + 1), key=lambda item: (best[item], -item))
    result = {}
    for position in range(len(keyed) - 1, -1, -1):
        previous = choices[position][state]
        if previous is not None:
            result[keyed[position][0]["id"]] = state  # state = бет нөмірі (1-ден)
            state = previous
    # Табылмағандарға алдыңғы табылған тақырыптың бетін береміз.
    last = None
    filled = {}
    for topic, _, _ in keyed:
        page = result.get(topic["id"])
        if page is None:
            page = last
        else:
            last = page
        filled[topic["id"]] = page
    first_found = next((p for p in filled.values() if p), 1)
    for key, value in filled.items():
        if value is None:
            filled[key] = first_found
    return filled, len(result), sorted(p + 1 for p in contents_pages)


def page_lines(page):
    """Беттегі мәтін жолдары: [x%, y%, w%, h%, мәтін]."""
    width, height = page.rect.width, page.rect.height
    lines = []
    data = page.get_text("dict")
    for block in data.get("blocks", []):
        for line in block.get("lines", []):
            text = "".join(span.get("text", "") for span in line.get("spans", [])).strip()
            if not text:
                continue
            x0, y0, x1, y1 = line["bbox"]
            if line.get("dir", (1, 0))[0] < 0.9:
                continue  # бұрылған жолдар (су таңбасы) мәтін қабатына кірмейді
            lines.append([
                round(x0 / width * 100, 2),
                round(y0 / height * 100, 2),
                round((x1 - x0) / width * 100, 2),
                round((y1 - y0) / height * 100, 2),
                text,
            ])
    return lines


def ocr_page(image_path):
    """Бетті Tesseract-пен таниды: [x%, y%, w%, h%, мәтін] жолдары."""
    try:
        result = subprocess.run(
            ["tesseract", image_path, "stdout", "-l", OCR_LANGS, "--psm", "3", "tsv"],
            check=True, capture_output=True, timeout=300,
            env={**os.environ, "OMP_THREAD_LIMIT": "1"},
        )
    except Exception:
        return []
    rows = result.stdout.decode("utf-8", "replace").splitlines()
    if not rows:
        return []
    with Image.open(image_path) as image:
        width, height = image.size
    lines = {}
    for row in rows[1:]:
        cols = row.split("\t")
        if len(cols) < 12 or cols[0] != "5":
            continue
        text = cols[11].strip()
        try:
            conf = float(cols[10])
        except ValueError:
            conf = -1
        if not text or conf < 30:
            continue
        key = (cols[2], cols[3], cols[4])  # блок, абзац, жол
        left, top, w, h = (int(cols[i]) for i in (6, 7, 8, 9))
        entry = lines.setdefault(key, [left, top, left + w, top + h, []])
        entry[0] = min(entry[0], left)
        entry[1] = min(entry[1], top)
        entry[2] = max(entry[2], left + w)
        entry[3] = max(entry[3], top + h)
        entry[4].append(text)
    out = []
    for x0, y0, x1, y1, words in lines.values():
        out.append([
            round(x0 / width * 100, 2),
            round(y0 / height * 100, 2),
            round((x1 - x0) / width * 100, 2),
            round((y1 - y0) / height * 100, 2),
            " ".join(words),
        ])
    out.sort(key=lambda line: (line[1], line[0]))
    return out


# ── Бір кітап ───────────────────────────────────────────────────────


def build_book(book, subject, pdf_bytes, out_dir):
    shutil.rmtree(out_dir, ignore_errors=True)
    os.makedirs(os.path.join(out_dir, "text"), exist_ok=True)

    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    page_count = doc.page_count
    sizes = []
    pdf_lines = []
    aspect = None
    ocr_dir = tempfile.mkdtemp(prefix="ocr-")

    for index in range(page_count):
        page = doc[index]
        rect = page.rect
        if aspect is None:
            aspect = round(rect.height / rect.width, 5)
        zoom = RENDER_WIDTH / rect.width
        pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False)
        image = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        row = []
        for width in WIDTHS:
            height = round(image.height * width / image.width)
            resized = image.resize((width, height), Image.LANCZOS)
            target = os.path.join(out_dir, f"{index + 1:03d}-{width}.webp")
            resized.save(target, "WEBP", quality=WEBP_QUALITY, method=5)
            row.append(round(os.path.getsize(target) / 1024, 1))
        sizes.append(row)
        pdf_lines.append(page_lines(page))
        image.convert("L").save(os.path.join(ocr_dir, f"{index + 1:03d}.png"))

    topics = [topic for _, _, topic in walk_topics(book)]
    pdf_result = find_topic_pages(topics, [[norm(l[4]) for l in lines] for lines in pdf_lines])
    if topics and pdf_result[1] >= PDF_TEXT_GOOD_ENOUGH * len(topics):
        ocr_lines, ocr_result = None, (None, -1, None)
    else:
        # PDF мәтіні жоқ не бұзық (сканер): беттерді Tesseract-пен танимыз.
        paths = [os.path.join(ocr_dir, f"{index + 1:03d}.png") for index in range(page_count)]
        with concurrent.futures.ThreadPoolExecutor(max_workers=OCR_WORKERS) as pool:
            ocr_lines = list(pool.map(ocr_page, paths))
        ocr_result = find_topic_pages(topics, [[norm(l[4]) for l in lines] for lines in ocr_lines])
    shutil.rmtree(ocr_dir, ignore_errors=True)
    # Тақырыптары көбірек табылған көзді аламыз (тең болса — PDF мәтіні, ол дәлірек).
    if ocr_result[1] > pdf_result[1]:
        text_source, all_lines, (topic_pages, matched, contents_pages) = "ocr", ocr_lines, ocr_result
    else:
        text_source, all_lines, (topic_pages, matched, contents_pages) = "pdf", pdf_lines, pdf_result
    page_texts = [[norm(l[4]) for l in lines] for lines in all_lines]

    for chunk in range(0, page_count, TEXT_CHUNK):
        with io.open(os.path.join(out_dir, "text", f"{chunk // TEXT_CHUNK:02d}.json"), "w", encoding="utf-8") as handle:
            json.dump(all_lines[chunk:chunk + TEXT_CHUNK], handle, ensure_ascii=False, separators=(",", ":"))

    text_pages = sum(1 for lines in page_texts if len(" ".join(lines)) > 40)

    manifest = {
        "version": PIPELINE_VERSION,
        "bookId": book["id"],
        "title": book.get("title"),
        "subjectId": subject.get("id"),
        "pages": page_count,
        "aspect": aspect,
        "widths": list(WIDTHS),
        "textChunk": TEXT_CHUNK,
        "sizes": sizes,
        "topicPages": topic_pages,
        "stats": {
            "topics": len(topics),
            "topicsMatched": matched,
            "contentsPages": contents_pages,
            "pagesWithText": text_pages,
            "textSource": text_source,
            "topicsMatchedPdf": pdf_result[1],
            "topicsMatchedOcr": ocr_result[1],
        },
        "builtAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }
    with io.open(os.path.join(out_dir, "manifest.json"), "w", encoding="utf-8") as handle:
        json.dump(manifest, handle, ensure_ascii=False, separators=(",", ":"))
    doc.close()
    return manifest


# ── R2 жүктеу ───────────────────────────────────────────────────────


def r2_config():
    """R2 баптауларын оқиды және тазалайды.

    Құпияға кейде артық нәрсе ілесіп кетеді: бос орын, жаңа жол немесе
    бүкіл мекенжай (`https://<id>.r2.cloudflarestorage.com`). Account ID —
    32 таңбалы он алтылық код, сондықтан соны ғана іздеп аламыз.
    """
    raw_account = os.environ.get("R2_ACCOUNT_ID") or ""
    match = re.search(r"[0-9a-fA-F]{32}", raw_account)
    if not match:
        raise SystemExit("R2_ACCOUNT_ID дұрыс емес: 32 таңбалы Account ID керек (Cloudflare → R2 → Account Details).")
    bucket = (os.environ.get("R2_BUCKET") or "").strip().strip("/")
    bucket = re.sub(r"^s3://", "", bucket)
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,62}", bucket):
        raise SystemExit("R2_BUCKET дұрыс емес: қойманың атауы ғана керек (кіші латын әріптері, сандар, сызықша).")
    key_id = (os.environ.get("R2_ACCESS_KEY_ID") or "").strip()
    secret = (os.environ.get("R2_SECRET_ACCESS_KEY") or "").strip()
    if not key_id or not secret:
        raise SystemExit("R2_ACCESS_KEY_ID және R2_SECRET_ACCESS_KEY берілмеген.")
    return match.group(0).lower(), bucket, key_id, secret


def upload_book(out_dir, book_id):
    account, bucket, key_id, secret = r2_config()
    endpoint = f"https://{account}.r2.cloudflarestorage.com"
    prefix = f"s3://{bucket}/books/pages/{book_id}"
    env = dict(os.environ)
    env["AWS_ACCESS_KEY_ID"] = key_id
    env["AWS_SECRET_ACCESS_KEY"] = secret
    env.setdefault("AWS_DEFAULT_REGION", "auto")
    base = ["aws", "s3", "--endpoint-url", endpoint]

    def run(args):
        subprocess.run(base + args, check=True, env=env, stdout=subprocess.DEVNULL)

    # Алдымен суреттер мен мәтін, манифест ең соңында: манифест бар болса,
    # кітаптың барлық файлы орнында деген сөз.
    run(["cp", out_dir, prefix, "--recursive", "--exclude", "*", "--include", "*.webp",
         "--content-type", "image/webp", "--cache-control", "public, max-age=604800"])
    run(["cp", os.path.join(out_dir, "text"), f"{prefix}/text", "--recursive",
         "--content-type", "application/json", "--cache-control", "public, max-age=86400"])
    run(["cp", os.path.join(out_dir, "manifest.json"), f"{prefix}/manifest.json",
         "--content-type", "application/json", "--cache-control", "public, max-age=300"])


def already_built(book_id):
    host = re.sub(r"^https?://", "", (os.environ.get("NEXT_PUBLIC_BOOKS_BLOB_HOST") or "").strip()).strip("/")
    if not host:
        return False
    raw = http_exists(f"https://{host}/books/pages/{book_id}/manifest.json")
    if not raw:
        return False
    try:
        return json.loads(raw.decode("utf-8")).get("version") == PIPELINE_VERSION
    except Exception:
        return False


# ── Негізгі ─────────────────────────────────────────────────────────


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--site", default=os.environ.get("JUZBOOK_SITE_URL", "https://juzbook.vercel.app"))
    parser.add_argument("--subjects", default="", help="тек осы пәндер (id, үтірмен; бос болса — бәрі)")
    parser.add_argument("--exclude-subjects", default="world-history", help="бұл пәндер өңделмейді")
    parser.add_argument("--books", default="", help="тек осы кітаптар (id, үтірмен)")
    parser.add_argument("--out", default="generated/book-pages")
    parser.add_argument("--pdf-dir", default="", help="PDF-тер дайын жатқан қалта (<id>.pdf), сайттан жүктемеу үшін")
    parser.add_argument("--catalog-file", default="", help="каталог JSON файлы (сайтқа қол жетпесе)")
    parser.add_argument("--upload", action="store_true")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--keep", action="store_true", help="жүктегеннен кейін жергілікті файлдарды өшірмеу")
    args = parser.parse_args()

    site = args.site.rstrip("/")
    wanted_subjects = {s.strip() for s in args.subjects.split(",") if s.strip()}
    excluded_subjects = {s.strip() for s in args.exclude_subjects.split(",") if s.strip()}
    wanted_books = {b.strip() for b in args.books.split(",") if b.strip()}

    if args.upload:
        r2_config()  # баптау қате болса, бірден тоқтаймыз — 29 кітапты бекер өңдемеу үшін

    subjects = load_catalog(site, args.catalog_file)
    jobs = []
    for subject in subjects:
        if wanted_subjects and subject.get("id") not in wanted_subjects:
            continue
        if subject.get("id") in excluded_subjects:
            continue
        for book in subject.get("books") or []:
            if wanted_books and book["id"] not in wanted_books:
                continue
            if not book.get("hasPdf", True):
                continue
            jobs.append((subject, book))

    log(f"Кітаптар: {len(jobs)}")
    report = []
    failed = 0
    uploaded = 0
    upload_failures = 0
    for number, (subject, book) in enumerate(jobs, 1):
        book_id = book["id"]
        title = book.get("title")
        prefix = f"[{number}/{len(jobs)}] {title} ({book_id})"
        if args.upload and not args.force and already_built(book_id):
            log(f"{prefix}: дайын, өткізілді")
            continue
        try:
            started = time.time()
            local_pdf = os.path.join(args.pdf_dir, f"{book_id}.pdf") if args.pdf_dir else ""
            if local_pdf and os.path.exists(local_pdf):
                pdf_bytes = open(local_pdf, "rb").read()
            else:
                pdf_bytes = http_get(f"{site}/api/catalog/books/{book_id}/pdf", timeout=300)
            out_dir = os.path.join(args.out, "books", "pages", book_id)
            manifest = build_book(book, subject, pdf_bytes, out_dir)
            stats = manifest["stats"]
            avg = sum(row[0] for row in manifest["sizes"]) / max(1, manifest["pages"])
            log(f"{prefix}: {manifest['pages']} бет, тақырып {stats['topicsMatched']}/{stats['topics']} табылды ({stats['textSource']}: pdf {stats['topicsMatchedPdf']}, ocr {stats['topicsMatchedOcr']}), "
                f"мәтінді бет {stats['pagesWithText']}, бет ~{avg:.0f} КБ, {time.time() - started:.0f} с")
            if args.upload:
                try:
                    upload_book(out_dir, book_id)
                except Exception:
                    upload_failures += 1
                    if upload_failures >= 2 and not uploaded:
                        log("Қоймаға екі рет қатарынан жүктелмеді, R2 құпияларын тексеріңіз. Жұмыс тоқтатылды.")
                        sys.exit(1)
                    raise
                uploaded += 1
                if not already_built(book_id):
                    raise RuntimeError("жүктелген манифест қоймадан оқылмады")
                log(f"{prefix}: қоймаға жүктелді және тексерілді")
                if not args.keep:
                    shutil.rmtree(out_dir, ignore_errors=True)
            report.append({"id": book_id, "title": title, **stats, "pages": manifest["pages"]})
        except Exception as error:  # бір кітаптың қатесі қалғанын тоқтатпайды
            failed += 1
            log(f"{prefix}: ҚАТЕ — {error}")

    os.makedirs(args.out, exist_ok=True)
    with io.open(os.path.join(args.out, "report.json"), "w", encoding="utf-8") as handle:
        json.dump(report, handle, ensure_ascii=False, indent=1)
    log(f"Дайын: {len(report)}, қате: {failed}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
