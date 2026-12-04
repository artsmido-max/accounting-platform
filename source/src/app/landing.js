/* landing.js — الصفحة الأولى العامة + صفحات الأبواب (المواد، المعلمون، الخطط). قراءة فقط من Supabase بمفتاح anon. */
(function () {
  var URL_ = 'https://gpqbaosupufrmgngdpzp.supabase.co/rest/v1/';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdwcWJhb3N1cHVmcm1nbmdkcHpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTU3NzUsImV4cCI6MjExMTg5MTc3NX0.XVvTzUcSYI1ZTFMdq_NEZl0HOzO-ZtSL8s2FWpCC1tc';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  async function get(path) {
    var key = KEY;
    if (!key) { var m = (document.querySelector('script[data-sbkey]') || {}); key = m.dataset ? m.dataset.sbkey : ''; }
    var r = await fetch(URL_ + path, { headers: { apikey: key, Authorization: 'Bearer ' + key } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  async function load() {
    var subs = await get('subjects?select=*&status=eq.published');
    var plans = await get('plans?select=*&active=eq.true&order=days');
    var ids = Array.from(new Set(subs.map(function (s) { return s.owner_id; }).filter(Boolean)));
    var people = ids.length ? await get('public_profiles?select=id,full_name,role&id=in.(' + ids.join(',') + ')') : [];
    var lessons = await get('lesson_catalog?select=id,subject_id');
    return { subs: subs, plans: plans, people: people, lessons: lessons };
  }

  var QUOTES = [
    'النجاح مش حظ، النجاح خطوة كل يوم.',
    'اللي بيذاكر بفهم، عمره ما بينسى.',
    'كل صفحة بتخلصها النهارده بتقرّبك من حلمك.',
    'الاجتهاد النهارده، والتفوق بكرة.',
    'مفيش مستحيل مع الإصرار والتكرار.'
  ];

  var CSS = '\
.ld{direction:rtl;font-family:inherit;color:#0f172a;background:#f6fbfa;min-height:100vh}\
.ld *{box-sizing:border-box}\
.ld a{text-decoration:none}.ld a.ld-door,.ld a.ld-door b,.ld a.ld-door span{color:#fff}.ld a.ld-logo{color:#0f172a}.ld a.ld-btn{color:#0f172a}.ld a.ld-btn.p{color:#fff}.ld a.ld-btn.w{color:#0f766e}\
.ld-top{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:10px;padding:10px 16px;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);border-bottom:1px solid #e2e8f0}\
.ld-logo{display:flex;align-items:center;gap:8px;font-weight:900;font-size:16px}\
.ld-logo i{font-style:normal;display:grid;place-items:center;width:34px;height:34px;border-radius:10px;color:#fff;background:linear-gradient(135deg,#0f766e,#0d9488);font-size:14px}\
.ld-sp{flex:1}\
.ld-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:12px;font-weight:800;font-size:14px;border:1px solid #cbd5e1;background:#fff;color:#0f172a}\
.ld-btn.p{background:linear-gradient(135deg,#0f766e,#0d9488);color:#fff;border-color:transparent;box-shadow:0 10px 20px -12px rgba(15,118,110,.9)}\
.ld-btn.w{background:#fff;color:#0f766e;border-color:#fff}\
.ld-hero{position:relative;min-height:78vh;display:flex;align-items:flex-end;color:#fff;background:#0b3b37 url(./img/students.jpg) center 30%/cover no-repeat}\
.ld-hero:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,60,56,.25) 0%,rgba(6,60,56,.55) 45%,rgba(4,40,37,.94) 100%)}\
.ld-hero-in{position:relative;padding:28px 20px 34px;max-width:760px;margin:0 auto;width:100%}\
.ld-chip{display:inline-block;padding:5px 12px;border-radius:99px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);font-size:12px;font-weight:800}\
.ld-h1{font-size:30px;line-height:1.35;margin:12px 0 10px;font-weight:900}\
.ld-hero p{font-size:15px;line-height:1.8;margin:0 0 18px;opacity:.95}\
.ld-cta{display:flex;gap:10px;flex-wrap:wrap}\
.ld-sec{padding:26px 16px;max-width:980px;margin:0 auto}\
.ld-sec h2{font-size:21px;margin:0 0 4px;font-weight:900}\
.ld-sub{color:#475569;font-size:14px;line-height:1.7;margin:0 0 16px}\
.ld-quote{position:relative;margin:0 16px;max-width:980px;border-radius:20px;padding:26px 22px;color:#fff;background:linear-gradient(135deg,#0f766e,#14b8a6);font-weight:900;font-size:21px;line-height:1.7;text-align:center;min-height:120px;display:grid;place-items:center}\
.ld-quote small{display:block;font-weight:700;font-size:12px;opacity:.85;margin-top:8px}\
.ld-dots{display:flex;gap:6px;justify-content:center;margin-top:12px}\
.ld-dots b{width:7px;height:7px;border-radius:50%;background:#99f6e4;opacity:.6}\
.ld-dots b.on{background:#fff;opacity:1}\
.ld-doors{display:grid;gap:14px;grid-template-columns:1fr}\
.ld-door{position:relative;display:flex;align-items:flex-end;min-height:170px;border-radius:20px;overflow:hidden;color:#fff;background:#0b3b37 center/cover no-repeat;box-shadow:0 14px 30px -18px rgba(15,23,42,.5)}\
.ld-door:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,60,56,.05),rgba(4,40,37,.88))}\
.ld-door div{position:relative;padding:16px 18px;width:100%}\
.ld-door b{display:block;font-size:20px;font-weight:900}\
.ld-door span{font-size:13px;opacity:.92}\
.ld-door em{position:absolute;inset-inline-start:16px;top:14px;font-style:normal;background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.35);padding:3px 10px;border-radius:99px;font-size:12px;font-weight:800}\
.ld-split{display:grid;gap:14px;grid-template-columns:1fr;align-items:center}\
.ld-split img{width:100%;border-radius:20px;display:block;aspect-ratio:4/3;object-fit:cover}\
.ld-card{background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:16px;margin-bottom:12px}\
.ld-card h3{margin:0 0 4px;font-size:17px;font-weight:900}\
.ld-meta{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}\
.ld-meta span{font-size:12px;font-weight:800;padding:3px 10px;border-radius:99px;background:#f0fdfa;color:#115e59}\
.ld-price{font-size:24px;font-weight:900;color:#0f766e}\
.ld-foot{padding:26px 16px 40px;text-align:center;color:#64748b;font-size:12px}\
.ld-page{padding:20px 16px 40px;max-width:760px;margin:0 auto}\
.ld-back{display:inline-block;margin-bottom:12px;font-weight:800;color:#0f766e;font-size:14px}\
.ld-av{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#0f766e,#14b8a6);color:#fff;font-weight:900;font-size:22px;flex:none}\
.ld-row{display:flex;gap:14px;align-items:center}\
@media(min-width:760px){.ld-h1{font-size:44px}.ld-doors{grid-template-columns:repeat(3,1fr)}.ld-split{grid-template-columns:1fr 1fr}.ld-hero{min-height:72vh}}\
';

  function top(loggedIn) {
    return '<header class="ld-top"><a class="ld-logo" href="#/welcome"><i>مح</i><span>منصة المحاسبة</span></a><span class="ld-sp"></span>' +
      (loggedIn ? '<a class="ld-btn p" href="#/home">افتح لوحتي</a>' : '<a class="ld-btn" href="#/login">دخول</a><a class="ld-btn p" href="#/login?mode=signup">حساب جديد</a>') + '</header>';
  }
  function foot() { return '<div class="ld-foot">منصة المحاسبة · الثانية الثانوية · البكالوريا المصرية</div>'; }
  function wrap(inner, loggedIn) { return '<style>' + CSS + '</style><div class="ld">' + top(loggedIn) + inner + foot() + '</div>'; }

  function welcome(d, li) {
    var nS = d.subs.length, nT = new Set(d.subs.map(function (s) { return s.owner_id; })).size, minPrice = d.plans.length ? Math.min.apply(null, d.plans.map(function (p) { return Number(p.price); })) : null;
    return '<section class="ld-hero"><div class="ld-hero-in"><span class="ld-chip">ثانوية عامة · بكالوريا مصرية</span>' +
      '<h1 class="ld-h1">ذاكر بفهم.<br>وحقّق اللي بتحلم بيه.</h1>' +
      '<p>دروس مشروحة بالفيديو، إنفوجرافيك، كويزات وأوراق عمل. كل حاجة في مكان واحد وعلى موبايلك.</p>' +
      '<div class="ld-cta">' + (li ? '<a class="ld-btn w" href="#/home">كمّل مذاكرتك</a>' : '<a class="ld-btn w" href="#/login?mode=signup">ابدأ مجانًا</a><a class="ld-btn" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.6)" href="#/login">عندي حساب</a>') + '</div></div></section>' +
      '<div style="padding:18px 0 0"><div class="ld-quote" id="ld-q"><div><span id="ld-qt">' + esc(QUOTES[0]) + '</span></div></div><div class="ld-dots" id="ld-dots">' + QUOTES.map(function (q, i) { return '<b class="' + (i ? '' : 'on') + '"></b>'; }).join('') + '</div></div>' +
      '<section class="ld-sec"><h2>اختار وجهتك</h2><p class="ld-sub">ثلاث أبواب توصلك لكل اللي محتاجه.</p><div class="ld-doors">' +
      '<a class="ld-door" href="#/subjects" style="background-image:url(./img/scientists2.jpg)"><em>' + nS + ' مادة</em><div><b>المواد</b><span>الدروس والفيديوهات والكويزات لكل مادة</span></div></a>' +
      '<a class="ld-door" href="#/teachers" style="background-image:url(./img/scientist.jpg)"><em>' + nT + ' معلم</em><div><b>المعلمون</b><span>اتعرّف على اللي بيشرح لك</span></div></a>' +
      '<a class="ld-door" href="#/plans" style="background-image:url(./img/students.jpg)"><em>' + (minPrice != null ? 'من ' + minPrice + ' ج.م' : 'مجانًا') + '</em><div><b>خطط الاشتراك</b><span>ابدأ بالدرس الأول مجانًا</span></div></a>' +
      '</div></section>' +
      '<section class="ld-sec"><div class="ld-split"><img src="./img/students.jpg" alt="طلاب بيذاكروا مع بعض حوالين ترابيزة في معمل" loading="lazy"><div><h2>المذاكرة مع بعض أحلى</h2><p class="ld-sub">تعلّم، جرّب، واسأل. التعليق على أي جزء في الدرس بيوصل للمعلم ولزمايلك.</p><a class="ld-btn p" href="#/subjects">شوف المواد</a></div></div></section>';
  }
  function subjects(d, li) {
    var cards = d.subs.map(function (s) {
      var n = d.lessons.filter(function (l) { return l.subject_id === s.id; }).length;
      var t = d.people.filter(function (p) { return p.id === s.owner_id; })[0];
      return '<div class="ld-card"><h3>' + esc(s.title) + '</h3><div class="ld-meta"><span>' + esc(s.grade) + '</span><span>' + esc(s.term) + '</span><span>' + n + ' درس</span></div><p class="ld-sub" style="margin:0 0 12px">' + esc(s.description || '') + '</p>' +
        (t ? '<div class="ld-sub" style="margin:0 0 12px">المعلم: <b>' + esc(t.full_name) + '</b></div>' : '') +
        (li ? '<a class="ld-btn p" href="#/subject/' + s.id + '">افتح المادة</a>' : '<a class="ld-btn p" href="#/login?mode=signup">سجّل وافتح الدرس الأول مجانًا</a>') + '</div>';
    }).join('');
    return '<div class="ld-page"><a class="ld-back" href="#/welcome">← الرئيسية</a><h2 style="font-size:24px;font-weight:900;margin:0 0 4px">المواد</h2><p class="ld-sub">كل المواد المنشورة على المنصة.</p>' + (cards || '<div class="ld-card">مفيش مواد منشورة لسه.</div>') + '</div>';
  }
  function teachers(d, li) {
    var cards = d.people.map(function (p) {
      var ss = d.subs.filter(function (s) { return s.owner_id === p.id; });
      return '<div class="ld-card"><div class="ld-row"><div class="ld-av">' + esc((p.full_name || '؟').replace(/^أ\.\s*/, '').charAt(0)) + '</div><div><h3>' + esc(p.full_name) + '</h3><div class="ld-sub" style="margin:0">' + ss.map(function (s) { return esc(s.title); }).join(' · ') + '</div></div></div></div>';
    }).join('');
    return '<div class="ld-page"><a class="ld-back" href="#/welcome">← الرئيسية</a><h2 style="font-size:24px;font-weight:900;margin:0 0 4px">المعلمون</h2><p class="ld-sub">المعلمين اللي بيقدموا مواد على المنصة.</p>' + (cards || '<div class="ld-card">مفيش معلمين لسه.</div>') +
      '<div class="ld-card" style="background:#f0fdfa"><h3>انت معلم؟</h3><p class="ld-sub" style="margin:0 0 10px">سجّل كمعلم وأضف مادتك، والإدارة بتفعّلها.</p><a class="ld-btn p" href="#/login?mode=signup">سجّل كمعلم</a></div></div>';
  }
  function plansPage(d, li) {
    var subj = d.subs;
    var out = subj.map(function (s) {
      var ps = d.plans.filter(function (p) { return p.subject_id === s.id; });
      return '<div class="ld-card"><h3>' + esc(s.title) + '</h3><div class="ld-sub" style="margin:0 0 10px">' + esc(s.grade) + '</div>' +
        '<div style="border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:8px;display:flex;align-items:center;gap:10px"><div style="flex:1"><b>مجاني</b><div class="ld-sub" style="margin:0;font-size:12px">الدرس الأول كامل + التعليقات</div></div><div class="ld-price" style="font-size:18px">0 ج.م</div></div>' +
        ps.map(function (p) { return '<div style="border:1px solid #99f6e4;background:#f0fdfa;border-radius:14px;padding:12px;margin-bottom:8px;display:flex;align-items:center;gap:10px"><div style="flex:1"><b>' + esc(p.name) + '</b><div class="ld-sub" style="margin:0;font-size:12px">' + p.days + ' يوم · كل الدروس + فيديوهات الشرح</div></div><div class="ld-price" style="font-size:18px">' + Number(p.price) + ' ج.م</div></div>'; }).join('') + '</div>';
    }).join('');
    return '<div class="ld-page"><a class="ld-back" href="#/welcome">← الرئيسية</a><h2 style="font-size:24px;font-weight:900;margin:0 0 4px">خطط الاشتراك</h2><p class="ld-sub">ابدأ مجانًا، وارتقِ لما تحب.</p>' + out +
      '<div class="ld-card"><h3>عندك كود تفعيل؟</h3><p class="ld-sub" style="margin:0 0 10px">الترقية دلوقتي بكود تفعيل من المعلم أو الإدارة. سجّل دخولك وادخل الكود من صفحة الخطط.</p>' +
      (li ? '<a class="ld-btn p" href="#/paywall/' + (subj[0] ? subj[0].id : '') + '">فعّل الكود</a>' : '<a class="ld-btn p" href="#/login?mode=signup">سجّل ثم فعّل الكود</a>') + '</div></div>';
  }

  var timer = null;
  function startQuotes() {
    if (timer) clearInterval(timer);
    var i = 0;
    timer = setInterval(function () {
      var el = document.getElementById('ld-qt'); if (!el) { clearInterval(timer); return; }
      i = (i + 1) % QUOTES.length; el.textContent = QUOTES[i];
      Array.prototype.forEach.call(document.querySelectorAll('#ld-dots b'), function (b, k) { b.className = k === i ? 'on' : ''; });
    }, 4500);
  }
  window.__landing = {
    names: { welcome: 1, subjects: 1, teachers: 1, plans: 1 },
    async html(name, loggedIn) {
      var d;
      try { d = await load(); } catch (e) { return wrap('<div class="ld-page"><div class="ld-card">تعذّر تحميل البيانات. جرّب تحدّث الصفحة.</div></div>', loggedIn); }
      var inner = name === 'subjects' ? subjects(d, loggedIn) : name === 'teachers' ? teachers(d, loggedIn) : name === 'plans' ? plansPage(d, loggedIn) : welcome(d, loggedIn);
      setTimeout(startQuotes, 0);
      return wrap(inner, loggedIn);
    }
  };
})();
