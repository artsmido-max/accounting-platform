/* =========================================================================
   app.js — واجهة المنصة (SPA بسيطة، بدون build step)
   ========================================================================= */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl = (v) => esc(v).replace(/\n/g, '<br>');

  const S = {
    route: { name: 'home', id: '', q: new URLSearchParams() },
    tab: 'شرح', quiz: {}, drawer: null, loginMode: 'in', preview: null, ownerTab: 'overview',
    openUnits: {}, importing: false, busy: false
  };
  const TABS = [
    { k: 'شرح', label: 'الشرح' }, { k: 'انفوجرافيك', label: 'الإنفوجرافيك' },
    { k: 'خريطة', label: 'المخطط' },
    { k: 'كروت', label: 'الفلاش كاردز' }, { k: 'ورقة عمل', label: 'ورقة العمل' },
    { k: 'كويز', label: 'الكويز' }, { k: 'فيديو', label: 'الفيديو' }
  ];


  const ICONS = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>',
    teacher: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 6a3 3 0 0 1 0 6"/><path d="M17 14a5 5 0 0 1 4 5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    lock: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
    comment: '<path d="M21 12a8 8 0 0 1-8 8H8l-5 3 1.5-5A8 8 0 1 1 21 12z"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>',
    undo: '<path d="M9 7 4 12l5 5"/><path d="M4 12h9a6 6 0 0 1 0 12h-2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    print: '<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 16h10v4H7z"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    alert: '<path d="M12 4 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'
  };
  function ic(name, size) {
    return '<svg width="' + (size || 14) + '" height="' + (size || 14) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;flex:0 0 auto">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------------------------- utilities ---------------------------- */
  function ytId(input) {
    const v = String(input || '').trim();
    if (!v) return '';
    if (/^[\w-]{11}$/.test(v)) return v;
    const m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : '';
  }
  function go(href) { __LOC.hash = href; }
  function toast(msg, kind) {
    const box = $('#toasts'); if (!box) { alert(msg); return; }
    const d = document.createElement('div');
    d.className = 'toast ' + (kind || '');
    d.innerHTML = '<span class="tdot ' + (kind || '') + '"></span><span>' + esc(msg) + '</span>';
    box.appendChild(d);
    setTimeout(() => { d.style.opacity = '0'; d.style.transform = 'translateY(6px)'; d.style.transition = '.3s'; setTimeout(() => d.remove(), 320); }, 4200);
  }
  function fmt(iso) {
    if (!iso) return '';
    const d = new Date(iso), diff = (Date.now() - d) / 1000;
    if (diff < 60) return 'دلوقتي';
    if (diff < 3600) return 'قبل ' + Math.floor(diff / 60) + ' دقيقة';
    if (diff < 86400) return 'قبل ' + Math.floor(diff / 3600) + ' ساعة';
    if (diff < 86400 * 7) return 'قبل ' + Math.floor(diff / 86400) + ' يوم';
    return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  const upLabel = (st) => ({ submitted: 'تم الإرسال', review: 'تحت المراجعة', published: 'منشور', rejected: 'محتاج تعديل' }[st] || st);
  const upClass = (st) => ({ submitted: 'gray', review: 'amber', published: 'green', rejected: 'red' }[st] || 'gray');
  const roleLabel = (r) => ({ student: 'طالب', teacher: 'معلم', admin: 'إدارة' }[r] || r);
  const roleClass = (r) => (r === 'teacher' ? 'violet' : r === 'admin' ? 'amber' : 'gray');
  const initial = (n) => (n || '?').trim().charAt(0);

  function parseHash() {
    const raw = (__LOC.hash || '').replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    return { name: parts[0] || 'home', id: parts[1] ? decodeURIComponent(parts[1]) : '', q: new URLSearchParams(qs || '') };
  }

  /* ------------------------------ shell ------------------------------ */
  function navFor(u) {
    if (!u) return [];
    const base = [{ href: '#/home', label: 'الرئيسية', icon: ic('home',18), k: 'home' }];
    if (u.role === 'teacher' || u.role === 'admin') base.push({ href: '#/teacher', label: 'لوحة المعلم', icon: ic('teacher',18), k: 'teacher' });
    if (u.role === 'admin') base.push({ href: '#/admin', label: 'لوحة المالك', icon: ic('gear',18), k: 'admin' });
    base.push({ href: '#/me', label: 'حسابي', icon: ic('user',18), k: 'me' });
    return base;
  }

  function shell(u, body) {
    if (!u) return body + '<div class="toasts" id="toasts"></div>';
    const nav = navFor(u);
    const active = S.route.name;
    return `
      <header class="topbar"><div class="topbar-in">
        <a class="logo" href="#/home"><span class="mark">مح</span><span>منصة المحاسبة</span></a>
        <nav class="nav">
          ${nav.map((n) => `<a href="${n.href}" class="${active === n.k ? 'active' : ''}">${n.label}</a>`).join('')}
        </nav>
        ${u ? `<div class="userchip">
          <span class="avatar ${u.role === 'teacher' ? 't' : u.role === 'admin' ? 'a' : ''}">${esc(initial(u.name))}</span>
          <span class="who"><b>${esc(u.name)}</b><span>${roleLabel(u.role)}</span></span>
        </div>` : ''}
      </div></header>
      <main id="view">${body}</main>
      ${u ? `<nav class="bottombar">${nav.map((n) => `<a href="${n.href}" class="${active === n.k ? 'active' : ''}"><i>${n.icon}</i>${n.label}</a>`).join('')}</nav>` : ''}
      <div class="toasts" id="toasts"></div>`;
  }

  function errView(e) {
    const msg = (e && e.message) || String(e);
    return `<div class="lockcard" style="max-width:560px;margin:40px auto">
      <div class="big" style="color:var(--brand-700)">${ic('lock',34)}</div>
      <h3>الصفحة دي مش متاحة لحسابك</h3>
      <p class="sub">${esc(msg)}</p>
      <div class="pill-row"><a class="btn btn-primary" href="#/home">رجوع للرئيسية</a></div>
    </div>`;
  }

  /* ------------------------------ router ------------------------------ */
  function resetScroll() {
    try {
      var box = document.querySelector('.acc-shell');
      if (box) box.scrollTop = 0;
      if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
      window.scrollTo(0, 0);
    } catch (e) {}
  }
  let seq = 0;
  async function render() {
    const my = ++seq;
    S.route = parseHash();
    if (S.route.name === 'login' && S.route.q.get('mode') === 'signup') S.loginMode = 'up';
    const u = DB.auth.current();
    if (window.__landing && window.__landing.names[S.route.name]) {
      const html = await window.__landing.html(S.route.name, !!u);
      if (my !== seq) return;
      $('#app').innerHTML = html + '<div class="toasts" id="toasts"></div>';
      resetScroll();
      return;
    }
    if (!u && S.route.name !== 'login') { __LOC.hash = '#/welcome'; return; }
    if (u && S.route.name === 'login') { __LOC.hash = '#/home'; return; }
    let body = '';
    try {
      const map = { login: loginView, home: homeView, subject: subjectView, lesson: lessonView, paywall: paywallView, teacher: teacherView, admin: adminView, me: meView };
      const fn = map[S.route.name] || homeView;
      body = await fn(S.route.id, S.route.q);
    } catch (e) { console.error(e); body = errView(e); }
    if (my !== seq) return;
    $('#app').innerHTML = shell(u, body);
    resetScroll();
    hydrate();
    if (S.drawer) mountComments();
    setTimeout(resetScroll, 0);
    setTimeout(resetScroll, 60);
    setTimeout(resetScroll, 200);
    setTimeout(resetScroll, 500);
  }
  window.__render = render;
  window.__toast = toast;
  window.__state = S;

  /* --------------------------- interactions --------------------------- */
  document.addEventListener('click', async (ev) => {
    const t = ev.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;
    try {
      if (act === 'login-mode') { S.loginMode = t.dataset.mode; render(); return; }
      if (act === 'toggle-unit') {
        const uid = t.dataset.unit;
        const openNow = !!(t.parentElement && t.parentElement.querySelector('.unit-body'));
        S.openUnits[uid] = !openNow;
        render(); return;
      }
      if (act === 'open-lesson') { __LOC.hash = '#/lesson/' + t.dataset.code; return; }
      if (act === 'logout') { await DB.auth.signOut(); S.drawer = null; __LOC.hash = '#/login'; return; }
      if (act === 'tab') { S.tab = t.dataset.tab; render(); return; }
      if (act === 'flip') { t.classList.toggle('on'); return; }
      if (act === 'open-comments') { S.drawer = { lessonId: t.dataset.lesson, block: t.dataset.block, label: t.dataset.label || 'الدرس كله' }; render(); return; }
      if (act === 'close-drawer') { S.drawer = null; render(); return; }
      if (act === 'del-comment') {
        await DB.comments.remove(t.dataset.id);
        toast('تم حذف تعليقك (حذف ناعم — البيانات بتتحفظ في السجل).', 'ok');
        render(); return;
      }
      if (act === 'restore-comment') { await DB.comments.restore(t.dataset.id); toast('تم استرجاع التعليق.', 'ok'); render(); return; }
      if (act === 'tpl') {
        const sel = t.tagName === 'SELECT';
        const kind = sel ? t.value : t.dataset.kind;
        await DB.teacher.setTemplate(t.dataset.id, kind);
        toast('تم تغيير شكل المخطط.', 'ok'); render(); return;
      }
      if (act === 'opt') {
        const qid = t.dataset.q, i = +t.dataset.i;
        S.quiz[qid] = { pick: i, checked: true };
        render(); return;
      }
      if (act === 'subscribe') { await DB.access.subscribe(t.dataset.subject, t.dataset.plan); toast('تم تفعيل الاشتراك (وضع تجريبي).', 'ok'); __LOC.hash = '#/subject/' + t.dataset.subject; return; }
      if (act === 'copy-code') {
        const code = t.dataset.code || '';
        try { await navigator.clipboard.writeText(code); toast('تم نسخ الكود: ' + code, 'ok'); }
        catch (e) { toast('الكود: ' + code, 'ok'); }
        return;
      }
      if (act === 'focus-code') { const el = $('[data-form="redeem"] input[name="code"]'); if (el) { el.focus(); el.scrollIntoView({ block: 'center' }); } return; }
      if (act === 'publish') { await DB.teacher.setStatus(t.dataset.id, t.dataset.status); toast(t.dataset.status === 'published' ? 'تم النشر.' : 'تم إلغاء النشر.', 'ok'); render(); return; }
      if (act === 'archive') { await DB.teacher.archive(t.dataset.id); toast('تمت الأرشفة (مفيش حذف نهائي).', 'warn'); render(); return; }
      if (act === 'hide-comment') { await DB.moderation.hide(t.dataset.id, 'مخالف لقواعد المنصة'); toast('تم إخفاء التعليق (اتسجل في سجل التدقيق).', 'warn'); render(); return; }
      if (act === 'unhide-comment') { await DB.moderation.unhide(t.dataset.id); toast('تم إرجاع التعليق.', 'ok'); render(); return; }
      if (act === 'ban-now') {
        const subj = (__LOC.hash.split('/')[2] || '').split('?')[0];
        await DB.moderation.ban({ subjectId: subj, userId: t.dataset.id, reason: 'مخالف لقواعد المنصة' });
        toast('تم حظر الطالب من التعليق على المادة.', 'warn'); render(); return;
      }
      if (act === 'unban') { await DB.moderation.unban(t.dataset.id); toast('تم فك الحظر.', 'ok'); render(); return; }
      if (act === 'owner-tab') { S.ownerTab = t.dataset.tab; render(); return; }
      if (act === 'suspend-user') { await DB.admin.setUserStatus(t.dataset.id, t.dataset.status); toast(t.dataset.status === 'active' ? 'تم تنشيط الحساب.' : 'تم إيقاف الحساب.', 'warn'); render(); return; }
      if (act === 'upload-review') { await DB.uploads.setStatus(t.dataset.id, 'review'); toast('الطلب بقى تحت المراجعة.', 'ok'); render(); return; }
      if (act === 'upload-reject') { await DB.uploads.setStatus(t.dataset.id, 'rejected', 'محتاج تعديل — راجع الملاحظات'); toast('تم رفض الطلب (مسجل في التدقيق).', 'warn'); render(); return; }
      if (act === 'upload-publish') {
        const all = await DB.uploads.list();
        const up = all.find((x) => x.id === t.dataset.id);
        if (!up) throw new Error('الطلب مش موجود.');
        const res = IMPORTER.parse(up.text);
        if (!res.units.length) throw new Error('الملف مش مفهوم — راجع التنسيق.');
        const sub = await DB.teacher.createSubject({ title: up.title, grade: up.grade, term: up.term, description: up.note });
        let n = 0;
        for (const u of res.units) {
          const un = await DB.teacher.addUnit({ subjectId: sub.id, title: u.title, pages: u.pages, big: u.big });
          for (const l of u.lessons) {
            await DB.teacher.addLesson({ subjectId: sub.id, unitId: un.id, title: l.title, pages: l.pages, code: l.code,
              content: { blocks: l.blocks || [], infographics: [], cards: l.cards || [] }, practice: l.practice || [] });
            n++;
          }
        }
        await DB.teacher.setStatus(sub.id, 'published');
        await DB.uploads.markPublished(up.id, sub.id);
        toast('اتنشرت مادة "' + up.title + '" بـ' + n + ' درس.', 'ok');
        __LOC.hash = '#/subject/' + sub.id;
        return;
      }
      if (act === 'toggle-access') { await DB.teacher.setLessonAccess(t.dataset.id, t.dataset.access); toast('تم تغيير نوع الدرس (مجاني/مدفوع).', 'ok'); render(); return; }
      if (act === 'mark-done') { await DB.catalog.markDone(t.dataset.id, t.dataset.done === '1'); render(); return; }
      if (act === 'print') { window.print(); return; }
      if (act === 'demo') {
        const r = t.dataset.role;
        const box = { student: ['sara@mail.com', '12345678'], teacher: ['teacher@mail.com', '12345678'], admin: ['admin@mail.com', '12345678'] }[r];
        const f = $('#loginForm'); if (f) { f.identifier.value = box[0]; f.password.value = box[1]; }
        await DB.auth.signIn(box[0], box[1]);
        toast('أهلاً بيك — دخلت كـ' + roleLabel(r), 'ok');
        __LOC.hash = '#/home';
        return;
      }
      if (act === 'reset-demo') { DB.reset(); __LOC.hash = '#/login'; render(); return; }
    } catch (e) { toast(e.message || String(e), 'err'); }
  });

  async function submitForm(f) {
    if (f.__busy) return;
    const kind = f.dataset.form;
    const btn = f.querySelector('button[type=submit]');
    const val = (n) => (f[n] ? f[n].value : '');
    const miss = Array.from(f.querySelectorAll('[required]')).find((i) => !String(i.value || '').trim());
    if (miss) { miss.focus(); toast('املا الحقول المطلوبة الأول.', 'warn'); return; }
    f.__busy = true;
    try {
      if (btn) btn.disabled = true;
      if (kind === 'login') {
        await DB.auth.signIn(val('identifier'), val('password'));
        toast('أهلاً بيك 👋', 'ok'); __LOC.hash = '#/home'; render();
      } else if (kind === 'signup') {
        await DB.auth.signUp({ name: val('name'), identifier: val('identifier'), password: val('password'), role: val('role') });
        toast('تم إنشاء الحساب.', 'ok'); __LOC.hash = '#/home'; render();
      } else if (kind === 'comment') {
        const d = S.drawer || {};
        await DB.comments.add({ lessonId: f.dataset.lesson, blockRef: d.block || 'general', body: val('body') });
        f.reset(); toast('تم إضافة تعليقك.', 'ok'); render();
      } else if (kind === 'redeem') {
        await DB.access.redeem(val('code')); toast('تم تفعيل الكود ✅', 'ok'); render();
      } else if (kind === 'subject') {
        const sub = await DB.teacher.createSubject({ title: val('title'), grade: val('grade'), term: val('term'), description: val('description') });
        toast('تم إنشاء المادة كمسودة.', 'ok'); __LOC.hash = '#/teacher/' + sub.id;
      } else if (kind === 'unit') {
        await DB.teacher.addUnit({ subjectId: f.dataset.subject, title: val('title'), pages: val('pages'), big: val('big') });
        toast('تمت إضافة الوحدة.', 'ok'); render();
      } else if (kind === 'lesson') {
        await DB.teacher.addLesson({ subjectId: f.dataset.subject, unitId: val('unit'), title: val('title'), pages: val('pages') });
        toast('تمت إضافة الدرس (مسودة).', 'ok'); render();
      } else if (kind === 'video') {
        await DB.media.set({ lessonId: f.dataset.lesson, part: val('part'), title: val('title'), youtubeId: ytId(val('youtube')) });
        toast('تم حفظ مكان الفيديو.', 'ok'); render();
      } else if (kind === 'ban') {
        await DB.moderation.ban({ subjectId: f.dataset.subject, userId: val('student'), reason: val('reason') });
        toast('تم حظر الطالب من التعليق على المادة دي.', 'warn'); render();
      } else if (kind === 'upload') {
        const fileEl = f.querySelector('input[type=file]');
        let text = val('text');
        let fname = 'نص ملصوق';
        if (fileEl && fileEl.files && fileEl.files[0]) { text = await fileEl.files[0].text(); fname = fileEl.files[0].name; }
        await DB.uploads.create({ title: val('title'), grade: val('grade'), term: val('term'), note: val('note'), filename: fname, text });
        f.reset(); toast('تم إرسال الملف — هيتحوّل ويتراجع ويتنشر باسم "' + val('title') + '".', 'ok'); render();
      } else if (kind === 'admin-import') {
        const text = val('text');
        const fileEl = f.querySelector('input[type=file]');
        let raw = text;
        if (!raw && fileEl && fileEl.files && fileEl.files[0]) raw = await fileEl.files[0].text();
        const res = IMPORTER.parse(raw);
        S.preview = Object.assign({}, res, { title: val('title') || 'مادة جديدة', grade: val('grade'), term: val('term'), description: val('description') });
        toast('تم التحويل: ' + res.stats.units + ' وحدة، ' + res.stats.lessons + ' درس.', 'ok');
        render();
      } else if (kind === 'admin-import-save') {
        const p = S.preview;
        if (!p) throw new Error('مفيش محتوى محوّل.');
        const sub = await DB.teacher.createSubject({ title: p.title, grade: p.grade, term: p.term, description: p.description });
        let n = 0;
        for (const u of p.units) {
          const un = await DB.teacher.addUnit({ subjectId: sub.id, title: u.title, pages: u.pages, big: u.big });
          for (const l of u.lessons) {
            await DB.teacher.addLesson({
              subjectId: sub.id, unitId: un.id, title: l.title, pages: l.pages, code: l.code,
              content: { blocks: l.blocks || [], infographics: [], cards: l.cards || [] },
              practice: l.practice || []
            });
            n++;
          }
        }
        S.preview = null;
        toast('اتعملت المادة بـ' + n + ' درس (مسودة). راجعها وبعدين انشرها.', 'ok');
        __LOC.hash = '#/teacher/' + sub.id;
      } else if (kind === 'gen-code') {
        const row = await DB.codes.create({ subjectId: f.dataset.subject, days: +val('days') || 30, maxUses: +val('maxUses') || 1, expiresAt: val('expires') || null });
        toast('تم إنشاء الكود: ' + (row && row.code ? row.code : ''), 'ok'); render();
      } else if (kind === 'codes') {
        const rows = await DB.admin.createCodes({ subjectId: val('subject'), days: +val('days'), count: +val('count'), maxUses: +val('maxUses') });
        toast('تم توليد ' + rows.length + ' كود.', 'ok'); render();
      } else if (kind === 'import') {
        const text = val('text');
        const fileEl = f.querySelector('input[type=file]');
        let raw = text;
        if (!raw && fileEl && fileEl.files && fileEl.files[0]) raw = await fileEl.files[0].text();
        const res = IMPORTER.parse(raw);
        S.preview = Object.assign({}, res, { subjectId: f.dataset.subject, unitId: val('unit') });
        toast('تم التحويل: ' + res.stats.units + ' وحدة، ' + res.stats.lessons + ' درس.', 'ok');
        render();
      } else if (kind === 'import-save') {
        const p = S.preview;
        if (!p) throw new Error('مفيش محتوى محوّل.');
        let n = 0, ui = 0;
        for (const u of p.units) {
          let unitId = (ui === 0 && p.unitId && p.unitId !== 'new') ? p.unitId : null;
          if (!unitId) {
            const un = await DB.teacher.addUnit({ subjectId: p.subjectId, title: u.title || 'وحدة جديدة', pages: u.pages || '', big: u.big || '' });
            unitId = un.id;
          }
          for (const l of u.lessons) {
            await DB.teacher.addLesson({
              subjectId: p.subjectId, unitId, title: l.title, pages: l.pages, code: l.code,
              content: { blocks: l.blocks || [], infographics: [], cards: l.cards || [] },
              practice: l.practice || []
            });
            n++;
          }
          ui++;
        }
        S.preview = null;
        toast('تم حفظ ' + n + ' درس في المادة.', 'ok');
        __LOC.hash = '#/teacher/' + p.subjectId;
      }
    } catch (e) { toast(e.message || String(e), 'err'); }
    finally { if (btn) btn.disabled = false; f.__busy = false; }
  }

  /* الزرار بيبعت الفورم بنفسه كمان، مش بس عن طريق حدث submit:
     بعض الحاويات المضمّنة (sandbox من غير allow-forms) بتمنع إرسال الفورم الأصلي،
     فالزرار بيبان ومش بيعمل أي حاجة. f.__busy بيمنع الإرسال مرتين. */
  document.addEventListener('submit', (ev) => {
    const f = ev.target.closest('form[data-form]');
    if (!f) return;
    ev.preventDefault();
    submitForm(f);
  });
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[type="submit"]');
    if (!b || b.disabled) return;
    const f = b.closest('form[data-form]');
    if (!f) return;
    ev.preventDefault();
    submitForm(f);
  });

  window.addEventListener('hashchange', () => { S.drawer = null; S.tab = 'شرح'; render(); });

  /* ------------------------------ login ------------------------------ */
  async function loginView() {
    const su = S.loginMode === 'up';
    return `<div class="auth">
      <div class="brandside">
        <div>
          <div class="logo" style="color:#fff;font-size:18px"><span class="mark" style="background:rgba(255,255,255,.18)">مح</span> منصة المحاسبة</div>
          <h2 style="margin-top:34px">مقرر المحاسبة التفاعلي<br>بقى منصة كاملة</h2>
          <p>دروس وإنفوجرافيك وكويزات وفيديوهات شرح — للطالب حساب، وللمعلم لوحة يضيف منها مادته.</p>
          <div class="feat">
            <div><i>${ic('lock')}</i><span>دخول بالإيميل أو رقم الموبايل</span></div>
            <div><i>${ic('film')}</i><span>فيديو شرح لكل جزء + تعليقات على أي سطر</span></div>
            <div><i>${ic('teacher')}</i><span>المعلم يضيف مادته وأداة تحوّل ملفه لنفس التنسيق</span></div>
            <div><i>${ic('shield')}</i><span>محدش يقدر يمسح بيانات حد تاني — محفوظة في سجل</span></div>
          </div>
        </div>
        <div style="font-size:12px;color:#99f6e4">${window.SB_LIVE ? 'نسخة حية · متوصل بالسيرفر (بيانات حقيقية) · آخر تحديث 3 ديسمبر 2026، 10:45 م' : 'نسخة تجريبية — البيانات بتتخزن على الجهاز ده بس'}</div>
      </div>
      <div class="authside"><div class="authbox">
        <h3 style="font-size:22px">${su ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}</h3>
        <p class="sub" style="margin-bottom:16px">${su ? 'طالب أو معلم — الإدارة بتفعّل المواد.' : 'ادخل بالإيميل أو رقم الموبايل والباسورد.'}</p>
        <div class="seg">
          <button data-act="login-mode" data-mode="in" class="${su ? '' : 'on'}">دخول</button>
          <button data-act="login-mode" data-mode="up" class="${su ? 'on' : ''}">حساب جديد</button>
        </div>
        ${su ? `
        <form data-form="signup">
          <div class="field"><label>الاسم</label><input name="name" placeholder="مثال: سارة محمد" required></div>
          <div class="field"><label>الإيميل أو رقم الموبايل</label><input name="identifier" inputmode="email" dir="ltr" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="username" placeholder="name@mail.com أو 01012345678" required></div>
          <div class="field"><label>الباسورد</label><input name="password" type="password" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="6 حروف على الأقل" required></div>
          <button class="btn btn-primary" type="submit" style="width:100%">إنشاء الحساب</button>
        </form>` : `
        <form id="loginForm" data-form="login">
          <div class="field"><label>الإيميل أو رقم الموبايل</label><input name="identifier" inputmode="email" dir="ltr" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="username" placeholder="name@mail.com أو 01012345678" required></div>
          <div class="field"><label>الباسورد</label><input name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="••••••••" required></div>
          <button class="btn btn-primary" type="submit" style="width:100%">دخول</button>
        </form>
        ${window.SB_LIVE ? '' : `<div style="margin-top:16px">
          <div class="hint" style="margin-bottom:6px">دخول فوري بحساب جاهز (ضغطة واحدة):</div>
          <div class="demo">
            <button data-act="demo" data-role="student">طالب</button>
            <button data-act="demo" data-role="teacher">معلم</button>
            <button data-act="demo" data-role="admin">إدارة</button>
          </div>
          <div class="hint" style="margin-top:8px">الباسورد للكل: 12345678</div>
        </div>`}`}
        <div class="small-note" style="margin-top:18px">${window.SB_LIVE ? "حسابك محفوظ على السيرفر، والباسورد مشفّر — مش على جهازك." : "في النسخة الحقيقية: تأكيد الإيميل/OTP على الموبايل، وباسورد مشفر — مش مخزّن على الجهاز."}</div>
      </div></div>
    </div>`;
  }

  /* ------------------------------- home ------------------------------- */
  async function homeView() {
    const u = DB.auth.current();
    const subs = await DB.catalog.subjects();
    const mine = await DB.access.mine();
    const active = mine.filter((s) => new Date(s.ends_at) > new Date());
    const published = subs.filter((s) => s.status === 'published');
    return `
      <div class="page-head">
        <div>
          <div class="eyebrow">لوحة الطالب</div>
          <h1 class="h1">أهلاً ${esc(u.name.split(' ')[0])}</h1>
          <div class="sub">${u.role === 'student' ? 'كمّل من حيث ما وقفت.' : 'أنت داخل بصلاحيات ' + roleLabel(u.role) + '.'}</div>
        </div>
        <div class="spacer"></div>
        ${active.length ? `<span class="chip green">اشتراك فعّال لحد ${new Date(active[0].ends_at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}</span>` : `<span class="chip">الخطة المجانية</span>`}
      </div>
      ${active.length ? '' : `<div class="card pad" style="margin-bottom:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
        <div style="flex:1;min-width:220px"><b>أنت على الخطة المجانية</b><div class="sub">الدرس الأول مفتوح كامل (شرح، إنفوجرافيك، كويز، تعليقات). الترقية تفتح باقي الدروس وفيديوهات الشرح.</div></div>
        <a class="btn btn-primary btn-sm" href="#/paywall/${published[0] ? published[0].id : 's-acc'}">شوف خطط الترقية</a>
      </div>`}
      <div class="grid g2">
        ${published.map((s) => `
          <div class="card pad">
            <div class="pill-row" style="justify-content:space-between">
              <span class="chip">${s.units_count} وحدات · ${s.lessons_count} درس</span>
              ${s.subscribed ? '<span class="chip green">مشترك</span>' : '<span class="chip">مجاني</span>'}
            </div>
            <h3 style="margin:10px 0 4px;font-size:18px">${esc(s.title)}</h3>
            <div class="sub">${esc(s.grade)} · ${esc(s.term)}</div>
            <p class="sub" style="margin-top:8px">${esc(s.description || '')}</p>
            <div style="height:8px;border-radius:99px;background:#eef2f6;overflow:hidden;margin:12px 0 6px">
              <i style="display:block;height:100%;width:${s.lessons_count ? Math.round(s.done_count / s.lessons_count * 100) : 0}%;background:linear-gradient(90deg,#0d9488,#14b8a6)"></i>
            </div>
            <div class="hint">خلصت ${s.done_count} من ${s.lessons_count} درس</div>
            <div class="pill-row" style="margin-top:12px">
              <a class="btn btn-primary btn-sm" href="#/subject/${s.id}">افتح المادة</a>
              ${s.can_manage ? `<a class="btn btn-sm" href="#/teacher/${s.id}">إدارة المادة</a>` : ''}
            </div>
          </div>`).join('')}
      </div>
      ${(u.role === 'teacher' || u.role === 'admin') ? `
      <div class="grid g2" style="margin-top:16px">
        <div class="card pad">
          <span class="chip violet">معلم</span>
          <h3 style="margin:8px 0 4px">لوحة المعلم</h3>
          <p class="sub">أضف مادة، وحدات ودروس، وحوّل ملفك لنفس تنسيق البرنامج بالذكاء الاصطناعي.</p>
          <a class="btn btn-primary btn-sm" href="#/teacher">افتح لوحة المعلم</a>
        </div>
        ${u.role === 'admin' ? `<div class="card pad">
          <span class="chip amber">إدارة</span>
          <h3 style="margin:8px 0 4px">لوحة التحكم</h3>
          <p class="sub">نشر المواد، أكواد التفعيل، وسجل التدقيق (كل محاولة حذف أو تعديل).</p>
          <a class="btn btn-primary btn-sm" href="#/admin">افتح لوحة التحكم</a>
        </div>` : ''}
      </div>` : ''}`;
  }

  /* ------------------------------ paywall ------------------------------ */
  async function paywallView(id) {
    const sub = await DB.catalog.subject(id);
    const plans = sub.plans || [];
    const free = plans.find((p) => p.id === 'free') || { name: 'مجاني', price: 0 };
    const paid = plans.filter((p) => p.id !== 'free');
    return `
      <div class="page-head"><div>
        <div class="eyebrow">الترقية</div>
        <h1 class="h1">اختار خطتك في ${esc(sub.title)}</h1>
        <div class="sub">التسجيل مجاني، والدرس الأول مفتوح. الترقية تفتح باقي المحتوى — والدفع يتفعّل وقت ما تحب.</div>
      </div></div>
      <div class="grid g2">
        <div class="card pad">
          <span class="chip">الخطة الحالية</span>
          <h3 style="margin:8px 0 4px">${esc(free.name)}</h3>
          <div class="sub">تسجيل مجاني بالإيميل أو الموبايل، ويفتح:</div>
          <ul class="ul" style="font-size:13px">
            <li>الدرس الأول كامل (شرح + إنفوجرافيك + كويز + ورقة عمل)</li>
            <li>التعليق على أي جزء في الدروس المفتوحة</li>
            <li>حفظ تقدمك</li>
          </ul>
          <div style="font-weight:900;font-size:20px">مجانًا</div>
        </div>
        <div class="card pad" style="border-color:var(--brand-100);background:linear-gradient(180deg,var(--brand-50),#fff)">
          <span class="chip amber">الترقية</span>
          <h3 style="margin:8px 0 10px">تفتح باقي الـ${sub.lessons_count} درس</h3>
          ${paid.map((p) => `
            <div style="border:1px solid var(--line);border-radius:14px;padding:13px;margin-bottom:9px;display:flex;align-items:center;gap:12px;background:#fff">
              <div style="flex:1"><b>${esc(p.name)}</b><div class="hint">${p.days} يوم · كل الدروس + فيديوهات الشرح + التعليقات</div></div>
              <div style="font-weight:900;font-size:17px">${p.price} <small>ج.م</small></div>
              ${window.SB_LIVE
                ? `<button class="btn btn-primary btn-sm" data-act="focus-code">فعّل بكود</button>`
                : `<button class="btn btn-primary btn-sm" data-act="subscribe" data-subject="${sub.id}" data-plan="${p.id}">ترقية</button>`}
            </div>`).join('')}
          <div class="small-note">الأسعار أمثلة بتتعدل من لوحة التحكم. بوابة الدفع (فوري/بيموب) تتوصل في مرحلة لوحدها — الترقية دلوقتي بكود تفعيل، ونفس الكود بيشتغل بعد ما الدفع يتوصل.</div>
        </div>
      </div>
      <div class="grid g2" style="margin-top:16px">
        <div class="card pad">
          <h3 style="margin-bottom:10px">عندك كود ترقية؟</h3>
          <form data-form="redeem">
            <div class="field"><label>الكود</label><input name="code" placeholder="ACC-XXXX-XXXX" style="direction:ltr;text-align:center;letter-spacing:1px"></div>
            <button class="btn btn-primary" type="submit" style="width:100%">تفعيل الكود</button>
          </form>
          <div class="hint" style="margin-top:8px">${window.SB_LIVE ? 'الكود بيجي من معلم المادة أو من الإدارة.' : 'كود تجريبي: <b class="mono">ACC-TRIAL-2026</b>'}</div>
        </div>
        <div class="card pad">
          <h3 style="margin-bottom:10px">ليه الترقية منفصلة عن الدفع؟</h3>
          <div class="sub">المنصة بتسجّل الترقية في قاعدة البيانات (subscriptions + activation_codes). لما تقرر بوابة الدفع، بنربطها بنفس الجدول — من غير ما نعيد بناء المحتوى أو الصلاحيات.</div>
        </div>
      </div>`;
  }

  /* -------------------------------- me -------------------------------- */
  async function meView() {
    const u = DB.auth.current();
    const subs = await DB.access.mine();
    return `
      <div class="page-head"><div><div class="eyebrow">حسابي</div><h1 class="h1">${esc(u.name)}</h1>
      <div class="sub">${roleLabel(u.role)} · ${esc(u.email || u.phone)}</div></div></div>
      <div class="grid g2">
        <div class="card pad">
          <h3 style="margin-bottom:10px">بيانات الحساب</h3>
          <div class="field"><label>الاسم</label><input value="${esc(u.name)}" readonly></div>
          <div class="field"><label>الإيميل</label><input value="${esc(u.email || '—')}" readonly></div>
          <div class="field"><label>الموبايل</label><input value="${esc(u.phone || '—')}" readonly dir="ltr"></div>
          <div class="pill-row"><button class="btn" data-act="logout">تسجيل خروج</button>
          <button class="btn btn-danger" data-act="reset-demo">مسح بيانات النسخة التجريبية</button></div>
        </div>
        <div class="card pad">
          <h3 style="margin-bottom:10px">اشتراكاتي</h3>
          ${subs.length ? subs.map((s) => `<div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:9px 0">
            <div style="flex:1"><b>${esc(s.subject ? s.subject.title : '')}</b><div class="hint">لحد ${new Date(s.ends_at).toLocaleDateString('ar-EG')}</div></div>
            <span class="chip ${new Date(s.ends_at) > new Date() ? 'green' : 'red'}">${new Date(s.ends_at) > new Date() ? 'فعّال' : 'منتهي'}</span>
          </div>`).join('') : '<div class="empty">مفيش اشتراكات.</div>'}
          <a class="btn btn-sm" href="#/home">تصفح المواد</a>
        </div>
      </div>`;
  }

  /* ------------------------------ subject ------------------------------ */
  async function subjectView(id) {
    const sub = await DB.catalog.subject(id);
    const u = DB.auth.current();
    const canSee = (l) => u.role === 'admin' || sub.owner_id === u.id || sub.subscribed || l.access === 'free';
    const total = sub.lessons_count;
    let done = 0;
    sub.units.forEach((un) => un.lessons.forEach((l) => { if (l.done) done++; }));
    return `
      <div class="hero">
        <div class="pill-row">
          <span class="chip" style="background:rgba(255,255,255,.18);color:#fff;border-color:transparent">${esc(sub.grade)}</span>
          <span class="chip" style="background:rgba(255,255,255,.18);color:#fff;border-color:transparent">${esc(sub.term)}</span>
          ${sub.status !== 'published' ? '<span class="chip amber">مسودة</span>' : ''}
        </div>
        <h2 style="margin-top:10px">${esc(sub.title)}</h2>
        <div style="color:#d1fae5;font-size:13.5px;margin-top:4px">${esc(sub.description || '')}</div>
        <div class="meta"><span>${sub.units.length} وحدات</span><span>${total} درس</span><span>${sub.subscribed ? 'اشتراكك فعّال' : 'مشتركش'}</span></div>
        <div class="bar"><i style="width:${total ? Math.round(done / total * 100) : 0}%"></i></div>
        <div style="color:#d1fae5;font-size:12px;margin-top:6px">خلصت ${done} من ${total}</div>
        <div class="pill-row" style="margin-top:14px">
          ${sub.can_manage ? `<a class="btn btn-sm" href="#/teacher/${sub.id}">إدارة المادة</a>` : ''}
          ${!sub.subscribed && u.role === 'student' ? `<a class="btn btn-sm" href="#/paywall/${sub.id}">ترقية لفتح باقي الدروس</a>` : ''}
        </div>
      </div>
      <div style="margin-top:18px">
        ${sub.units.map((un, i) => {
          const open = S.openUnits[un.id] !== false && (S.openUnits[un.id] || i === 0);
          return `<div class="unit">
            <div class="unit-head" data-act="toggle-unit" data-unit="${un.id}">
              <div class="unit-num">${un.n}</div>
              <div style="flex:1"><h4>${esc(un.title)}</h4><div class="u-meta">${esc(un.pages || '')} · ${un.lessons.length} دروس</div></div>
              <span class="chip gray">${open ? '▲' : '▼'}</span>
            </div>
            ${open ? `<div class="unit-body">${un.lessons.map((l) => `
              <div class="lrow" data-act="open-lesson" data-code="${l.code}">
                <span class="code">${esc(l.code)}</span>
                <div class="t">${esc(l.title)}<div class="pg">${esc(l.pages || '')}</div></div>
                ${l.done ? '<span class="chip green">خلصته</span>' : ''}
                ${l.media && l.media.length ? '<span class="badge">' + ic('film',11) + '</span>' : ''}
                ${l.comments_count ? `<span class="badge">${ic('comment',11)} ${l.comments_count}</span>` : ''}
                ${canSee(l) ? (l.access === 'free' && !sub.subscribed ? '<span class="chip" style="font-size:10px">مجاني</span>' : '') : '<span class="badge">' + ic('lock',11) + ' مدفوع</span>'}
              </div>`).join('')}</div>` : ''}
          </div>`;
        }).join('')}
      </div>`;
  }

  /* ------------------------------ lesson ------------------------------ */
  async function lessonView(code) {
    const l = await DB.catalog.lesson(code);
    const u = DB.auth.current();
    const access = DB.access.check(l);
    const head = `
      <div class="page-head">
        <div>
          <div class="eyebrow"><a href="#/subject/${l.subject_id}">${esc(l.subject.title)}</a> · الوحدة ${l.unit.n}</div>
          <h1 class="h1">${esc(l.title)}</h1>
          <div class="sub">درس ${esc(l.code)} · ${esc(l.pages || '')} ${access.free ? '· مفتوح مجانًا' : ''}
            ${l.needs_teacher && ['teacher','admin'].indexOf(DB.auth.current().role) >= 0 ? '<span class="chip amber" style="margin-inline-start:6px">محتاج مراجعة معلم — محتواه قليل والأسئلة أقل من 5</span>' : ''}</div>
        </div>
        <div class="spacer"></div>
        ${access.allowed ? `<button class="btn btn-sm ${l.done ? 'btn-ghost' : ''}" data-act="mark-done" data-id="${l.id}" data-done="${l.done ? '0' : '1'}">${l.done ? ic('check',12) + ' خلصته' : 'علّمه كمكتمل'}</button>` : ''}
      </div>`;

    if (!access.allowed) {
      return head + `
        <div class="lockcard">
          <div class="big" style="color:var(--brand-700)">${ic('lock',36)}</div>
          <h3>الدرس ده في الجزء المدفوع</h3>
          <p class="sub" style="max-width:46ch">الخطة المجانية بتفتح الدرس الأول بس. الترقية بتفتح باقي دروس ${esc(l.subject.title)}: الشرح، الإنفوجرافيك، أوراق العمل، الكويزات، وفيديوهات الشرح.</p>
          <div class="pill-row">
            <a class="btn btn-primary" href="#/paywall/${l.subject_id}">ترقية الحساب</a>
            <a class="btn" href="#/lesson/1.1">شوف درس مجاني</a>
          </div>
        </div>`;
    }

    const counts = await DB.comments.counts(l.id);
    const tabs = `<div class="tabs">${TABS.map((t) => `<button class="tab ${S.tab === t.k ? 'active' : ''}" data-act="tab" data-tab="${t.k}">${t.label}${t.k === 'فيديو' && l.media.length ? ' ·' : ''}</button>`).join('')}</div>`;

    let body = '';
    if (S.tab === 'شرح') body = blocksHtml(l, counts);
    else if (S.tab === 'انفوجرافيك') body = infoHtml(l, counts);
    else if (S.tab === 'خريطة') body = diagramHtml(l);
    else if (S.tab === 'كروت') body = cardsHtml(l, counts);
    else if (S.tab === 'ورقة عمل') body = sheetHtml(l);
    else if (S.tab === 'كويز') body = quizHtml(l);
    else body = videoHtml(l);

    return head + tabs + `<div class="lesson-grid">
      <div>${body}</div>
      <aside class="side-comments">${commentsListHtml(l.id, 'all', 'كل التعليقات')}</aside>
    </div>
    <div class="pill-row" style="margin-top:16px;justify-content:space-between">
      ${l.prev ? `<a class="btn btn-sm" href="#/lesson/${l.prev.code}">→ ${esc(l.prev.title)}</a>` : '<span></span>'}
      ${l.next ? `<a class="btn btn-sm btn-primary" href="#/lesson/${l.next.code}">${esc(l.next.title)} ←</a>` : '<span></span>'}
    </div>`;
  }

  function bTools(lesson, ref, label, counts) {
    const n = counts && counts[ref] ? counts[ref] : 0;
    return `<div class="b-tools"><button class="b-btn" data-act="open-comments" data-lesson="${lesson.id}" data-block="${ref}" data-label="${esc(label)}">${ic('comment',11)} ${n ? n + ' تعليق' : 'علّق'}</button></div>`;
  }

  function blocksHtml(l, counts) {
    const bs = (l.content.blocks || []);
    if (!bs.length) return '<div class="card pad empty">مفيش شرح مكتوب للدرس ده لسه.</div>';
    return `<div class="card pad">` + bs.map((b, i) => {
      const ref = 'b:' + i, label = 'سطر ' + (i + 1);
      let inner = '';
      if (b.t === 'def') inner = `<div class="def">${nl(b.x)}</div>`;
      else if (b.t === 'note') inner = `<div class="note"><b>ملاحظة: </b>${nl(b.x)}</div>`;
      else if (b.t === 'ul') inner = `<ul class="ul">${(b.x || []).map((x) => `<li>${nl(x)}</li>`).join('')}</ul>`;
      else if (b.t === 'tbl') inner = `<table class="tbl"><thead><tr>${(b.head || []).map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${(b.rows || []).map((r) => `<tr>${r.map((c) => `<td>${nl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      else inner = `<p>${nl(b.x)}</p>`;
      return `<div class="block">${bTools(l, ref, label, counts)}${inner}</div>`;
    }).join('') + `<div class="sep"></div><div class="pill-row"><button class="btn btn-sm" data-act="open-comments" data-lesson="${l.id}" data-block="general" data-label="تعليق عام على الدرس">${ic('comment',11)} أضف تعليق على الدرس</button></div></div>`;
  }

  const clip = (t, n) => {
    const s0 = String(t || '').replace(/\s+/g, ' ').trim();
    if (s0.length <= n) return s0;
    const cut = s0.slice(0, n);
    const sp = cut.lastIndexOf(' ');
    return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[،.:؛]$/, '') + '…';
  };

  /* الخريطة الذهنية بتتولد من بنية الدرس نفسه (مفيش بيانات إضافية مطلوبة) */
  function mindMapFor(l) {
    const c = l.content || {};
    const b = c.blocks || [];
    const br = [];
    const paras = b.filter((x) => x.t === 'p' && x.x);
    const def = b.find((x) => x.t === 'def' && x.x);
    const uls = b.filter((x) => x.t === 'ul');
    const tbls = b.filter((x) => x.t === 'tbl');
    const note = b.find((x) => x.t === 'note' && x.x);
    const cards = c.cards || [];
    const info = (c.infographics || [])[0] || {};
    const infoCards = (info.cards || []).filter((x) => x.h);

    if (def) br.push({ t: 'المفهوم', c: 'teal', leaves: [clip(def.x, 90)] });
    else if (paras.length) br.push({ t: 'المفهوم', c: 'teal', leaves: [clip(paras[0].x, 90)] });

    if (uls.length) {
      const items = uls.reduce((a, x) => a.concat(x.x || []), []).slice(0, 4).map((x) => clip(x, 55));
      if (items.length) br.push({ t: 'النقاط الأساسية', c: 'emerald', leaves: items });
    }

    tbls.slice(0, 2).forEach((tb) => {
      const rows = (tb.rows || []).map((r) => clip(r[0], 45)).slice(0, 4);
      if (rows.length) br.push({ t: (tb.head && tb.head[0]) || 'جدول', c: 'amber', leaves: rows });
    });

    if (note) br.push({ t: 'مثال من الكتاب', c: 'violet', leaves: [clip(note.x, 95)] });

    /* الدروس اللي نصها فقرات بس: ناخد الفقرات كفرع */
    const rest = def ? paras : paras.slice(1);
    if (rest.length && br.length < 5) {
      br.push({ t: 'من نص الدرس', c: 'emerald', leaves: rest.slice(0, 3).map((x) => clip(x.x, 60)) });
    }

    /* أفكار الإنفوجرافيك كعناوين قصيرة */
    if (infoCards.length && br.length < 5) {
      br.push({ t: 'أفكار الدرس', c: 'violet', leaves: infoCards.map((x) => clip(x.h, 40)).slice(0, 4) });
    }

    if (cards.length) {
      const qs = cards.slice(0, 3).map((x) => clip(x[0], 50)).filter(Boolean);
      if (qs.length) br.push({ t: 'أسئلة للمراجعة', c: 'sky', leaves: qs });
    }

    if ((l.practice || []).length) {
      br.push({ t: 'كويز الدرس', c: 'rose', leaves: [l.practice.length + ' أسئلة تفاعلية', 'بتصحيح وتفسير فوري'] });
    }

    /* دروس الأوراق والتطبيقات: نصها فقرة واحدة — نفكّكها لخطوات */
    if (br.length < 3 && paras.length) {
      const parts = String(paras[0].x).split(/[.؟!،]\s*/).map((x) => x.trim()).filter((x) => x.length > 12);
      const leaves = parts.slice(0, 4).map((x) => clip(x, 45));
      if (leaves.length >= 2) br.push({ t: 'المطلوب منك', c: 'amber', leaves });
    }
    if (br.length < 3 && c.sim) {
      br.push({ t: 'تدريب تفاعلي', c: 'rose', leaves: ['افتح تبويب الورقة وحل خطوة بخطوة', 'النتيجة بتتحفظ مع تقدّمك'] });
    }

    return { center: l.title, code: l.code, pages: l.pages, branches: br.filter((x) => x.leaves.length).slice(0, 6) };
  }

  function diagramHtml(l) {
    const kind = l.template || 'radial';
    const me = DB.auth.current();
    const canPick = me && (me.role === 'admin' || (l.subject && l.subject.owner_id === me.id));
    const picker = canPick ? `<div class="tpl-row">
      <span class="hint" style="font-weight:700">شكل المخطط:</span>
      ${DIAGRAMS.TYPES.map((t) => `<button class="tpl-btn ${t.k === kind ? 'on' : ''}" data-act="tpl" data-id="${l.id}" data-kind="${t.k}">${t.name}</button>`).join('')}
    </div>` : '';
    const nb = (kind === 'radial' && window.NB) ? window.NB.boardFor(l) : '';
    if (nb) return picker + '<div class="card pad">' + nb + '</div>';
    return picker + DIAGRAMS.render(kind, mindMapFor(l));
  }

  function mindMapHtml(l) {
    const m = mindMapFor(l);
    if (!m.branches.length) return '<div class="card pad empty">الخريطة الذهنية بتتولد من محتوى الدرس — الدرس ده لسه مفيش فيه محتوى.</div>';
    return `<div class="card pad">
      <div class="pill-row" style="justify-content:space-between;margin-bottom:6px">
        <div><b>الخريطة الذهنية للدرس</b><div class="hint">اتولدت من محتوى الدرس نفسه — ${m.branches.length} فروع</div></div>
        <button class="btn btn-sm" data-act="print">${ic('print',12)} طباعة</button>
      </div>
      <div class="mm">
        <div class="mm-center">
          <div class="mm-code">درس ${esc(m.code)}${m.pages ? ' · ' + esc(m.pages) : ''}</div>
          <h3>${esc(m.center)}</h3>
        </div>
        <div class="mm-branches">
          ${m.branches.map((b) => `<div class="mm-branch mm-${b.c}">
            <div class="mm-t">${esc(b.t)}</div>
            <ul>${b.leaves.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          </div>`).join('')}
        </div>
      </div>
    </div>`;
  }

  function infoHtml(l, counts) {
    const pages = l.content.infographics || [];
    const nbBoard = (window.NB && window.NB.boardFor) ? window.NB.boardFor(l) : '';
    const nbCard = nbBoard ? `<div class="card pad" style="margin-bottom:14px">${nbBoard}</div>` : '';
    if (!pages.length) return nbCard || '<div class="card pad empty">الإنفوجرافيك لسه ما اتعملش للدرس ده.</div>';
    return nbCard + pages.map((p, pi) => `<div class="card pad" style="margin-bottom:14px">
      <div class="pill-row" style="justify-content:space-between">
        <div><div class="eyebrow">${esc(p.unitLabel || '')}</div><h3 style="font-size:17px">${esc(p.title || '')}</h3>
        <div class="hint">${esc(p.subtitle || '')}</div></div>
        <button class="b-btn" data-act="open-comments" data-lesson="${l.id}" data-block="info:${pi}" data-label="إنفوجرافيك: ${esc(p.title || '')}">${ic('comment',11)} علّق على الإنفوجرافيك</button>
      </div>
      <div class="info-grid" style="margin-top:12px">
        ${(p.cards || []).map((c) => `<div class="icard">
          <div class="n">${esc(c.n)}</div><h5>${esc(c.h)}</h5><p>${nl(c.b)}</p>
          <div style="margin-top:8px"><button class="b-btn" data-act="open-comments" data-lesson="${l.id}" data-block="info:${pi}:${esc(c.n)}" data-label="كارت ${esc(c.n)}: ${esc(c.h)}">${ic('comment',11)}</button></div>
        </div>`).join('')}
      </div></div>`).join('');
  }

  function cardsHtml(l, counts) {
    const cards = l.content.cards || [];
    if (!cards.length) return '<div class="card pad empty">مفيش فلاش كاردز للدرس ده.</div>';
    return `<div class="card pad"><div class="pill-row" style="justify-content:space-between;margin-bottom:10px">
      <div><b>${cards.length} كارت</b> <span class="hint">اضغط على الكارت يظهر الجواب</span></div>
      <button class="b-btn" data-act="open-comments" data-lesson="${l.id}" data-block="cards" data-label="الفلاش كاردز">${ic('comment',11)} تعليقات</button></div>
      <div class="flash">${cards.map((c) => `<div class="flip" data-act="flip"><div class="q">${esc(c[0])}</div><div class="a">${nl(c[1])}</div></div>`).join('')}</div></div>`;
  }

  function sheetHtml(l) {
    const qs = l.practice || [];
    return `<div class="card pad">
      <div class="pill-row" style="justify-content:space-between;margin-bottom:10px">
        <div><b>ورقة عمل: ${esc(l.title)}</b><div class="hint">${esc(l.pages || '')} · ${qs.length} سؤال</div></div>
        <button class="btn btn-sm" data-act="print">${ic('print',12)} طباعة / PDF</button>
      </div>
      ${qs.length ? qs.map((q, i) => `<div style="border-bottom:1px solid var(--line);padding:10px 0">
        <div style="font-weight:700;font-size:13.5px">${i + 1}. ${esc(q.q)}</div>
        <div class="hint" style="margin-top:4px">${(q.o || []).map((o, j) => ['أ', 'ب', 'ج', 'د'][j] + ') ' + esc(o[0])).join('   ')}</div>
      </div>`).join('') : '<div class="empty">مفيش أسئلة على الدرس ده.</div>'}
      <div class="small-note" style="margin-top:10px">في النسخة النهائية: ورقة العمل تتولد PDF باسم الطالب وتتصحح تلقائيًا.</div>
    </div>`;
  }

  function quizHtml(l) {
    const qs = l.practice || [];
    if (!qs.length) return '<div class="card pad empty">مفيش كويز على الدرس ده لسه.</div>';
    let right = 0, answered = 0;
    qs.forEach((q) => { const st = S.quiz[q.id]; if (st) { answered++; if (st.pick === q.a) right++; } });
    return `<div class="card pad">
      <div class="pill-row" style="justify-content:space-between;margin-bottom:12px">
        <div><b>كويز الدرس</b><div class="hint">${qs.length} سؤال · صح/غلط مع تفسير</div></div>
        <span class="chip ${answered === qs.length ? (right === qs.length ? 'green' : 'amber') : 'gray'}">${answered ? right + ' / ' + qs.length : 'لسه مبدءتش'}</span>
      </div>
      ${qs.map((q) => {
        const st = S.quiz[q.id] || {};
        return `<div class="q"><div class="qq">${esc(q.q)}</div>
          ${(q.o || []).map((o, i) => {
            const cls = st.checked ? (i === q.a ? 'ok' : (st.pick === i ? 'bad' : '')) : (st.pick === i ? 'sel' : '');
            return `<div class="opt ${cls}" data-act="opt" data-q="${q.id}" data-i="${i}"><span class="k">${['أ', 'ب', 'ج', 'د'][i]}</span><span>${esc(o[0])}</span></div>`;
          }).join('')}
          ${st.checked ? `<div class="exp">${st.pick === q.a ? 'صح. ' : 'غلط — الإجابة الصح: ' + ['أ', 'ب', 'ج', 'د'][q.a] + '. '}${esc(q.e || '')}</div>` : ''}
        </div>`;
      }).join('')}
    </div>`;
  }

  var LOCAL_VIDEOS = { '1.1': ['ماهية المحاسبة والمبادئ والأسس','6:15'], '1.2': ['المعادلة المحاسبية وهيكل المركز المالي','5:08'], '1.3': ['قاعدة القيد المزدوج وقواعد التسجيل','5:17'], '1.4': ['ميزان المراجعة واكتشاف الأخطاء','5:30'], '1.5': ['من ميزان المراجعة إلى الحسابات الختامية','5:35'], '1.6': ['طريقة الإجابة التحليلية: الحكم - التفسير - الدليل','6:25'], '1.7': ['سؤال JRE للوحدة الأولى وتطبيق تحليل المعاملات','6:39'], '1.8': ['ورقة عمل: ميزان مراجعة منشأة سلمى','6:49'], '2.1': ['قاعدة القيد المزدوج وتحليل المعاملة','6:12'], '2.2': ['منطق المدين والدائن وتصنيف الحسابات','5:55'], '2.3': ['حسابات الأستاذ وترحيل المعاملات','5:48'], '2.4': ['ميزان المراجعة وأخطاؤه','5:51'], '2.5': ['سؤال JRE للوحدة الثانية وحالة شركة النور','5:56'] };
  var POSTERS = { '2.1':1,'2.2':1,'2.3':1,'2.4':1,'2.5':1 };
  function localVideoHtml(l) {
    var v = LOCAL_VIDEOS[String(l.code)];
    if (!v) return '';
    var src = './videos/lesson-' + String(l.code).replace('.', '-') + '.mp4';
    return '<div class="video" style="margin-bottom:12px"><video controls preload="metadata" playsinline style="width:100%;border-radius:12px;background:#000;display:block"' + (POSTERS[String(l.code)] ? ' poster="./videos/lesson-' + String(l.code).replace('.', '-') + '.jpg"' : '') + ' data-local-video="' + esc(String(l.code)) + '"></video><div class="cap"><b>' + esc(v[0]) + '</b><span>' + v[1] + '</span></div></div>';
  }
  function videoHtml(l) {
    const vids = l.media || [];
    const canManage = DB.auth.current().role === 'admin' || l.subject.owner_id === DB.auth.current().id;
    return `<div class="card pad">
      <h3 style="margin-bottom:10px">فيديوهات الشرح</h3>
      ${localVideoHtml(l)}
      ${vids.length ? vids.map((m) => `
        <div class="video ${m.youtube_id ? '' : 'empty'}" style="margin-bottom:12px">
          <div class="frame">
            <span class="tag chip">${esc(m.part || 'شرح')}</span>
            ${m.youtube_id
              ? `<iframe src="https://www.youtube-nocookie.com/embed/${esc(m.youtube_id)}" title="${esc(m.title || '')}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`
              : `<div class="play" data-act="open-comments" data-lesson="${l.id}" data-block="video" data-label="فيديو الشرح">${ic('film',18)}</div>`}
          </div>
          <div class="cap"><b style="color:#fff">${esc(m.title || 'فيديو الشرح')}</b><span>${esc(m.duration || '')}</span>
          <span style="margin-inline-start:auto">${m.youtube_id ? 'يوتيوب غير مدرج' : 'مكان الفيديو — لسه فاضي'}</span></div>
        </div>`).join('') : `<div class="video empty"><div class="frame"><div class="play">${ic('film',18)}</div></div><div class="cap">مكان فيديو الشرح — المعلم بيرفعه لكل جزء</div></div>`}
      <div class="pill-row" style="margin-top:12px"><button class="btn btn-sm" data-act="open-comments" data-lesson="${l.id}" data-block="video" data-label="فيديو الشرح">💬 تعليقات على الفيديو</button></div>
      ${canManage ? `<div class="sep"></div>
        <details><summary style="cursor:pointer;font-weight:800;font-size:13px">إضافة / تعديل فيديو الدرس</summary>
        <form data-form="video" data-lesson="${l.id}" style="margin-top:10px">
          <div class="grid g2">
            <div class="field"><label>الجزء</label><select name="part">${TABS.map((t) => `<option>${t.k}</option>`).join('')}</select></div>
            <div class="field"><label>لينك الفيديو من يوتيوب</label><input name="youtube" placeholder="https://youtu.be/XXXXXXXXXXX" dir="ltr"></div>
          </div>
          <div class="field"><label>عنوان الفيديو</label><input name="title" placeholder="فيديو شرح: ..."></div>
          <button class="btn btn-primary btn-sm" type="submit">حفظ</button>
          <div class="hint" style="margin-top:6px">الفيديو يترفع على قناتك على يوتيوب (غير مدرج) واللينك بيتحط هنا — المشغّل جوه الدرس، ومفيش تكلفة استضافة عندنا.</div>
        </form></details>` : ''}
    </div>`;
  }

  /* ----------------------------- comments ----------------------------- */
  function commentRows(rows) {
    if (!rows.length) return '<div class="empty">مفيش تعليقات هنا لسه. كن أول واحد يعلّق.</div>';
    const u = DB.auth.current();
    return rows.map((c) => `<div class="cmt ${c.deleted_at ? 'deleted' : ''}">
      <div class="ch">
        <span class="avatar ${c.author_role === 'teacher' ? 't' : c.author_role === 'admin' ? 'a' : ''}" style="width:22px;height:22px;font-size:10px">${esc(initial(c.author))}</span>
        <b>${esc(c.author)}</b>
        <span class="chip ${roleClass(c.author_role)}" style="font-size:10px;padding:1px 6px">${roleLabel(c.author_role)}</span>
        <span class="when">${fmt(c.created_at)}</span>
      </div>
      <p>${nl(c.body)}</p>
      ${c.hidden ? `<div class="warnbox" style="margin:6px 0;font-size:11.5px">مخفي ${c.hidden_by_name ? 'بواسطة ' + esc(c.hidden_by_name) : ''}${c.hidden_reason ? ' — ' + esc(c.hidden_reason) : ''}</div>` : ''}
      <div class="acts">
        ${c.block_ref && c.block_ref !== 'general' ? `<span class="anchor">${esc(anchorLabel(c.block_ref))}</span>` : ''}
        ${c.deleted_at ? `<span class="hint">محذوف ${c.deleted_by_name ? 'بواسطة ' + esc(c.deleted_by_name) : ''} — البيانات محفوظة في السجل</span>` : ''}
        ${c.can_hide ? `<button class="b-btn" data-act="hide-comment" data-id="${c.id}">${ic('shield',11)} إخفاء</button>` : ''}
        ${c.can_unhide ? `<button class="b-btn" data-act="unhide-comment" data-id="${c.id}">${ic('undo',11)} إرجاع</button>` : ''}
        ${c.can_delete ? `<button class="b-btn" data-act="del-comment" data-id="${c.id}">${ic('trash',11)} حذف</button>` : ''}
        ${c.can_restore ? `<button class="b-btn" data-act="restore-comment" data-id="${c.id}">${ic('undo',11)} استرجاع</button>` : ''}
      </div></div>`).join('');
  }
  function anchorLabel(ref) {
    if (ref.startsWith('b:')) return 'سطر ' + (+ref.slice(2) + 1);
    if (ref.startsWith('info:')) return 'إنفوجرافيك';
    if (ref === 'video') return 'فيديو الشرح';
    if (ref === 'cards') return 'فلاش كاردز';
    return ref;
  }
  function hydrateVideos() {
    document.querySelectorAll('video[data-local-video]').forEach(function (v) {
      if (v.__h) return; v.__h = 1;
      var code = v.getAttribute('data-local-video'), tries = 0;
      function setMsg(t) { var c = v.parentNode && v.parentNode.querySelector('.cap span'); if (c) c.textContent = t; }
      async function load(resume) {
        try {
          if (!DB.lessonVideos) throw new Error('no media');
          var url = await DB.lessonVideos.videoUrl(code);
          v.src = url;
          if (resume) v.addEventListener('loadedmetadata', function () { try { v.currentTime = resume.t; if (resume.play) v.play(); } catch (e) {} }, { once: true });
        } catch (e) { setMsg('مش متاح لحسابك'); }
      }
      var lastT = 0, wasPlaying = false;
      v.addEventListener('timeupdate', function () { if (v.currentTime > 0) lastT = v.currentTime; wasPlaying = !v.paused; });
      v.addEventListener('loadeddata', function () { tries = 0; });
      v.addEventListener('error', function () { if (tries++ < 3) load({ t: lastT, play: wasPlaying }); else setMsg('تعذر تشغيل الفيديو، حدّث الصفحة'); });
      load();
    });
  }
  async function hydrate() {
    hydrateVideos();
    const nodes = Array.from(document.querySelectorAll('[data-comments]'));
    for (const n of nodes) {
      const [lid, block] = n.dataset.comments.split('|');
      try { n.innerHTML = commentRows(await DB.comments.list(lid, block === 'all' ? null : block)); }
      catch (e) { n.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; }
    }
  }
  function inlineComments(lessonId, block, label) {
    return `<section class="cmt-inline" id="cmt-inline">
        <div class="dh"><div style="flex:1"><b>التعليقات</b><div class="hint">${esc(label || '')}</div></div>
        <button class="btn btn-sm" data-act="close-drawer">× إغلاق</button></div>
        <div class="db" data-comments="${lessonId}|${block || 'general'}"></div>
        <div class="df"><form data-form="comment" data-lesson="${lessonId}">
          <textarea name="body" placeholder="اكتب تعليقك…" required style="width:100%;min-height:64px;border:1px solid var(--line);border-radius:10px;padding:9px;font-family:inherit;font-size:13px;resize:vertical"></textarea>
          <button class="btn btn-primary btn-sm" type="submit" style="width:100%;margin-top:8px">إرسال التعليق</button>
          <div class="hint" style="margin-top:6px">التعليق بيتسجل باسمك ووقته، ومحدش يقدر يمسحه غيرك (أو الإدارة).</div>
        </form></div>
      </section>`;
  }
  /* التعليقات بتفتح في مكانها جوه الصفحة (مفيش طبقات ثابتة جوه إطار العارض) */
  function mountComments() {
    const d = S.drawer;
    if (!d || document.getElementById('cmt-inline')) return;
    const block = d.block || 'general';
    const panel = inlineComments(d.lessonId, block, d.label);
    let host = null;
    try {
      const btns = document.querySelectorAll('[data-act="open-comments"]');
      for (const b of btns) { if ((b.dataset.block || 'general') === block) { host = b.closest('.block, .icard, .card, .pill-row'); if (host) break; } }
    } catch (e) {}
    if (host) host.insertAdjacentHTML('afterend', panel);
    else { const v = document.getElementById('view'); if (v) v.insertAdjacentHTML('afterbegin', panel); }
    try { hydrate(); } catch (e) {}
  }
  function commentsListHtml(lessonId, block, title) {
    return `<div class="card">
      <div class="pill-row" style="justify-content:space-between;padding:12px 14px;border-bottom:1px solid var(--line)">
        <b style="font-size:13px">${esc(title)}</b>
        <button class="b-btn" data-act="open-comments" data-lesson="${lessonId}" data-block="${block}" data-label="${esc(title)}">${ic('plus',11)} تعليق</button>
      </div>
      <div style="padding:12px 14px;max-height:520px;overflow:auto" data-comments="${lessonId}|${block}"></div>
    </div>`;
  }

  /* ------------------------------ teacher ------------------------------ */
  async function teacherView(id) {
    if (id) return manageView(id);
    const u = DB.auth.current();
    if (u.role === 'student') throw new Error('لوحة المعلم للمعلمين والإدارة بس.');
    const subs = await DB.teacher.mySubjects();
    const ups = await DB.uploads.mine();
    return `
      <div class="page-head">
        <div><div class="eyebrow">لوحة المعلم</div><h1 class="h1">موادي</h1>
        <div class="sub">ارفع ملفك باسم المادة اللي تحبها، وفريق المنصة بيحوّله وينشره — وتتابع الحالة من "طلباتي".</div></div>
      </div>
      <div class="grid g3" style="margin-bottom:16px">
        <div class="kpi"><b>${subs.length}</b><span>مادة</span></div>
        <div class="kpi"><b>${subs.reduce((a, s) => a + s.lessons_count, 0)}</b><span>درس</span></div>
        <div class="kpi"><b>${subs.reduce((a, s) => a + s.comments_count, 0)}</b><span>تعليق من الطلبة</span></div>
      </div>
      <div class="grid g2">
        ${subs.map((s) => `<div class="card pad">
          <div class="pill-row" style="justify-content:space-between">
            <span class="chip ${s.status === 'published' ? 'green' : s.status === 'archived' ? 'red' : 'amber'}">${s.status === 'published' ? 'منشورة' : s.status === 'archived' ? 'مؤرشفة' : 'مسودة'}</span>
            <span class="hint">${s.units_count} وحدات · ${s.lessons_count} درس · ${s.free_count} مجاني</span>
          </div>
          <h3 style="margin:10px 0 4px">${esc(s.title)}</h3>
          <div class="sub">${esc(s.grade || '')} ${esc(s.term || '')}</div>
          <div class="pill-row" style="margin-top:12px">
            <a class="btn btn-primary btn-sm" href="#/teacher/${s.id}">إدارة المحتوى</a>
            ${s.status !== 'published' ? `<button class="btn btn-sm" data-act="publish" data-id="${s.id}" data-status="published">نشر</button>` : `<button class="btn btn-sm" data-act="publish" data-id="${s.id}" data-status="draft">إلغاء النشر</button>`}
          </div>
        </div>`).join('')}
      </div>
      <div class="card pad" style="margin-top:16px;border-color:var(--brand-100)">
        <h3 style="margin-bottom:6px">${ic('plus',16)} ارفع مادة للتحويل والنشر</h3>
        <p class="sub">اختار الملف واسم المادة اللي تحب تظهر بيه. الفريق بيحوّله لتنسيق المنصة، يراجعه، وينشره — وتتابع الحالة من "طلباتي".</p>
        <form data-form="upload">
          <div class="grid g3">
            <div class="field"><label>اسم المادة</label><input name="title" placeholder="مثال: الاقتصاد" required></div>
            <div class="field"><label>الصف</label><input name="grade" placeholder="الثانية الثانوية"></div>
            <div class="field"><label>الترم</label><input name="term" placeholder="الترم الأول"></div>
          </div>
          <div class="grid g2">
            <div class="field"><label>الملف (نص / Markdown / JSON)</label><input type="file" name="file" accept=".txt,.md,.markdown,.json"></div>
            <div class="field"><label>أو الصق المحتوى</label><textarea name="text" placeholder="الوحدة 1: ...&#10;الدرس 1.1: ..."></textarea></div>
          </div>
          <div class="field"><label>ملاحظات للمراجعة</label><input name="note" placeholder="مثال: الدرس الثالث لسه ناقص"></div>
          <button class="btn btn-primary btn-sm" type="submit">إرسال الطلب</button>
        </form>
      </div>
      <div class="card pad" style="margin-top:12px">
        <h3 style="margin-bottom:10px">طلباتي</h3>
        ${ups.length ? ups.map((x) => `<div style="display:flex;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:9px 0">
          <div style="flex:1"><b>${esc(x.title)}</b><div class="hint">${esc(x.filename)} · ${fmt(x.created_at)}</div></div>
          <span class="chip ${upClass(x.status)}">${upLabel(x.status)}</span>
          ${x.subject_id ? `<a class="btn btn-sm" href="#/subject/${x.subject_id}">افتح المادة</a>` : ''}
        </div>`).join('') : '<div class="empty">مفيش طلبات لسه.</div>'}
      </div>
      <div class="card pad" style="margin-top:16px">
        <h3 style="margin-bottom:10px">إضافة مادة جديدة</h3>
        <form data-form="subject">
          <div class="grid g2">
            <div class="field"><label>اسم المادة</label><input name="title" placeholder="مثال: الاقتصاد" required></div>
            <div class="field"><label>الصف</label><input name="grade" placeholder="الثانية الثانوية — البكالوريا المصرية"></div>
            <div class="field"><label>الترم</label><input name="term" placeholder="الترم الأول"></div>
            <div class="field"><label>وصف قصير</label><input name="description" placeholder="عن المادة في سطر"></div>
          </div>
          <button class="btn btn-primary" type="submit">إنشاء المادة (مسودة)</button>
        </form>
      </div>`;
  }

  async function manageView(id) {
    const sub = await DB.catalog.subject(id);
    if (!sub.can_manage) throw new Error('المادة دي مش بتاعتك — مينفعش تعدل فيها.');
    const allLessons = sub.units.reduce((a, u) => a + u.lessons.length, 0);
    const lessonIds = sub.units.reduce((a, u) => a.concat(u.lessons.map((l) => l.id)), []);
    const modComments = [];
    for (const lid of lessonIds.slice(0, 6)) {
      const rows = await DB.comments.list(lid, null);
      rows.forEach((r) => modComments.push(r));
    }
    modComments.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    modComments.splice(8);
    const bans = await DB.moderation.list(sub.id);
    const codes = await DB.codes.list(sub.id);
    const allUsers = (DB.auth.current().role === 'admin') ? await DB.admin.users() : [];
    const base = allUsers.length ? allUsers : [
      { id: 'u-student', name: 'سارة محمد', role: 'student' },
      { id: 'u-student2', name: 'يوسف علي', role: 'student' }
    ];
    const seen = {};
    modComments.forEach((c) => { if (c.author_role === 'student') seen[c.user_id] = true; });
    const students = base.filter((x) => x.role === 'student')
      .sort((a, b) => (seen[b.id] ? 1 : 0) - (seen[a.id] ? 1 : 0));
    return `
      <div class="page-head">
        <div><div class="eyebrow"><a href="#/teacher">لوحة المعلم</a> · إدارة المادة</div>
        <h1 class="h1">${esc(sub.title)}</h1>
        <div class="sub">${sub.units.length} وحدات · ${allLessons} درس · صاحبها: ${esc(sub.owner)}</div></div>
        <div class="spacer"></div>
        <div class="pill-row">
          <span class="chip ${sub.status === 'published' ? 'green' : 'amber'}">${sub.status === 'published' ? 'منشورة' : 'مسودة'}</span>
          ${sub.status === 'published'
            ? `<button class="btn btn-sm" data-act="publish" data-id="${sub.id}" data-status="draft">إلغاء النشر</button>`
            : `<button class="btn btn-primary btn-sm" data-act="publish" data-id="${sub.id}" data-status="published">نشر المادة</button>`}
          <a class="btn btn-sm" href="#/subject/${sub.id}">معاينة كطالب</a>
        </div>
      </div>
      <div class="grid g2">
        <div>
          ${sub.units.map((un) => `<div class="unit">
            <div class="unit-head"><div class="unit-num">${un.n}</div>
              <div style="flex:1"><h4>${esc(un.title)}</h4><div class="u-meta">${esc(un.pages || '')} · ${un.lessons.length} دروس</div></div></div>
            <div class="unit-body">${un.lessons.map((l) => `<div class="lrow">
              <span class="code">${esc(l.code)}</span>
              <div class="t">${esc(l.title)}<div class="pg">${esc(l.pages || '')} · ${(l.content.blocks || []).length} فقرة · ${(l.content.cards || []).length} كارت · ${(l.practice || []).length} سؤال</div></div>
              <button class="b-btn" data-act="toggle-access" data-id="${l.id}" data-access="${l.access === 'free' ? 'paid' : 'free'}" title="اضغط لتغيير النوع">${l.access === 'free' ? 'مجاني' : 'مدفوع'}</button>
              <select data-act="tpl" data-id="${l.id}" style="font-size:11px;border-radius:8px;padding:4px 6px">
                ${DIAGRAMS.TYPES.map((t) => `<option value="${t.k}" ${(l.template || 'radial') === t.k ? 'selected' : ''}>${t.short}</option>`).join('')}
              </select>
              <span class="chip ${l.status === 'published' ? 'green' : 'gray'}" style="font-size:10px">${l.status === 'published' ? 'منشور' : 'مسودة'}</span>
            </div>`).join('') || '<div class="empty">مفيش دروس في الوحدة دي.</div>'}</div>
          </div>`).join('') || '<div class="card pad empty">مفيش وحدات. ابدأ بإضافة وحدة.</div>'}
          <div class="card pad" style="margin-top:12px">
            <h3 style="margin-bottom:10px">إضافة وحدة</h3>
            <form data-form="unit" data-subject="${sub.id}">
              <div class="grid g2">
                <div class="field"><label>عنوان الوحدة</label><input name="title" placeholder="الوحدة 1: ..." required></div>
                <div class="field"><label>الصفحات</label><input name="pages" placeholder="ص 11 - 34"></div>
              </div>
              <div class="field"><label>الفكرة الكبيرة</label><input name="big" placeholder="سطر واحد يلخص الوحدة"></div>
              <button class="btn btn-primary btn-sm" type="submit">إضافة الوحدة</button>
            </form>
          </div>
        </div>
        <div>
          <div class="card pad" style="margin-bottom:12px">
            <h3 style="margin-bottom:6px">${ic('shield',16)} الإشراف على التعليقات</h3>
            <p class="sub">إخفاء تعليق مخالف، أو حظر طالب من التعليق على المادة دي. مفيش حذف نهائي — الإدارة تقدر ترجع أي إجراء.</p>
            <div class="sep"></div>
            <b style="font-size:13px">آخر التعليقات</b>
            <div style="margin-top:8px;max-height:260px;overflow:auto">
              ${modComments.length ? modComments.map((c) => `<div class="cmt ${c.hidden ? 'deleted' : ''}">
                <div class="ch"><b>${esc(c.author)}</b><span class="chip ${roleClass(c.author_role)}" style="font-size:10px;padding:1px 6px">${roleLabel(c.author_role)}</span><span class="when">${fmt(c.created_at)}</span></div>
                <p>${nl(c.body)}</p>
                <div class="acts">
                  ${c.hidden ? `<span class="chip red" style="font-size:10px">مخفي</span><button class="b-btn" data-act="unhide-comment" data-id="${c.id}">${ic('undo',11)} إرجاع</button>`
                             : `<button class="b-btn" data-act="hide-comment" data-id="${c.id}">${ic('shield',11)} إخفاء</button>`}
                  ${c.author_role === 'student' ? `<button class="b-btn" data-act="ban-now" data-id="${c.user_id}">حظر الطالب</button>` : ''}
                </div></div>`).join('') : '<div class="empty">مفيش تعليقات على المادة دي.</div>'}
            </div>
            <div class="sep"></div>
            <b style="font-size:13px">المحظورون (${bans.length})</b>
            ${bans.length ? bans.map((b) => `<div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:7px 0">
              <div style="flex:1"><b style="font-size:12.5px">${esc(b.student)}</b><div class="hint">${esc(b.reason)} · ${fmt(b.created_at)}</div></div>
              <button class="b-btn" data-act="unban" data-id="${b.id}">فك الحظر</button>
            </div>`).join('') : '<div class="hint" style="margin:6px 0">مفيش طلبة محظورين.</div>'}
            <form data-form="ban" data-subject="${sub.id}" style="margin-top:10px">
              <div class="grid g2">
                <div class="field"><label>حظر طالب</label><select name="student">${students.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></div>
                <div class="field"><label>السبب</label><input name="reason" placeholder="مثال: إساءة أو كلام خارج الموضوع"></div>
              </div>
              <button class="btn btn-danger btn-sm" type="submit">حظر من التعليق على المادة</button>
            </form>
          </div>
          <div class="card pad">
            <h3 style="margin-bottom:6px">${ic('spark',16)} استيراد محتوى من ملف</h3>
            <p class="sub">ارفع ملف (نص/Markdown/JSON) أو الصق المحتوى، والتحويل بيحصل جوه المنصة بدون أي خدمة مدفوعة، وتشوف معاينة قبل الحفظ.</p>
            <form data-form="import" data-subject="${sub.id}">
              <div class="field"><label>الملف</label><input type="file" name="file" accept=".txt,.md,.markdown,.json"></div>
              <div class="field"><label>أو الصق المحتوى هنا</label><textarea name="text" placeholder="الوحدة 1: مدخل...&#10;الدرس 1.1: ...&#10;تعريف: ..."></textarea></div>
              <div class="field"><label>ضيف الدروس على وحدة</label>
                <select name="unit"><option value="new">وحدة جديدة (من الملف)</option>${sub.units.map((un) => `<option value="${un.id}">${esc(un.title)}</option>`).join('')}</select>
              </div>
              <button class="btn btn-primary btn-sm" type="submit" style="width:100%">حوّل وعاين</button>
            </form>
            <div class="small-note" style="margin-top:10px">التنسيق المطلوب: <b>الوحدة 1:</b> ثم <b>الدرس 1.1:</b> ثم فقرات، و«تعريف:» و«ملاحظة:» و«- » للنقاط، و«س: / ج:» للكروت، و«كويز:» للأسئلة.</div>
          </div>
          ${codesCard(sub, codes)}
          ${S.preview ? previewHtml() : ''}
        </div>
      </div>`;
  }

  /* ------------------------ أكواد التفعيل (لوحة المعلم) ------------------------ */
  function codeStatus(c) {
    const max = c.max_uses || 1;
    const used = (c.used_count || 0) >= max;
    const exp = c.expires_at && new Date(c.expires_at).getTime() < Date.now();
    if (used) return ['خلص', 'red'];
    if (exp) return ['منتهي', 'amber'];
    return ['شغال', 'green'];
  }
  function codesCard(sub, codes) {
    return `<div class="card pad" id="codes" style="margin-top:14px;border-color:var(--brand-100)">
      <div class="pill-row" style="justify-content:space-between">
        <h3 style="margin:0">${ic('spark',16)} أكواد التفعيل</h3>
        <span class="chip">${codes.length} كود</span>
      </div>
      <p class="sub" style="margin:6px 0 10px">الكود بيفتح باقي دروس المادة للطالب لمدة الأيام اللي تحددها، وبيتقفل بعد عدد الاستخدامات.</p>
      <form data-form="gen-code" data-subject="${sub.id}">
        <div class="grid g3">
          <div class="field"><label>عدد الأيام</label><input name="days" type="number" min="1" value="30" required></div>
          <div class="field"><label>عدد الاستخدامات</label><input name="maxUses" type="number" min="1" value="5" required></div>
          <div class="field"><label>ينتهي في (اختياري)</label><input name="expires" type="date"></div>
        </div>
        <button class="btn btn-primary btn-sm" type="submit">إنشاء كود</button>
      </form>
      <div class="sep"></div>
      ${codes.length ? `<div class="tbl-wrap"><table class="data">
        <thead><tr><th>الكود</th><th>الأيام</th><th>الاستخدامات</th><th>الانتهاء</th><th>الإنشاء</th><th>الحالة</th><th></th></tr></thead>
        <tbody>${codes.map((c) => {
          const st = codeStatus(c);
          return `<tr>
            <td class="mono" style="font-size:12.5px;letter-spacing:.5px">${esc(c.code)}</td>
            <td>${c.days}</td>
            <td>${c.used_count || 0} / ${c.max_uses || 1}</td>
            <td class="hint">${c.expires_at ? fmt(c.expires_at) : 'من غير انتهاء'}</td>
            <td class="hint">${fmt(c.created_at)}</td>
            <td><span class="chip ${st[1]}">${st[0]}</span></td>
            <td><button class="b-btn" data-act="copy-code" data-code="${esc(c.code)}">نسخ</button></td>
          </tr>`;
        }).join('')}</tbody></table></div>` : '<div class="empty">مفيش أكواد لسه — اعمل أول كود من الفورم فوق.</div>'}
    </div>`;
  }

  function previewHtml() {
    const p = S.preview;
    const first = p.units[0] || { lessons: [] };
    const l0 = first.lessons[0] || { blocks: [] };
    return `<div class="card pad" style="margin-top:12px;border-color:var(--brand-100)">
      <div class="pill-row" style="justify-content:space-between"><b>معاينة قبل الحفظ</b><span class="chip green">${p.stats.units} وحدة · ${p.stats.lessons} درس</span></div>
      ${p.warnings.length ? `<div class="warnbox" style="margin-top:8px">${p.warnings.map(esc).join('<br>')}</div>` : '<div class="okbox" style="margin-top:8px">الملف اتفهم كامل، مفيش تحذيرات.</div>'}
      <div class="imp-preview" style="margin-top:10px">
        <div class="eyebrow">${esc(first.title || '')}</div>
        <b>${esc(l0.title || '')}</b>
        <div style="margin-top:6px;font-size:13px">
          ${(l0.blocks || []).slice(0, 3).map((b) => b.t === 'def' ? `<div class="def">${nl(b.x)}</div>` : b.t === 'ul' ? `<ul class="ul">${(b.x || []).map((x) => `<li>${nl(x)}</li>`).join('')}</ul>` : `<p>${nl(b.x)}</p>`).join('')}
        </div>
      </div>
      <form data-form="import-save" style="margin-top:10px">
        <button class="btn btn-primary btn-sm" type="submit">حفظ ${p.stats.lessons} درس في المادة</button>
      </form>
    </div>`;
  }

  function adminPreviewHtml() {
    const p = S.preview;
    const lessons = p.units.reduce((a, u) => a + u.lessons.length, 0);
    return `<div class="imp-preview" style="margin-top:12px">
      <div class="pill-row" style="justify-content:space-between">
        <b>${esc(p.title)}</b><span class="chip green">${p.units.length} وحدة · ${lessons} درس</span>
      </div>
      ${p.warnings.length ? `<div class="warnbox" style="margin-top:8px">${p.warnings.map(esc).join('<br>')}</div>` : '<div class="okbox" style="margin-top:8px">الملف اتفهم كامل.</div>'}
      <div style="margin-top:8px;font-size:12.5px">${p.units.map((u) => `<div style="border-bottom:1px solid var(--line);padding:5px 0"><b>${esc(u.title)}</b> — ${u.lessons.map((l) => esc(l.title)).join(' · ')}</div>`).join('')}</div>
      <form data-form="admin-import-save" style="margin-top:10px">
        <button class="btn btn-primary btn-sm" type="submit">إنشاء المادة كمسودة (${lessons} درس)</button>
        <span class="hint" style="margin-inline-start:8px">بعد الإنشاء تفتح صفحة المادة وتراجعها وتنشرها.</span>
      </form>
    </div>`;
  }

  /* ------------------------------- admin ------------------------------- */
  async function adminView() {
    const u = DB.auth.current();
    if (u.role !== 'admin') throw new Error('لوحة المالك للإدارة بس.');
    const stats = await DB.admin.stats();
    const subs = await DB.catalog.subjects();
    const codes = await DB.admin.codes();
    const uploads = await DB.uploads.list();
    const log = await DB.admin.audit(60);
    const users = await DB.admin.users();
    const q = await DB.moderation.queue();
    const tab = S.ownerTab || 'overview';
    const T = [
      ['overview', 'نظرة عامة'], ['subjects', 'المواد'], ['users', 'المستخدمون'],
      ['comments', 'التعليقات والمراجعة'], ['codes', 'أكواد التفعيل'],
      ['requests', 'طلبات المعلمين'], ['audit', 'سجل التدقيق']
    ];
    const tabs = `<div class="tabs">${T.map(([k, l]) => `<button class="tab ${tab === k ? 'active' : ''}" data-act="owner-tab" data-tab="${k}">${l}${k === 'comments' && q.hidden.length ? ' · ' + q.hidden.length : ''}${k === 'requests' && uploads.filter((x) => x.status !== 'published').length ? ' · ' + uploads.filter((x) => x.status !== 'published').length : ''}</button>`).join('')}</div>`;

    let body = '';
    if (tab === 'overview') {
      body = `
        <div class="grid g3" style="margin-bottom:16px">
          <div class="kpi"><b>${stats.students}</b><span>طالب</span></div>
          <div class="kpi"><b>${stats.teachers}</b><span>معلم</span></div>
          <div class="kpi"><b>${stats.subjects}</b><span>مادة</span></div>
          <div class="kpi"><b>${stats.lessons}</b><span>درس</span></div>
          <div class="kpi"><b>${stats.comments}</b><span>تعليق ظاهر</span></div>
          <div class="kpi"><b class="${stats.denied ? 'result-denied' : ''}">${stats.denied}</b><span>محاولة مرفوضة</span></div>
        </div>
        <div class="grid g2">
          <div class="card pad">
            <h3 style="margin-bottom:8px">محتاج نظرة</h3>
            <div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:8px 0"><div style="flex:1">تعليقات مخفية</div><span class="chip ${q.hidden.length ? 'amber' : 'gray'}">${q.hidden.length}</span></div>
            <div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:8px 0"><div style="flex:1">طلبات معلمين مفتوحة</div><span class="chip ${uploads.filter((x) => x.status !== 'published').length ? 'amber' : 'gray'}">${uploads.filter((x) => x.status !== 'published').length}</span></div>
            <div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:8px 0"><div style="flex:1">طلبة محظورين</div><span class="chip ${q.bans.length ? 'red' : 'gray'}">${q.bans.length}</span></div>
            <div style="display:flex;gap:8px;align-items:center;padding:8px 0"><div style="flex:1">محاولات مرفوضة</div><span class="chip ${stats.denied ? 'red' : 'gray'}">${stats.denied}</span></div>
          </div>
          <div class="card pad">
            <h3 style="margin-bottom:8px">آخر الحركات</h3>
            ${log.slice(0, 6).map((a) => `<div style="display:flex;gap:8px;border-bottom:1px solid var(--line);padding:6px 0;font-size:12px">
              <span class="hint">${fmt(a.at)}</span><b>${esc(a.actor_name)}</b><span style="flex:1">${esc(a.action)}</span>
              <span class="${a.result === 'denied' ? 'result-denied' : 'result-ok'}">${a.result === 'denied' ? 'مرفوض' : 'تم'}</span></div>`).join('')}
          </div>
        </div>`;
    } else if (tab === 'subjects') {
      body = `<div class="card pad">
        <h3 style="margin-bottom:10px">المواد</h3>
        <div class="tbl-wrap"><table class="data">
          <thead><tr><th>المادة</th><th>المعلم</th><th>دروس</th><th>الحالة</th><th>إجراءات</th></tr></thead>
          <tbody>${subs.map((s) => `<tr>
            <td><b>${esc(s.title)}</b><div class="hint">${esc(s.grade || '')}</div></td>
            <td>${esc(s.owner)}</td><td>${s.lessons_count}</td>
            <td><span class="chip ${s.status === 'published' ? 'green' : 'amber'}">${s.status === 'published' ? 'منشورة' : 'مسودة'}</span></td>
            <td class="pill-row">
              <a class="b-btn" href="#/teacher/${s.id}">إدارة</a>
              ${s.status === 'published'
                ? `<button class="b-btn" data-act="publish" data-id="${s.id}" data-status="draft">إلغاء النشر</button>`
                : `<button class="b-btn" data-act="publish" data-id="${s.id}" data-status="published">نشر</button>`}
              <button class="b-btn" data-act="archive" data-id="${s.id}">أرشفة</button>
            </td></tr>`).join('')}</tbody>
        </table></div>
        <div class="hint" style="margin-top:8px">مفيش زرار "حذف" في المنصة كلها — أرشفة بس، والبيانات تفضل في السجل.</div>
      </div>`;
    } else if (tab === 'users') {
      body = `<div class="card pad">
        <h3 style="margin-bottom:10px">المستخدمون (${users.length})</h3>
        <div class="tbl-wrap"><table class="data">
          <thead><tr><th>الاسم</th><th>النوع</th><th>الدخول</th><th>تعليقات</th><th>اشتراك</th><th>حظر</th><th>الحالة</th><th></th></tr></thead>
          <tbody>${users.map((x) => `<tr>
            <td><b>${esc(x.name)}</b></td>
            <td><span class="chip ${roleClass(x.role)}">${roleLabel(x.role)}</span></td>
            <td class="hint" dir="ltr">${esc(x.email || x.phone || '')}</td>
            <td>${x.comments}</td><td>${x.subs}</td><td>${x.bans}</td>
            <td><span class="chip ${x.status === 'active' ? 'green' : 'red'}">${x.status === 'active' ? 'نشط' : 'موقوف'}</span></td>
            <td>${x.id === u.id ? '' : `<button class="b-btn" data-act="suspend-user" data-id="${x.id}" data-status="${x.status === 'active' ? 'suspended' : 'active'}">${x.status === 'active' ? 'إيقاف' : 'تنشيط'}</button>`}</td>
          </tr>`).join('')}</tbody>
        </table></div>
      </div>`;
    } else if (tab === 'comments') {
      body = `<div class="grid g2">
        <div class="card pad">
          <h3 style="margin-bottom:8px">مخفي — محتاج مراجعة (${q.hidden.length})</h3>
          ${q.hidden.length ? q.hidden.map((c) => `<div class="cmt deleted">
            <div class="ch"><b>${esc(c.author)}</b><span class="when">${fmt(c.created_at)}</span></div>
            <p>${nl(c.body)}</p>
            <div class="acts"><span class="anchor">${esc(c.code || '')} · ${esc(c.lesson || '')}</span>
            <span class="hint">أخفاه ${esc(c.by_name)}</span>
            <button class="b-btn" data-act="unhide-comment" data-id="${c.id}">إرجاع</button></div>
          </div>`).join('') : '<div class="empty">مفيش تعليقات مخفية.</div>'}
        </div>
        <div class="card pad">
          <h3 style="margin-bottom:8px">آخر التعليقات الظاهرة</h3>
          ${q.latest.map((c) => `<div class="cmt">
            <div class="ch"><b>${esc(c.author)}</b><span class="when">${fmt(c.created_at)}</span></div>
            <p>${nl(c.body)}</p>
            <div class="acts"><span class="anchor">${esc(c.code || '')} · ${esc(c.lesson || '')}</span>
            <button class="b-btn" data-act="hide-comment" data-id="${c.id}">إخفاء</button></div>
          </div>`).join('') || '<div class="empty">مفيش تعليقات.</div>'}
        </div>
      </div>
      <div class="card pad" style="margin-top:14px">
        <h3 style="margin-bottom:8px">طلبة محظورين (${q.bans.length})</h3>
        ${q.bans.length ? `<div class="tbl-wrap"><table class="data"><thead><tr><th>الطالب</th><th>المادة</th><th>السبب</th><th>مين</th><th></th></tr></thead>
          <tbody>${q.bans.map((b) => `<tr><td><b>${esc(b.student)}</b></td><td>${esc(b.subject || '')}</td><td>${esc(b.reason)}</td><td class="hint">${esc(b.by_name)} · ${fmt(b.created_at)}</td>
          <td><button class="b-btn" data-act="unban" data-id="${b.id}">فك الحظر</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">مفيش حظر نشط.</div>'}
      </div>`;
    } else if (tab === 'codes') {
      body = `<div class="grid g2">
        <div class="card pad">
          <h3 style="margin-bottom:10px">توليد أكواد</h3>
          <form data-form="codes">
            <div class="grid g2">
              <div class="field"><label>المادة</label><select name="subject">${subs.map((s) => `<option value="${s.id}">${esc(s.title)}</option>`).join('')}</select></div>
              <div class="field"><label>عدد الأيام</label><input name="days" type="number" value="30" min="1"></div>
              <div class="field"><label>عدد الأكواد</label><input name="count" type="number" value="3" min="1" max="50"></div>
              <div class="field"><label>مرات الاستخدام لكل كود</label><input name="maxUses" type="number" value="1" min="1" max="100"></div>
            </div>
            <button class="btn btn-primary btn-sm" type="submit">توليد</button>
          </form>
        </div>
        <div class="card pad">
          <h3 style="margin-bottom:10px">الأكواد (${codes.length})</h3>
          <div style="max-height:420px;overflow:auto">${codes.map((c) => `<div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:7px 0">
            <b class="mono" style="font-size:12px">${esc(c.code)}</b>
            <span class="hint">${c.days} يوم · ${c.used_by.length}/${c.max_uses}</span>
            <span class="chip ${c.used_by.length >= c.max_uses ? 'red' : 'green'}" style="margin-inline-start:auto;font-size:10px">${c.used_by.length >= c.max_uses ? 'مستنفد' : 'متاح'}</span>
          </div>`).join('') || '<div class="empty">مفيش أكواد.</div>'}</div>
        </div>
      </div>`;
    } else if (tab === 'requests') {
      body = `<div class="card pad">
        <h3 style="margin-bottom:10px">طلبات المعلمين</h3>
        ${uploads.length ? `<div class="tbl-wrap"><table class="data">
          <thead><tr><th>المادة</th><th>المعلم</th><th>الملف</th><th>الحالة</th><th>إجراءات</th></tr></thead>
          <tbody>${uploads.map((x) => `<tr>
            <td><b>${esc(x.title)}</b><div class="hint">${esc(x.grade || '')} ${esc(x.term || '')}</div></td>
            <td>${esc(x.teacher)}</td>
            <td class="hint">${esc(x.filename)}<div>${fmt(x.created_at)}</div></td>
            <td><span class="chip ${upClass(x.status)}">${upLabel(x.status)}</span></td>
            <td class="pill-row">
              ${x.status === 'submitted' ? `<button class="b-btn" data-act="upload-review" data-id="${x.id}">بدء المراجعة</button>` : ''}
              ${x.status !== 'published' ? `<button class="b-btn" data-act="upload-publish" data-id="${x.id}">حوّل وانشر</button>` : ''}
              ${x.status !== 'published' && x.status !== 'rejected' ? `<button class="b-btn" data-act="upload-reject" data-id="${x.id}">رفض</button>` : ''}
              ${x.subject_id ? `<a class="b-btn" href="#/subject/${x.subject_id}">المادة</a>` : ''}
            </td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">مفيش طلبات.</div>'}
      </div>
      <div class="card pad" style="margin-top:14px">
        <h3 style="margin-bottom:6px">إضافة مادة من ملف محوّل</h3>
        <p class="sub">مسار مباشر للإدارة لو الملف اتسلّم بره المنصة.</p>
        <form data-form="admin-import">
          <div class="grid g3">
            <div class="field"><label>اسم المادة</label><input name="title" placeholder="مثال: الاقتصاد"></div>
            <div class="field"><label>الصف</label><input name="grade" placeholder="الثانية الثانوية"></div>
            <div class="field"><label>الترم</label><input name="term" placeholder="الترم الأول"></div>
          </div>
          <div class="grid g2">
            <div class="field"><label>ملف (نص / Markdown / JSON)</label><input type="file" name="file" accept=".txt,.md,.markdown,.json"></div>
            <div class="field"><label>أو الصق المحتوى</label><textarea name="text"></textarea></div>
          </div>
          <button class="btn btn-primary btn-sm" type="submit">حوّل وعاين</button>
        </form>
        ${S.preview && S.preview.title ? adminPreviewHtml() : ''}
      </div>`;
    } else {
      body = `<div class="card pad">
        <h3 style="margin-bottom:10px">سجل التدقيق (${log.length})</h3>
        <div class="tbl-wrap" style="max-height:600px"><table class="data">
          <thead><tr><th>الوقت</th><th>مين</th><th>العملية</th><th>التفاصيل</th><th>النتيجة</th></tr></thead>
          <tbody>${log.map((a) => `<tr>
            <td class="hint">${fmt(a.at)}</td><td>${esc(a.actor_name)}</td>
            <td class="mono" style="font-size:11.5px">${esc(a.action)}</td>
            <td class="hint">${esc(a.detail || '')}</td>
            <td class="${a.result === 'denied' ? 'result-denied' : 'result-ok'}">${a.result === 'denied' ? 'مرفوض' : 'تم'}</td>
          </tr>`).join('')}</tbody>
        </table></div>
        <div class="hint" style="margin-top:8px">السجل append-only: محدش يقدر يعدله أو يمسح منه — حتى الإدارة.</div>
      </div>`;
    }

    return `
      <div class="page-head"><div><div class="eyebrow">لوحة المالك</div><h1 class="h1">كل حاجة في مكان واحد</h1>
      <div class="sub">المواد، المستخدمون، التعليقات والمراجعة، الأكواد، طلبات المعلمين، والسجل.</div></div></div>
      ${tabs}${body}`;
  }

  /* -------------------------------- boot -------------------------------- */
  window.__boot = async () => {
    await DB.ready();
    if (!__LOC.hash) __LOC.hash = DB.auth.current() ? '#/home' : '#/welcome';
    await render();
  };
})();
