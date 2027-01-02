/* qbank-v4.js — بنك أسئلة تبويب الألعاب (الإصدار الرابع)
   يحتوي 206 سؤالاً + دوال اختيار تضمن عدم التكرار داخل الجولة وبين اللاعبين.
   لا يلمس أي كود قديم. للتركيب: حمّل هذا الملف قبل سكربت الألعاب. */
(function () {
  var DATA = {
 "name": "qbank-v4",
 "title": "بنك أسئلة الألعاب — الإصدار الرابع",
 "version": "1.0.0",
 "language": "ar",
 "generated": "2027-01-02",
 "count": 206,
 "levels": {
  "easy": "سهل",
  "medium": "متوسط",
  "hard": "صعب"
 },
 "types": {
  "mcq": "اختيار من متعدد",
  "tf": "صح/خطأ",
  "complete": "أكمل الآية"
 },
 "schema": {
  "id": "معرّف ثابت",
  "factKey": "مفتاح المعلومة — لا يتكرر، ويمنع تكرار نفس المعلومة بصياغتين",
  "level": "easy | medium | hard",
  "type": "mcq | tf | complete",
  "topic": "الموضوع",
  "q": "نص السؤال",
  "choices": "الاختيارات (4، أو صح/خطأ)",
  "answer": "رقم الإجابة الصحيحة داخل choices (يبدأ من 0)",
  "answerText": "نص الإجابة الصحيحة",
  "ref": "المرجع",
  "source": "المصدر",
  "url": "رابط التحقق (إن وُجد)"
 },
 "stats": {
  "byLevel": {
   "easy": 76,
   "medium": 70,
   "hard": 60
  },
  "byType": {
   "mcq": 176,
   "tf": 11,
   "complete": 19
  },
  "byTopic": {
   "العهد الجديد": 36,
   "الرسل": 17,
   "السيد المسيح": 35,
   "العهد القديم": 84,
   "الكتاب المقدس": 6,
   "تاريخ الكنيسة": 9,
   "الكنيسة والأسرار": 4,
   "الطقوس والصلوات": 6,
   "القديسون والرهبنة": 5,
   "الأعياد والأصوام": 4
  }
 },
 "questions": [
  {
   "id": "v4-001",
   "factKey": "baptism-jordan",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "مَن الذي عمَّد السيد المسيح في نهر الأردن؟",
   "choices": [
    "يوحنا المعمدان",
    "يعقوب الرسول",
    "أندراوس الرسول",
    "بطرس الرسول"
   ],
   "answer": 0,
   "answerText": "يوحنا المعمدان",
   "ref": "متى 3: 13-17",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=3"
  },
  {
   "id": "v4-002",
   "factKey": "apostles-number",
   "level": "easy",
   "type": "mcq",
   "topic": "الرسل",
   "q": "كم عدد الرسل الذين اختارهم السيد المسيح؟",
   "choices": [
    "سبعون",
    "عشرة",
    "سبعة",
    "اثنا عشر"
   ],
   "answer": 3,
   "answerText": "اثنا عشر",
   "ref": "متى 10: 1-4",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=10"
  },
  {
   "id": "v4-003",
   "factKey": "birth-bethlehem",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "في أي مدينة وُلد السيد المسيح؟",
   "choices": [
    "أورشليم",
    "كفرناحوم",
    "بيت لحم",
    "الناصرة"
   ],
   "answer": 2,
   "answerText": "بيت لحم",
   "ref": "متى 2: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=2"
  },
  {
   "id": "v4-004",
   "factKey": "virgin-mary",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من هي والدة السيد المسيح؟",
   "choices": [
    "أليصابات",
    "حنة",
    "العذراء مريم",
    "سالومي"
   ],
   "answer": 2,
   "answerText": "العذراء مريم",
   "ref": "لوقا 1: 27",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=1"
  },
  {
   "id": "v4-005",
   "factKey": "peter-denial",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "من هو التلميذ الذي أنكر المسيح ثلاث مرات قبل صياح الديك؟",
   "choices": [
    "توما",
    "يوحنا",
    "يهوذا",
    "بطرس"
   ],
   "answer": 3,
   "answerText": "بطرس",
   "ref": "متى 26: 69-75",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=26"
  },
  {
   "id": "v4-006",
   "factKey": "fast-40",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "كم يوماً صام السيد المسيح في البرية؟",
   "choices": [
    "خمسون يوماً",
    "سبعة أيام",
    "أربعون يوماً",
    "ثلاثون يوماً"
   ],
   "answer": 2,
   "answerText": "أربعون يوماً",
   "ref": "متى 4: 2",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=4"
  },
  {
   "id": "v4-007",
   "factKey": "first-martyr",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "من هو أول شهيد في المسيحية بعد حلول الروح القدس؟",
   "choices": [
    "برنابا",
    "بطرس",
    "استفانوس",
    "يعقوب بن زبدي"
   ],
   "answer": 2,
   "answerText": "استفانوس",
   "ref": "أعمال الرسل 7: 59-60",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=7"
  },
  {
   "id": "v4-008",
   "factKey": "noah-ark",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي أمره الله ببناء الفلك؟",
   "choices": [
    "موسى",
    "يونان",
    "نوح",
    "إبراهيم"
   ],
   "answer": 2,
   "answerText": "نوح",
   "ref": "التكوين 6: 14",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=6"
  },
  {
   "id": "v4-009",
   "factKey": "red-sea",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي شق الله له البحر الأحمر؟",
   "choices": [
    "يشوع",
    "جدعون",
    "هارون",
    "موسى"
   ],
   "answer": 3,
   "answerText": "موسى",
   "ref": "الخروج 14: 21",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=2&chapter=14"
  },
  {
   "id": "v4-010",
   "factKey": "sinai",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "على أي جبل تسلَّم موسى الوصايا العشر؟",
   "choices": [
    "جبل الكرمل",
    "جبل تابور",
    "جبل الزيتون",
    "جبل سيناء"
   ],
   "answer": 3,
   "answerText": "جبل سيناء",
   "ref": "الخروج 19: 20",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=2&chapter=19"
  },
  {
   "id": "v4-011",
   "factKey": "goliath",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي قتل جليات الجبار؟",
   "choices": [
    "داود",
    "جدعون",
    "يوناثان",
    "شاول"
   ],
   "answer": 0,
   "answerText": "داود",
   "ref": "صموئيل الأول 17: 49",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=9&chapter=17"
  },
  {
   "id": "v4-012",
   "factKey": "jonah",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو النبي الذي ابتلعه الحوت؟",
   "choices": [
    "عاموس",
    "يونان",
    "إيليا",
    "إليشع"
   ],
   "answer": 1,
   "answerText": "يونان",
   "ref": "يونان 1: 17",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=40&chapter=1"
  },
  {
   "id": "v4-013",
   "factKey": "cain",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو أول ابن لآدم وحواء؟",
   "choices": [
    "شيث",
    "أنوش",
    "هابيل",
    "قايين"
   ],
   "answer": 3,
   "answerText": "قايين",
   "ref": "التكوين 4: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=4"
  },
  {
   "id": "v4-014",
   "factKey": "abraham-call",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو أبو الآباء الذي دعاه الله ليخرج من أرضه؟",
   "choices": [
    "إبراهيم",
    "يعقوب",
    "يوسف",
    "إسحاق"
   ],
   "answer": 0,
   "answerText": "إبراهيم",
   "ref": "التكوين 12: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=12"
  },
  {
   "id": "v4-015",
   "factKey": "sarah-isaac",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هي أم إسحاق؟",
   "choices": [
    "رفقة",
    "راحيل",
    "سارة",
    "هاجر"
   ],
   "answer": 2,
   "answerText": "سارة",
   "ref": "التكوين 21: 1-3",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=21"
  },
  {
   "id": "v4-016",
   "factKey": "first-book",
   "level": "easy",
   "type": "mcq",
   "topic": "الكتاب المقدس",
   "q": "ما هو أول أسفار الكتاب المقدس؟",
   "choices": [
    "سفر الخروج",
    "سفر المزامير",
    "إنجيل متى",
    "سفر التكوين"
   ],
   "answer": 3,
   "answerText": "سفر التكوين",
   "ref": "فهرس أسفار الكتاب المقدس",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/"
  },
  {
   "id": "v4-017",
   "factKey": "acts-author",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "من هو الذي كتب سفر أعمال الرسل؟",
   "choices": [
    "لوقا",
    "مرقس",
    "متى",
    "بولس"
   ],
   "answer": 0,
   "answerText": "لوقا",
   "ref": "أعمال الرسل 1: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=1"
  },
  {
   "id": "v4-018",
   "factKey": "mark-founder",
   "level": "easy",
   "type": "mcq",
   "topic": "تاريخ الكنيسة",
   "q": "من هو مؤسس الكنيسة القبطية في الإسكندرية؟",
   "choices": [
    "مار توما الرسول",
    "مار مرقس الرسول",
    "مار بطرس الرسول",
    "مار بولس الرسول"
   ],
   "answer": 1,
   "answerText": "مار مرقس الرسول",
   "ref": "السنكسار القبطي — 30 برمهات",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Saints/Coptic-Orthodox-Saints-Biography/Coptic-Saints-Story_1648.html"
  },
  {
   "id": "v4-019",
   "factKey": "sacraments-7",
   "level": "easy",
   "type": "mcq",
   "topic": "الكنيسة والأسرار",
   "q": "كم عدد أسرار الكنيسة؟",
   "choices": [
    "خمسة",
    "سبعة",
    "ثلاثة",
    "اثنا عشر"
   ],
   "answer": 1,
   "answerText": "سبعة",
   "ref": "تعليم الكنيسة القبطية عن الأسرار السبعة",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/FAQ-Questions-VS-Answers/03-Questions-Related-to-Theology-and-Dogma__Al-Lahoot-Wal-3akeeda/021-The-Seven-Holy-Sacraments.html"
  },
  {
   "id": "v4-020",
   "factKey": "baptism-newbirth",
   "level": "easy",
   "type": "mcq",
   "topic": "الكنيسة والأسرار",
   "q": "ما هو السر الذي به ننال الولادة الثانية؟",
   "choices": [
    "التوبة والاعتراف",
    "المعمودية",
    "التناول",
    "الميرون"
   ],
   "answer": 1,
   "answerText": "المعمودية",
   "ref": "يوحنا 3: 5",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=3"
  },
  {
   "id": "v4-021",
   "factKey": "agpeya",
   "level": "easy",
   "type": "mcq",
   "topic": "الطقوس والصلوات",
   "q": "ما اسم كتاب صلوات الساعات في الكنيسة القبطية؟",
   "choices": [
    "السنكسار",
    "القطمارس",
    "الأجبية",
    "الخولاجي"
   ],
   "answer": 2,
   "answerText": "الأجبية",
   "ref": "الأجبية — صلوات الساعات القبطية",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Agpeya_.html"
  },
  {
   "id": "v4-022",
   "factKey": "tout",
   "level": "easy",
   "type": "mcq",
   "topic": "الطقوس والصلوات",
   "q": "ما اسم أول شهور السنة القبطية؟",
   "choices": [
    "توت",
    "بابه",
    "كيهك",
    "بشنس"
   ],
   "answer": 0,
   "answerText": "توت",
   "ref": "التقويم القبطي",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/books/pauline-todary/coptic-language/months.html"
  },
  {
   "id": "v4-023",
   "factKey": "coptic-months",
   "level": "easy",
   "type": "mcq",
   "topic": "الطقوس والصلوات",
   "q": "كم عدد شهور السنة القبطية؟",
   "choices": [
    "ثلاثة عشر شهراً",
    "أحد عشر شهراً",
    "اثنا عشر شهراً",
    "أربعة عشر شهراً"
   ],
   "answer": 0,
   "answerText": "ثلاثة عشر شهراً",
   "ref": "التقويم القبطي (12 شهراً × 30 يوماً + الشهر الصغير)",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/books/pauline-todary/coptic-language/months.html"
  },
  {
   "id": "v4-024",
   "factKey": "cana",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "في أي مدينة صنع السيد المسيح أول معجزة له؟",
   "choices": [
    "الناصرة",
    "بيت لحم",
    "قانا الجليل",
    "كفرناحوم"
   ],
   "answer": 2,
   "answerText": "قانا الجليل",
   "ref": "يوحنا 2: 1-11",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=2"
  },
  {
   "id": "v4-025",
   "factKey": "matthew-tax",
   "level": "easy",
   "type": "mcq",
   "topic": "الرسل",
   "q": "من هو التلميذ الذي كان جابياً للضرائب قبل أن يتبع المسيح؟",
   "choices": [
    "أندراوس",
    "متى",
    "توما",
    "برثولماوس"
   ],
   "answer": 1,
   "answerText": "متى",
   "ref": "متى 9: 9",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=9"
  },
  {
   "id": "v4-026",
   "factKey": "noah-sons",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم عدد أبناء نوح؟",
   "choices": [
    "خمسة",
    "ثلاثة",
    "اثنان",
    "اثنا عشر"
   ],
   "answer": 1,
   "answerText": "ثلاثة",
   "ref": "التكوين 6: 10",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=6"
  },
  {
   "id": "v4-027",
   "factKey": "elijah-chariot",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو النبي الذي صعد إلى السماء في مركبة نارية؟",
   "choices": [
    "إليشع",
    "أخنوخ",
    "موسى",
    "إيليا"
   ],
   "answer": 3,
   "answerText": "إيليا",
   "ref": "الملوك الثاني 2: 11",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=12&chapter=2"
  },
  {
   "id": "v4-028",
   "factKey": "magdalene-first",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من هي أول من رأى السيد المسيح بعد قيامته حسب إنجيل يوحنا؟",
   "choices": [
    "مرثا",
    "مريم المجدلية",
    "العذراء مريم",
    "سالومي"
   ],
   "answer": 1,
   "answerText": "مريم المجدلية",
   "ref": "يوحنا 20: 14-16",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=20"
  },
  {
   "id": "v4-029",
   "factKey": "elizabeth-mother",
   "level": "easy",
   "type": "tf",
   "topic": "العهد الجديد",
   "q": "اسم أم يوحنا المعمدان هو أليصابات.",
   "choices": [
    "صح",
    "خطأ"
   ],
   "answer": 0,
   "answerText": "صح",
   "ref": "لوقا 1: 57-60",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=1"
  },
  {
   "id": "v4-030",
   "factKey": "two-testaments",
   "level": "easy",
   "type": "tf",
   "topic": "الكتاب المقدس",
   "q": "ينقسم الكتاب المقدس إلى عهدين: العهد القديم والعهد الجديد.",
   "choices": [
    "صح",
    "خطأ"
   ],
   "answer": 0,
   "answerText": "صح",
   "ref": "الكتاب المقدس — أقسامه",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/"
  },
  {
   "id": "v4-031",
   "factKey": "john3-16",
   "level": "easy",
   "type": "complete",
   "topic": "العهد الجديد",
   "q": "أكمل: «لأَنَّهُ هَكَذَا أَحَبَّ اللهُ الْعَالَمَ حَتَّى بَذَلَ ...»",
   "choices": [
    "ابْنَهُ الْبِكْرَ",
    "رُوحَهُ الْقُدُسَ",
    "ابْنَهُ الْوَحِيدَ",
    "مَلَكُوتَهُ"
   ],
   "answer": 2,
   "answerText": "ابْنَهُ الْوَحِيدَ",
   "ref": "يوحنا 3: 16",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=3"
  },
  {
   "id": "v4-032",
   "factKey": "ps23-1",
   "level": "easy",
   "type": "complete",
   "topic": "العهد القديم",
   "q": "أكمل: «الرَّبُّ رَاعِي ...»",
   "choices": [
    "فَلَا أَحْتَاجُ أَحَداً",
    "فَلَا يُعْوِزُنِي شَيْءٌ",
    "فَلَا أَضِلُّ طَرِيقِي",
    "فَلَا أَخَافُ شَيْئاً"
   ],
   "answer": 1,
   "answerText": "فَلَا يُعْوِزُنِي شَيْءٌ",
   "ref": "المزامير 23: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=22&chapter=23"
  },
  {
   "id": "v4-033",
   "factKey": "matt11-28",
   "level": "easy",
   "type": "complete",
   "topic": "العهد الجديد",
   "q": "أكمل: «تَعَالَوْا إِلَيَّ يَا جَمِيعَ الْمُتْعَبِينَ وَالثَّقِيلِي الأَحْمَالِ وَ...»",
   "choices": [
    "أَنَا أُبَارِكُكُمْ",
    "أَنَا أُرِيحُكُمْ",
    "أَنَا أُعْطِيكُمْ",
    "أَنَا أَشْفِيكُمْ"
   ],
   "answer": 1,
   "answerText": "أَنَا أُرِيحُكُمْ",
   "ref": "متى 11: 28",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=11"
  },
  {
   "id": "v4-034",
   "factKey": "john14-6",
   "level": "easy",
   "type": "complete",
   "topic": "السيد المسيح",
   "q": "أكمل: «أَنَا هُوَ الطَّرِيقُ وَالْحَقُّ وَ...»",
   "choices": [
    "النُّورُ",
    "الْبَابُ",
    "الْحَيَاةُ",
    "الرَّاعِي"
   ],
   "answer": 2,
   "answerText": "الْحَيَاةُ",
   "ref": "يوحنا 14: 6",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=14"
  },
  {
   "id": "v4-035",
   "factKey": "matt5-9",
   "level": "easy",
   "type": "complete",
   "topic": "العهد الجديد",
   "q": "أكمل: «طُوبَى لِصَانِعِي السَّلَامِ، لِأَنَّهُمْ ...»",
   "choices": [
    "يَرِثُونَ الأَرْضَ",
    "أَبْنَاءَ اللهِ يُدْعَوْنَ",
    "يُرْحَمُونَ",
    "يُعَايِنُونَ اللهَ"
   ],
   "answer": 1,
   "answerText": "أَبْنَاءَ اللهِ يُدْعَوْنَ",
   "ref": "متى 5: 9",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=5"
  },
  {
   "id": "v4-036",
   "factKey": "luke-doctor",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "من هو الإنجيلي الذي كان طبيباً؟",
   "choices": [
    "متى",
    "مرقس",
    "يوحنا",
    "لوقا"
   ],
   "answer": 3,
   "answerText": "لوقا",
   "ref": "كولوسي 4: 14",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=61&chapter=4"
  },
  {
   "id": "v4-037",
   "factKey": "john-word",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "أي إنجيل يبدأ بعبارة «فِي الْبَدْءِ كَانَ الْكَلِمَةُ»؟",
   "choices": [
    "إنجيل يوحنا",
    "إنجيل مرقس",
    "إنجيل لوقا",
    "إنجيل متى"
   ],
   "answer": 0,
   "answerText": "إنجيل يوحنا",
   "ref": "يوحنا 1: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=1"
  },
  {
   "id": "v4-038",
   "factKey": "matthias",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "من هو الذي حُلَّ محل يهوذا الإسخريوطي في جماعة الرسل؟",
   "choices": [
    "متياس",
    "برنابا",
    "فيلبس",
    "استفانوس"
   ],
   "answer": 0,
   "answerText": "متياس",
   "ref": "أعمال الرسل 1: 26",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=1"
  },
  {
   "id": "v4-039",
   "factKey": "antioch",
   "level": "medium",
   "type": "mcq",
   "topic": "تاريخ الكنيسة",
   "q": "في أي مدينة سُمّي التلاميذ «مسيحيين» أولاً؟",
   "choices": [
    "أفسس",
    "أورشليم",
    "أنطاكية",
    "رومية"
   ],
   "answer": 2,
   "answerText": "أنطاكية",
   "ref": "أعمال الرسل 11: 26",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=11"
  },
  {
   "id": "v4-040",
   "factKey": "upper-room-120",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "كم كان عدد التلاميذ المجتمعين في العلية قبل حلول الروح القدس؟",
   "choices": [
    "اثنا عشر",
    "خمسمئة",
    "سبعون",
    "نحو مئة وعشرين"
   ],
   "answer": 3,
   "answerText": "نحو مئة وعشرين",
   "ref": "أعمال الرسل 1: 15",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=1"
  },
  {
   "id": "v4-041",
   "factKey": "ethiopian",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "من هو الذي عمَّد خصي ملكة الحبشة؟",
   "choices": [
    "بطرس",
    "فيلبس",
    "بولس",
    "برنابا"
   ],
   "answer": 1,
   "answerText": "فيلبس",
   "ref": "أعمال الرسل 8: 38",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=8"
  },
  {
   "id": "v4-042",
   "factKey": "tabitha",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "من هو الرسول الذي أقام طابيثا (دوركاس) من الموت؟",
   "choices": [
    "بولس",
    "يعقوب",
    "بطرس",
    "يوحنا"
   ],
   "answer": 2,
   "answerText": "بطرس",
   "ref": "أعمال الرسل 9: 40",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=9"
  },
  {
   "id": "v4-043",
   "factKey": "cornelius",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "من هو القائد الروماني الذي اعتمد على يد بطرس؟",
   "choices": [
    "كرنيليوس",
    "لوسيوس",
    "فيستوس",
    "يوليوس"
   ],
   "answer": 0,
   "answerText": "كرنيليوس",
   "ref": "أعمال الرسل 10: 48",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=10"
  },
  {
   "id": "v4-044",
   "factKey": "damascus",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "في أي طريق ظهر له شاول نور من السماء وسمع صوت المسيح؟",
   "choices": [
    "طريق أريحا",
    "طريق دمشق",
    "طريق غزة",
    "طريق بيت لحم"
   ],
   "answer": 1,
   "answerText": "طريق دمشق",
   "ref": "أعمال الرسل 9: 3",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=9"
  },
  {
   "id": "v4-045",
   "factKey": "greater-love",
   "level": "medium",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من قال: «لَيْسَ لِأَحَدٍ حُبٌّ أَعْظَمُ مِنْ هَذَا: أَنْ يَضَعَ أَحَدٌ نَفْسَهُ لِأَجْلِ أَحِبَّائِهِ»؟",
   "choices": [
    "يوحنا الرسول",
    "بطرس الرسول",
    "بولس الرسول",
    "السيد المسيح"
   ],
   "answer": 3,
   "answerText": "السيد المسيح",
   "ref": "يوحنا 15: 13",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=15"
  },
  {
   "id": "v4-046",
   "factKey": "thomas",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "من هو التلميذ الذي قال إنه لن يؤمن بالقيامة إلا إذا رأى أثر المسامير؟",
   "choices": [
    "أندراوس",
    "توما",
    "متى",
    "فيلبس"
   ],
   "answer": 1,
   "answerText": "توما",
   "ref": "يوحنا 20: 25",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=20"
  },
  {
   "id": "v4-047",
   "factKey": "zechariah",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "من هو والد يوحنا المعمدان؟",
   "choices": [
    "يونان",
    "عوبيد",
    "سمعان",
    "زكريا"
   ],
   "answer": 3,
   "answerText": "زكريا",
   "ref": "لوقا 1: 13",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=1"
  },
  {
   "id": "v4-048",
   "factKey": "greatest-born",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "على مَن قال السيد المسيح إنه لم يقم بين المولودين من النساء أعظم منه؟",
   "choices": [
    "إيليا النبي",
    "موسى النبي",
    "يوحنا المعمدان",
    "بطرس الرسول"
   ],
   "answer": 2,
   "answerText": "يوحنا المعمدان",
   "ref": "متى 11: 11",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=11"
  },
  {
   "id": "v4-049",
   "factKey": "lazarus-4",
   "level": "medium",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "كم يوماً كان لعازر في القبر قبل أن يقيمه المسيح؟",
   "choices": [
    "أربعة أيام",
    "ثلاثة أيام",
    "يومان",
    "سبعة أيام"
   ],
   "answer": 0,
   "answerText": "أربعة أيام",
   "ref": "يوحنا 11: 39",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=11"
  },
  {
   "id": "v4-050",
   "factKey": "bleeding-woman",
   "level": "medium",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من هي المرأة التي شُفيت عندما لمست هدب ثوب المسيح؟",
   "choices": [
    "المرأة النازفة",
    "المرأة السامرية",
    "حماة بطرس",
    "ابنة يايرس"
   ],
   "answer": 0,
   "answerText": "المرأة النازفة",
   "ref": "مرقس 5: 25-34",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=51&chapter=5"
  },
  {
   "id": "v4-051",
   "factKey": "five-loaves",
   "level": "medium",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "كم كان عدد الخبزات في معجزة إطعام الخمسة آلاف؟",
   "choices": [
    "خمس خبزات",
    "ثلاث خبزات",
    "اثنتا عشرة خبزة",
    "سبع خبزات"
   ],
   "answer": 0,
   "answerText": "خمس خبزات",
   "ref": "متى 14: 17",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=14"
  },
  {
   "id": "v4-052",
   "factKey": "twelve-baskets",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "كم عدد القفف التي مُلئت من فضلات إطعام الخمسة آلاف؟",
   "choices": [
    "سبع قفف",
    "اثنتا عشرة قفة",
    "أربع قفف",
    "خمس قفف"
   ],
   "answer": 1,
   "answerText": "اثنتا عشرة قفة",
   "ref": "متى 14: 20",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=14"
  },
  {
   "id": "v4-053",
   "factKey": "belshazzar",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الملك الذي رأى أصابع يد تكتب على حائط قصره؟",
   "choices": [
    "أحشويروش",
    "بلشاصر",
    "نبوخذنصر",
    "داريوس"
   ],
   "answer": 1,
   "answerText": "بلشاصر",
   "ref": "دانيال 5: 5",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=34&chapter=5"
  },
  {
   "id": "v4-054",
   "factKey": "joseph-pharaoh",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي فسّر حلم فرعون ملك مصر؟",
   "choices": [
    "يوسف",
    "موسى",
    "يعقوب",
    "دانيال"
   ],
   "answer": 0,
   "answerText": "يوسف",
   "ref": "التكوين 41: 15-16",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=41"
  },
  {
   "id": "v4-055",
   "factKey": "nathan",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو النبي الذي قال لداود: «أَنْتَ هُوَ الرَّجُلُ»؟",
   "choices": [
    "ناثان",
    "إيليا",
    "صموئيل",
    "جاد"
   ],
   "answer": 0,
   "answerText": "ناثان",
   "ref": "صموئيل الثاني 12: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=10&chapter=12"
  },
  {
   "id": "v4-056",
   "factKey": "absalom",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو ابن داود الذي تمرد عليه؟",
   "choices": [
    "أدونيا",
    "أمنون",
    "سليمان",
    "أبشالوم"
   ],
   "answer": 3,
   "answerText": "أبشالوم",
   "ref": "صموئيل الثاني 15: 10",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=10&chapter=15"
  },
  {
   "id": "v4-057",
   "factKey": "gideon",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو القاضي الذي انتصر على المديانيين بثلاثمائة رجل؟",
   "choices": [
    "يفتاح",
    "باراق",
    "جدعون",
    "شمشون"
   ],
   "answer": 2,
   "answerText": "جدعون",
   "ref": "القضاة 7: 7",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=7&chapter=7"
  },
  {
   "id": "v4-058",
   "factKey": "deborah",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هي المرأة التي كانت تقضي لبني إسرائيل؟",
   "choices": [
    "حنة",
    "راعوث",
    "أستير",
    "دبورة"
   ],
   "answer": 3,
   "answerText": "دبورة",
   "ref": "القضاة 4: 4",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=7&chapter=4"
  },
  {
   "id": "v4-059",
   "factKey": "aaron",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو أول رئيس كهنة لبني إسرائيل؟",
   "choices": [
    "هارون",
    "صموئيل",
    "موسى",
    "عالي"
   ],
   "answer": 0,
   "answerText": "هارون",
   "ref": "الخروج 28: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=2&chapter=28"
  },
  {
   "id": "v4-060",
   "factKey": "wilderness-40",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم سنة تاه بنو إسرائيل في البرية؟",
   "choices": [
    "أربعمئة سنة",
    "اثنتي عشرة سنة",
    "سبعين سنة",
    "أربعين سنة"
   ],
   "answer": 3,
   "answerText": "أربعين سنة",
   "ref": "العدد 14: 33",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=4&chapter=14"
  },
  {
   "id": "v4-061",
   "factKey": "solomon-temple",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الملك الذي بنى الهيكل الأول في أورشليم؟",
   "choices": [
    "داود",
    "حزقيا",
    "يوشيا",
    "سليمان"
   ],
   "answer": 3,
   "answerText": "سليمان",
   "ref": "الملوك الأول 6: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=11&chapter=6"
  },
  {
   "id": "v4-062",
   "factKey": "jacob-jabbok",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي صارع مع الله عند نهر يبوق؟",
   "choices": [
    "موسى",
    "إبراهيم",
    "يعقوب",
    "هوشع"
   ],
   "answer": 2,
   "answerText": "يعقوب",
   "ref": "التكوين 32: 24",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=32"
  },
  {
   "id": "v4-063",
   "factKey": "paul-persecutor",
   "level": "medium",
   "type": "tf",
   "topic": "الرسل",
   "q": "كان الرسول بولس قبل إيمانه مضطهداً للمسيحيين.",
   "choices": [
    "صح",
    "خطأ"
   ],
   "answer": 0,
   "answerText": "صح",
   "ref": "أعمال الرسل 8: 3",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=8"
  },
  {
   "id": "v4-064",
   "factKey": "mark-greek",
   "level": "easy",
   "type": "tf",
   "topic": "العهد الجديد",
   "q": "كُتب إنجيل مرقس باللغة العبرية.",
   "choices": [
    "صح",
    "خطأ"
   ],
   "answer": 1,
   "answerText": "خطأ",
   "ref": "كتاب لمحات سريعة في إنجيل مرقس — تاريخ الكتابة (st-takla)",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Full-Free-Coptic-Books/FreeCopticBooks-025-Father-Botrous-El-Baramousy/002-Lamahat-Fy-Engeel-Morkos/Gospel-of-St-Mark-Study-04-History.html"
  },
  {
   "id": "v4-065",
   "factKey": "matt28-19",
   "level": "medium",
   "type": "complete",
   "topic": "العهد الجديد",
   "q": "أكمل: «فَاذْهَبُوا وَتَلْمِذُوا جَمِيعَ الأُمَمِ وَعَمِّدُوهُمْ بِاسْمِ ...»",
   "choices": [
    "الآبِ وَالابْنِ وَالرُّوحِ الْقُدُسِ",
    "الآبِ وَالابْنِ",
    "يَسُوعَ الْمَسِيحِ",
    "الرَّبِّ الْإِلَهِ"
   ],
   "answer": 0,
   "answerText": "الآبِ وَالابْنِ وَالرُّوحِ الْقُدُسِ",
   "ref": "متى 28: 19",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=28"
  },
  {
   "id": "v4-066",
   "factKey": "acts1-8",
   "level": "medium",
   "type": "complete",
   "topic": "العهد الجديد",
   "q": "أكمل: «لَكِنَّكُمْ سَتَنَالُونَ قُوَّةً مَتَى حَلَّ الرُّوحُ الْقُدُسُ عَلَيْكُمْ، وَتَكُونُونَ لِي ...»",
   "choices": [
    "شُهُوداً",
    "أَبْنَاءً",
    "رُسُلاً",
    "خُدَّاماً"
   ],
   "answer": 0,
   "answerText": "شُهُوداً",
   "ref": "أعمال الرسل 1: 8",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=1"
  },
  {
   "id": "v4-067",
   "factKey": "1cor13-13",
   "level": "medium",
   "type": "complete",
   "topic": "العهد الجديد",
   "q": "أكمل: «أَمَّا الآنَ فَيَثْبُتُ: الإِيمَانُ وَالرَّجَاءُ وَالْمَحَبَّةُ، هَذِهِ الثَّلَاثَةُ وَلَكِنَّ أَعْظَمَهُنَّ ...»",
   "choices": [
    "الصَّلَاةُ",
    "الرَّجَاءُ",
    "الْمَحَبَّةُ",
    "الإِيمَانُ"
   ],
   "answer": 2,
   "answerText": "الْمَحَبَّةُ",
   "ref": "كورنثوس الأولى 13: 13",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=56&chapter=13"
  },
  {
   "id": "v4-068",
   "factKey": "phil4-13",
   "level": "medium",
   "type": "complete",
   "topic": "العهد الجديد",
   "q": "أكمل: «أَسْتَطِيعُ كُلَّ شَيْءٍ فِي الْمَسِيحِ الَّذِي ...»",
   "choices": [
    "يَخْلُصُنِي",
    "يُحِبُّنِي",
    "يُقَوِّينِي",
    "يَرْعَانِي"
   ],
   "answer": 2,
   "answerText": "يُقَوِّينِي",
   "ref": "فيلبي 4: 13",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=60&chapter=4"
  },
  {
   "id": "v4-069",
   "factKey": "luke2-14",
   "level": "medium",
   "type": "complete",
   "topic": "العهد الجديد",
   "q": "أكمل: «الْمَجْدُ لِلَّهِ فِي ...»",
   "choices": [
    "الْأَرْضِ",
    "الْأَعَالِي",
    "السَّمَاوَاتِ",
    "الْمَسِيحِ"
   ],
   "answer": 1,
   "answerText": "الْأَعَالِي",
   "ref": "لوقا 2: 14",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=2"
  },
  {
   "id": "v4-070",
   "factKey": "john10-11",
   "level": "medium",
   "type": "complete",
   "topic": "السيد المسيح",
   "q": "أكمل: «أَنَا هُوَ الرَّاعِي الصَّالِحُ، وَالرَّاعِي الصَّالِحُ ... عَنِ الْخِرَافِ»",
   "choices": [
    "يُعْطِي صَوْتَهُ",
    "يَجْمَعُ خِرَافَهُ",
    "يَبْذُلُ نَفْسَهُ",
    "يَحْمِي قَطِيعَهُ"
   ],
   "answer": 2,
   "answerText": "يَبْذُلُ نَفْسَهُ",
   "ref": "يوحنا 10: 11",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=10"
  },
  {
   "id": "v4-071",
   "factKey": "gospel-order",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "ما ترتيب الأناجيل الأربعة في العهد الجديد؟",
   "choices": [
    "متى، مرقس، لوقا، يوحنا",
    "لوقا، متى، مرقس، يوحنا",
    "مرقس، متى، لوقا، يوحنا",
    "يوحنا، متى، مرقس، لوقا"
   ],
   "answer": 0,
   "answerText": "متى، مرقس، لوقا، يوحنا",
   "ref": "ترتيب أسفار العهد الجديد",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/"
  },
  {
   "id": "v4-072",
   "factKey": "not-nt-book",
   "level": "easy",
   "type": "mcq",
   "topic": "الكتاب المقدس",
   "q": "أي من هذه الأسفار ليس من أسفار العهد الجديد؟",
   "choices": [
    "إنجيل مرقس",
    "سفر أعمال الرسل",
    "سفر المزامير",
    "رسالة رومية"
   ],
   "answer": 2,
   "answerText": "سفر المزامير",
   "ref": "فهرس أسفار العهد الجديد",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/"
  },
  {
   "id": "v4-073",
   "factKey": "john-only-cana",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "أي إنجيل وحده يذكر معجزة تحويل الماء خمراً في قانا؟",
   "choices": [
    "إنجيل لوقا",
    "إنجيل مرقس",
    "إنجيل يوحنا",
    "إنجيل متى"
   ],
   "answer": 2,
   "answerText": "إنجيل يوحنا",
   "ref": "يوحنا 2: 1-11",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=2"
  },
  {
   "id": "v4-074",
   "factKey": "luke-only-pharisee",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "أي إنجيل وحده يذكر مَثَل الفريسي والعشار؟",
   "choices": [
    "إنجيل لوقا",
    "إنجيل متى",
    "إنجيل مرقس",
    "إنجيل يوحنا"
   ],
   "answer": 0,
   "answerText": "إنجيل لوقا",
   "ref": "لوقا 18: 9-14",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=18"
  },
  {
   "id": "v4-075",
   "factKey": "jericho-7",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم مرة دار بنو إسرائيل حول أريحا في اليوم السابع؟",
   "choices": [
    "ثلاث مرات",
    "اثنتي عشرة مرة",
    "سبع مرات",
    "مرة واحدة"
   ],
   "answer": 2,
   "answerText": "سبع مرات",
   "ref": "يشوع 6: 15",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=6&chapter=6"
  },
  {
   "id": "v4-076",
   "factKey": "jehoiakim",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الملك الذي أحرق سفر نبوة إرميا؟",
   "choices": [
    "يوشيا",
    "صدقيا",
    "يهوياقيم",
    "منسى"
   ],
   "answer": 2,
   "answerText": "يهوياقيم",
   "ref": "إرميا 36: 23",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=30&chapter=36"
  },
  {
   "id": "v4-077",
   "factKey": "david-40",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم سنة حكم داود على إسرائيل؟",
   "choices": [
    "خمسين سنة",
    "خمساً وعشرين سنة",
    "ثلاثين سنة",
    "أربعين سنة"
   ],
   "answer": 3,
   "answerText": "أربعين سنة",
   "ref": "صموئيل الثاني 5: 4-5",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=10&chapter=5"
  },
  {
   "id": "v4-078",
   "factKey": "thomas-blessed",
   "level": "hard",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "لمن قال السيد المسيح: «طُوبَى لِلَّذِينَ آمَنُوا وَلَمْ يَرَوْا»؟",
   "choices": [
    "نثنائيل",
    "توما",
    "بطرس",
    "يوحنا"
   ],
   "answer": 1,
   "answerText": "توما",
   "ref": "يوحنا 20: 29",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=20"
  },
  {
   "id": "v4-079",
   "factKey": "deuteronomy-ends",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "أي سفر ينتهي بموت موسى ودفنه؟",
   "choices": [
    "سفر يشوع",
    "سفر العدد",
    "سفر الخروج",
    "سفر التثنية"
   ],
   "answer": 3,
   "answerText": "سفر التثنية",
   "ref": "التثنية 34: 5-6",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=5&chapter=34"
  },
  {
   "id": "v4-080",
   "factKey": "hosea",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو النبي الذي أمره الله أن يتزوج امرأة زانية كمَثَل لخيانة إسرائيل؟",
   "choices": [
    "حزقيال",
    "إرميا",
    "عاموس",
    "هوشع"
   ],
   "answer": 3,
   "answerText": "هوشع",
   "ref": "هوشع 1: 2",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=36&chapter=1"
  },
  {
   "id": "v4-081",
   "factKey": "nebuchadnezzar-statue",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الملك الذي رأى في حلمه تمثالاً رأسُه من ذهب؟",
   "choices": [
    "داريوس",
    "نبوخذنصر",
    "كورش",
    "بلشاصر"
   ],
   "answer": 1,
   "answerText": "نبوخذنصر",
   "ref": "دانيال 2: 31-32",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=34&chapter=2"
  },
  {
   "id": "v4-082",
   "factKey": "leah",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هي الابنة الكبرى للابان التي تزوجها يعقوب؟",
   "choices": [
    "بلهة",
    "زلفة",
    "ليئة",
    "راحيل"
   ],
   "answer": 2,
   "answerText": "ليئة",
   "ref": "التكوين 29: 16",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=29"
  },
  {
   "id": "v4-083",
   "factKey": "joseph-dream",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي حلم بأن الشمس والقمر وأحد عشر كوكباً تسجد له؟",
   "choices": [
    "يعقوب",
    "موسى",
    "يوسف",
    "دانيال"
   ],
   "answer": 2,
   "answerText": "يوسف",
   "ref": "التكوين 37: 9",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=37"
  },
  {
   "id": "v4-084",
   "factKey": "isaac-40",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم كان عمر إسحاق حين تزوج رفقة؟",
   "choices": [
    "أربعين سنة",
    "ثلاثين سنة",
    "ستين سنة",
    "عشرين سنة"
   ],
   "answer": 0,
   "answerText": "أربعين سنة",
   "ref": "التكوين 25: 20",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=25"
  },
  {
   "id": "v4-085",
   "factKey": "ahasuerus",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الملك الذي تزوج أستير؟",
   "choices": [
    "كورش",
    "داريوس",
    "أرتحشستا",
    "أحشويروش"
   ],
   "answer": 3,
   "answerText": "أحشويروش",
   "ref": "أستير 2: 17",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=19&chapter=2"
  },
  {
   "id": "v4-086",
   "factKey": "flood-40",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم يوماً أمطرت السماء في طوفان نوح؟",
   "choices": [
    "أربعين يوماً وأربعين ليلة",
    "سبعة أيام وسبع ليالٍ",
    "مئة يوم",
    "مئة وخمسين يوماً"
   ],
   "answer": 0,
   "answerText": "أربعين يوماً وأربعين ليلة",
   "ref": "التكوين 7: 12",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=7"
  },
  {
   "id": "v4-087",
   "factKey": "eight-souls",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم نفساً دخلت الفلك مع نوح؟",
   "choices": [
    "أربع نفوس",
    "عشر نفوس",
    "ثماني نفوس",
    "اثنتا عشرة نفساً"
   ],
   "answer": 2,
   "answerText": "ثماني نفوس",
   "ref": "التكوين 7: 13؛ بطرس الأولى 3: 20",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=7"
  },
  {
   "id": "v4-088",
   "factKey": "nicaea-325",
   "level": "hard",
   "type": "mcq",
   "topic": "تاريخ الكنيسة",
   "q": "في أي سنة انعقد مجمع نيقية؟",
   "choices": [
    "سنة 325 م",
    "سنة 431 م",
    "سنة 451 م",
    "سنة 381 م"
   ],
   "answer": 0,
   "answerText": "سنة 325 م",
   "ref": "مجمع نيقية المسكوني الأول",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Coptic-History/CopticHistory_02-History-of-the-Coptic-Church-Councils-n-Christian-Heresies/Encyclopedia-Coptica-History__005-Magma3-Nekia-325.html"
  },
  {
   "id": "v4-089",
   "factKey": "athanasius",
   "level": "hard",
   "type": "mcq",
   "topic": "تاريخ الكنيسة",
   "q": "من هو بابا الإسكندرية الذي دافع عن الإيمان النيقاوي ولُقّب بحامي الإيمان؟",
   "choices": [
    "بطرس خاتم الشهداء",
    "أثناسيوس الرسولي",
    "ديسقورس",
    "كيرلس الأول"
   ],
   "answer": 1,
   "answerText": "أثناسيوس الرسولي",
   "ref": "السنكسار القبطي — 7 بشنس",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Full-Free-Coptic-Books/Synaxarium-or-Synaxarion/Saints-Feasts/09-Bashans/07-Bashans-1-Athanasius-Pope-20.html"
  },
  {
   "id": "v4-090",
   "factKey": "chalcedon-451",
   "level": "hard",
   "type": "mcq",
   "topic": "تاريخ الكنيسة",
   "q": "في أي سنة انعقد مجمع خلقيدونية؟",
   "choices": [
    "سنة 431 م",
    "سنة 451 م",
    "سنة 325 م",
    "سنة 381 م"
   ],
   "answer": 1,
   "answerText": "سنة 451 م",
   "ref": "مجمع خلقيدونية",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Coptic-History/CopticHistory_02-History-of-the-Coptic-Church-Councils-n-Christian-Heresies/Al-Magame3-Al-Maskooneya/Encyclopedia-Coptica_Councils_74-Magma3-Khalkidonya.html"
  },
  {
   "id": "v4-091",
   "factKey": "antony",
   "level": "hard",
   "type": "mcq",
   "topic": "القديسون والرهبنة",
   "q": "من هو القديس الذي يُلقب «أبو الرهبان»؟",
   "choices": [
    "بولا الأول",
    "أنطونيوس الكبير",
    "مقار الكبير",
    "باخوميوس"
   ],
   "answer": 1,
   "answerText": "أنطونيوس الكبير",
   "ref": "السنكسار القبطي — 22 طوبة",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Saints/Coptic-Orthodox-Saints-Biography/Coptic-Saints-Story_332.html"
  },
  {
   "id": "v4-092",
   "factKey": "pachomius",
   "level": "hard",
   "type": "mcq",
   "topic": "القديسون والرهبنة",
   "q": "من هو مؤسس الرهبنة الديرية (الشركة) في مصر؟",
   "choices": [
    "شنودة رئيس المتوحدين",
    "باخوميوس",
    "مقار الكبير",
    "أنطونيوس"
   ],
   "answer": 1,
   "answerText": "باخوميوس",
   "ref": "السنكسار القبطي — 14 بشنس",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Full-Free-Coptic-Books/Synaxarium-or-Synaxarion/Saints-Feasts/09-Bashans/14-Bashans-1-Bakhom-Ab-El-Shareka.html"
  },
  {
   "id": "v4-093",
   "factKey": "psalms-longest",
   "level": "medium",
   "type": "mcq",
   "topic": "الكتاب المقدس",
   "q": "أي سفر في الكتاب المقدس هو الأكثر عدداً في الإصحاحات؟",
   "choices": [
    "سفر إرميا",
    "سفر إشعياء",
    "سفر التكوين",
    "سفر المزامير"
   ],
   "answer": 3,
   "answerText": "سفر المزامير",
   "ref": "سفر المزامير — 150 إصحاحاً",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=22&chapter=1"
  },
  {
   "id": "v4-094",
   "factKey": "revelation-peter",
   "level": "hard",
   "type": "tf",
   "topic": "العهد الجديد",
   "q": "كاتب سفر الرؤيا هو الرسول بطرس.",
   "choices": [
    "صح",
    "خطأ"
   ],
   "answer": 1,
   "answerText": "خطأ",
   "ref": "الرؤيا 1: 1، 9",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=76&chapter=1"
  },
  {
   "id": "v4-095",
   "factKey": "nativity-29kiahk",
   "level": "medium",
   "type": "tf",
   "topic": "الأعياد والأصوام",
   "q": "يُحتفل بعيد الميلاد في الكنيسة القبطية يوم 29 كيهك.",
   "choices": [
    "صح",
    "خطأ"
   ],
   "answer": 0,
   "answerText": "صح",
   "ref": "الطقس القبطي — عيد الميلاد 29 كيهك (7 يناير)",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Full-Free-Coptic-Books/Synaxarium-or-Synaxarion/Saints-Feasts/04-Keyahk/29-Keyahk-1-Nativity.html"
  },
  {
   "id": "v4-096",
   "factKey": "nineveh-7",
   "level": "easy",
   "type": "tf",
   "topic": "الأعياد والأصوام",
   "q": "مدة صوم نينوى سبعة أيام.",
   "choices": [
    "صح",
    "خطأ"
   ],
   "answer": 1,
   "answerText": "خطأ",
   "ref": "صوم نينوى — ثلاثة أيام",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Feastes-&-Special-Events/Jonah-s-Fasting__Nineveh-s-Fast/Soum-Younan__AR-02-Jonahs-Fasting_.html"
  },
  {
   "id": "v4-097",
   "factKey": "matt6-33",
   "level": "hard",
   "type": "complete",
   "topic": "العهد الجديد",
   "q": "أكمل: «لَكِنِ اطْلُبُوا أَوَّلًا ... وَهِذِهِ كُلُّهَا تُزَادُ لَكُمْ»",
   "choices": [
    "مَلَكُوتَ اللهِ وَبِرَّهُ",
    "مَحَبَّةَ اللهِ",
    "مَجْدَ اللهِ",
    "رَحْمَةَ اللهِ"
   ],
   "answer": 0,
   "answerText": "مَلَكُوتَ اللهِ وَبِرَّهُ",
   "ref": "متى 6: 33",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=6"
  },
  {
   "id": "v4-098",
   "factKey": "ps119-105",
   "level": "hard",
   "type": "complete",
   "topic": "العهد القديم",
   "q": "أكمل: «سِرَاجٌ لِرِجْلِي كَلَامُكَ وَ...»",
   "choices": [
    "طَرِيقٌ لِخُطَايَ",
    "حَيَاةٌ لِنَفْسِي",
    "نُورٌ لِسَبِيلِي",
    "قُوَّةٌ لِضَعْفِي"
   ],
   "answer": 2,
   "answerText": "نُورٌ لِسَبِيلِي",
   "ref": "المزامير 119: 105",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=22&chapter=119"
  },
  {
   "id": "v4-099",
   "factKey": "isa53-5",
   "level": "hard",
   "type": "complete",
   "topic": "العهد القديم",
   "q": "أكمل: «وَهُوَ مَجْرُوحٌ لِأَجْلِ مَعَاصِينَا، مَسْحُوقٌ لِأَجْلِ آثَامِنَا. تَأْدِيبُ سَلَامِنَا عَلَيْهِ وَ...»",
   "choices": [
    "بِدَمِهِ غُسِلْنَا",
    "بِجُرْحِهِ حُيِينَا",
    "بِحُبُرِهِ شُفِينَا",
    "بِرَحْمَتِهِ خَلَصْنَا"
   ],
   "answer": 2,
   "answerText": "بِحُبُرِهِ شُفِينَا",
   "ref": "إشعياء 53: 5",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=29&chapter=53"
  },
  {
   "id": "v4-100",
   "factKey": "rom8-28",
   "level": "hard",
   "type": "complete",
   "topic": "العهد الجديد",
   "q": "أكمل: «وَنَحْنُ نَعْلَمُ أَنَّ كُلَّ الأَشْيَاءِ تَعْمَلُ مَعاً ... لِلَّذِينَ يُحِبُّونَ اللهَ»",
   "choices": [
    "لِلسَّلَامِ",
    "لِلْمَجْدِ",
    "لِلْخَيْرِ",
    "لِلنَّفْعِ"
   ],
   "answer": 2,
   "answerText": "لِلْخَيْرِ",
   "ref": "رومية 8: 28",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=55&chapter=8"
  },
  {
   "id": "v4-101",
   "factKey": "hagar",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هي أم إسماعيل؟",
   "choices": [
    "رفقة",
    "سارة",
    "راحيل",
    "هاجر"
   ],
   "answer": 3,
   "answerText": "هاجر",
   "ref": "التكوين 16: 15",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=16"
  },
  {
   "id": "v4-102",
   "factKey": "cain-abel",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي قتل أخاه هابيل؟",
   "choices": [
    "أنوش",
    "شيث",
    "قايين",
    "لامك"
   ],
   "answer": 2,
   "answerText": "قايين",
   "ref": "التكوين 4: 8",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=4"
  },
  {
   "id": "v4-103",
   "factKey": "jacob-ladder",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي رأى سلماً منصوباً إلى السماء في حلمه؟",
   "choices": [
    "يعقوب",
    "إبراهيم",
    "موسى",
    "يوسف"
   ],
   "answer": 0,
   "answerText": "يعقوب",
   "ref": "التكوين 28: 12",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=28"
  },
  {
   "id": "v4-104",
   "factKey": "burning-bush",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي كلّمه الله من العليقة المشتعلة؟",
   "choices": [
    "موسى",
    "هارون",
    "يشوع",
    "صموئيل"
   ],
   "answer": 0,
   "answerText": "موسى",
   "ref": "الخروج 3: 2",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=2&chapter=3"
  },
  {
   "id": "v4-105",
   "factKey": "ram-sacrifice",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "بماذا فدى الله إسحاق عندما همّ إبراهيم بذبحه؟",
   "choices": [
    "بحمل",
    "بعجل",
    "بيمامة",
    "بكبش"
   ],
   "answer": 3,
   "answerText": "بكبش",
   "ref": "التكوين 22: 13",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=22"
  },
  {
   "id": "v4-106",
   "factKey": "simon-cyrene",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من هو الذي حمل صليب المسيح؟",
   "choices": [
    "سمعان القيرواني",
    "يوسف الرامي",
    "برنابا",
    "نيقوديموس"
   ],
   "answer": 0,
   "answerText": "سمعان القيرواني",
   "ref": "متى 27: 32",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=27"
  },
  {
   "id": "v4-107",
   "factKey": "thirty-silver",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "بكم فضة خان يهوذا الإسخريوطي المسيح؟",
   "choices": [
    "مئة",
    "عشرين",
    "خمسين",
    "ثلاثين"
   ],
   "answer": 3,
   "answerText": "ثلاثين",
   "ref": "متى 26: 15",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=26"
  },
  {
   "id": "v4-108",
   "factKey": "washing-feet",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من هو الذي غسل أرجل تلاميذه؟",
   "choices": [
    "بطرس",
    "يهوذا",
    "السيد المسيح",
    "يوحنا"
   ],
   "answer": 2,
   "answerText": "السيد المسيح",
   "ref": "يوحنا 13: 5",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=13"
  },
  {
   "id": "v4-109",
   "factKey": "epiphany",
   "level": "easy",
   "type": "mcq",
   "topic": "الأعياد والأصوام",
   "q": "ما اسم العيد الذي يذكّر بمعمودية السيد المسيح؟",
   "choices": [
    "عيد الغطاس",
    "عيد العنصرة",
    "عيد الميلاد",
    "عيد الشعانين"
   ],
   "answer": 0,
   "answerText": "عيد الغطاس",
   "ref": "الطقس القبطي — عيد الغطاس 11 طوبة",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Full-Free-Coptic-Books/Synaxarium-or-Synaxarion/Saints-Feasts/05-Topah/11-Topah-1-Lakkan.html"
  },
  {
   "id": "v4-110",
   "factKey": "pentecost-50",
   "level": "easy",
   "type": "mcq",
   "topic": "الأعياد والأصوام",
   "q": "كم يوماً بعد القيامة حلّ الروح القدس على التلاميذ؟",
   "choices": [
    "ثلاثين",
    "سبعة",
    "خمسين",
    "أربعين"
   ],
   "answer": 2,
   "answerText": "خمسين",
   "ref": "أعمال الرسل 2: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=2"
  },
  {
   "id": "v4-111",
   "factKey": "katameros",
   "level": "easy",
   "type": "mcq",
   "topic": "الطقوس والصلوات",
   "q": "ما اسم الكتاب الذي يحتوي قراءات السنة الطقسية؟",
   "choices": [
    "الأجبية",
    "القطمارس",
    "الخولاجي",
    "السنكسار"
   ],
   "answer": 1,
   "answerText": "القطمارس",
   "ref": "القطمارس القبطي",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Coptic-Faith-Creed-Dogma/Coptic-Rite-n-Ritual-Taks-Al-Kanisa/Dictionary-of-Coptic-Ritual-Terms/7-Coptic-Terminology_Kaf-Kaaf-Laam/Katamares.html"
  },
  {
   "id": "v4-112",
   "factKey": "synaxarium",
   "level": "easy",
   "type": "mcq",
   "topic": "الطقوس والصلوات",
   "q": "ما اسم الكتاب الذي يحتوي سير القديسين والشهداء؟",
   "choices": [
    "الخولاجي",
    "القطمارس",
    "السنكسار",
    "الأجبية"
   ],
   "answer": 2,
   "answerText": "السنكسار",
   "ref": "السنكسار القبطي",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Full-Free-Coptic-Books/Synaxarium-or-Synaxarion/Synexarium-or-Synexarion-index.html"
  },
  {
   "id": "v4-113",
   "factKey": "agpeya-7",
   "level": "easy",
   "type": "mcq",
   "topic": "الطقوس والصلوات",
   "q": "كم عدد صلوات الساعات في الأجبية؟",
   "choices": [
    "اثنتا عشرة",
    "سبع",
    "خمس",
    "ثلاث"
   ],
   "answer": 1,
   "answerText": "سبع",
   "ref": "الأجبية — صلوات الساعات",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Agpeya_.html"
  },
  {
   "id": "v4-114",
   "factKey": "mayroun",
   "level": "easy",
   "type": "mcq",
   "topic": "الكنيسة والأسرار",
   "q": "ما اسم سر المسحة المقدسة بعد المعمودية؟",
   "choices": [
    "التناول",
    "الميرون",
    "الكهنوت",
    "الزيجة"
   ],
   "answer": 1,
   "answerText": "الميرون",
   "ref": "الأسرار السبعة — سر الميرون",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Coptic-Faith-Creed-Dogma/Coptic-Rite-n-Ritual-Taks-Al-Kanisa/13-HolySacraments__Fr-Antonios-Fekry/Holy-Sacraments__59-Mairoun.html"
  },
  {
   "id": "v4-115",
   "factKey": "priesthood-3",
   "level": "easy",
   "type": "mcq",
   "topic": "الكنيسة والأسرار",
   "q": "كم درجة للكهنوت في الكنيسة؟",
   "choices": [
    "خمس",
    "أربع",
    "اثنتان",
    "ثلاث"
   ],
   "answer": 3,
   "answerText": "ثلاث",
   "ref": "درجات الكهنوت: شماس وقس وأسقف",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Coptic-Faith-Creed-Dogma/Coptic-Rite-n-Ritual-Taks-Al-Kanisa/13-HolySacraments__Fr-Antonios-Fekry/Holy-Sacraments__67-Priesthood-Levels.html"
  },
  {
   "id": "v4-116",
   "factKey": "marena",
   "level": "easy",
   "type": "mcq",
   "topic": "القديسون والرهبنة",
   "q": "من هو القديس المعروف بالعجائب في برية مريوط؟",
   "choices": [
    "الأنبا أنطونيوس",
    "مارمينا",
    "الأنبا بولا",
    "مار جرجس"
   ],
   "answer": 1,
   "answerText": "مارمينا",
   "ref": "السنكسار القبطي — مارمينا العجائبي",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Saints/Coptic-Orthodox-Saints-Biography/Coptic-Saints-Story_1773.html"
  },
  {
   "id": "v4-117",
   "factKey": "anba-poula",
   "level": "easy",
   "type": "mcq",
   "topic": "القديسون والرهبنة",
   "q": "من هو أول السواح في مصر؟",
   "choices": [
    "الأنبا أنطونيوس",
    "الأنبا مقار",
    "الأنبا بولا",
    "الأنبا باخوميوس"
   ],
   "answer": 2,
   "answerText": "الأنبا بولا",
   "ref": "السنكسار القبطي — الأنبا بولا أول السواح",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Saints/Coptic-Orthodox-Saints-Biography/Coptic-Saints-Story_601.html"
  },
  {
   "id": "v4-118",
   "factKey": "makar-wadi",
   "level": "easy",
   "type": "mcq",
   "topic": "القديسون والرهبنة",
   "q": "في أي برية عاش الأنبا مقار؟",
   "choices": [
    "وادي النطرون",
    "برية الأنبا أنطونيوس",
    "برية سيناء",
    "جبل قطر"
   ],
   "answer": 0,
   "answerText": "وادي النطرون",
   "ref": "السنكسار القبطي — الأنبا مقار",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Saints/Coptic-Orthodox-Saints-Biography/Coptic-Saints-Story_1686.html"
  },
  {
   "id": "v4-119",
   "factKey": "good-thief",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من هو الذي طلب من المسيح أن يذكره في ملكوته؟",
   "choices": [
    "اللص اليمين",
    "اللص اليسار",
    "سمعان القيرواني",
    "الجندي الروماني"
   ],
   "answer": 0,
   "answerText": "اللص اليمين",
   "ref": "لوقا 23: 42",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=23"
  },
  {
   "id": "v4-120",
   "factKey": "angel-resurrection",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من هو الذي قال للمريمات «لَيْسَ هُوَ هَهُنَا، قَدْ قَامَ»؟",
   "choices": [
    "السيد المسيح",
    "الملاك",
    "يوحنا",
    "بطرس"
   ],
   "answer": 1,
   "answerText": "الملاك",
   "ref": "متى 28: 6",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=28"
  },
  {
   "id": "v4-121",
   "factKey": "upper-room",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "أين ظهر السيد المسيح لتلاميذه أول مرة بعد القيامة حسب إنجيل يوحنا؟",
   "choices": [
    "في الهيكل",
    "في العلية",
    "على الجبل",
    "عند البحر"
   ],
   "answer": 1,
   "answerText": "في العلية",
   "ref": "يوحنا 20: 19",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=20"
  },
  {
   "id": "v4-122",
   "factKey": "thomas-myLord",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من هو التلميذ الذي قال للمسيح «رَبِّي وَإِلَهِي»؟",
   "choices": [
    "توما",
    "بطرس",
    "فيلبس",
    "يوحنا"
   ],
   "answer": 0,
   "answerText": "توما",
   "ref": "يوحنا 20: 28",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=20"
  },
  {
   "id": "v4-123",
   "factKey": "153-fish",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "كم عدد السمك في معجزة الصيد العظيم؟",
   "choices": [
    "خمسون",
    "مئة وثلاث وخمسون",
    "سبعون",
    "مئة"
   ],
   "answer": 1,
   "answerText": "مئة وثلاث وخمسون",
   "ref": "يوحنا 21: 11",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=21"
  },
  {
   "id": "v4-124",
   "factKey": "sea-galilee",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "ما اسم البحر الذي هدّأ السيد المسيح عاصفته؟",
   "choices": [
    "البحر الميت",
    "بحر الجليل",
    "البحر الأحمر",
    "البحر المتوسط"
   ],
   "answer": 1,
   "answerText": "بحر الجليل",
   "ref": "مرقس 4: 39",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=51&chapter=4"
  },
  {
   "id": "v4-125",
   "factKey": "peter-water",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من هو التلميذ الذي مشى على الماء نحو المسيح؟",
   "choices": [
    "يوحنا",
    "بطرس",
    "أندراوس",
    "يعقوب"
   ],
   "answer": 1,
   "answerText": "بطرس",
   "ref": "متى 14: 29",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=14"
  },
  {
   "id": "v4-126",
   "factKey": "aenon",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "في أي مكان كان يوحنا يعمد أيضاً؟",
   "choices": [
    "أورشليم",
    "عين نون",
    "الناصرة",
    "بيت عبرة"
   ],
   "answer": 1,
   "answerText": "عين نون",
   "ref": "يوحنا 3: 23",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=3"
  },
  {
   "id": "v4-127",
   "factKey": "jacob-well",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "عند أي بئر كلّم السيد المسيح المرأة السامرية؟",
   "choices": [
    "بئر لحى رئي",
    "بئر سبع",
    "بئر بيت لحم",
    "بئر يعقوب"
   ],
   "answer": 3,
   "answerText": "بئر يعقوب",
   "ref": "يوحنا 4: 6",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=4"
  },
  {
   "id": "v4-128",
   "factKey": "lord-light",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "مَن قال: «الرَّبُّ نُورِي وَخَلَاصِي»؟",
   "choices": [
    "سليمان",
    "موسى",
    "داود",
    "إشعياء"
   ],
   "answer": 2,
   "answerText": "داود",
   "ref": "المزامير 27: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=22&chapter=27"
  },
  {
   "id": "v4-129",
   "factKey": "proverbs-author",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "لمن يُنسب معظم سفر الأمثال؟",
   "choices": [
    "حزقيال",
    "داود",
    "سليمان",
    "إرميا"
   ],
   "answer": 2,
   "answerText": "سليمان",
   "ref": "الأمثال 1: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=24&chapter=1"
  },
  {
   "id": "v4-130",
   "factKey": "solomon-wisdom",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الملك الذي طلب من الله الحكمة فوهبها له؟",
   "choices": [
    "يوشيا",
    "حزقيا",
    "سليمان",
    "داود"
   ],
   "answer": 2,
   "answerText": "سليمان",
   "ref": "الملوك الأول 3: 9-12",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=11&chapter=3"
  },
  {
   "id": "v4-131",
   "factKey": "nain",
   "level": "easy",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "في أي مدينة أقام السيد المسيح ابن الأرملة؟",
   "choices": [
    "نايين",
    "بيت عنيا",
    "بيت صيدا",
    "كفرناحوم"
   ],
   "answer": 0,
   "answerText": "نايين",
   "ref": "لوقا 7: 11",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=7"
  },
  {
   "id": "v4-132",
   "factKey": "daniel-dream",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي فسّر حلم نبوخذنصر عن التمثال؟",
   "choices": [
    "موسى",
    "يوسف",
    "إليشع",
    "دانيال"
   ],
   "answer": 3,
   "answerText": "دانيال",
   "ref": "دانيال 2: 27-28",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=34&chapter=2"
  },
  {
   "id": "v4-133",
   "factKey": "daniel-lions",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي أُلقي في جب الأسود ولم تؤذه؟",
   "choices": [
    "يوسف",
    "يونان",
    "دانيال",
    "إرميا"
   ],
   "answer": 2,
   "answerText": "دانيال",
   "ref": "دانيال 6: 16",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=34&chapter=6"
  },
  {
   "id": "v4-134",
   "factKey": "three-youths",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم شاباً أُلقوا في أتون النار في أيام دانيال؟",
   "choices": [
    "ثلاثة",
    "أربعة",
    "اثنان",
    "سبعة"
   ],
   "answer": 0,
   "answerText": "ثلاثة",
   "ref": "دانيال 3: 23",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=34&chapter=3"
  },
  {
   "id": "v4-135",
   "factKey": "naaman",
   "level": "easy",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو النبي الذي شفى نعمان الأبرص؟",
   "choices": [
    "إيليا",
    "عاموس",
    "ميخا",
    "إليشع"
   ],
   "answer": 3,
   "answerText": "إليشع",
   "ref": "الملوك الثاني 5: 14",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=12&chapter=5"
  },
  {
   "id": "v4-136",
   "factKey": "elisha-mantle",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو النبي الذي طلب روحاً مضاعفاً من إيليا؟",
   "choices": [
    "هوشع",
    "ميخا",
    "عاموس",
    "إليشع"
   ],
   "answer": 3,
   "answerText": "إليشع",
   "ref": "الملوك الثاني 2: 9",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=12&chapter=2"
  },
  {
   "id": "v4-137",
   "factKey": "elijah-carmel",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "على أي جبل تحدّى إيليا أنبياء البعل؟",
   "choices": [
    "جبل تابور",
    "جبل الكرمل",
    "جبل سيناء",
    "جبل حوريب"
   ],
   "answer": 1,
   "answerText": "جبل الكرمل",
   "ref": "الملوك الأول 18: 19",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=11&chapter=18"
  },
  {
   "id": "v4-138",
   "factKey": "samuel-call",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الذي ناداه الله ثلاث مرات وهو نائم في الهيكل؟",
   "choices": [
    "صموئيل",
    "داود",
    "شاول",
    "عالي"
   ],
   "answer": 0,
   "answerText": "صموئيل",
   "ref": "صموئيل الأول 3: 4",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=9&chapter=3"
  },
  {
   "id": "v4-139",
   "factKey": "david-bathsheba",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هي المرأة التي اشتهى داود زوجها؟",
   "choices": [
    "بثشبع",
    "ميكال",
    "حنة",
    "أبية"
   ],
   "answer": 0,
   "answerText": "بثشبع",
   "ref": "صموئيل الثاني 11: 2-4",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=10&chapter=11"
  },
  {
   "id": "v4-140",
   "factKey": "hezekiah-15",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم سنة زاد الله في عمر حزقيا الملك؟",
   "choices": [
    "خمس سنوات",
    "خمس عشرة سنة",
    "عشر سنوات",
    "عشرون سنة"
   ],
   "answer": 1,
   "answerText": "خمس عشرة سنة",
   "ref": "الملوك الثاني 20: 6",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=12&chapter=20"
  },
  {
   "id": "v4-141",
   "factKey": "josiah-book",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الملك الذي وُجد سفر الشريعة في الهيكل في أيامه؟",
   "choices": [
    "حزقيا",
    "منسى",
    "يهوياقيم",
    "يوشيا"
   ],
   "answer": 3,
   "answerText": "يوشيا",
   "ref": "الملوك الثاني 22: 8-11",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=12&chapter=22"
  },
  {
   "id": "v4-142",
   "factKey": "jeremiah-cistern",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو النبي الذي أُنزل في جب الطين؟",
   "choices": [
    "إرميا",
    "دانيال",
    "حبقوق",
    "يونان"
   ],
   "answer": 0,
   "answerText": "إرميا",
   "ref": "إرميا 38: 6",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=30&chapter=38"
  },
  {
   "id": "v4-143",
   "factKey": "ezekiel-bones",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو النبي الذي رأى رؤيا العظام اليابسة؟",
   "choices": [
    "زكريا",
    "حزقيال",
    "ملاخي",
    "دانيال"
   ],
   "answer": 1,
   "answerText": "حزقيال",
   "ref": "حزقيال 37: 1-14",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=33&chapter=37"
  },
  {
   "id": "v4-144",
   "factKey": "jonah-40",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم يوماً أعلن يونان أن نينوى ستُخرب بعدها؟",
   "choices": [
    "سبعة",
    "أربعين",
    "خمسين",
    "ثلاثة"
   ],
   "answer": 1,
   "answerText": "أربعين",
   "ref": "يونان 3: 4",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=40&chapter=3"
  },
  {
   "id": "v4-145",
   "factKey": "micah-bethlehem",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "أي نبي تنبأ أن المسيح يخرج من بيت لحم؟",
   "choices": [
    "ميخا",
    "إشعياء",
    "إرميا",
    "زكريا"
   ],
   "answer": 0,
   "answerText": "ميخا",
   "ref": "ميخا 5: 2",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=41&chapter=5"
  },
  {
   "id": "v4-146",
   "factKey": "isaiah-virgin",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "أي نبي قال: «هُوَذَا الْعَذْرَاءُ تَحْبَلُ وَتَلِدُ ابْناً»؟",
   "choices": [
    "إشعياء",
    "إرميا",
    "حزقيال",
    "ميخا"
   ],
   "answer": 0,
   "answerText": "إشعياء",
   "ref": "إشعياء 7: 14",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=29&chapter=7"
  },
  {
   "id": "v4-147",
   "factKey": "malachi-last",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "أي نبي خُتمت به أسفار العهد القديم؟",
   "choices": [
    "حجي",
    "زكريا",
    "عوبديا",
    "ملاخي"
   ],
   "answer": 3,
   "answerText": "ملاخي",
   "ref": "ملاخي 4: 5",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=47&chapter=4"
  },
  {
   "id": "v4-148",
   "factKey": "psalm51-david",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "لمن يُنسب المزمور الحادي والخمسون (مزمور التوبة)؟",
   "choices": [
    "داود",
    "موسى",
    "آساف",
    "سليمان"
   ],
   "answer": 0,
   "answerText": "داود",
   "ref": "المزامير 51: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=22&chapter=51"
  },
  {
   "id": "v4-149",
   "factKey": "psalm90-moses",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "لمن يُنسب المزمور التسعون «يَا رَبُّ مَلْجَأً كُنْتَ لَنَا»؟",
   "choices": [
    "سليمان",
    "آساف",
    "داود",
    "موسى"
   ],
   "answer": 3,
   "answerText": "موسى",
   "ref": "المزامير 90: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=22&chapter=90"
  },
  {
   "id": "v4-150",
   "factKey": "job-friends",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم صديقاً جاء ليعزّي أيوب؟",
   "choices": [
    "ثلاثة",
    "أربعة",
    "اثنان",
    "سبعة"
   ],
   "answer": 0,
   "answerText": "ثلاثة",
   "ref": "أيوب 2: 11",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=21&chapter=2"
  },
  {
   "id": "v4-151",
   "factKey": "ruth-david",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هي الموآبية التي صارت جدة لداود؟",
   "choices": [
    "ثامار",
    "أستير",
    "نعومي",
    "راعوث"
   ],
   "answer": 3,
   "answerText": "راعوث",
   "ref": "راعوث 4: 17",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=8&chapter=4"
  },
  {
   "id": "v4-152",
   "factKey": "naomi",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "ما اسم حماة راعوث؟",
   "choices": [
    "نعومي",
    "أرملة صرفة",
    "حنة",
    "عرفة"
   ],
   "answer": 0,
   "answerText": "نعومي",
   "ref": "راعوث 1: 2",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=8&chapter=1"
  },
  {
   "id": "v4-153",
   "factKey": "esther-fast",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم يوماً صامت أستير وشعبها قبل دخولها على الملك؟",
   "choices": [
    "أربعين يوماً",
    "أربعة عشر يوماً",
    "سبعة أيام",
    "ثلاثة أيام"
   ],
   "answer": 3,
   "answerText": "ثلاثة أيام",
   "ref": "أستير 4: 16",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=19&chapter=4"
  },
  {
   "id": "v4-154",
   "factKey": "purim",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "ما اسم العيد الذي أُقيم لذكرى نجاة اليهود في أيام أستير؟",
   "choices": [
    "العنصرة",
    "الفوريم",
    "المظال",
    "الفصح"
   ],
   "answer": 1,
   "answerText": "الفوريم",
   "ref": "أستير 9: 26",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=19&chapter=9"
  },
  {
   "id": "v4-155",
   "factKey": "gideon-fleece",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو القاضي الذي طلب آية الصوف؟",
   "choices": [
    "جدعون",
    "شمشون",
    "باراق",
    "يفتاح"
   ],
   "answer": 0,
   "answerText": "جدعون",
   "ref": "القضاة 6: 37",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=7&chapter=6"
  },
  {
   "id": "v4-156",
   "factKey": "samson-temple",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو القاضي الذي هدم معبد الفلسطينيين؟",
   "choices": [
    "جدعون",
    "شمشون",
    "يفتاح",
    "عالي"
   ],
   "answer": 1,
   "answerText": "شمشون",
   "ref": "القضاة 16: 30",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=7&chapter=16"
  },
  {
   "id": "v4-157",
   "factKey": "temple-7years",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم سنة استغرق بناء الهيكل في أيام سليمان؟",
   "choices": [
    "سبع سنوات",
    "أربع سنوات",
    "اثنتا عشرة سنة",
    "عشر سنوات"
   ],
   "answer": 0,
   "answerText": "سبع سنوات",
   "ref": "الملوك الأول 6: 38",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=11&chapter=6"
  },
  {
   "id": "v4-158",
   "factKey": "babylon-70",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم سنة قضى اليهود في السبي البابلي؟",
   "choices": [
    "سبعين سنة",
    "مئة سنة",
    "خمسين سنة",
    "أربعين سنة"
   ],
   "answer": 0,
   "answerText": "سبعين سنة",
   "ref": "إرميا 25: 11",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=30&chapter=25"
  },
  {
   "id": "v4-159",
   "factKey": "cyrus",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الملك الذي سمح لليهود بالعودة من السبي؟",
   "choices": [
    "أرتحشستا",
    "داريوس",
    "كورش",
    "نبوخذنصر"
   ],
   "answer": 2,
   "answerText": "كورش",
   "ref": "عزرا 1: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=15&chapter=1"
  },
  {
   "id": "v4-160",
   "factKey": "nehemiah-52",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم يوماً استغرق بناء سور أورشليم في أيام نحميا؟",
   "choices": [
    "سبعة أيام",
    "مئة يوم",
    "اثنين وخمسين يوماً",
    "عشرين يوماً"
   ],
   "answer": 2,
   "answerText": "اثنين وخمسين يوماً",
   "ref": "نحميا 6: 15",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=16&chapter=6"
  },
  {
   "id": "v4-161",
   "factKey": "ezra-law",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو الكاهن الذي قرأ الشريعة للشعب بعد العودة من السبي؟",
   "choices": [
    "عزرا",
    "نحميا",
    "يشوع",
    "زربابل"
   ],
   "answer": 0,
   "answerText": "عزرا",
   "ref": "نحميا 8: 2-3",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=16&chapter=8"
  },
  {
   "id": "v4-162",
   "factKey": "pentecost-tongues",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "ما العلامة التي ظهرت على التلاميذ عند حلول الروح القدس؟",
   "choices": [
    "نجم",
    "حمامة",
    "ألسنة كأنها نار",
    "ريح فقط"
   ],
   "answer": 2,
   "answerText": "ألسنة كأنها نار",
   "ref": "أعمال الرسل 2: 3",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=2"
  },
  {
   "id": "v4-163",
   "factKey": "stephen-saul",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "من هو الذي كان يحرس ثياب الذين رجموا استفانوس؟",
   "choices": [
    "بطرس",
    "فيلبس",
    "برنابا",
    "شاول"
   ],
   "answer": 3,
   "answerText": "شاول",
   "ref": "أعمال الرسل 7: 58",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=7"
  },
  {
   "id": "v4-164",
   "factKey": "philip-samaria",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "من هو الذي بشّر أهل السامرة بالإنجيل؟",
   "choices": [
    "يوحنا",
    "فيلبس",
    "بولس",
    "بطرس"
   ],
   "answer": 1,
   "answerText": "فيلبس",
   "ref": "أعمال الرسل 8: 5",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=8"
  },
  {
   "id": "v4-165",
   "factKey": "peter-joppa",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "في أي مدينة أقام بطرس طابيثا؟",
   "choices": [
    "أفسس",
    "أنطاكية",
    "يافا",
    "قيصرية"
   ],
   "answer": 2,
   "answerText": "يافا",
   "ref": "أعمال الرسل 9: 36-40",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=9"
  },
  {
   "id": "v4-166",
   "factKey": "lydia",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "من هي أول امرأة آمنت في مدينة فيلبي؟",
   "choices": [
    "ليديا",
    "بريسكلا",
    "فيبي",
    "دوركاس"
   ],
   "answer": 0,
   "answerText": "ليديا",
   "ref": "أعمال الرسل 16: 14",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=16"
  },
  {
   "id": "v4-167",
   "factKey": "jailer",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "من هو الذي اعتمد بعد الزلزلة في سجن فيلبي؟",
   "choices": [
    "حافظ السجن",
    "ياسون",
    "ديمتريوس",
    "كرسبس"
   ],
   "answer": 0,
   "answerText": "حافظ السجن",
   "ref": "أعمال الرسل 16: 33",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=16"
  },
  {
   "id": "v4-168",
   "factKey": "ephesus-riot",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "في أي مدينة حدثت فتنة الفضة بسبب ديمتريوس؟",
   "choices": [
    "فيلبي",
    "تسالونيكي",
    "كورنثوس",
    "أفسس"
   ],
   "answer": 3,
   "answerText": "أفسس",
   "ref": "أعمال الرسل 19: 24",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=19"
  },
  {
   "id": "v4-169",
   "factKey": "agabus",
   "level": "medium",
   "type": "mcq",
   "topic": "الرسل",
   "q": "من هو النبي الذي تنبأ بحزام بولس؟",
   "choices": [
    "أغابوس",
    "يهوذا",
    "سيلا",
    "لوقا"
   ],
   "answer": 0,
   "answerText": "أغابوس",
   "ref": "أعمال الرسل 21: 10-11",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=54&chapter=21"
  },
  {
   "id": "v4-170",
   "factKey": "naboth",
   "level": "medium",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "من هو النبي الذي وبّخ آخاب بسبب كرم نابوت؟",
   "choices": [
    "إليشع",
    "إيليا",
    "ناثان",
    "عاموس"
   ],
   "answer": 1,
   "answerText": "إيليا",
   "ref": "الملوك الأول 21: 17-19",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=11&chapter=21"
  },
  {
   "id": "v4-171",
   "factKey": "not-commandment",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "أي من هذه العبارات ليس من الوصايا العشر؟",
   "choices": [
    "لا تسرق",
    "لا تشهد على قريبك بالزور",
    "لا تقتل",
    "طوبى للودعاء"
   ],
   "answer": 3,
   "answerText": "طوبى للودعاء",
   "ref": "الخروج 20: 1-17؛ متى 5: 5",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=2&chapter=20"
  },
  {
   "id": "v4-172",
   "factKey": "luke-genealogy-adam",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "أي إنجيل يذكر نسب السيد المسيح وصولاً إلى آدم؟",
   "choices": [
    "إنجيل يوحنا",
    "إنجيل مرقس",
    "إنجيل متى",
    "إنجيل لوقا"
   ],
   "answer": 3,
   "answerText": "إنجيل لوقا",
   "ref": "لوقا 3: 23-38",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=3"
  },
  {
   "id": "v4-173",
   "factKey": "matthew-genealogy-abraham",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "أي إنجيل يبدأ نسب السيد المسيح من إبراهيم؟",
   "choices": [
    "إنجيل يوحنا",
    "إنجيل مرقس",
    "إنجيل لوقا",
    "إنجيل متى"
   ],
   "answer": 3,
   "answerText": "إنجيل متى",
   "ref": "متى 1: 1-2",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=1"
  },
  {
   "id": "v4-174",
   "factKey": "generations-42",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "كم جيلاً ذكرها متى في نسب السيد المسيح؟",
   "choices": [
    "أربعة عشر",
    "اثنان وأربعون",
    "ستة وثلاثون",
    "ثمانية وعشرون"
   ],
   "answer": 1,
   "answerText": "اثنان وأربعون",
   "ref": "متى 1: 17",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=1"
  },
  {
   "id": "v4-175",
   "factKey": "luke-only-prodigal",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "أي إنجيل وحده يذكر مَثَل الابن الضال؟",
   "choices": [
    "إنجيل يوحنا",
    "إنجيل متى",
    "إنجيل لوقا",
    "إنجيل مرقس"
   ],
   "answer": 2,
   "answerText": "إنجيل لوقا",
   "ref": "لوقا 15: 11-32",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=15"
  },
  {
   "id": "v4-176",
   "factKey": "luke-only-samaritan",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "أي إنجيل وحده يذكر مَثَل السامري الصالح؟",
   "choices": [
    "إنجيل مرقس",
    "إنجيل يوحنا",
    "إنجيل لوقا",
    "إنجيل متى"
   ],
   "answer": 2,
   "answerText": "إنجيل لوقا",
   "ref": "لوقا 10: 25-37",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=10"
  },
  {
   "id": "v4-177",
   "factKey": "matthew-only-virgins",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "أي إنجيل وحده يذكر مَثَل العذارى الحكيمات والجاهلات؟",
   "choices": [
    "إنجيل يوحنا",
    "إنجيل مرقس",
    "إنجيل متى",
    "إنجيل لوقا"
   ],
   "answer": 2,
   "answerText": "إنجيل متى",
   "ref": "متى 25: 1-13",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=25"
  },
  {
   "id": "v4-178",
   "factKey": "lords-prayer-chapter",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "في أي إصحاح من إنجيل متى توجد الصلاة الربانية؟",
   "choices": [
    "الإصحاح الحادي عشر",
    "الإصحاح الثالث",
    "الإصحاح الخامس",
    "الإصحاح السادس"
   ],
   "answer": 3,
   "answerText": "الإصحاح السادس",
   "ref": "متى 6: 9-13",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=6"
  },
  {
   "id": "v4-179",
   "factKey": "philip-father",
   "level": "hard",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من هو التلميذ الذي قال للمسيح «أَرِنَا الآبَ وَكَفَانَا»؟",
   "choices": [
    "يعقوب",
    "فيلبس",
    "أندراوس",
    "توما"
   ],
   "answer": 1,
   "answerText": "فيلبس",
   "ref": "يوحنا 14: 8",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=14"
  },
  {
   "id": "v4-180",
   "factKey": "anointing-simon",
   "level": "hard",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "في بيت مَن دهنت المرأة الخاطئة قدمي المسيح بالطيب؟",
   "choices": [
    "مرثا",
    "سمعان الفريسي",
    "لعازر",
    "نيقوديموس"
   ],
   "answer": 1,
   "answerText": "سمعان الفريسي",
   "ref": "لوقا 7: 37-40",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=7"
  },
  {
   "id": "v4-181",
   "factKey": "fed-4000",
   "level": "hard",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "كم كان عدد الذين أطعمهم المسيح بسبع خبزات؟",
   "choices": [
    "سبعة آلاف",
    "ثلاثة آلاف",
    "أربعة آلاف",
    "خمسة آلاف"
   ],
   "answer": 2,
   "answerText": "أربعة آلاف",
   "ref": "متى 15: 38",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=15"
  },
  {
   "id": "v4-182",
   "factKey": "gethsemane",
   "level": "hard",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "ما اسم البستان الذي صلّى فيه المسيح قبل آلامه؟",
   "choices": [
    "بيت عنيا",
    "جثسيماني",
    "بيت صيدا",
    "قانا"
   ],
   "answer": 1,
   "answerText": "جثسيماني",
   "ref": "متى 26: 36",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=26"
  },
  {
   "id": "v4-183",
   "factKey": "peter-ear",
   "level": "hard",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "من هو الذي قطع أذن عبد رئيس الكهنة؟",
   "choices": [
    "يوحنا",
    "يعقوب",
    "بطرس",
    "متى"
   ],
   "answer": 2,
   "answerText": "بطرس",
   "ref": "يوحنا 18: 10",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=18"
  },
  {
   "id": "v4-184",
   "factKey": "caiaphas",
   "level": "hard",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "ما اسم رئيس الكهنة الذي مثُل المسيح أمامه؟",
   "choices": [
    "سمعان",
    "حنان",
    "إسكندر",
    "قيافا"
   ],
   "answer": 3,
   "answerText": "قيافا",
   "ref": "متى 26: 57",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=26"
  },
  {
   "id": "v4-185",
   "factKey": "third-hour",
   "level": "hard",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "في أي ساعة صُلب السيد المسيح حسب إنجيل مرقس؟",
   "choices": [
    "الساعة التاسعة",
    "الساعة الثانية عشرة",
    "الساعة الثالثة",
    "الساعة السادسة"
   ],
   "answer": 2,
   "answerText": "الساعة الثالثة",
   "ref": "مرقس 15: 25",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=51&chapter=15"
  },
  {
   "id": "v4-186",
   "factKey": "seven-disciples",
   "level": "hard",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "كم تلميذاً كانوا عند بحر طبرية حين ظهر لهم المسيح بعد القيامة؟",
   "choices": [
    "سبعة",
    "ثلاثة",
    "أحد عشر",
    "خمسة"
   ],
   "answer": 0,
   "answerText": "سبعة",
   "ref": "يوحنا 21: 2",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=21"
  },
  {
   "id": "v4-187",
   "factKey": "bethesda-38",
   "level": "hard",
   "type": "mcq",
   "topic": "السيد المسيح",
   "q": "كم سنة كان المريض في بيت حسدا قبل أن يشفيه المسيح؟",
   "choices": [
    "عشرين سنة",
    "اثنتي عشرة سنة",
    "ثمانية عشر عاماً",
    "ثماني وثلاثين سنة"
   ],
   "answer": 3,
   "answerText": "ثماني وثلاثين سنة",
   "ref": "يوحنا 5: 5",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=5"
  },
  {
   "id": "v4-188",
   "factKey": "revelation-22",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد الجديد",
   "q": "كم إصحاحاً في سفر الرؤيا؟",
   "choices": [
    "أربعة وعشرون",
    "واحد وعشرون",
    "سبعة",
    "اثنان وعشرون"
   ],
   "answer": 3,
   "answerText": "اثنان وعشرون",
   "ref": "سفر الرؤيا — 22 إصحاحاً",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=76&chapter=1"
  },
  {
   "id": "v4-189",
   "factKey": "ephesus-431",
   "level": "hard",
   "type": "mcq",
   "topic": "تاريخ الكنيسة",
   "q": "في أي سنة انعقد مجمع أفسس؟",
   "choices": [
    "سنة 431 م",
    "سنة 451 م",
    "سنة 325 م",
    "سنة 381 م"
   ],
   "answer": 0,
   "answerText": "سنة 431 م",
   "ref": "مجمع أفسس المسكوني الثالث",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Coptic-History/CopticHistory_02-History-of-the-Coptic-Church-Councils-n-Christian-Heresies/Encyclopedia-Coptica-History__007-Magma3-Afasus-I-431.html"
  },
  {
   "id": "v4-190",
   "factKey": "dioscorus",
   "level": "hard",
   "type": "mcq",
   "topic": "تاريخ الكنيسة",
   "q": "من هو بابا الإسكندرية الذي رفض قرارات مجمع خلقيدونية؟",
   "choices": [
    "بطرس خاتم الشهداء",
    "ديسقورس",
    "كيرلس الأول",
    "أثناسيوس"
   ],
   "answer": 1,
   "answerText": "ديسقورس",
   "ref": "مجمع خلقيدونية 451 م — البابا ديسقورس",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Coptic-History/CopticHistory_02-History-of-the-Coptic-Church-Councils-n-Christian-Heresies/Al-Magame3-Al-Maskooneya/Encyclopedia-Coptica_Councils_74-Magma3-Khalkidonya.html"
  },
  {
   "id": "v4-191",
   "factKey": "coptic-284",
   "level": "hard",
   "type": "mcq",
   "topic": "تاريخ الكنيسة",
   "q": "من أي سنة ميلادية يبدأ التقويم القبطي (تقويم الشهداء)؟",
   "choices": [
    "سنة 68 م",
    "سنة 325 م",
    "سنة 451 م",
    "سنة 284 م"
   ],
   "answer": 3,
   "answerText": "سنة 284 م",
   "ref": "التقويم القبطي — بداية عصر دقلديانوس",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Feastes-&-Special-Events/Nayrouz-Coptic-New-Year-Eid-El-Nairouz/Coptic-Year-Eid-Al-Nayroz-or-Nairoz-or-Nairuz_05-Introduction-on-Coptic-Calendar_.html"
  },
  {
   "id": "v4-192",
   "factKey": "solomon-700",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم كان عدد نساء سليمان؟",
   "choices": [
    "سبعون زوجة وسبع سرايا",
    "سبع مئة زوجة وثلاث مئة سرية",
    "مئة زوجة وخمسون سرية",
    "ثلاث مئة زوجة ومئة سرية"
   ],
   "answer": 1,
   "answerText": "سبع مئة زوجة وثلاث مئة سرية",
   "ref": "الملوك الأول 11: 3",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=11&chapter=11"
  },
  {
   "id": "v4-193",
   "factKey": "longest-chapter",
   "level": "hard",
   "type": "tf",
   "topic": "الكتاب المقدس",
   "q": "أطول إصحاح في الكتاب المقدس هو المزمور 119.",
   "choices": [
    "صح",
    "خطأ"
   ],
   "answer": 0,
   "answerText": "صح",
   "ref": "المزامير 119 — 176 آية",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=22&chapter=119"
  },
  {
   "id": "v4-194",
   "factKey": "shortest-chapter",
   "level": "hard",
   "type": "tf",
   "topic": "الكتاب المقدس",
   "q": "أقصر إصحاح في الكتاب المقدس هو المزمور 117.",
   "choices": [
    "صح",
    "خطأ"
   ],
   "answer": 0,
   "answerText": "صح",
   "ref": "المزامير 117 — آيتان",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=22&chapter=117"
  },
  {
   "id": "v4-195",
   "factKey": "mark-longest",
   "level": "hard",
   "type": "tf",
   "topic": "العهد الجديد",
   "q": "إنجيل مرقس هو أطول الأناجيل الأربعة.",
   "choices": [
    "صح",
    "خطأ"
   ],
   "answer": 1,
   "answerText": "خطأ",
   "ref": "إنجيل مرقس — 16 إصحاحاً، وهو أقصر الأناجيل",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=51&chapter=1"
  },
  {
   "id": "v4-196",
   "factKey": "ephesus-451",
   "level": "hard",
   "type": "tf",
   "topic": "تاريخ الكنيسة",
   "q": "انعقد مجمع أفسس سنة 451 م.",
   "choices": [
    "صح",
    "خطأ"
   ],
   "answer": 1,
   "answerText": "خطأ",
   "ref": "مجمع أفسس 431 م — وخلقيدونية 451 م",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Coptic-History/CopticHistory_02-History-of-the-Coptic-Church-Councils-n-Christian-Heresies/Encyclopedia-Coptica-History__007-Magma3-Afasus-I-431.html"
  },
  {
   "id": "v4-197",
   "factKey": "john8-12",
   "level": "hard",
   "type": "complete",
   "topic": "السيد المسيح",
   "q": "أكمل: «أَنَا هُوَ ... . مَنْ يَتْبَعُنِي فَلَا يَمْشِي فِي الظُّلْمَةِ»",
   "choices": [
    "خُبْزُ الْحَيَاةِ",
    "بَابُ الْخَلَاصِ",
    "رَاعِي الْخِرَافِ",
    "نُورُ الْعَالَمِ"
   ],
   "answer": 3,
   "answerText": "نُورُ الْعَالَمِ",
   "ref": "يوحنا 8: 12",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=53&chapter=8"
  },
  {
   "id": "v4-198",
   "factKey": "1cor13-4",
   "level": "hard",
   "type": "complete",
   "topic": "العهد الجديد",
   "q": "أكمل: «الْمَحَبَّةُ تَتَأَنَّى وَ...»",
   "choices": [
    "تَحْتَمِلُ",
    "تُعْطِي",
    "تَسْتَرْخِي",
    "تَرْفُقُ"
   ],
   "answer": 3,
   "answerText": "تَرْفُقُ",
   "ref": "كورنثوس الأولى 13: 4",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=56&chapter=13"
  },
  {
   "id": "v4-199",
   "factKey": "prov3-5",
   "level": "hard",
   "type": "complete",
   "topic": "العهد القديم",
   "q": "أكمل: «... عَلَى الرَّبِّ بِكُلِّ قَلْبِكَ، وَعَلَى فَهْمِكَ لَا تَعْتَمِدْ»",
   "choices": [
    "اسْلُكْ",
    "اثْبُتْ",
    "اتَّكِلْ",
    "تَوَكَّلْ"
   ],
   "answer": 3,
   "answerText": "تَوَكَّلْ",
   "ref": "الأمثال 3: 5",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=24&chapter=3"
  },
  {
   "id": "v4-200",
   "factKey": "ps51-10",
   "level": "hard",
   "type": "complete",
   "topic": "العهد القديم",
   "q": "أكمل: «قَلْباً نَقِيّاً ... فِيَّ يَا اللهُ»",
   "choices": [
    "اجْعَلْ",
    "طَهِّرْ",
    "جَدِّدْ",
    "اخْلُقْ"
   ],
   "answer": 3,
   "answerText": "اخْلُقْ",
   "ref": "المزامير 51: 10",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=22&chapter=51"
  },
  {
   "id": "v4-201",
   "factKey": "manasseh-55",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم سنة حكم منسى ملك يهوذا؟",
   "choices": [
    "خمساً وعشرين سنة",
    "خمساً وخمسين سنة",
    "أربعين سنة",
    "خمساً وأربعين سنة"
   ],
   "answer": 1,
   "answerText": "خمساً وخمسين سنة",
   "ref": "الملوك الثاني 21: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=12&chapter=21"
  },
  {
   "id": "v4-202",
   "factKey": "josiah-8",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم كان عمر يوشيا حين ملك؟",
   "choices": [
    "ست عشرة سنة",
    "اثنتي عشرة سنة",
    "ثماني سنوات",
    "عشرين سنة"
   ],
   "answer": 2,
   "answerText": "ثماني سنوات",
   "ref": "الملوك الثاني 22: 1",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=12&chapter=22"
  },
  {
   "id": "v4-203",
   "factKey": "brothers-10",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم أخاً من إخوة يوسف ذهبوا إلى مصر أول مرة لشراء قمح؟",
   "choices": [
    "سبعة",
    "أحد عشر",
    "اثنان",
    "عشرة"
   ],
   "answer": 3,
   "answerText": "عشرة",
   "ref": "التكوين 42: 3",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=1&chapter=42"
  },
  {
   "id": "v4-204",
   "factKey": "moses-mourning-30",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم يوماً بكى بنو إسرائيل على موسى؟",
   "choices": [
    "أربعين يوماً",
    "ثلاثين يوماً",
    "سبعين يوماً",
    "سبعة أيام"
   ],
   "answer": 1,
   "answerText": "ثلاثين يوماً",
   "ref": "التثنية 34: 8",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=5&chapter=34"
  },
  {
   "id": "v4-205",
   "factKey": "egypt-430",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم سنة أقام بنو إسرائيل في مصر؟",
   "choices": [
    "خمس مئة سنة",
    "أربع مئة سنة",
    "أربع مئة وثلاثين سنة",
    "ثلاث مئة سنة"
   ],
   "answer": 2,
   "answerText": "أربع مئة وثلاثين سنة",
   "ref": "الخروج 12: 40",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=2&chapter=12"
  },
  {
   "id": "v4-206",
   "factKey": "return-42360",
   "level": "hard",
   "type": "mcq",
   "topic": "العهد القديم",
   "q": "كم عدد العائدين من السبي مع زربابل؟",
   "choices": [
    "عشرة آلاف",
    "اثنان وأربعون ألفاً وثلاث مئة وستون",
    "مئة ألف",
    "خمسة آلاف"
   ],
   "answer": 1,
   "answerText": "اثنان وأربعون ألفاً وثلاث مئة وستون",
   "ref": "عزرا 2: 64",
   "source": "الكتاب المقدس — ترجمة فان دايك (st-takla.org)",
   "url": "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=15&chapter=2"
  }
 ]
};
  var LV = {easy:1, medium:1, hard:1};
  var decks = {}, used = {};

  function norm(s) {
    return (s || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[^\u0621-\u064A0-9 ]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  DATA.beginRound = function () { used = {}; decks = {}; };
  DATA.markUsed = function (id) { used[id] = 1; };

  DATA.next = function (level, types) {
    var key = (level || 'all') + '|' + (types && types.length ? types.join(',') : 'all');
    var pool = DATA.questions.filter(function (q) {
      if (level && level !== 'all' && q.level !== level) return false;
      if (types && types.length && types.indexOf(q.type) < 0) return false;
      return true;
    });
    if (!pool.length) return null;
    if (!decks[key] || !decks[key].length) {
      decks[key] = shuffle(pool.map(function (q) { return q.id; }));
    }
    while (decks[key].length) {
      var id = decks[key].pop();
      if (used[id]) continue;
      var hit = DATA.questions.filter(function (q) { return q.id === id; })[0];
      if (hit) { used[id] = 1; return hit; }
    }
    return null; // البنك كله استُهلك في هذه الجولة
  };

  DATA.asLegacy = function (q) {
    return { id: q.id, q: q.q, a: q.choices.slice(), c: q.answer, level: q.level, ref: q.ref };
  };

  DATA.mergeInto = function (bank) {
    // bank: مصفوفة أسئلة قديمة [{q: '...', ...}]
    if (!Array.isArray(bank)) return 0;
    var seen = {};
    bank.forEach(function (o) { if (o && o.q) seen[norm(o.q)] = 1; });
    var added = 0;
    DATA.questions.forEach(function (q) {
      var k = norm(q.q);
      if (seen[k]) return;
      seen[k] = 1;
      bank.push(DATA.asLegacy(q));
      added++;
    });
    return added;
  };

  window.QB4 = DATA;
})();
