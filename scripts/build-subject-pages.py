#!/usr/bin/env python3
"""Generate one page per subject under subjects/ from the reference chapter data.

Run from the repository root:  python3 scripts/build-subject-pages.py
The reference file /tmp/refs/subjects.json is only used locally; the generated
HTML ships with the site, so the published pages need no data fetch.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BD = "০১২৩৪৫৬৭৮৯"


def bn(value):
    return "".join(BD[int(c)] if c.isdigit() else c for c in str(value))


# ---------------------------------------------------------------- routine data
app_js = (ROOT / "assets/app.js").read_text()
block = re.search(r"var ROUTINE = \{(.+?)\n  \};", app_js, re.S).group(1)
PERIODS = re.findall(r'\{ time: "([^"]+)" \}', block.split("break:")[0])
BREAK = re.search(r'break: \{ time: "([^"]+)"', block).group(1)
DAYS = [
    (name, [c.strip().strip('"') for c in classes.split(",")])
    for name, classes in re.findall(r'\{ name: "([^"]+)", classes: \[([^\]]+)\] \}', block)
]

# ---------------------------------------------------------------- subject meta
SUBJECTS = [
    {
        "id": "sociology", "routine": "sociology", "icon": "users", "group": "humanities",
        "name": "সমাজবিজ্ঞান", "en": "Sociology", "papers": "১ম ও ২য় পত্র",
        "desc": "সমাজ, সংস্কৃতি ও মানুষের আচরণ — বাংলাদেশের সমাজ থেকে উদাহরণ নিয়ে ধারণা পরিষ্কার করার বিষয়।",
        "exam": [],
    },
    {
        "id": "civics", "routine": "civics", "icon": "scales", "group": "humanities",
        "name": "পৌরনীতি ও সুশাসন", "en": "Civics & Good Governance", "papers": "১ম ও ২য় পত্র",
        "desc": "নাগরিকত্ব, সংবিধান, সরকার ব্যবস্থা ও সুশাসন — রাষ্ট্র কীভাবে চলে, সেটাই এখানে।",
        "exam": [("১ম পত্র", "১ জুলাই ২০২৭"), ("২য় পত্র", "৩ জুলাই ২০২৭")],
    },
    {
        "id": "economics", "routine": "economics", "icon": "chart", "group": "humanities",
        "name": "অর্থনীতি", "en": "Economics", "papers": "১ম ও ২য় পত্র",
        "desc": "চাহিদা, জোগান, বাজার, উৎপাদন ও বাংলাদেশের অর্থনীতি — দৈনন্দিন জীবনের হিসাব।",
        "exam": [("১ম পত্র", "২৭ জুন ২০২৭"), ("২য় পত্র", "২৯ জুন ২০২৭")],
    },
    {
        "id": "history", "routine": "history", "icon": "landmark", "group": "humanities",
        "name": "ইতিহাস", "en": "History", "papers": "১ম ও ২য় পত্র",
        "desc": "ঘটনার কারণ-ফল ও ধারাবাহিকতা — উপমহাদেশ ও বাংলার ইতিহাস গল্পের মতো করে পড়ার বিষয়।",
        "exam": [("১ম পত্র", "২৩ জুন ২০২৭"), ("২য় পত্র", "২৬ জুন ২০২৭")],
    },
    {
        "id": "bangla", "routine": "bangla", "icon": "book", "group": "common",
        "name": "বাংলা ১ম পত্র", "en": "Bangla 1st Paper", "papers": "গদ্য ও পদ্য",
        "desc": "২৬টি পাঠ — গদ্য, পদ্য ও লেখকের ভাবনা; সাথে সহপাঠ ও সৃজনশীল প্রশ্নের প্রস্তুতি।",
        "exam": [("বাংলা ১ম পত্র", "৬ জুন ২০২৭")],
    },
    {
        "id": "bangla-2", "routine": "bangla2", "icon": "pen", "group": "common",
        "name": "বাংলা ২য় পত্র", "en": "Bangla 2nd Paper", "papers": "ব্যাকরণ ও নির্মিতি",
        "desc": "উচ্চারণ, বানান, ব্যাকরণ ও রচনা — ৯টি অধ্যায়ে লেখার দক্ষতা গড়ার বিষয়।",
        "exam": [("বাংলা ২য় পত্র", "৮ জুন ২০২৭")],
    },
    {
        "id": "english", "routine": "english", "icon": "globe", "group": "common",
        "name": "English 1st Paper", "en": "English 1st Paper", "papers": "Reading & Writing",
        "desc": "১০টি ইউনিট — ভাব গ্রহণ, শব্দভাণ্ডার ও লেখার অনুশীলন একসঙ্গে।",
        "exam": [("ইংরেজি ১ম পত্র", "১০ জুন ২০২৭")],
    },
    {
        "id": "english-2", "routine": "english2", "icon": "book", "group": "common",
        "name": "English 2nd Paper", "en": "English 2nd Paper", "papers": "Grammar & Composition",
        "desc": "গ্রামার, চিঠি ও রচনা — পাঠ্য তালিকায় ১০৮টি আইটেম, তাই ধাপে ধাপে অনুশীলন দরকার।",
        "exam": [("ইংরেজি ২য় পত্র", "১২ জুন ২০২৭")],
    },
    {
        "id": "ict", "routine": "ict", "icon": "cpu", "group": "common",
        "name": "তথ্য ও যোগাযোগ প্রযুক্তি", "en": "ICT", "papers": "MCQ ও সৃজনশীল",
        "desc": "তথ্য, নেটওয়ার্ক, সংখ্যা পদ্ধতি, ওয়েব, প্রোগ্রামিং ও ডেটাবেস — হাতে-কলমে বোঝার বিষয়।",
        "exam": [("তথ্য ও যোগাযোগ প্রযুক্তি", "১৪ জুন ২০২৭")],
    },
]

MCQ_NOTE = {
    "ict": ("ICT-এর ৪৮টি প্রশ্ন প্রস্তুত", "practice.html"),
    "bangla": ("বাংলা ১ম পত্রের ১৩০টি প্রশ্ন প্রস্তুত", "practice.html"),
}


def clean(name):
    name = name.replace("└ ", "— ").replace("└", "—").strip()
    name = re.sub(r"^[১২][ময়] পত্র:\s*", "", name)
    return html.escape(name)


def chapter_groups(subject_id, raw_names):
    """Return [(group label, [chapter, ...]), ...] mirroring subjects.html."""
    if subject_id == "english-2":
        return [
            ("গ্রামার", [clean(n) for n in raw_names[:16]]),
            ("চিঠি ও আবেদন", [clean(n) for n in raw_names[25:32]]),
            ("রচনা", [clean(n) for n in raw_names[32:]]),
        ]
    if subject_id in ("sociology", "civics", "economics", "history"):
        first = [n for n in raw_names if not n.startswith(("২য় পত্র", "২য় পত্র"))]
        second = [n for n in raw_names if n.startswith(("২য় পত্র", "২য় পত্র"))]
        return [
            ("১ম পত্র · %sটি" % bn(len(first)), [clean(n) for n in first]),
            ("২য় পত্র · %sটি" % bn(len(second)), [clean(n) for n in second]),
        ]
    return [("অধ্যায়", [clean(n) for n in raw_names])]


def slot_rows(routine_key):
    rows = []
    for day_name, classes in DAYS:
        for index, key in enumerate(classes):
            if key != routine_key:
                continue
            rows.append(
                '<li><span class="slot-day">%s · %s ঘণ্টা</span>'
                '<span class="slot-time">%s</span></li>'
                % (day_name, bn(index + 1), PERIODS[index])
            )
    return rows


def build_links():
    return "".join(
        '<a href="./%s.html"%s>%s</a>'
        % (s["id"], ' aria-current="page"' if s["id"] == "__current__" else "", s["name"])
        for s in SUBJECTS
    )


def shell(page_title, description, body):
    template = (ROOT / "subjects.html").read_text()
    head_end = template.index("</head>") + len("</head>")
    head = template[:head_end]
    rest = template[head_end:]
    header = rest[rest.index('<a class="skip-link"'): rest.index("</header>") + len("</header>")]
    footer = template[template.index('  <footer class="site-footer">'):]

    head = re.sub(r"<title>.*?</title>", "<title>%s</title>" % page_title, head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">',
                  '<meta name="description" content="%s">' % description, head)
    head = re.sub(r'<meta property="og:title" content="[^"]*">',
                  '<meta property="og:title" content="%s">' % page_title, head)
    head = re.sub(r'<meta property="og:description" content="[^"]*">',
                  '<meta property="og:description" content="%s">' % description, head)

    for old, new in [
        ('href="./assets/', 'href="../assets/'),
        ('src="./assets/', 'src="../assets/'),
        ('href="./index.html"', 'href="../index.html"'),
        ('href="./subjects.html"', 'href="../subjects.html"'),
        ('href="./routine.html"', 'href="../routine.html"'),
        ('href="./exams.html"', 'href="../exams.html"'),
        ('href="./notices.html"', 'href="../notices.html"'),
        ('href="./about.html"', 'href="../about.html"'),
        ('href="./tracker.html"', 'href="../tracker.html"'),
        ('href="./practice.html"', 'href="../practice.html"'),
        ('href="./mahadin/"', 'href="../mahadin/"'),
    ]:
        head = head.replace(old, new)
        header = header.replace(old, new)
        footer = footer.replace(old, new)

    header = header.replace(' aria-current="page"', "")
    header = header.replace('<a href="../subjects.html">বিষয়</a>',
                            '<a href="../subjects.html" aria-current="page">বিষয়</a>', 1)
    header = header.replace('<a href="../tracker.html">ট্র্যাকার</a>\n        <a href="../practice.html">MCQ</a>\n        <a href="../mahadin/">Mahadin</a>',
                            '<a href="../tracker.html">ট্র্যাকার</a>\n        <a href="../practice.html">MCQ</a>\n        <a href="../mahadin/">Mahadin</a>')

    return (
        head
        + '\n<body data-page="subject">\n'
        + header
        + "\n\n  <main id=\"main\">\n"
        + body
        + "\n  </main>\n\n"
        + footer
    )


def main():
    reference = Path("/tmp/refs/subjects.json")
    if not reference.exists():
        raise SystemExit("missing /tmp/refs/subjects.json — see scripts/build-subject-pages.py header")
    raw = json.loads(reference.read_text())
    by_id = {item["id"]: item for item in raw["subjects"]}

    out_dir = ROOT / "subjects"
    out_dir.mkdir(exist_ok=True)

    written = []
    for subject in SUBJECTS:
        names = [c["name"] for c in by_id[subject["id"]]["chapters"]]
        total = len(names)
        groups = chapter_groups(subject["id"], names)

        chapter_html = ['<div class="chapter-scroll">']
        for label, chapters in groups:
            chapter_html.append('<p class="chapter-group">%s</p>' % label)
            chapter_html.append("<ol>")
            for chapter in chapters:
                chapter_html.append("<li>%s</li>" % chapter)
            chapter_html.append("</ol>")
        chapter_html.append("</div>")
        chapter_html = "\n            ".join(chapter_html)

        if subject["exam"]:
            exam_html = "".join(
                '<li><span>%s</span><strong>%s</strong></li>' % (paper, date)
                for paper, date in subject["exam"]
            )
            exam_note = "HSC ২০২৭-এর খসড়া সময়সূচি অনুযায়ী — চূড়ান্ত নয়।"
        else:
            exam_html = '<li><span>খসড়া তালিকায় এই বিষয়ের তারিখ নেই</span></li>'
            exam_note = "বোর্ডের চূড়ান্ত সময়সূচিতে মিলিয়ে নিন।"

        slots = slot_rows(subject["routine"])
        slot_html = "".join(slots) if slots else "<li><span>রুটিনে নেই</span></li>"

        mcq_label, mcq_href = MCQ_NOTE.get(
            subject["id"], ("ICT ও বাংলা ১ম পত্রের অনুশীলন আছে", "practice.html"))

        chips = "".join(
            '<a href="./%s.html"%s>%s</a>'
            % (s["id"], ' aria-current="page"' if s["id"] == subject["id"] else "", s["name"])
            for s in SUBJECTS
        )

        body = f'''    <section class="page-hero" data-watermark="{bn(total)}">
      <div class="container">
        <p class="eyebrow">বিষয় · {'মানবিক' if subject["group"] == "humanities" else 'সাধারণ'}</p>
        <h1>{subject["name"]}</h1>
        <p class="lead">{subject["desc"]}</p>
        <div class="page-meta">
          <span class="meta-chip meta-chip--strong">{bn(total)}টি অধ্যায়</span>
          <span class="meta-chip"><svg class="icon" aria-hidden="true"><use href="#i-book"></use></svg> {subject["papers"]}</span>
          <span class="meta-chip"><svg class="icon" aria-hidden="true"><use href="#i-clock"></use></svg> সপ্তাহে {bn(len(slots))} ঘণ্টা</span>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="subject-layout">
          <article class="chapter-panel reveal">
            <h2>অধ্যায় তালিকা</h2>
            <p class="panel-lead">পাঠ্যবইয়ের সূচি অনুযায়ী {bn(total)}টি অধ্যায়। পড়া শেষ হলে ট্র্যাকারে টিক দিতে পারেন।</p>
            {chapter_html}
          </article>

          <aside class="aside-stack reveal" style="--d:80ms">
            <div class="aside-card">
              <h2>HSC ২০২৭ পরীক্ষা</h2>
              <ul class="exam-lines">
                {exam_html}
              </ul>
              <p style="margin-top: 10px;">{exam_note}</p>
              <a class="text-link" style="margin-top: 10px;" href="../exams.html">পুরো সময়সূচি <svg class="icon" aria-hidden="true"><use href="#i-arrow"></use></svg></a>
            </div>

            <div class="aside-card">
              <h2>সাপ্তাহিক রুটিনে</h2>
              <ul class="slot-list">
                {slot_html}
              </ul>
              <a class="text-link" style="margin-top: 10px;" href="../routine.html">রুটিন দেখুন <svg class="icon" aria-hidden="true"><use href="#i-arrow"></use></svg></a>
            </div>

            <div class="aside-card">
              <h2>পড়া এগোল?</h2>
              <p>অধ্যায়ের টিক দিয়ে অগ্রগতি রাখুন — ডেটা ব্রাউজারেই সেভ হয়।</p>
              <a class="btn btn--ghost btn--sm" style="margin-top: 12px;" href="../tracker.html">অধ্যায় ট্র্যাকার</a>
              <a class="btn btn--ghost btn--sm" style="margin-top: 8px;" href="../{mcq_href}">MCQ অনুশীলন</a>
              <p style="margin-top: 8px;">{mcq_label}।</p>
            </div>

            <div class="aside-card">
              <h2>অন্য বিষয়</h2>
              <nav class="chip-nav" aria-label="অন্য বিষয়সমূহ">
                {chips}
                <a href="../subjects.html">সব বিষয়</a>
              </nav>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="cta-band reveal">
          <p class="eyebrow">{subject["en"]}</p>
          <h2>রুটিন মিলিয়ে পড়ুন</h2>
          <p>সপ্তাহে {bn(len(slots))}টি ক্লাস — কোন দিন কোন ঘণ্টায়, দেখে নিন।</p>
          <div class="cta-actions">
            <a class="btn btn--primary" href="../routine.html">রুটিন দেখুন <svg class="icon" aria-hidden="true"><use href="#i-arrow"></use></svg></a>
            <a class="btn btn--ghost" href="../tracker.html">ট্র্যাকার খুলুন</a>
          </div>
        </div>
      </div>
    </section>'''

        page = shell(
            "%s — Mahadin Study" % subject["name"],
            "%s: %sটি অধ্যায়, রুটিন ও HSC ২০২৭ পরীক্ষার তারিখ।" % (subject["name"], bn(total)),
            body,
        )
        target = out_dir / ("%s.html" % subject["id"])
        target.write_text(page)
        written.append((target.name, total, len(slots)))

    for name, total, slots in written:
        print("%-16s chapters=%-4s slots=%s" % (name, total, slots))


if __name__ == "__main__":
    main()
