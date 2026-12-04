/* =========================================================================
   import.js — محوّل ملفات المعلم إلى نفس تنسيق البرنامج
   النسخة دي بتحوّل نص/ماركداون/JSON محليًا (بدون مفتاح API) بنفس قواعد
   البرومبت اللي بيستخدمها Edge Function في supabase/functions/import-file.
   نفس الشكل الناتج هو اللي بيتخزن في جدول lessons (عمود content jsonb).
   ========================================================================= */
(function () {
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const toEn = (s) => String(s || '').replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d));

  const RE_UNIT = /^(?:#{1,3}\s*)?(?:الوحدة|وحده|وحدة)\s*([0-9]+)?\s*[:\-–|]?\s*(.*)$/i;
  const RE_LESSON = /^(?:#{1,4}\s*)?(?:الدرس|درس)\s*([0-9]+(?:\.[0-9]+)?)?\s*[:\-–|]?\s*(.*)$/i;
  const RE_H2 = /^#{2}\s+(.*)$/;
  const RE_H3 = /^#{3}\s+(.*)$/;
  const RE_BULLET = /^\s*(?:[-•*—]|\d+[.)])\s+(.*)$/;
  const RE_DEF = /^(?:تعريف|المفهوم|المعنى)\s*[:：]\s*(.*)$/i;
  const RE_NOTE = /^(?:ملاحظة|تنبيه|انتبه|مهم|مثال)\s*[:：]\s*(.*)$/i;
  const RE_QCARD = /^(?:س|سؤال)\s*[:：]\s*(.+)$/;
  const RE_ACARD = /^(?:ج|جواب|إجابة|الإجابة)\s*[:：]\s*(.+)$/;
  const RE_PAGES = /^(?:الصفحات|صفحة|ص)\s*[:：]\s*(.+)$/i;
  const RE_BIG = /^(?:الفكرة الكبيرة|الفكرة العامة|الهدف)\s*[:：]\s*(.+)$/i;
  const RE_QUIZ = /^(?:كويز|سؤال كويز|اختيار من متعدد)\s*[:：]\s*(.+)$/i;
  const RE_OPT = /^\s*(?:[-•*]\s*)?([أ-يa-dA-D])\)\s*(.+)$/;
  const RE_ANS = /^(?:الإجابة|الجواب|الإجابة الصحيحة)\s*[:：]\s*([أ-يa-dA-D])/i;
  const RE_EXP = /^(?:الشرح|التفسير)\s*[:：]\s*(.+)$/i;
  const RE_TBL = /^\s*\|(.+)\|\s*$/;

  const letters = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
  const letterIdx = (ch) => {
    const map = { 'أ': 0, 'ا': 0, 'a': 0, 'ب': 1, 'b': 1, 'ج': 2, 'c': 2, 'د': 3, 'd': 3, 'هـ': 4, 'ه': 4, 'و': 5 };
    return map[ch] != null ? map[ch] : 0;
  };

  function splitRow(line) {
    return line.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map((c) => c.trim());
  }

  /* --------------------------- main parser --------------------------- */
  function parseText(raw, opts) {
    const lines = String(raw || '').replace(/\r/g, '').replace(/^\uFEFF/, '').split('\n');
    const units = [];
    const warnings = [];
    let unit = null, lesson = null;
    let bulletBuf = null, tblBuf = null, quiz = null, pendingCardQ = null;
    let nQ = 0;
    const preamble = [];

    const newUnit = (n, title) => {
      unit = { n: n || units.length + 1, title: title || ('الوحدة ' + (units.length + 1)), pages: '', big: '', lessons: [] };
      units.push(unit); lesson = null; bulletBuf = null; tblBuf = null;
    };
    const newLesson = (code, title) => {
      if (!unit) newUnit(1, 'الوحدة الأولى');
      lesson = { code: code || (unit.n + '.' + (unit.lessons.length + 1)), title: title || ('درس ' + (unit.n + '.' + (unit.lessons.length + 1))), pages: '', blocks: [], cards: [], practice: [] };
      unit.lessons.push(lesson); bulletBuf = null; tblBuf = null; quiz = null;
    };
    const ensureLesson = () => { if (!lesson) newLesson(null, 'محتوى الدرس'); return lesson; };
    const flush = () => {
      if (bulletBuf && bulletBuf.items.length) { ensureLesson().blocks.push({ t: 'ul', x: bulletBuf.items.slice() }); }
      bulletBuf = null;
      if (tblBuf && tblBuf.rows.length) {
        const head = tblBuf.rows[0];
        const rows = tblBuf.rows.slice(1).filter((r) => !r.every((c) => /^:?-{2,}:?$/.test(c) || c === ''));
        ensureLesson().blocks.push({ t: 'tbl', head, rows: rows.length ? rows : [head] });
      }
      tblBuf = null;
      if (quiz) { flushQuiz(); }
    };
    const flushQuiz = () => {
      if (!quiz) return;
      if (quiz.q && quiz.opts.length >= 2) {
        nQ++;
        ensureLesson().practice.push({
          id: 'iq' + nQ, lv: 1, q: quiz.q,
          o: quiz.opts.map((o) => [o, '']),
          a: quiz.answer != null ? quiz.answer : 0,
          e: quiz.exp || ''
        });
      } else if (quiz.q) warnings.push('سؤال كويز من غير اختيارات اتجاهل: ' + quiz.q.slice(0, 40));
      quiz = null;
    };

    lines.forEach((lineRaw) => {
      const line = lineRaw.replace(/\s+$/, '');
      const t = line.trim();
      if (!t) { flush(); pendingCardQ = null; return; }
      if (/^[-=_]{3,}$/.test(t)) { flush(); return; }

      let m;
      if ((m = t.match(RE_UNIT))) { flush(); newUnit(m[1] ? +toEn(m[1]) : null, m[2].trim()); return; }
      if ((m = t.match(RE_LESSON))) { flush(); newLesson(m[1] ? toEn(m[1]) : null, m[2].trim()); return; }
      if ((m = t.match(RE_H2)) && !lesson) { flush(); newUnit(null, m[1].trim()); return; }
      if ((m = t.match(RE_H3)) || (m = t.match(RE_H2))) { flush(); newLesson(null, m[1].trim()); return; }
      if ((m = t.match(RE_PAGES))) { if (lesson) lesson.pages = m[1].trim(); else if (unit) unit.pages = m[1].trim(); return; }
      if ((m = t.match(RE_BIG))) { if (unit) unit.big = m[1].trim(); return; }

      /* أي سطر قبل أول "الوحدة" هو عنوان/بيانات الملف — بيتجاهل */
      if (!unit) { preamble.push(t); return; }

      if ((m = t.match(RE_TBL))) { if (bulletBuf) { flush(); } tblBuf = tblBuf || { rows: [] }; tblBuf.rows.push(splitRow(line)); return; }
      if (tblBuf) { flush(); }

      if ((m = t.match(RE_QUIZ))) { flushQuiz(); quiz = { q: m[1].trim(), opts: [], answer: null, exp: '' }; return; }
      if (quiz) {
        if ((m = t.match(RE_OPT))) { quiz.opts.push(m[2].trim()); return; }
        if ((m = t.match(RE_ANS))) { quiz.answer = letterIdx(m[1]); return; }
        if ((m = t.match(RE_EXP))) { quiz.exp = m[1].trim(); return; }
      }

      if ((m = t.match(RE_DEF))) { flush(); ensureLesson().blocks.push({ t: 'def', x: m[1].trim() }); return; }
      if ((m = t.match(RE_NOTE))) { flush(); ensureLesson().blocks.push({ t: 'note', x: m[1].trim() }); return; }

      if ((m = t.match(RE_QCARD))) { flush(); pendingCardQ = m[1].trim(); return; }
      if ((m = t.match(RE_ACARD)) && pendingCardQ) { ensureLesson().cards.push([pendingCardQ, m[1].trim()]); pendingCardQ = null; return; }

      if ((m = t.match(RE_BULLET))) {
        bulletBuf = bulletBuf || { items: [] }; bulletBuf.items.push(m[1].trim()); return;
      }

      flush();
      ensureLesson().blocks.push({ t: 'p', x: t });
    });
    flush();

    /* تنظيف + تحقق */
    units.forEach((u) => {
      u.lessons.forEach((l) => {
        if (!l.blocks.length && !l.cards.length && !l.practice.length) warnings.push('درس "' + l.title + '" طلع فاضي — راجع تنسيق الملف.');
      });
      if (!u.lessons.length) warnings.push('وحدة "' + u.title + '" مفيها دروس.');
    });
    if (!units.length) warnings.push('مفيش وحدات في الملف. لازم يبدأ بـ "الوحدة 1:" وبعدها "الدرس 1.1:".');
    if (preamble.length && units.length) warnings.push('اتجاهل ' + preamble.length + ' سطر قبل أول وحدة (عنوان/بيانات الملف).');

    const lessons = units.reduce((a, u) => a + u.lessons.length, 0);
    return {
      units, warnings,
      stats: {
        units: units.length, lessons,
        blocks: units.reduce((a, u) => a + u.lessons.reduce((b, l) => b + l.blocks.length, 0), 0),
        cards: units.reduce((a, u) => a + u.lessons.reduce((b, l) => b + l.cards.length, 0), 0),
        questions: units.reduce((a, u) => a + u.lessons.reduce((b, l) => b + l.practice.length, 0), 0)
      }
    };
  }

  function parseJSON(raw) {
    const data = JSON.parse(raw);
    if (!data.units) throw new Error('الملف JSON لكن مفيش فيه units.');
    return {
      units: data.units, warnings: [],
      stats: {
        units: data.units.length,
        lessons: data.units.reduce((a, u) => a + (u.lessons || []).length, 0),
        blocks: 0, cards: 0, questions: 0
      }
    };
  }

  window.IMPORTER = {
    parse(raw, opts) {
      const txt = String(raw || '').trim();
      if (!txt) throw new Error('الملف فاضي.');
      if (txt.startsWith('{') || txt.startsWith('[')) return parseJSON(txt);
      return parseText(txt, opts);
    },
    /* البرومبت اللي بيتستخدم في النسخة السحابية (نفسه في edge function) */
    prompt: `أنت محوّل محتوى تعليمي. حوّل الملف المرفق إلى JSON بالشكل ده بالحرف:
{"units":[{"n":1,"title":"...","pages":"...","big":"...","lessons":[{"code":"1.1","title":"...","pages":"...","blocks":[{"t":"def|p|ul|tbl|note","x":"...|[...]|{head,rows}"}],"cards":[["سؤال","جواب"]],"practice":[{"q":"...","o":[["اختيار",""]],"a":0,"e":"..."}]}]}]}
قواعد: ممنوع أي كلام خارج الـJSON. استخدم نص الملف كما هو بدون تأليف. لو معلومة ناقصة سيبها "".`
  };
})();
