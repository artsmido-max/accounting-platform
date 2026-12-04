/* =========================================================================
   nb.js — لوحة المفاهيم بأسلوب "نوت بوك" (NotebookLM-style)
   - أيقونات دائرية مسطّحة، لوحات بحواف مستديرة وعناوين متدرجة
   - سلسلة الأسئلة الثلاثة، دائرة مقسومة (استحقاق/نقدي)، خط زمني
   - متاحة لدروس محددة (حاليًا 1.1) وبتترسم بـ SVG/CSS جوه المنصة
   ========================================================================= */
(function () {
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var P = {
    book: '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h8M8 11h6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 6.5a3 3 0 0 1 0 5.8"/><path d="M18 20c0-2.2-.8-4-2-5.2"/>',
    scale: '<path d="M12 3v18"/><path d="M6 21h12"/><path d="M4 8h16"/><path d="M7 8l-3 6h6z"/><path d="M17 8l-3 6h6z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
    anchor: '<circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M4 13h3M17 13h3"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
    coins: '<ellipse cx="9" cy="7" rx="5" ry="2.5"/><path d="M4 7v5c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V7"/><ellipse cx="16" cy="14" rx="5" ry="2.5"/><path d="M11 14v5c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5v-5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chart: '<path d="M4 20V6"/><path d="M4 20h16"/><path d="M8 20v-6M13 20v-9M18 20v-4"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.2" fill="currentColor"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5V16h8v-2.5A6 6 0 0 0 12 3z"/>',
    arrow: '<path d="M19 12H5"/><path d="M12 5l-7 7 7 7"/>'
  };
  function svg(n, s) {
    return '<svg width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || P.book) + '</svg>';
  }
  function chip(icon, tone, size) {
    var sz = size || 'md';
    return '<span class="nb-ic nb-ic-' + tone + ' nb-ic-' + sz + '">' + svg(icon, sz === 'lg' ? 22 : 18) + '</span>';
  }
  /* عنوان من 3 كلمات كحد أقصى */
  function short3(t) {
    var w = String(t == null ? '' : t).replace(/[،.:؛]/g, ' ').trim().split(/\s+/).filter(Boolean);
    return w.slice(0, 3).join(' ');
  }

  /* ---------------- اللوحة الكاملة للدرس 1.1 ---------------- */
  function board11(l) {
    var questions = [
      { ic: 'coins', tone: 'blue', t: 'ماذا تملك؟', s: 'الأصول' },
      { ic: 'doc', tone: 'teal', t: 'ماذا عليها؟', s: 'الالتزامات' },
      { ic: 'chart', tone: 'gold', t: 'هل ربحت؟', s: 'النتيجة' }
    ];
    var parties = [
      { ic: 'users', tone: 'blue', t: 'المالك والمديرون' },
      { ic: 'coins', tone: 'teal', t: 'العاملون' },
      { ic: 'wallet', tone: 'gold', t: 'البنوك والمقرضون' },
      { ic: 'scale', tone: 'blue', t: 'الحكومة' },
      { ic: 'target', tone: 'teal', t: 'العملاء' }
    ];
    var principles = [
      { ic: 'anchor', tone: 'blue', t: 'الثبات في المعاملة' },
      { ic: 'gear', tone: 'gold', t: 'المقابلة' },
      { ic: 'lock', tone: 'teal', t: 'الحيطة والحذر' }
    ];

    var qHtml = questions.map(function (q, i) {
      return (i ? '<span class="nb-conn"></span>' : '') +
        '<div class="nb-q"><span class="nb-q-ic nb-ic-' + q.tone + '">' + svg(q.ic, 20) + '</span>' +
        '<b>' + esc(q.t) + '</b><span class="nb-q-s">' + esc(q.s) + '</span></div>';
    }).join('');

    var pHtml = parties.map(function (p, i) {
      return (i ? '<span class="nb-conn"></span>' : '') +
        '<div class="nb-party"><span class="nb-ic nb-ic-' + p.tone + ' nb-ic-sm">' + svg(p.ic, 15) + '</span>' +
        '<span>' + esc(p.t) + '</span></div>';
    }).join('');

    var prHtml = principles.map(function (p) {
      return '<div class="nb-pr"><span class="nb-ic nb-ic-' + p.tone + ' nb-ic-lg">' + svg(p.ic, 22) + '</span>' +
        '<b>' + esc(p.t) + '</b></div>';
    }).join('');

    return '' +
      '<div class="nb-board">' +
        '<div class="nb-title">' + esc(l.title) + '</div>' +
        '<div class="nb-sub-title">مدخل إلى المحاسبة: المبادئ والأسس المالية · درس ' + esc(l.code) + ' · ' + esc(l.pages || '') + '</div>' +
        '<div class="nb-grid">' +

          /* لوحة 1 */
          '<section class="nb-panel">' +
            '<header class="nb-head nb-head-blue"><span class="nb-head-ic">' + svg('book', 17) + '</span>' +
              '<span>مفهوم المحاسبة والأطراف المستفيدة</span></header>' +
            '<div class="nb-body">' +
              '<div class="nb-def">' +
                '<div class="nb-def-row">' +
                  '<span class="nb-ic nb-ic-teal nb-ic-lg">' + svg('doc', 22) + '</span>' +
                  '<div><b>تسجيل وتلخيص</b><span>عملية تسجيل المعاملات وتلخيصها في تقارير</span></div>' +
                '</div>' +
                '<div class="nb-def-row">' +
                  '<span class="nb-ic nb-ic-gold nb-ic-lg">' + svg('list', 22) + '</span>' +
                  '<div><b>تحويل إلى تقارير</b><span>تجميع الأرقام في قوائم تفهمها الأطراف</span></div>' +
                '</div>' +
              '</div>' +
              '<div class="nb-label">إجابة عن 3 أسئلة رئيسة</div>' +
              '<div class="nb-chain">' + qHtml + '</div>' +
              '<div class="nb-label">الأطراف المستفيدة</div>' +
              '<div class="nb-parties">' + pHtml + '</div>' +
            '</div>' +
          '</section>' +

          /* لوحة 2 */
          '<section class="nb-panel">' +
            '<header class="nb-head nb-head-gold"><span class="nb-head-ic">' + svg('scale', 17) + '</span>' +
              '<span>المبادئ والأسس المحاسبية</span></header>' +
            '<div class="nb-body">' +
              '<div class="nb-label">مبادئ العدالة والمقارنة</div>' +
              '<div class="nb-principles">' + prHtml + '</div>' +
              '<div class="nb-label">الاستحقاق مقابل الأساس النقدي</div>' +
              '<div class="nb-split">' +
                '<svg class="nb-split-svg" viewBox="0 0 120 120" aria-hidden="true">' +
                  '<defs><linearGradient id="nbG1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f766e"/><stop offset="1" stop-color="#115e59"/></linearGradient>' +
                  '<linearGradient id="nbG2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2872a"/><stop offset="1" stop-color="#a5761b"/></linearGradient></defs>' +
                  '<path d="M60 8a52 52 0 0 1 0 104z" fill="url(#nbG1)"/>' +
                  '<path d="M60 8a52 52 0 0 0 0 104z" fill="url(#nbG2)"/>' +
                  '<circle cx="60" cy="60" r="52" fill="none" stroke="#fff" stroke-width="3"/>' +
                  '<circle cx="60" cy="60" r="26" fill="#fff"/>' +
                  '<text x="60" y="57" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">أساس</text>' +
                  '<text x="60" y="71" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">القياس</text>' +
                '</svg>' +
                '<div class="nb-split-legs">' +
                  '<div class="nb-leg nb-leg-teal"><span class="nb-ic nb-ic-teal nb-ic-sm">' + svg('doc', 15) + '</span>' +
                    '<div><b>أساس الاستحقاق</b><span>يسجل العملية عند حدوثها</span></div></div>' +
                  '<div class="nb-leg nb-leg-gold"><span class="nb-ic nb-ic-gold nb-ic-sm">' + svg('wallet', 15) + '</span>' +
                    '<div><b>الأساس النقدي</b><span>يسجل عند قبض النقد</span></div></div>' +
                '</div>' +
              '</div>' +
              '<div class="nb-example">' +
                '<div class="nb-ex-h">مثال الكتاب: بيع بضاعة في ديسمبر وتحصيل النقد في يناير</div>' +
                '<div class="nb-time">' +
                  '<div class="nb-time-row nb-time-teal"><span class="nb-dot"></span><b>ديسمبر</b><span>تسجيل البيع (استحقاق)</span></div>' +
                  '<div class="nb-time-row nb-time-gold"><span class="nb-dot"></span><b>يناير</b><span>تسجيل الإيراد (نقدي)</span></div>' +
                '</div>' +
                '<div class="nb-ex-note">نفس العملية: بالاستحقاق الإيراد في ديسمبر، وبالأساس النقدي في يناير — وده الفرق بين الأساسين.</div>' +
              '</div>' +
            '</div>' +
          '</section>' +

        '</div>' +
        '<div class="nb-foot">لوحة متولدة من محتوى الدرس · بتتبدّل من أزرار شكل المخطط فوق</div>' +
      '</div>';
  }

  /* =========================================================================
     مولّد اللوحة لأي درس: كل كلامه مقصوص من محتوى الدرس نفسه (تعريفات، نقاط،
     جدول، كروت الإنفوجرافيك، أسئلة الكويز) — مفيش معلومة مؤلَّفة.
     الدروس اللي محتواها قليل بتطلع لوحة مبسطة: لوحة واحدة، من غير سلسلة أسئلة
     ولا خط زمني، بدل ما نلفّق محتوى.
     ========================================================================= */
  var LABELS = {
    concept: 'المفاهيم الأساسية',
    apply: 'التطبيق والخطوات',
    steps: 'الخطوات والتطبيق',
    questions: 'أسئلة سريعة',
    terms: 'المصطلحات',
    time: 'التسلسل الزمني'
  };

  /* قصّ من أول النص عند حد كلمة — الناتج دايمًا جزء من النص الأصلي */
  function cut(s, max) {
    var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    var piece = t.slice(0, max);
    var sp = piece.lastIndexOf(' ');
    if (sp > max * 0.55) piece = piece.slice(0, sp);
    return piece.replace(/[،.:؛,\-]+$/, '') + '…';
  }
  /* أول 3 كلمات كعنوان */
  function head3(s) {
    var w = String(s == null ? '' : s).replace(/\s+/g, ' ').trim().split(' ');
    return w.slice(0, 3).join(' ').replace(/[،.:؛,]+$/, '');
  }
  /* أول جملة/شق من النص */
  function firstClause(s) {
    var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    var m = t.split(/(?<=[.:؟!،])\s/)[0];
    return (m || t).replace(/[،:]+$/, '');
  }
  var ICON_RULES = [
    [/أصل|أصول|موارد|معدات|مخزون/, 'coins'],
    [/خصم|خصوم|التزام|دائن|مدين/, 'scale'],
    [/ربح|خسارة|نتيجة|أداء|هامش/, 'chart'],
    [/نقد|نقدية|بنك|مقبوض|مدفوع|صندوق/, 'wallet'],
    [/قيد|دفتر|يومية|تسجيل|سجل|حساب/, 'doc'],
    [/تاريخ|شهر|فترة|سنة|آخر|بداية/, 'calendar'],
    [/قانون|مبدأ|ثبات|حيطة|قاعدة/, 'lock'],
    [/هدف|قرار|تقييم|تحليل/, 'target'],
    [/مالك|مدير|عامل|طرف|عميل|مستفيد/, 'users'],
    [/خطوة|ترتيب|إجراء|طريقة/, 'list']
  ];
  function iconFor(txt) {
    var t = String(txt || '');
    for (var i = 0; i < ICON_RULES.length; i++) if (ICON_RULES[i][0].test(t)) return ICON_RULES[i][1];
    return 'book';
  }
  var TONES = ['teal', 'gold', 'blue'];

  function lessonSource(l) {
    var C = (l && l.content) || {};
    var out = [];
    (C.blocks || []).forEach(function (b) {
      if (typeof b.x === 'string') out.push(b.x);
      else if (Array.isArray(b.x)) b.x.forEach(function (r) { out.push(Array.isArray(r) ? r.join(' ') : String(r)); });
      if (b.head) out.push(b.head.join(' '));
      if (b.rows) b.rows.forEach(function (r) { out.push(r.join(' ')); });
    });
    (C.infographics || []).forEach(function (inf) {
      out.push(inf.title || '');
      (inf.cards || []).forEach(function (c) { out.push((c.h || '') + ' ' + (c.b || '')); });
    });
    (C.cards || []).forEach(function (c) { if (Array.isArray(c)) out.push(c.join(' ')); });
    (l.practice || []).forEach(function (q) { out.push(q.q || ''); });
    return out.join(' \n ');
  }

  function genBoard(l) {
    var C = l.content || {};
    var blocks = C.blocks || [];
    var cards = (C.infographics && C.infographics[0] && C.infographics[0].cards) || [];
    var practice = (l.practice || []).filter(function (q) { return q && q.q; });
    var defs = blocks.filter(function (b) { return b.t === 'def' && typeof b.x === 'string'; }).map(function (b) { return b.x; });
    var lists = blocks.filter(function (b) { return b.t === 'ul' && Array.isArray(b.x); }).map(function (b) { return b.x; });
    var notes = blocks.filter(function (b) { return b.t === 'note' && typeof b.x === 'string'; }).map(function (b) { return b.x; });
    var tbl = blocks.filter(function (b) { return b.t === 'tbl' && b.head && b.rows; })[0] || null;

    var thin = (defs.length + lists.length + cards.length) < 4;

    /* --- لوحة 1: المفاهيم --- */
    var rows = [];
    defs.slice(0, 2).forEach(function (d) {
      rows.push({ ic: iconFor(d), tone: TONES[rows.length % 3], b: head3(d), s: cut(firstClause(d), 92) });
    });
    if (!rows.length) {
      cards.slice(0, 2).forEach(function (c) {
        var body = String(c.b || '').split(/[•\n]/).filter(function (x) { return x.trim(); })[0] || c.b || '';
        rows.push({ ic: iconFor(c.h), tone: TONES[rows.length % 3], b: head3(c.h || ''), s: cut(body, 92) });
      });
    }
    if (!rows.length && notes.length) {
      notes.slice(0, 2).forEach(function (n) {
        rows.push({ ic: iconFor(n), tone: TONES[rows.length % 3], b: head3(n), s: cut(firstClause(n), 92) });
      });
    }

    var rowsHtml = rows.map(function (r) {
      return '<div class="nb-def-row">' +
        '<span class="nb-ic nb-ic-' + r.tone + ' nb-ic-lg">' + svg(r.ic, 22) + '</span>' +
        '<div><b>' + esc(r.b) + '</b><span>' + esc(r.s) + '</span></div></div>';
    }).join('');

    /* --- سلسلة الأسئلة: من أسئلة الكويز نفسها --- */
    var chainHtml = '';
    var chainItems = [];
    var questionLike = practice.filter(function (q) { return /[؟?]\s*$/.test(String(q.q).trim()); });
    var chainPool = questionLike.length >= 2 ? questionLike : practice;
    if (!thin && chainPool.length >= 3) {
      chainItems = chainPool.slice(0, 3).map(function (q, i) {
        return { ic: ['target', 'doc', 'chart'][i], tone: TONES[i % 3], t: cut(q.q, 46) };
      });
      chainHtml = chainItems.map(function (q, i) {
        return (i ? '<span class="nb-conn"></span>' : '') +
          '<div class="nb-q"><span class="nb-q-ic nb-ic-' + q.tone + '">' + svg(q.ic, 20) + '</span>' +
          '<b>' + esc(q.t) + '</b></div>';
      }).join('');
    }

    /* --- المصطلحات: عناوين كروت الإنفوجرافيك --- */
    var pillItems = cards.slice(0, 5).map(function (c, i) {
      return { ic: iconFor(c.h), tone: TONES[i % 3], t: cut(c.h, 26) };
    });
    var pillsHtml = pillItems.map(function (p, i) {
      return (i ? '<span class="nb-conn"></span>' : '') +
        '<div class="nb-party"><span class="nb-ic nb-ic-' + p.tone + ' nb-ic-sm">' + svg(p.ic, 15) + '</span>' +
        '<span>' + esc(p.t) + '</span></div>';
    }).join('');

    /* --- لوحة 2: الخطوات / الجدول --- */
    var stepsHtml = '';
    var splitHtml = '';
    var listItems = [];
    lists.forEach(function (arr) { arr.forEach(function (x) { if (listItems.length < 3) listItems.push(String(x)); }); });
    if (!listItems.length) {
      cards.slice(2, 5).forEach(function (c) {
        var body = String(c.b || '').split(/[•\n]/).filter(function (x) { return x.trim(); });
        body.slice(0, 1).forEach(function (x) { if (listItems.length < 3) listItems.push(x); });
      });
    }
    if (listItems.length) {
      stepsHtml = '<div class="nb-principles">' + listItems.map(function (x, i) {
        return '<div class="nb-pr"><span class="nb-ic nb-ic-' + TONES[i % 3] + ' nb-ic-lg">' + svg(iconFor(x), 22) + '</span>' +
          '<b>' + esc(cut(x, 64)) + '</b></div>';
      }).join('') + '</div>';
    }

    /* الدائرة المقسومة: بس لو فيه جدول بعمودين — نصّين متقابلين زي مدين/دائن */
    if (!thin && tbl && tbl.head && tbl.head.length === 2 && tbl.rows && tbl.rows.length >= 2) {
      splitHtml = '<div class="nb-split">' +
        '<svg class="nb-split-svg" viewBox="0 0 120 120" aria-hidden="true">' +
          '<defs><linearGradient id="nbG' + l.code.replace(/\W/g, '') + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f766e"/><stop offset="1" stop-color="#115e59"/></linearGradient>' +
          '<linearGradient id="nbG' + l.code.replace(/\W/g, '') + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2872a"/><stop offset="1" stop-color="#a5761b"/></linearGradient></defs>' +
          '<path d="M60 8a52 52 0 0 1 0 104z" fill="url(#nbG' + l.code.replace(/\W/g, '') + 'a)"/>' +
          '<path d="M60 8a52 52 0 0 0 0 104z" fill="url(#nbG' + l.code.replace(/\W/g, '') + 'b)"/>' +
          '<circle cx="60" cy="60" r="52" fill="none" stroke="#fff" stroke-width="3"/>' +
          '<circle cx="60" cy="60" r="26" fill="#fff"/>' +
          '<text x="60" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">' + esc(cut(tbl.head[0], 12)) + '</text>' +
        '</svg>' +
        '<div class="nb-split-legs">' +
          '<div class="nb-leg nb-leg-teal"><span class="nb-ic nb-ic-teal nb-ic-sm">' + svg(iconFor(tbl.head[0]), 15) + '</span>' +
            '<div><b>' + esc(cut(tbl.head[0], 22)) + '</b><span>' + esc(cut(String(tbl.rows[0][1] || ''), 60)) + '</span></div></div>' +
          '<div class="nb-leg nb-leg-gold"><span class="nb-ic nb-ic-gold nb-ic-sm">' + svg(iconFor(tbl.head[1]), 15) + '</span>' +
            '<div><b>' + esc(cut(tbl.head[1], 22)) + '</b><span>' + esc(cut(String((tbl.rows[1] || [])[1] || ''), 60)) + '</span></div></div>' +
        '</div></div>';
    }

    /* --- الخط الزمني: بس لو الدرس فيه شهور --- */
    var timeHtml = '';
    var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    if (!thin) {
      var src = lessonSource(l);
      var nodes = [];
      MONTHS.forEach(function (m) {
        if (nodes.length >= 3) return;
        var re = new RegExp('[^.!؟\\n]{0,60}' + m + '[^.!؟\\n]{0,60}');
        var hit = src.match(re);
        if (hit) nodes.push({ m: m, t: cut(hit[0].replace(/^[،\\s]+/, ''), 78) });
      });
      if (nodes.length >= 2) {
        timeHtml = '<div class="nb-example"><div class="nb-ex-h">' + esc(LABELS.time) + '</div><div class="nb-time">' +
          nodes.map(function (n, i) {
            return '<div class="nb-time-row ' + (i % 2 ? 'nb-time-gold' : 'nb-time-teal') + '"><span class="nb-dot"></span>' +
              '<b>' + esc(n.m) + '</b><span>' + esc(n.t) + '</span></div>';
          }).join('') + '</div></div>';
      }
    }

    /* --- تركيب اللوحة --- */
    var panels = '';
    if (rowsHtml) {
      panels += '<section class="nb-panel"><header class="nb-head nb-head-blue">' +
        '<span class="nb-head-ic">' + svg('book', 17) + '</span><span>' + esc(LABELS.concept) + '</span></header>' +
        '<div class="nb-body"><div class="nb-def">' + rowsHtml + '</div>' +
        (chainHtml ? '<div class="nb-label">' + esc(LABELS.questions) + '</div><div class="nb-chain">' + chainHtml + '</div>' : '') +
        (pillsHtml && !thin ? '<div class="nb-label">' + esc(LABELS.terms) + '</div><div class="nb-parties">' + pillsHtml + '</div>' : '') +
        '</div></section>';
    }
    var rowsText = rows.map(function (r) { return (r.b + ' ' + r.s).replace(/…/g, ''); }).join(' ');
    var repeat = thin && listItems.length && listItems.every(function (x) {
      var probe = cut(x, 24).replace(/…/g, '');
      return probe && rowsText.indexOf(probe) >= 0;
    });
    if (repeat) { stepsHtml = ''; }
    if (stepsHtml || splitHtml || timeHtml) {
      panels += '<section class="nb-panel"><header class="nb-head nb-head-gold">' +
        '<span class="nb-head-ic">' + svg('list', 17) + '</span><span>' + esc(LABELS.apply) + '</span></header>' +
        '<div class="nb-body">' + (stepsHtml || '') + (splitHtml || '') + (timeHtml || '') + '</div></section>';
    }
    if (!panels) return '';   /* مفيش محتوى كفاية: نسيب المخطط العادي */

    return '<div class="nb-board">' +
      '<div class="nb-title">' + esc(l.title || '') + '</div>' +
      '<div class="nb-sub-title">درس ' + esc(l.code) + (l.pages ? ' · ' + esc(l.pages) : '') + '</div>' +
      '<div class="nb-grid' + (thin ? ' nb-grid-one' : '') + '">' + panels + '</div>' +
      '<div class="nb-foot">لوحة متولدة من محتوى الدرس · بتتبدّل من أزرار شكل المخطط فوق</div>' +
      '</div>';
  }

  /* لوحات مخصصة (1.1 بخط اليد) + المولّد للباقي */
  var BOARDS = { '1.1': board11 };

  function boardFor(l) {
    if (!l || !l.code) return '';
    var fn = BOARDS[String(l.code)];
    if (fn) return fn(l);
    try { return genBoard(l) || ''; } catch (e) { return ''; }
  }

  window.NB = { boardFor: boardFor, short3: short3, svg: svg, chip: chip, genBoard: genBoard };

  window.NB = { boardFor: boardFor, short3: short3, svg: svg, chip: chip };
})();
