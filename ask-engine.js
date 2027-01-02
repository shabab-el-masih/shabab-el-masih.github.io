/* =====================================================================
   محرك «اسأل» — بحث عربي على مصادرنا، بدون نت وبدون أي مكتبة خارجية
   ask(question) -> {answer, sources[], confidence}
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AskEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------------- 1) تطبيع النص العربي ---------------- */
  var TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  function stripTashkeel(s) {
    return s.replace(TASHKEEL, '');
  }

  function normalize(s) {
    if (!s) return '';
    s = String(s);
    s = stripTashkeel(s);
    s = s.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627'); // آ أ إ ٱ -> ا
    s = s.replace(/\u0649/g, '\u064A');                       // ى -> ي
    s = s.replace(/\u0629/g, '\u0647');                       // ة -> ه
    s = s.replace(/\u0624/g, '\u0648');                       // ؤ -> و
    s = s.replace(/\u0626/g, '\u064A');                       // ئ -> ي
    s = s.replace(/[\u060C\u061B\u061F\u066B\u066C\u00AB\u00BB"'`ـ]/g, ' ');
    s = s.replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim().toLowerCase();
    return s;
  }

  /* ---------------- 2) كلمات وقف ---------------- */
  var STOP = {};
  ('من في على الى إلى عن مع ان أن إن او أو ثم لكن بل قد كان كانت يكون تكون هو هي هم هن انا أنا انت أنت احنا إحنا نحن ' +
   'ما ماذا لماذا كيف ايه إيه ليه ليش فين أين متى امتى كم كام هل لما كده كدا كذا دة ده دي دا اللي اللى الذي التي هذا هذه ذلك تلك ' +
   'كل بعض غير بس كمان ايضا أيضا يعني عشان علشان لان لأن لو اذا إذا حتى ولا و يا اي أي به بها بي ليه عليه عليها فيه فيها منه منها ' +
   'اللي هوه عايز عاوز نفس جدا قوي اوي اوى ممكن لازم ازاي ازاى إزاي يعني برضو كمان تاني تانى حاجه حاجة شويه شويه ليه لماذا حقيق حقيقيه حقيقي بجد اكيد اصلا اصلاً مش عارف اعرف معرفش بقى بقي كده دايما دايماً وقت لاقي مقدس اصغر كتير حبتين اصغر اكبر احسن اسوأ اجمل اصعب اسهل جديد قديم كبير صغير طويل قصير كتير قليل اتعامل تعامل بتعامل اتعلم ابدأ ابتدي احاول حاول اقدر اقدرش افهم فاهم احس حاسس بفكر افكر اقرا اقرأ اسمع اشوف اروح اجي اعمل اقول اتكلم اسال اسأل جاوب خد خلي سيب خرج دخل اجرب جرب محتاج محتاجة عايزة نفسي').split(/\s+/).forEach(function (w) {
    if (w) STOP[normalize(w)] = 1;
  });

  /* ---------------- 3) تجريد بسيط (جذور عربية) ---------------- */
  var PREFIX = ['وال', 'بال', 'كال', 'فال', 'لل', 'ال', 'و', 'ف', 'ب', 'ك', 'ل', 'س'];
  var SUFFIX = ['هما', 'كما', 'هما', 'هم', 'هن', 'كم', 'كن', 'نا', 'ها', 'ات', 'ون', 'ين', 'ان', 'يه', 'ية', 'ه', 'ي', 'ا', 'ت'];

  function stem(w) {
    if (w.length < 4) return w;
    for (var i = 0; i < PREFIX.length; i++) {
      var p = PREFIX[i];
      if (w.length - p.length >= 3 && w.indexOf(p) === 0) { w = w.slice(p.length); break; }
    }
    for (var j = 0; j < SUFFIX.length; j++) {
      var x = SUFFIX[j];
      if (w.length - x.length >= 3 && w.slice(-x.length) === x) { w = w.slice(0, -x.length); break; }
    }
    return w;
  }

  var CANON_CACHE = {};
  function canon(w) {
    if (!w) return '';
    var hit = CANON_CACHE[w];
    if (hit !== undefined) return hit;
    var out;
    if (WORD2CONCEPT[w]) out = WORD2CONCEPT[w];
    else {
      var st = stem(w);
      out = WORD2CONCEPT[st] || st;
    }
    CANON_CACHE[w] = out;
    return out;
  }

  function tokens(s) {
    var n = normalize(s), out = [], seen = {};
    var parts = n.split(' ');
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      if (!w || w.length < 2 || STOP[w]) continue;
      var st = canon(w);
      if (STOP[st]) continue;
      if (!seen[st]) { seen[st] = 1; out.push(st); }
    }
    return out;
  }

  /* كلمات السؤال + توسيع المفاهيم */
  function queryTokens(q) {
    var n = normalize(q), parts = n.split(' '), main = [], exp = [], seen = {}, seenE = {};
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      if (!w || w.length < 2 || STOP[w]) continue;
      var concept = WORD2CONCEPT[w] || WORD2CONCEPT[stem(w)];
      var tok = concept || stem(w);
      if (!tok || tok.length < 2 || STOP[tok]) continue;
      if (!seen[tok]) { seen[tok] = 1; main.push(tok); }
      if (concept && EXPAND[concept]) {
        EXPAND[concept].forEach(function (e) {
          var t = stem(normalize(e));
          if (t && t.length > 2 && !seen[t] && !seenE[t]) { seenE[t] = 1; exp.push(t); }
        });
      }
    }
    return { main: main, exp: exp };
  }


  /* ---------------- 3b) مفاهيم الشباب (توسيع البحث) ---------------- */
  var CONCEPTS = {
    'صلاه': ['اصلي','اصلى','نصلي','صليت','يصلي','يصلون','صلاتك','صلاتي','صلوات','صلاه','صلوا','نصلى','بتصلي','صلي'],
    'توبه': ['اتوب','توب','توبه','توبتي','ارجع','رجوع','نادم','ندم'],
    'نجاسه': ['نجس','نجسه','نجاسه','جنابه','طهاره','طاهر','اتطهر','اغتسال','دنس'],
    'معموديه': ['معموديه','تعميد','اتعمد','معمد','غطس'],
    'اعتراف': ['اعترف','اعترافي','اعتراف','ابونا','اعترافات'],
    'الم': ['الم','وجع','تعب','ضيق','ضيقات','تجربه','تجارب','مرض','مرضه','وجع','مصيبه','شدائد'],
    'خوف': ['خوف','خايف','قلق','رعب','توتر','اضطراب','خوفا'],
    'خطيه': ['خطيه','خطايا','غلط','غلطه','ذنب','اثم','معصيه','بغلط'],
    'مغفره': ['مغفره','غفران','غفر','مسامحه','سامح','سامحني','صفح'],
    'محبه': ['محبه','حب','بحب','حبك','محبتك','ود'],
    'صوم': ['صوم','صيام','صايم','يصوم','اصوم','بصوم'],
    'شهوه': ['شهوه','شهوات','اباحيه','عاده','عاديه','عفاف','عفه','زني','نجسه','جنس','جنسيه','جنسیه'],
    'ادمان': ['ادمان','مدمن','موبايل','نت','سوشيال','تيك','توك','فيسبوك','سجائر','تدخين','خمور','مخدرات'],
    'ياس': ['ياس','احباط','اكتئاب','زعل','مكتئب','وحده','وحيد','تعبان','ملل','زهق','ضياع'],
    'شكر': ['شكر','اشكر','نشكر','بشكر','شكرك','امتنان','شاكر','شكرا','نعمه','نعم'],
    'ايمان': ['ايمان','شك','شكوك','ثقه','يقين','تشكيك'],
    'رجاء': ['رجاء','امل','اتمني','رحمه','راحه'],
    'موت': ['موت','ميت','فقد','وفاه','رحيل','وداع','جنه','قيامه'],
    'زواج': ['زواج','جواز','اتجوز','خطوبه','شريك','شريكه','عريس','عروسه'],
    'خدمه': ['خدمه','خدام','خدمتي','افتقد','افتقاد','مسؤوليه','مسئوليه'],
    'كتاب': ['كتاب','انجيل','تفسير','قرايه','اقرا','الوحي','ايه','ايات','اصحاح'],
    'سلام': ['سلام','طمانينه','هدوء','راحه','قلق'],
    'غضب': ['غضب','عصبيه','اتعصب','زعلان','غضبان','ثوره'],
    'فلوس': ['فلوس','مال','طمع','رزق','قروض','غني','فقير','مصاري'],
    'شغل': ['شغل','كسب','بكسب','اكسب','مكسب','كسبان','راتب','مرتب','وظيفه','بطاله','اشتغل','بيشتغل','شغلانة','شغلانه','تعبت'],
    'صداقه': ['اصدقاء','صحاب','صاحب','صداقه','وحده','علاقات'],
    'اراده': ['مشيئه','قضاء','قدر','يسمح','بيسمح','عدل'],
    'خجل': ['خجل','خجول','احراج','ثقه','نفسي'],
    'تناول': ['تناول','التناول','قربان','افخارستيا','اسرار','جسد','دم'],
    'خدم': ['خدام','خدمه','افتقاد','مسؤوليه'],
    'تحرش': ['تحرش','بتحرش','اتحرش','تحرشت','مضايقه','تضايق','ايذاء','ياذي','عنف','ضرب']
  };
  var EXPAND = {
    'صلاه': ['صلاه','صلوا','طلب','اسال','ساله','صلوات','سجد','ركع'],
    'توبه': ['توبه','توبوا','ارجع','تغيير','نفس','رجع'],
    'نجاسه': ['نجس','طهاره','طاهر','جسد','نفس'],
    'معموديه': ['معموديه','تعميد','ماء','ميلاد'],
    'اعتراف': ['اعتراف','ابونا','كاهن','غفران'],
    'الم': ['ضيق','تجربه','مرض','حزن','شدائد','صبر','شفاء','تعزيه'],
    'خوف': ['خوف','قلق','سلام','اطمئنان','ثقه'],
    'خطيه': ['خطيه','خطايا','ذنب','اثم','توبه'],
    'مغفره': ['غفران','مغفره','مسامحه','رحمه','خطايا'],
    'محبه': ['محبه','حب','ود','اخوه'],
    'صوم': ['صوم','صيام','نسك','عباده'],
    'شهوه': ['شهوه','عفاف','طهاره','جسد','ادمان'],
    'ادمان': ['ادمان','عتق','حريه','موبايل','عاده'],
    'ياس': ['ياس','رجاء','امل','تعزيه','ضعف','حزن'],
    'شكر': ['شكر','حمد','نعمه','تقديم'],
    'ايمان': ['ايمان','شك','ثقه','يقين','تصديق'],
    'رجاء': ['رجاء','امل','رحمه','وعد'],
    'موت': ['موت','قيامه','جنه','رقد','وداع','تعزيه'],
    'زواج': ['زواج','زوجه','زوج','عائله','بيت'],
    'خدمه': ['خدمه','خدام','افتقاد','مسؤوليه','رعايه'],
    'تناول': ['تناول','جسد','دم','خبز','كاس','افخارستيا','اسرار'],
    'كتاب': ['كتاب','انجيل','كلام','وحي','قرايه','تعليم'],
    'سلام': ['سلام','طمانينه','هدوء','قلب'],
    'غضب': ['غضب','عصبيه','احتمال','وداعه','زعل'],
    'فلوس': ['مال','رزق','طمع','قناعه','عطاء'],
    'شغل': ['شغل','عمل','تعب','يد','اجر','رزق','كسب'],
    'صداقه': ['اصدقاء','صحبه','محبه','علاقه'],
    'اراده': ['مشيئه','حكمه','قضاء','تدبير','يسمح','تأديب','محبه'],
    'خجل': ['خجل','ثقه','نفس','شخصيه','اطمئنان']
  };
  var WORD2CONCEPT = {};
  (function () {
    for (var k in CONCEPTS) {
      WORD2CONCEPT[normalize(k)] = k;
      CONCEPTS[k].forEach(function (w) {
        var nf = normalize(w);
        WORD2CONCEPT[nf] = k;
        WORD2CONCEPT[stem(nf)] = k;          // نجاسه -> نجاس
      });
    }
  })();


  /* ---------------- 3c) مسارات مواضيع الشباب (مراجع متحقَّقة من نفس الداتا) ---------------- */
  var TOPICS = [
    { c: 'صلاه',  refs: ['MAT 6:6-13', 'LUK 11:1-4', 'PHP 4:6-7', '1TH 5:17'] },
    { c: 'توبه',  refs: ['LUK 15:7', '2CO 7:10', 'ACT 2:38'] },
    { c: 'نجاسه', refs: ['1CO 6:19-20', '1TH 4:3-7', 'MAT 5:8'] },
    { c: 'معموديه', refs: ['JHN 3:5', 'MAT 28:19', 'ACT 2:38'] },
    { c: 'اعتراف', refs: ['1JN 1:9', 'JAS 5:16', 'PSA 32:5'] },
    { c: 'الم',   refs: ['ROM 8:18', '2CO 4:17', 'JAS 1:2-4', 'HEB 12:11'] },
    { c: 'خوف',   refs: ['ISA 41:10', 'PHP 4:6-7', '1PE 5:7', 'JHN 14:27'] },
    { c: 'مغفره', refs: ['1JN 1:9', 'EPH 4:32', 'PSA 51:1-3'] },
    { c: 'شهوه',  refs: ['1CO 6:18', '1TH 4:3-7', 'MAT 5:28'] },
    { c: 'ادمان', refs: ['JHN 8:36', '1CO 10:13', 'ROM 6:14'] },
    { c: 'ياس',   refs: ['PSA 34:18', 'MAT 11:28', '2CO 4:17'] },
    { c: 'سلام',  refs: ['JHN 14:27', 'ISA 26:3', 'PHP 4:6-7'] },
    { c: 'غضب',   refs: ['EPH 4:26', 'PRO 15:1'] },
    { c: 'شكر',   refs: ['1TH 5:18', 'COL 3:17'] },
    { c: 'محبه',  refs: ['1CO 13:4-7'] },
    { c: 'كتاب',  refs: ['PSA 119:105', '2TI 3:16', 'JOS 1:8'] },
    { c: 'ايمان', refs: ['MRK 9:24', 'HEB 11:1'] },
    { c: 'موت',   refs: ['1TH 4:13-14', 'REV 21:4'] },
    { c: 'فلوس',  refs: ['1TI 6:10', 'MAT 6:24-33'] },
    { c: 'زواج',  refs: ['PRO 18:22', 'EPH 5:25-33'] },
    { c: 'اراده', refs: ['ROM 8:28', 'JAS 1:2-4'] },
    { c: 'صوم',   refs: ['MAT 6:16-18'] },
    { c: 'خدمه',  refs: ['MAT 25:40'] },
    { c: 'شغل',   refs: ['2TH 3:10', 'EPH 4:28', 'COL 3:23', '1TH 4:11-12', 'PSA 128:2', 'PRO 12:11'] },
    { c: 'تناول', refs: ['1CO 11:23-29', 'JHN 6:53-56'] }
  ];


  /* كلمات عامة: لوحدها مش دليل إن الآية على الموضوع */
  var GENERIC = {};
  ('بنات بنت بنتين ولد اولاد صبي صبيه ست ستات امراه راجل رجاله ناس اهل بيت زوجه زوج ام اب امك ابوك ابن ابنه اخ اخت قريب جار طفل اطفال نفس نفسي حاجه حاجة موضوع شويه حياه دنيا').split(' ')
    .forEach(function (w) { if (w) GENERIC[normalize(w)] = 1; });


  /* ---------------- 3d) إجابات المواضيع (كلامنا إحنا، والآيات من المصادر) ----------------
     say: فقرة قصيرة بكلامنا، بلا لوم ولا تخويف.
     refs: آيات لازم تكون على الموضوع فعلاً (بتتحقق من الداتا وقت البناء).
     close: سطر أخير يوجّه للاعتراف أو للخادم.
     clarify: لما السؤال يبقى كلمة واحدة مبهمة، نسأله يقصد إيه. */
  var ANSWERS = {
    'تحرش': {
      say: 'التحرش مش هزار، ومش من حقك تضايق بنت أو تلمسها من غير رضاها. ولو حصل منك، متكملش.',
      refs: ['1TH 4:6', 'MAT 7:12'],
      close: 'ولو الموضوع ده تقيل عليك، قوله لخادمك في الاعتراف، وهو هيمشي معاك من غير لوم.'
    },
    'شغل': {
      clarify: 'تقصد إيه بالظبط؟ كسب من شغلك وتعبك، ولا الكسب بمعنى الطمع في الفلوس؟',
      say: 'لو قصدك تكسب من شغلك، فده طبيعي ومطلوب، والكتاب بيشجّع التعب.',
      refs: ['2TH 3:10', 'PSA 128:2'],
      close: 'ولو حسّيت إن الفلوس بقت هي الهم الأول، ده اللي يستاهل تتكلم فيه مع خادمك.'
    },
    'شهوه': {
      say: 'اللي بتحسه حاجة طبيعية فيك، ومش عيب إنك تحس. الصعب إنك تختار تعمل إيه.',
      refs: ['1CO 6:19-20', '1TH 4:3-5'],
      close: 'ولو الموضوع شاغل بالك، قوله لخادمك. الكلام عنه بيريّح أكتر من الكتمان.'
    },
    'خوف': {
      say: 'الخوف من المستقبل مش ضعف، ده حاجة بتحصل لكل واحد فينا.',
      refs: ['ISA 41:10', 'PHP 4:6-7'],
      close: 'ولو الخوف بقى بيمنعك تعمل حاجة، اتكلم مع خادمك.'
    },
    'صلاه': {
      say: 'مفيش طريقة واحدة للصلاة. ابدأ بكلمتين من قلبك، وبعدها صلّي الأبانا.',
      refs: ['MAT 6:6-9'],
      close: 'ولو مش عارف تبدأ، خد صلاة واحدة من تاب «صلوات» وصلّيها.'
    },
    'توبه': {
      say: 'التوبة مش وش وحش ولا محكمة، هي إنك ترجع تاني.',
      refs: ['LUK 15:7', '2CO 7:10'],
      close: 'وأسهل طريق للرجوع: الاعتراف.'
    },
    'الم': {
      say: 'سؤال الألم سؤال كبير، ومفيش جواب سريع يريّح. اللي الكتاب بيقوله إن ربنا مش سايبك فيه لوحدك.',
      refs: ['ROM 8:18', '2CO 4:17'],
      close: 'ولو الألم تقيل عليك دلوقتي، متشيلهوش لوحدك. قوله لخادمك.'
    },
    'مغفره': {
      say: 'المغفرة مش نسيان اللي حصل، هي إنك تسيب الحمل وتكمل.',
      refs: ['EPH 4:32', '1JN 1:9'],
      close: 'ولو اللي جرحك قريب منك، الاعتراف بيساعدك تمشي في الطريق ده.'
    },
    'ياس': {
      say: 'لما تحس إن مفيش أمل، ده مش ضعف فيك ولا نهاية الحكاية.',
      refs: ['PSA 34:18', 'MAT 11:28'],
      close: 'اتكلم مع حد قريب منك، وخادمك كمان. متسيبش اللي جواك لوحدك.'
    },
    'اعتراف': {
      say: 'الاعتراف مش مكان بيحاسبوك فيه، ده مكان بتاخد فيه راحة.',
      refs: ['1JN 1:9', 'JAS 5:16'],
      close: 'اختار أب اعتراف ترتاح له، وقوله اللي مضايقك.'
    }
  };


  /* ---------------- 3e) فلتر الشتايم والسب ----------------
     بيشتغل على «هيكل» الكلمة (skeleton) مش على النص الخام:
     بيشيل النقط والشرطات والنجوم والمسافات جوه الكلمة، والتشكيل والتطويل،
     وبيحوّل الأرقام اللي بتستخدم كحروف (3=ع 7=ح 5=خ 2=ء 6=ط 9=ص 4=غ)،
     وبيوحّد (أإآ←ا، ة←ه، ى←ي، ؤ←و، ئ←ي)، وبيجمّع الحروف المكررة،
     وبيشيل حروف العلة من اللاتيني (kos omak / koss omak / koz omak).
     مش بيخزّن النص ومش بيرجّعه. */
  var BLOCKED = 'الكلام ده مش مكانه هنا. اسألني أي حاجة تانية وأنا معاك.';

  function insultSkeleton(q) {
    var t = String(q || '').toLowerCase();
    t = t.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '');
    var dm = { '3': 'ع', '7': 'ح', '5': 'خ', '2': 'ء', '6': 'ط', '9': 'ص', '4': 'غ', '8': 'ق' };
    t = t.replace(/[0-9\u0660-\u0669]/g, function (d) {
      var n = d.charCodeAt(0);
      if (n >= 0x0660 && n <= 0x0669) d = String(n - 0x0660);
      return dm[d] || '';
    });
    t = t.replace(/[\u0622\u0623\u0625\u0671]/g, 'ا').replace(/\u0649/g, 'ي')
         .replace(/\u0629/g, 'ه').replace(/\u0624/g, 'و').replace(/\u0626/g, 'ي');
    var latRaw = (t.match(/[a-z]+/g) || []).join('');
    var arFull = t.replace(/[^\u0621-\u064A]/g, '').replace(/(.)\1+/g, '$1');
    var arSkel = arFull.replace(/[اويء]/g, '');
    var latVow = latRaw.replace(/[aeiouy]/g, '').replace(/(.)\1+/g, '$1');
    return { arFull: arFull, arSkel: arSkel, latRaw: latRaw, latVow: latVow };
  }

  // على الهيكل العربي (بعد شيل حروف العلة)
  var INSULT_AR_SKEL = [/كسمك/, /شرمط/, /عرص/, /خول/, /طيز/, /متنك/, /قحبه/, /نكح/, /شرمو/, /زنبور/];
  // على الهيكل العربي الكامل (حروف العلة موجودة)
  var INSULT_AR_FULL = [/كسمك/, /كسامك/, /كسام/, /شرموط/, /شرموطه/, /متناك/, /نايك/, /لبوه/, /قحبه/,
    /ابن(ال)?كلب/, /ابن(ال)?حرام/, /ابن(ال)?شرموط/, /بنت(ال)?كلب/, /ولد(ال)?كلب/,
    /(يا|انت|انتي|انتم)(ال)?(كلب|حمار|حيوان|خنزير)/, /(كلب|حمار|خنزير)[^]{0,2}(امك|ابوك)/, /يلعن/, /لعنه/, /لعنك/];
  // على اللاتيني (بعد شيل حروف العلة)
  var INSULT_LAT = [/ksmk/, /ksmk$/, /shrmt/, /khwl/, /mtnk/, /nyk/, /qhb/, /ars\b/, /zby/, /tzb/];

  // سب الدين
  var INSULT_RELIGION = /(ربنا|يسوع|المسيح|الدين|الكنيسه|الكتاب|مريم|العدرا)[^]{0,8}(وسخ|حقير|ا?هبل|زباله|كذاب|مضحك|خرا)/;

  // كلمات بتتقفل لما تيجي كلمة كاملة بس (عشان «الخولاجي» و«كسرة» يعدّوا)
  var INSULT_WORD_SKEL = ['كس','كسمك','كسم','خول','خولات','طيز','طيزك','زب','زبي','عرص','عرصه','لبوه','قحبه','شرموط','شرموطه','متناك'];

  /* ---- سب شخصي (مش شتيمة خارجة): لازم نفرّق بين «انت غبي» و«أنا فاشل» ---- */
  // كلمات قوية: بتتقفل حتى لو لوحدها
  var INSULT_STRONG = ['كلب', 'كلبه', 'جحش', 'بهيم', 'بهيمه', 'حمار', 'حماره', 'خنزير', 'خنزيره', 'بلطجي', 'معتوه', 'معتوهه', 'متخلف', 'متخلفه'];
  // كلمات محتاجة مخاطَب (انت/يا/هو/هي...)
  var INSULT_SOFT = ['غبي', 'غبيه', 'غباء', 'اهبل', 'هبل', 'هبله', 'مجنون', 'مجنونه', 'فاشل', 'فاشله', 'تافه', 'تافهه',
    'حقير', 'حقيره', 'وسخ', 'وسخه', 'قذر', 'قذره', 'ناقص', 'ناقصه', 'خايب', 'خايبه', 'زباله', 'حثاله'];
  // سب الأهل
  var INSULT_FAMILY = [/(ابن|بنت|ولد)(ال)?(كلب|حرام|جزمه|قذر|وسخ)/, /(امك|ابوك|اهلك|عيلتك|ابوكي|امك)[^]{0,6}(كلب|وسخ|حقير|قذر|جحش|حمار|زباله|عره)/];

  var SELF_MARK = /(^| )(انا|اني|اني|نفسي|حاسس|حاسه|بشوف نفسي|بقيت|بقت|عليا|عني|فيا|مش عارف ليه|بفكر)( |$)/;
  var TARGET_MARK = /(^| )(انت|انتي|انتو|انتم|يا|هو|هي|ده|دي|دا|فلان|فلانه|صاحبك|صاحبك|جوزك|مراتك|ابنك|بنتك|اخوك|اختك|ابوك|امك|مدرس|مدرسك|الشيخ)( |$)/;

  function wordsOf(q) { return normalize(q).replace(/[^\u0621-\u064Aa-zA-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().split(' '); }

  function isPersonalInsult(q) {
    var n = normalize(q), w = wordsOf(q), i, j;
    // سؤال عن معنى الكلمة مش سب
    if (/(يعني ايه|ايه معني|معني كلمه|معني كلمة|بتقول ايه عن)/.test(n)) return false;
    for (i = 0; i < INSULT_FAMILY.length; i++) if (INSULT_FAMILY[i].test(n)) return true;
    for (i = 0; i < w.length; i++) {
      var cur = w[i];
      var base = cur.replace(/(ين|ون|ات|ه|اء)$/, '');
      var strong = INSULT_STRONG.indexOf(cur) >= 0 || INSULT_STRONG.indexOf(base) >= 0;
      var soft = INSULT_SOFT.indexOf(cur) >= 0 || INSULT_SOFT.indexOf(base) >= 0;
      // السؤال كله كلمة سب واحدة = سب
      if (soft && w.length === 1) return true;
      if (!strong && !soft) continue;
      // شوف اللي قبله بـ ٣ كلمات: مخاطَب ولا نفس؟
      var win = w.slice(Math.max(0, i - 3), i).join(' ');
      var self = SELF_MARK.test(' ' + win + ' ');
      var targ = TARGET_MARK.test(' ' + win + ' ');
      if (self && !targ) continue;          // «أنا فاشل» = اعتراف، مش سب
      if (targ) return true;                // «انت غبي» / «يا كلب» = سب
      if (strong) return true;              // كلمة قوية لوحدها = سب
    }
    return false;
  }

  var DISTRESS = [
    /بكره\s*نفسي/, /كاره\s*نفسي/, /مش\s*طايق\s*نفسي/, /عايز\s*اموت/, /عاوز\s*اموت/, /مش\s*عايز\s*عيش/,
    /هقتل\s*نفسي/, /اذي\s*نفسي/, /أذي\s*نفسي/, /بجرح\s*نفسي/, /مش\s*لاقي\s*سبب\s*اعيش/, /زهقت\s*من\s*الحياه/,
    /مفيش\s*امل/, /مش\s*شايف\s*امل/
  ];
  function isDistress(q) {
    var n = normalize(q);
    for (var i = 0; i < DISTRESS.length; i++) if (DISTRESS[i].test(n)) return true;
    return false;
  }

  function isInsult(q) {
    if (isPersonalInsult(q)) return true;
    var sk = insultSkeleton(q);
    var i;
    for (i = 0; i < INSULT_AR_SKEL.length; i++) if (INSULT_AR_SKEL[i].test(sk.arSkel)) return true;
    for (i = 0; i < INSULT_AR_FULL.length; i++) if (INSULT_AR_FULL[i].test(sk.arFull)) return true;
    for (i = 0; i < INSULT_LAT.length; i++) if (INSULT_LAT[i].test(sk.latVow)) return true;
    if (sk.latRaw.indexOf('kos') >= 0 && (sk.latRaw.indexOf('mk') >= 0 || sk.latRaw.indexOf('omak') >= 0)) return true;
    if (INSULT_RELIGION.test(sk.arFull)) return true;
    // كلمات كاملة بس (مش جوه كسرة / الخولاجي)
    var words = normalize(q).split(' ');
    for (i = 0; i < words.length; i++) {
      if (!words[i]) continue;
      var w = insultSkeleton(words[i]).arFull;
      if (INSULT_WORD_SKEL.indexOf(w) >= 0) return true;
    }
    return false;
  }

  /* ---------------- 4) فهرس وترتيب ---------------- */
  function Engine() {
    this.passages = [];   // {src, title, ref, text, norm, toks}
    this.df = {};
    this.N = 0;
    this.avgLen = 1;
  }

  Engine.prototype.add = function (p) {
    p.norm = normalize(p.text);
    p.toks = tokens(p.text + ' ' + (p.title || '') + ' ' + (p.ref || ''));
    if (!p.toks.length) return;
    p.len = p.toks.length;
    p.tf = {};
    for (var i = 0; i < p.toks.length; i++) {
      var t = p.toks[i];
      p.tf[t] = (p.tf[t] || 0) + 1;
      if (!this.df[t]) this.df[t] = 0;
    }
    // df counted per passage (unique terms)
    for (var k in p.tf) this.df[k]++;
    this.passages.push(p);
    this.N++;
  };

  Engine.prototype.finish = function () {
    var tot = 0;
    for (var i = 0; i < this.passages.length; i++) tot += this.passages[i].len;
    this.avgLen = this.passages.length ? tot / this.passages.length : 1;
    this.idf = {};
    for (var t in this.df) this.idf[t] = Math.log(1 + (this.N - this.df[t] + 0.5) / (this.df[t] + 0.5));
  };

  Engine.prototype.search = function (question, limit) {
    var Q = queryTokens(question);
    if (!Q.main.length && !Q.exp.length) return [];
    var qnorm = normalize(question);
    var hits = [], k1 = 1.2, b = 0.75, self = this;
    function bm25(p, t) {
      var tf = p.tf[t];
      if (!tf) return 0;
      var idf = self.idf[t] || 0;
      return idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (p.len / self.avgLen)));
    }
    for (var i = 0; i < this.passages.length; i++) {
      var p = this.passages[i], sMain = 0, sExp = 0, matched = 0, matchedExp = 0, j;
      for (j = 0; j < Q.main.length; j++) { var v = bm25(p, Q.main[j]); if (v) { sMain += v; matched++; } }
      for (j = 0; j < Q.exp.length; j++) { var v2 = bm25(p, Q.exp[j]); if (v2) { sExp += v2; matchedExp++; } }
      if (!matched && matchedExp < 2) continue;
      // لازم تطابق كلمة ليها معنى في السؤال، مش كلمة عامة (بنات/ولد/ناس...)
      var strong = 0;
      for (var gi = 0; gi < Q.main.length; gi++) {
        var gt = Q.main[gi];
        if (p.tf[gt] && !GENERIC[gt]) strong++;
      }
      if (!strong) continue;
      var coverage = 0;
      if (Q.main.length) {
        var totW = 0, gotW = 0;
        for (var z = 0; z < Q.main.length; z++) {
          var w = self.idf[Q.main[z]] || 1;
          totW += w;
          if (p.tf[Q.main[z]]) gotW += w;
        }
        coverage = totW ? gotW / totW : 0;
      }
      var score = sMain + 0.55 * sExp;
      score *= (0.35 + 0.65 * coverage);                  // لازم يغطي كلام السؤال
      if (p.norm.indexOf(qnorm) >= 0) score *= 1.6;       // تطابق العبارة
      if (matched === Q.main.length && Q.main.length > 1) score *= 1.15;
      if (p.src === 'khoulagy' || p.src === 'agpeya') score *= 0.8;
      var unknown = 0;
      for (var u = 0; u < Q.main.length; u++) if (!self.df[Q.main[u]]) unknown++;
      hits.push({ p: p, score: score, matched: matched, coverage: coverage, unknown: unknown, _df: self.df, _N: self.N });
    }
    hits.sort(function (a, b2) { return b2.score - a.score; });
    // مسار الموضوع: لو السؤال عن موضوع معروف، نبدأ بالآيات المرجعية بتاعته
    if (hits.length) {
      var bestScore = hits[0].score, byPassage = {}, changed = false;
      hits.forEach(function (h) { byPassage[h.p.__id = h.p.__id || (h.p.ref + '#' + (h.p.verse || 0))] = h; });
      // الموضوع لازم يكون هو أهم كلمة في السؤال، مش كلمة عابرة جوه سؤال تاني
      var maxIdf = 0;
      Q.main.forEach(function (t) { maxIdf = Math.max(maxIdf, self.idf[t] || 0); });
      Q.main.forEach(function (tok) {
        if ((self.idf[tok] || 0) < maxIdf * 0.6) return;   // كلمة عابرة مش موضوع السؤال
        var list = self.topicRefs && self.topicRefs[tok];
        if (!list) return;
        list.forEach(function (p, idx) {
          var want = bestScore * (1.02 - idx * 0.0005);
          var key = p.__id = p.__id || (p.ref + '#' + (p.verse || 0));
          var hit = byPassage[key];
          if (hit) {
            if (want > hit.score) { hit.score = want; hit.anchor = true; changed = true; }
            else hit.anchor = true;
          } else {
            var nh = { p: p, score: want, matched: Q.main.length, coverage: 1, anchor: true };
            byPassage[key] = nh; hits.push(nh); changed = true;
          }
        });
      });
      if (changed) hits.sort(function (a, b2) { return b2.score - a.score; });
    }
    return hits.slice(0, limit || 8);
  };

  /* ---------------- 5) بيانات المصادر ---------------- */
  var BOOK_SHORT = {};
  function shortenBook(name) {
    var n = stripTashkeel(name || '').replace(/^اَل|^ال/, '').replace(/[َُِّْ]/g, '').trim();
    return n;
  }

  function buildEngine(data) {
    var E = new Engine();
    var bible = data.bible || [];
    var byCode = {}, verseMap = {};
    for (var i = 0; i < bible.length; i++) {
      var bk = bible[i];
      byCode[bk.c] = bk;
      BOOK_SHORT[bk.c] = shortenBook(bk.n);
      for (var c = 0; c < bk.ch.length; c++) {
        for (var v = 0; v < bk.ch[c].length; v++) {
          var vp = { src: 'bible', book: bk.c, bookName: BOOK_SHORT[bk.c], chapter: c + 1, verse: v + 1,
                  title: BOOK_SHORT[bk.c] + ' ' + (c + 1) + ':' + (v + 1), ref: BOOK_SHORT[bk.c] + ' ' + (c + 1) + ':' + (v + 1),
                  text: bk.ch[c][v] };
          E.add(vp);
          verseMap[bk.c + '|' + (c + 1) + '|' + (v + 1)] = vp;
        }
      }
    }
    (data.synax || []).forEach(function (s) {
      E.add({ src: 'synax', title: s.t, ref: 'السنكسار — ' + s.d + ' ' + s.m, text: s.t + '\n' + s.x });
    });
    (data.agpeya || []).forEach(function (a) {
      E.add({ src: 'agpeya', title: (a.s || a.h), ref: 'الأجبية — ' + a.h + (a.s ? ' — ' + a.s : ''), text: a.x });
    });
    (data.khoulagy || []).forEach(function (k) {
      E.add({ src: 'khoulagy', title: k.s, ref: 'الخولاجي — ' + k.s, text: k.x });
    });
    (data.app || []).forEach(function (a) {
      if (a.k === 'book') return;                      // صفحات كتب تعليمية مش إجابات
      var label = { prayer: 'صلوات البرنامج', saying: 'أقوال وآباء', meal: 'وجبة النهارده', story: 'قصص', book: 'كتب', hymn: 'ألحان' }[a.k] || 'البرنامج';
      E.add({ src: 'app', kind: a.k, title: label, ref: label + (a.r ? ' — ' + a.r : ''), text: a.x });
    });
    (data.journey || []).forEach(function (j) {
      E.add({ src: 'journey', title: j.j + ' — ' + (j.t || ''), ref: j.j + ' — خطوة ' + j.n, text: j.x });
    });
    (data.extra || []).forEach(function (x) {
      E.add({ src: x.src || 'extra', title: x.title, ref: x.ref, text: x.text, url: x.url });
    });
    E.finish();
    E.byCode = byCode;
    E.appIndex = [];
    (data.app || []).forEach(function (a) {
      if (a.k !== 'saying' && a.k !== 'meal') return;
      var text = (a.x || '').replace(/\s+/g, ' ').trim();
      if (text.length < 25) return;
      var tk = tokens(text);
      if (!tk.length) return;
      var tf = {};
      tk.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      E.appIndex.push({ tf: tf, len: tk.length, head: normalize(text).slice(0, 30), text: text, ref: (a.k === 'meal' ? 'وجبة النهارده' : 'أقوال وآباء') + (a.r ? ' — ' + a.r : '') });
    });
    E.verseMap = verseMap;
    // ربط مسارات المواضيع بآيات موجودة فعلاً في نفس الداتا
    E.topicRefs = {};
    TOPICS.forEach(function (t) {
      var list = [];
      t.refs.forEach(function (r) {
        var parts = r.split(' ');
        var code = parts[0], span = parts[1] || '';
        var ch = parseInt(span.split(':')[0], 10);
        var vr = span.split(':')[1] || '';
        var v1 = parseInt(vr.split('-')[0], 10);
        var v2 = parseInt(vr.split('-')[1] || vr.split('-')[0], 10);
        for (var v = v1; v <= v2; v++) {
          var pv = verseMap[code + '|' + ch + '|' + v];
          if (pv) list.push(pv);
        }
      });
      if (list.length) E.topicRefs[t.c] = list;
    });
    return E;
  }

  /* ---------------- 6) صياغة الإجابة ---------------- */
  var NOT_FOUND = 'مش لاقي ده في المصادر — سيبها سؤال لخادم أو للاجتماع.';
  var NO_VERSE = 'مفيش عندي نص في المصادر على الموضوع ده، ومش هألّف لك إجابة. سيبها سؤال لخادم أو للاجتماع.';
  var SAFETY = 'كلامك مهم، ومتسيبش اللي جواك لوحدك. اتكلم مع خادمك أو حد كبير قريب منك النهاردة. ولو في خطر على نفسك، اطلب مساعدة على طول.';
  var ASK_BACK = 'مش فهمت قصدك. اكتب سؤالك بطريقتك وأنا أدور لك في المصادر.';
  var NEAR = 'مفيش نص مباشر على السؤال ده في المصادر. أقرب اللي عندنا:';
  var POINTER = 'ولو الموضوع محتاج كلام أعمق، خادمك في الاعتراف موجود.';
  var FOOTER = 'الإجابة من مصادر البرنامج نفسه (الكتاب المقدس والسنكسار والأقوال) — نصوص منقولة، مش مولّدة.';

  /* ---------------- مواضيع حسّاسة: قوايم مسموحة + قايمة ممنوعة ---------------- */
  // كل موضوع: نية (regex على السؤال المنظّم) + كلام إنساني + مراجع مسموحة بس
  var SENSITIVE = [
    { key: 'أذى-نفس',
      re: /(اذي نفسي|أذي نفسي|هأذي نفسي|عايز اموت|عاوز اموت|بفكر في الموت|مش عايز اعيش|انهي حياتي|انتحار)/,
      say: 'اللي قلته مهم جدًا، ومينفعش تعديه لوحدك. حياتك غالية، وربنا معاك في وسط الوجع ده.',
      close: 'اتكلم مع خادمك أو حد كبير قريب منك النهاردة. ولو في خطر على نفسك دلوقتي، اطلب مساعدة على طول ومتسيبش نفسك لوحدك.',
      refs: ['PSA 34:18', 'ISA 43:1', 'PSA 139:14', 'PSA 9:9'] },
    { key: 'فقد',
      re: /(مات|ماتت|وفاة|توفى|توفيت|ميت|فقيد|جنازه|جنازة|دفن|فقدت|خسرت|رحل|راح مني|مش قادر اكمل)/,
      say: 'خسارة حد عزيز من أصعب الحاجات اللي بنعدي بيها، وحزنك طبيعي ومش ضعف. الكلام اللي عندنا في المصادر بيقول إن ربنا قريب من اللي قلبه مكسور، وإن اللي بنحبه مش مقطوع عن رعايته.',
      close: 'متسيبش نفسك لوحدك في الأيام دي. اتكلم مع خادمك، وده هيفرق.',
      refs: ['PSA 34:18', 'PSA 147:3', 'MAT 5:4', 'JHN 14:1', 'JHN 14:27', 'REV 21:4', '1TH 4:13'] },
    { key: 'مرض',
      re: /(مريض|مرض|تعبان|وجع|(^| )الم( |$)|(^| )ألم( |$)|عمليه|مستشفي|مستشفى|شفا|شفاء|ورم|سرطان|خايف يموت)/,
      say: 'المرض بيكسر الواحد، ومش مطلوب منك تبقى قوي طول الوقت. في المصادر عندنا إن ربنا بيعضد اللي على فراش ضعفه، وإن الصلاة بتطلب شفا وراحة.',
      close: 'كلم خادمك ومتنساش الدكاترة — الاتنين مع بعض.',
      refs: ['PSA 41:3', 'PSA 6:2', 'JAS 5:15', 'PSA 103:3'] },
    { key: 'ذنب',
      re: /(ذنب|ذنوب|غلطت|خطيه|خطية|خطايا|ندمان|خايف من ربنا|مش هيتغفر|اعترف)/,
      say: 'الإحساس بالذنب مش عدوك — هو اللي بيوديك للاعتراف. واللي عندنا في المصادر إن ربنا أمين وعادل يغفر، وبيبعد خطايانا عننا.',
      close: 'الاعتراف عند خادمك هو المكان اللي بيتحل فيه ده.',
      refs: ['PSA 51:1', '1JN 1:9', 'MIC 7:18', 'PSA 103:12', 'ROM 8:1'] },
    { key: 'أسرة',
      re: /(بيتي|البيت|ابويا|ابي|امي|والدي|والدتي|اهلي|جواز|طلاق|خناق|خلافات|مشاكل في البيت|اخويا|اختي)/,
      say: 'المشاكل جوه البيت بتوجع أكتر من أي حاجة، لأنها من أقرب الناس. المصادر بتعلمنا نتحمل بعض ونسامح، وإن ربنا بيضم اللي اتساب.',
      close: 'لو الموضوع كبير، خادمك يقدر يساعدك تمشي فيه خطوة خطوة.',
      refs: ['PSA 27:10', 'COL 3:13', 'EPH 4:32', 'ROM 12:18'] },
    { key: 'شك',
      re: /(بشك|شك في|شكوك|مش حاسس بربنا|مش حاسس باله|بعيد عن ربنا|ايماني ضعيف|مش مصدق)/,
      say: 'الشك مش نهاية الإيمان، أحيانًا هو بدايته. في المصادر واحد قال «أؤمن يا سيد فأعن عدم إيماني»، وربنا ما رفضوش.',
      close: 'اتكلم مع خادمك عن اللي جواك، ده هيساعد.',
      refs: ['MRK 9:24', 'JHN 20:27', 'PSA 73:26', 'JHN 6:37'] },
    { key: 'فشل',
      re: /(فاشل|مش عارف اتقدم|تعبت من المحاوله|مفيش فايده مني|مفيش مني فايده|مش لاقي فايده|مفيش حد بيفهمني|مفيش حد فاهمني|مقصر|مش قد المسؤوليه|حاسس اني مفيش|تايه|مش عارف اعمل ايه)/,
      say: 'إحساسك إنك فاشل مش هو الحقيقة عنك. في ناس كتير قعدوا في المكان ده، وربنا مبيبدأش مع الناس من مكان الكمال — بيبدأ معاهم من مكان التعب. السقوط مش نهاية الحكاية، والقيام بيبدأ بخطوة صغيرة واحدة.',
      close: 'ابدأ بحاجة صغيرة النهاردة، واتكلم مع خادمك — مش لازم تمشي في ده لوحدك.',
      refs: ['MAT 11:28', 'PSA 37:24', 'PRO 24:16', 'PHP 4:13', '2CO 12:9', 'ISA 43:1', 'PSA 40:1'] },
    { key: 'يأس',
      re: /(مكتئب|اكتئاب|يأس|يائس|محبط|حزين|زعلان|ضايق|مخنوق|دنيا سوده|مفيش فايده|لوحدي|وحيد|تعبان نفسيا|مقارنه|بقارن نفسي|نفسي ابقي زي|غيري احسن مني|مفيش صحاب|محدش بيحبني)/,
      say: 'اللي جواك تقيل، وإنك تقوله حاجة كويسة. مقارنة نفسك بغيرك بتخليك تشوف نقصك بس، والوحدة بتكبّر الحكاية في دماغك. ربنا مبيتخلىش عن اللي نفسه منحنية، وبيسمع الصرخة من كل شدة.',
      close: 'لو الحالة تقيلة، متستناش — اتكلم مع خادم أو حد مختص. ده مش ضعف.',
      refs: ['PSA 42:5', 'PSA 34:17', 'PSA 9:9', 'ISA 41:10', '2CO 4:8'] },
    { key: 'مسامحة',
      re: /(اسامح|أسامح|مسامحه|مسامحة|سامح|سامحني|جرحني|ظلمني|خاني|كرهت حد)/,
      say: 'المسامحة مش معناها إن اللي حصل كان عادي، ولا إنك تنسى. معناها إنك متسيبش الجرح يحكم حياتك. المصادر بتقول سامحوا زي ما المسيح سامحكم.',
      close: 'ولو الجرح كبير، خادمك يساعدك تمشي في ده خطوة خطوة.',
      refs: ['EPH 4:32', 'COL 3:13', 'MAT 18:21', 'ROM 12:18', '1PE 3:9'] }
  ];

  // مقاطع ممنوعة تمامًا في المواضيع الحسّاسة (موت، لعن، دينونة، عنف)
  var BLOCK_TEXT = /(مَاتَ|مَاتَتْ|مَاتُوا|فَمَاتَ|مَوْتِ|مَوْتُ|الْمَوْتَى|قَتَلَ|قَتْلَ|يُقْتَلُ|لَعَنَ|لَعْنَةَ|اللَّعْنَةَ|دَيْنُونَةِ|الْجَحِيمَ|جَهَنَّمَ|سُيُوف|الضَّرْبَ|يُضْرَبُ|دَمُهُ|يُذْبَحُ|ذَبَحَ)/;

  function sensitiveIntent(question) {
    var n = normalize(question);
    for (var i = 0; i < SENSITIVE.length; i++) if (SENSITIVE[i].re.test(n)) return SENSITIVE[i];
    return null;
  }

  function sensitiveAnswer(E, S) {
    var lines = [S.say], srcs = [];
    (S.refs || []).forEach(function (r) {
      var vl = verseLine(resolveRef(E, r));
      if (!vl) return;
      if (BLOCK_TEXT.test(vl.text)) return;               // قايمة ممنوعة: مبيظهرش أبدًا
      lines.push(vl.line);
      srcs.push({ title: 'الكتاب المقدس', ref: vl.ref, text: vl.text });
    });
    // مفيش آية من القايمة المسموحة => كلام إنساني + تحويل، من غير أي آية
    lines.push(S.close);
    return { answer: lines.join('\n'), sources: srcs, confidence: 0.9, sensitive: S.key };
  }

  var OPENERS = {
    hi: ['أيوه، ده موجود في المصادر:', 'شوف ده، ده اللي عندنا في المصادر:', 'لقيتلك ده:'],
    mid: ['أقرب حاجة عندنا للموضوع ده:', 'ده أقرب اللي في المصادر:']
  };

  function pick(arr, seed) { return arr[seed % arr.length]; }

  function cleanVerse(t) { return stripTashkeel(t).replace(/\s+/g, ' ').trim(); }

  function resolveRef(E, ref) {
    // 'MAT 6:6-9' -> مقاطع من نفس الداتا
    var parts = String(ref).split(' '), code = parts[0], span = parts[1] || '';
    var ch = parseInt(span.split(':')[0], 10), vr = span.split(':')[1] || '';
    var v1 = parseInt(vr.split('-')[0], 10), v2 = parseInt(vr.split('-')[1] || vr.split('-')[0], 10);
    var out = [];
    for (var v = v1; v <= v2; v++) {
      var pv = E.verseMap[code + '|' + ch + '|' + v];
      if (pv) out.push(pv);
    }
    return out;
  }

  function verseLine(list) {
    if (!list.length) return null;
    var b0 = list[0], text = list.map(function (p) { return cleanVerse(p.text); }).join(' ');
    var nums = list.map(function (p) { return p.verse; });
    var vmin = nums[0], vmax = nums[nums.length - 1];
    var contiguous = (vmax - vmin + 1) === nums.length;
    var ref = b0.bookName + ' ' + b0.chapter + ':' + (nums.length === 1 ? vmin : (contiguous ? vmin + '-' + vmax : nums.join('، ')));
    return { line: '«' + text + '» — ' + ref, ref: ref, text: text };
  }

  function appTie(E, concept) {
    // أقرب حاجة في محتوى البرنامج (أقوال/وجبة النهارده) على نفس الموضوع
    if (!E.appIndex || !E.appIndex.length) return null;
    var best = null;
    for (var i = 0; i < E.appIndex.length; i++) {
      var it = E.appIndex[i];
      if (!it.tf[concept]) continue;
      if (it.head.indexOf(concept) < 0) continue;      // لازم يكون هو موضوع القول مش كلمة عابرة
      if (!best || it.len < best.len) best = it;
    }
    if (!best) return null;
    var t = best.text.replace(/\s+/g, ' ').trim();
    if (t.length > 180) t = t.slice(0, 180).replace(/\s\S*$/, '') + '…';
    return 'وفي البرنامج كمان: «' + t + '» — ' + best.ref;
  }

  function compose(hits, question, E) {
    var Qt = queryTokens(question);

    // ٠) موضوع حسّاس: آيات من القايمة المسموحة بس، ومفيش آية لو مفيش حاجة مناسبة
    var Sens = sensitiveIntent(question);
    if (Sens) return sensitiveAnswer(E, Sens);
    if (!Qt.main.length) return { answer: ASK_BACK, sources: [], confidence: 0 };

    // ١) كلمة واحدة مبهمة => نسأله يقصد إيه بدل ما نفترض المعنى الأقسى
    if (Qt.main.length === 1 && ANSWERS[Qt.main[0]] && ANSWERS[Qt.main[0]].clarify) {
      return { answer: ANSWERS[Qt.main[0]].clarify, sources: [], confidence: 0.5, clarify: true };
    }

    // ٢) موضوع معروف: كلامنا + آيات على الموضوع + ربط بالبرنامج
    // بيشتغل بس لو الموضوع ده هو أهم كلمة في السؤال، مش كلمة عابرة جوه سؤال تاني
    var qTop = Qt.main[0];
    Qt.main.forEach(function (t) { if ((E.idf[t] || 0) > (E.idf[qTop] || 0)) qTop = t; });
    for (var ci = 0; ci < Qt.main.length; ci++) {
      if (Qt.main[ci] !== qTop) continue;
      var fr = ANSWERS[Qt.main[ci]];
      if (!fr) continue;
      var lines2 = [fr.say], srcs = [];
      (fr.refs || []).forEach(function (r) {
        var vl = verseLine(resolveRef(E, r));
        if (vl) { lines2.push(vl.line); srcs.push({ title: 'الكتاب المقدس', ref: vl.ref, text: vl.text }); }
      });
      var tie = appTie(E, Qt.main[ci]);
      if (tie) lines2.push(tie);
      if (fr.close) lines2.push(fr.close);
      return { answer: lines2.join('\n'), sources: srcs, confidence: 0.9 };
    }

    if (!hits.length) return { answer: NOT_FOUND, sources: [], confidence: 0 };
    var best = hits[0];
    var conf = Math.max(0, Math.min(1, best.coverage * 0.7 + Math.min(1, best.score / 16) * 0.3));
    var THRESH = 0.42;
    if (best.coverage < 0.35) return { answer: NOT_FOUND, sources: [], confidence: Math.round(conf * 100) / 100 };
    if (best.unknown > 0) return { answer: NO_VERSE, sources: [], confidence: Math.round(conf * 100) / 100 };
    // لو السؤال فيه كلمة محددة (نادرة) والإجابة مش فيها، يبقى مش بنجاوب عليه
    var Qc = queryTokens(question), rare = 0, rareMiss = 0;
    for (var qi = 0; qi < Qc.main.length; qi++) {
      var tk = Qc.main[qi], dfv = best._df ? best._df[tk] : 0;
      if (dfv && dfv < 0.01 * (best._N || 1)) {
        rare++;
        if (!best.p.tf[tk]) rareMiss++;
      }
    }
    if (rare && rareMiss) return { answer: NO_VERSE, sources: [], confidence: Math.round(conf * 100) / 100 };
    if (conf < THRESH) return { answer: NOT_FOUND, sources: [], confidence: Math.round(conf * 100) / 100 };

    var nearMode = conf < 0.7;
    // النفي بيقلب المعنى: لو السؤال فيه (مش/لا/غير/بدون) والإجابة لأ، مش إجابة مباشرة
    var qNeg = /(^| )(مش|مو|لا|غير|بدون|مفيش|مب)( |$)/.test(normalize(question));
    var pNeg = /(^| )(مش|مو|لا|غير|بدون|مفيش|مب)( |$)/.test(best.p.norm);
    if (qNeg && !pNeg) nearMode = true;                          // مفيش نص مباشر: نقولها بصراحة
    var opener = nearMode ? NEAR : pick(OPENERS.hi, question.length);
    var lines = [], sources = [], used = {};

    // آيات متجاورة من نفس الإصحاح تتجمع مع بعض
    var top = hits.slice(0, 6).filter(function (h) { return h.score >= best.score * 0.45; });
    var verses = top.filter(function (h) { return h.p.src === 'bible'; });

    if (verses.length >= 1 && (verses[0].score >= best.score * 0.9)) {
      var groups = {};
      verses.slice(0, 4).forEach(function (h) {
        var key = h.p.book + '|' + h.p.chapter;
        (groups[key] = groups[key] || []).push(h);
      });
      var keys = Object.keys(groups).slice(0, 2);
      keys.forEach(function (key) {
        var arr = groups[key].sort(function (a, b) { return a.p.verse - b.p.verse; });
        var b0 = arr[0].p;
        var vnums = arr.map(function (h) { return h.p.verse; });
        var vmin = vnums[0], vmax = vnums[vnums.length - 1];
        var text = arr.map(function (h) { return cleanVerse(h.p.text); }).join(' ');
        var contiguous = (vmax - vmin + 1) === vnums.length;
        var ref = b0.bookName + ' ' + b0.chapter + ':' + (vnums.length === 1 ? vmin : (contiguous ? vmin + '-' + vmax : vnums.join('، ')));
        lines.push('«' + text + '» — ' + ref);
        sources.push({ title: 'الكتاب المقدس', ref: ref, text: text, url: 'https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=' + (bibleIndex(b0.book)) + '&chapter=' + b0.chapter });
      });
    }

    // باقي المصادر (أقوال، سنكسار، أجبية، صلوات، ...)
    var others = top.filter(function (h) {
      if (h.p.src === 'khoulagy') return false;
      if (h.p.src === 'bible' && lines.length) return false;
      var t = (h.p.text || '').replace(/\s+/g, ' ').trim();
      return t.length >= 70;                       // مش بنقتبس سطر ناقص ملهوش معنى
    });
    var otherCount = 0;
    others.forEach(function (h) {
      if (otherCount >= 2) return;
      var p = h.p;
      if (used[p.ref]) return;
      used[p.ref] = 1;
      otherCount++;
      var snippet = p.text.replace(/\s+/g, ' ').trim();
      if (snippet.length > 300) snippet = snippet.slice(0, 300).replace(/\s\S*$/, '') + '…';
      if (p.src === 'app' || p.src === 'extra') {
        lines.push('«' + snippet + '»' + (p.ref ? ' — ' + p.ref : ''));
      } else {
        lines.push('«' + snippet + '» — ' + p.ref);
      }
      sources.push({ title: p.title || p.src, ref: p.ref, text: snippet, url: p.url });
    });

    // شيل التكرار
    var seenLine = {}, uniq = [];
    lines.forEach(function (l) {
      var k = normalize(l).slice(0, 70);
      if (seenLine[k]) return;
      seenLine[k] = 1; uniq.push(l);
    });
    lines = uniq.slice(0, 3);

    if (!lines.length) return { answer: NOT_FOUND, sources: [], confidence: Math.round(conf * 100) / 100 };

    // في وضع «أقرب حاجة» بنكتفي بمصدرين، وبنقفل بسطر توجيه
    if (nearMode) {
      lines = lines.slice(0, 2);
      lines.push(POINTER);
    }
    var answer = opener + '\n' + lines.join('\n');
    return { answer: answer, sources: sources, confidence: Math.round(conf * 100) / 100 };
  }

  var BIBLE_ORDER = ['GEN','EXO','LEV','NUM','DEU','JOS','JDG','RUT','1SA','2SA','1KI','2KI','1CH','2CH','EZR','NEH','EST','JOB','PSA','PRO','ECC','SNG','ISA','JER','LAM','EZK','DAN','HOS','JOL','AMO','OBA','JON','MIC','NAM','HAB','ZEP','HAG','ZEC','MAL','MAT','MRK','LUK','JHN','ACT','ROM','1CO','2CO','GAL','EPH','PHP','COL','1TH','2TH','1TI','2TI','TIT','PHM','HEB','JAS','1PE','2PE','1JN','2JN','3JN','JUD','REV','TOB','JDT','ESG','WIS','SIR','BAR','DAG','PS2','1MA','2MA'];
  function bibleIndex(code) { var i = BIBLE_ORDER.indexOf(code); return i < 0 ? 1 : i + 1; }

  /* ---------------- 7) الصوت (بنت، وإلا نص) ---------------- */
  var FEMALE = /(female|woman|hoda|huda|salma|laila|layla|zari|zira|sana|sanaa|maryam|mariam|amani|iman|hala|rana|dalia|nour|zainab|hagar|هدى|هند|سلمى|ليلى|مريم|أماني|اماني|حنان|رانيا|داليا|نور|زينب|هاجر|فاطمة|فاطمه|عائشة|لينا|شيماء|منى)/i;

  function pickArabicFemaleVoice() {
    if (typeof speechSynthesis === 'undefined') return null;
    var vs = speechSynthesis.getVoices() || [];
    var ar = vs.filter(function (v) { return /^ar/i.test(v.lang || '') || /arabic|عربي/i.test(v.name || ''); });
    var fem = ar.filter(function (v) { return FEMALE.test(v.name || ''); });
    return fem[0] || null;
  }

  function speak(text, onState) {
    // ترجع false لو مفيش صوت عربي نسائي على الجهاز => يفضل النص
    if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
      if (onState) onState(false, 'no-tts'); return false;
    }
    var v = pickArabicFemaleVoice();
    if (!v) { if (onState) onState(false, 'no-arabic-female-voice'); return false; }
    try {
      var u = new SpeechSynthesisUtterance(String(text).replace(/[«»—]/g, ' '));
      u.voice = v; u.lang = v.lang || 'ar-EG'; u.rate = 1; u.pitch = 1;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
      if (onState) onState(true, 'speaking'); return true;
    } catch (e) { if (onState) onState(false, 'tts-error'); return false; }
  }

  function voicesReady(cb, timeoutMs) {
    if (typeof speechSynthesis === 'undefined') { cb(false); return; }
    var done = false;
    function fire() { if (!done) { done = true; cb(!!pickArabicFemaleVoice()); } }
    if ((speechSynthesis.getVoices() || []).length) { fire(); return; }
    speechSynthesis.onvoiceschanged = fire;
    setTimeout(fire, timeoutMs || 1200);
  }

  /* ---------------- 8) الواجهة ---------------- */
  function create(data) {
    var E = buildEngine(data);
    return {
      ask: function (question) {
        // الشتيمة بتتقفل قبل أي بحث، والنص مش بيتمسك ولا بيترجع
        if (isInsult(question)) return { answer: BLOCKED, sources: [], confidence: 0, blocked: true };
        // الموضوع الحسّاس بياخد الأولوية على خط الطوارئ العام (إلا أذى النفس: الطوارئ أهم)
        var Sens0 = sensitiveIntent(question);
        if (Sens0 && Sens0.key !== 'أذى-نفس') return sensitiveAnswer(E, Sens0);
        if (isDistress(question)) {
          var lines3 = [SAFETY], srcs3 = [];
          ['PSA 34:18', 'MAT 11:28', 'PSA 139:14'].forEach(function (r) {
            var vl = verseLine(resolveRef(E, r));
            if (vl) { lines3.push(vl.line); srcs3.push({ title: 'الكتاب المقدس', ref: vl.ref, text: vl.text }); }
          });
          lines3.push(POINTER);
          return { answer: lines3.join('\n'), sources: srcs3, confidence: 0.9, safety: true };
        }
        return compose(E.search(question, 12), question || '', E);
      },
      search: function (question, n) { return E.search(question, n || 8).map(function (h) { return { score: Math.round(h.score * 100) / 100, ref: h.p.ref, text: h.p.text }; }); },
      speak: speak,
      voicesReady: voicesReady,
      stats: function () { return { passages: E.N, terms: Object.keys(E.df).length, avgLen: Math.round(E.avgLen) }; },
      NOT_FOUND: NOT_FOUND,
      isDistress: isDistress, sensitiveIntent: sensitiveIntent,
      BLOCKED: BLOCKED,
      isInsult: isInsult,
      NO_VERSE: NO_VERSE,
      ASK_BACK: ASK_BACK,
      FOOTER: FOOTER,
      _engine: E
    };
  }

  return { create: create, normalize: normalize, tokens: tokens, speak: speak, voicesReady: voicesReady, isInsult: isInsult, isDistress: isDistress, BLOCKED: BLOCKED, NOT_FOUND: NOT_FOUND, NO_VERSE: NO_VERSE, ASK_BACK: ASK_BACK, FOOTER: FOOTER };
});
