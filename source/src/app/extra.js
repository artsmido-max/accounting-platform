/* إكمال الناقص: إنفوجرافيك للدروس اللي مفيهاش إنفوجرافيك، مبني من نص الدرس نفسه.
   (1.6، 1.8، 5.5، 5.8) — الكروت بتتولد من التعريف/النقاط/الجدول/مثال الكتاب. */
(function () {
  var C = window.CONTENT;
  if (!C || !C.units) return;

  function clip(t, n) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    if (t.length <= n) return t;
    var cut = t.slice(0, n), sp = cut.lastIndexOf(' ');
    return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[،.:؛]$/, '') + '…';
  }

  C.units.forEach(function (u) {
    (u.lessons || []).forEach(function (l) {
      if ((l.infographics || []).length) return;
      var cards = [], n = 0;
      (l.blocks || []).forEach(function (b) {
        if (cards.length >= 6) return;
        if (b.t === 'def' && b.x) cards.push({ n: String(++n), h: 'التعريف', b: clip(b.x, 220) });
        else if (b.t === 'note' && b.x) cards.push({ n: String(++n), h: 'مثال الكتاب', b: clip(b.x, 220) });
        else if (b.t === 'ul' && (b.x || []).length) {
          cards.push({ n: String(++n), h: 'نقاط أساسية', b: b.x.map(function (x) { return '• ' + x; }).join('\n') });
        } else if (b.t === 'tbl' && (b.rows || []).length) {
          var head = b.head || ['البند', 'المقابل'];
          cards.push({
            n: String(++n), h: clip(head[0], 30),
            b: b.rows.slice(0, 5).map(function (r) { return '• ' + r[0] + ': ' + (r[1] || ''); }).join('\n')
          });
        } else if (b.t === 'p' && b.x) cards.push({ n: String(++n), h: 'الفكرة', b: clip(b.x, 220) });
      });
      if (!cards.length) return;
      l.infographics = [{
        page: 1,
        unitLabel: 'الوحدة ' + u.n + ' | ' + clip(l.title, 40),
        title: l.title,
        subtitle: 'من نص الدرس (ص ' + (l.pages || '') + ')',
        theme: 'teal',
        cards: cards
      }];
    });
  });

  /* كروت الفلاش كاردز للدروس اللي مفيهاش كروت: سؤال/جواب من نص الدرس نفسه */
  function cardsFromBlocks(l) {
    var out = [];
    (l.blocks || []).forEach(function (b) {
      if (out.length >= 6) return;
      if (b.t === 'def' && b.x) out.push(['إيه تعريف الدرس ده؟', b.x]);
      else if (b.t === 'note' && b.x) out.push(['إيه مثال الكتاب في الدرس؟', b.x]);
      else if (b.t === 'ul' && (b.x || []).length) out.push(['إيه النقاط الأساسية في الدرس؟', b.x.map(function (x) { return '• ' + x; }).join('\n')]);
      else if (b.t === 'tbl' && (b.rows || []).length) {
        var head = b.head || ['البند', 'المقابل'];
        out.push(['إيه اللي في جدول «' + clip(head[0], 30) + '»؟',
          b.rows.slice(0, 5).map(function (r) { return '• ' + r[0] + ': ' + (r[1] || ''); }).join('\n')]);
      }
    });
    if (!out.length) {
      var ps = (l.blocks || []).filter(function (b) { return b.t === 'p' && b.x; });
      if (ps.length) {
        out.push(['إيه المطلوب في الدرس ده؟', ps[0].x]);
        out.push(['الدرس ده بيخص إيه؟', l.title + ' — ص ' + (l.pages || '')]);
      }
    }
    return out;
  }

  /* الشرح الرقيق (فقرة واحدة): نضيف بلوك خطوات من نفس نص الفقرة */
  function stepsFromParagraph(l) {
    var paras = (l.blocks || []).filter(function (b) { return b.t === 'p' && b.x; });
    if (!paras.length) return null;
    var parts = String(paras[0].x).split(/[.؟!،]\s*|\s+ثم\s+/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 12; });
    return parts.length >= 2 ? parts.slice(0, 4) : null;
  }

  var NEED = window.NEEDS_TEACHER || [];

  C.units.forEach(function (u) {
    (u.lessons || []).forEach(function (l) {
      if (NEED.indexOf(l.id) >= 0) l.needs_teacher = true;
      if (!(l.cards || []).length) {
        var c = cardsFromBlocks(l);
        if (c.length) l.cards = c;
      }
      if ((l.blocks || []).length < 3) {
        var steps = stepsFromParagraph(l);
        if (steps) l.blocks = (l.blocks || []).concat([{ t: 'ul', x: steps }]);
      }
    });
  });
})();
