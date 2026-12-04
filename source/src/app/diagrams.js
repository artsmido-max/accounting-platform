/* =========================================================================
   diagrams.js — قوالب المخططات (4 أشكال) مولّدة من محتوى الدرس نفسه
   radial  : خريطة شعاعية (الافتراضي)
   flow    : خطوات متتالية بنقاط قرار
   pyramid : هرم / تدرج من القاعدة للقمة
   rings   : حلقات متحدة المركز
   ========================================================================= */
(function () {
  var ICONS = {
    book: '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h8M8 11h6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M15 10v10"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5V16h8v-2.5A6 6 0 0 0 12 3z"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.3"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    steps: '<path d="M4 19h5v-5h5V9h5V4"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    ring: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
    check: '<path d="M4 12l5 5L20 6"/>'
  };
  function svg(n, s) {
    return '<svg width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto">' + (ICONS[n] || ICONS.book) + '</svg>';
  }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var ICON_OF = { teal: 'book', emerald: 'list', amber: 'table', violet: 'bulb', sky: 'question', rose: 'target' };
  function s3(t) {
    var w = String(t == null ? '' : t).trim().split(/\s+/).filter(Boolean);
    return w.length > 3 ? w.slice(0, 3).join(' ') : w.join(' ');
  }

  var TYPES = [
    { k: 'radial', name: 'خريطة شعاعية', short: 'شعاعي', icon: 'target' },
    { k: 'flow', name: 'خطوات وقرارات', short: 'خطوات', icon: 'steps' },
    { k: 'pyramid', name: 'هرم / تدرج', short: 'هرم', icon: 'layers' },
    { k: 'rings', name: 'حلقات متحدة المركز', short: 'حلقات', icon: 'ring' }
  ];

  function head(m) {
    return '<div class="dg-head"><span class="dg-ic teal">' + svg('book', 18) + '</span>' +
      '<div><b>' + esc(m.center) + '</b><div class="hint">درس ' + esc(m.code) + (m.pages ? ' · ' + esc(m.pages) : '') + '</div></div></div>';
  }

  /* ---------------- 1) شعاعي ---------------- */
  function radial(m) {
    var br = m.branches.map(function (b) {
      return '<div class="dg-spoke c-' + b.c + '">' +
        '<div class="dg-spoke-h"><span class="dg-ic ' + b.c + '">' + svg(ICON_OF[b.c] || 'book', 15) + '</span><b>' + esc(s3(b.t)) + '</b></div>' +
        '<ul>' + b.leaves.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    return '<div class="dg dg-radial">' + head(m) +
      '<div class="dg-hub"><div class="dg-hub-in"><span class="dg-hub-ic">' + svg('target', 26) + '</span>' +
      '<div class="dg-hub-t">' + esc(m.center) + '</div></div></div>' +
      '<div class="dg-spokes">' + br + '</div></div>';
  }

  /* ---------------- 2) خطوات وقرارات ---------------- */
  function flow(m) {
    var steps = [], n = 0;
    var decision = m.branches.find(function (b) { return b.leaves.some(function (x) { return /؟$/.test(String(x).trim()); }); }) || m.branches[1];
    var decLeaf = decision ? (decision.leaves.find(function (x) { return /؟$/.test(String(x).trim()); }) || decision.leaves[0]) : '';
    m.branches.forEach(function (b, i) {
      n++;
      var isDec = decision && b === decision;
      steps.push('<div class="dg-step c-' + b.c + '"><span class="dg-num">' + n + '</span>' +
        '<span class="dg-ic ' + b.c + '">' + svg(ICON_OF[b.c] || 'book', 15) + '</span>' +
        '<div class="dg-step-b"><b>' + esc(s3(b.t)) + '</b>' +
        '<div class="dg-step-l">' + b.leaves.slice(0, 2).map(function (x) { return esc(x); }).join(' · ') + '</div></div></div>');
      if (isDec && decLeaf) {
        steps.push('<div class="dg-arrow">▼</div>' +
          '<div class="dg-dec"><div class="dg-diamond"><span><i>سؤال تحقق</i>' + esc(decLeaf) + '</span></div></div>' +
          '<div class="dg-branch-pair">' +
          '<div class="dg-pill yes">' + svg('check', 13) + ' نعم → كمّل للخطوة ' + (n + 1) + '</div>' +
          '<div class="dg-pill no">✕ لا → راجع: ' + esc(decision.t) + '</div>' +
          '</div>');
      } else if (i < m.branches.length - 1) {
        steps.push('<div class="dg-arrow">▼</div>');
      }
    });
    return '<div class="dg dg-flow">' + head(m) +
      '<div class="dg-start"><span class="dg-ic teal">' + svg('target', 15) + '</span> ابدأ من: ' + esc(m.center) + '</div>' +
      '<div class="dg-arrow">▼</div>' + steps.join('') +
      '<div class="dg-arrow">▼</div><div class="dg-end">' + svg('check', 14) + ' راجع: كل خطوة مربوطة بلي بعدها</div></div>';
  }

  /* ---------------- 3) هرم ---------------- */
  function pyramid(m) {
    var br = m.branches.slice(0, 5).slice().reverse(); // القمة آخر فرع
    var total = br.length;
    var rows = br.map(function (b, i) {
      var w = 46 + (i * (54 / Math.max(total - 1, 1))); // 46% للقمة → 100% للقاعدة
      return '<div class="dg-lvl c-' + b.c + '" style="width:' + w.toFixed(1) + '%">' +
        '<span class="dg-ic ' + b.c + '">' + svg(ICON_OF[b.c] || 'book', 15) + '</span>' +
        '<div class="dg-lvl-b"><b>' + esc(s3(b.t)) + '</b><span>' + esc(b.leaves[0] || '') + '</span></div></div>';
    }).join('');
    return '<div class="dg dg-pyramid">' + head(m) + '<div class="dg-pyr">' + rows + '</div></div>';
  }

  /* ---------------- 4) حلقات ---------------- */
  function rings(m) {
    var br = m.branches.slice(0, 3);
    var inner = '<div class="dg-core"><span class="dg-hub-ic">' + svg('target', 20) + '</span><b>درس ' + esc(m.code) + '</b></div>';
    for (var i = br.length - 1; i >= 0; i--) {
      inner = '<div class="dg-ring c-' + br[i].c + '"><div class="dg-ring-lbl"><span class="dg-ic ' + br[i].c + '">' +
        svg(ICON_OF[br[i].c] || 'book', 14) + '</span>' + esc(s3(br[i].t)) + '</div>' + inner + '</div>';
    }
    var legend = m.branches.map(function (b) {
      return '<div class="dg-leg c-' + b.c + '"><div class="dg-leg-h"><span class="dg-ic ' + b.c + '">' + svg(ICON_OF[b.c] || 'book', 14) + '</span><b>' + esc(s3(b.t)) + '</b></div>' +
        '<ul>' + b.leaves.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    return '<div class="dg dg-rings">' + head(m) + '<div class="dg-rings-box">' + inner + '</div>' +
      '<div class="dg-legs">' + legend + '</div></div>';
  }

  function render(kind, m) {
    if (!m || !m.branches || !m.branches.length) return '<div class="card pad empty">مفيش محتوى كفاية لتوليد المخطط.</div>';
    var body = kind === 'flow' ? flow(m) : kind === 'pyramid' ? pyramid(m) : kind === 'rings' ? rings(m) : radial(m);
    var label = (TYPES.find(function (t) { return t.k === kind; }) || TYPES[0]).name;
    return '<div class="card pad">' +
      '<div class="pill-row" style="justify-content:space-between;margin-bottom:8px">' +
      '<div><b>مخطط الدرس</b><div class="hint">' + esc(label) + ' — اتولد من محتوى الدرس (' + m.branches.length + ' فروع)</div></div>' +
      '<button class="btn btn-sm" data-act="print">' + svg('table', 12) + ' طباعة</button></div>' +
      body + '</div>';
  }

  window.DIAGRAMS = { TYPES: TYPES, render: render };
})();
