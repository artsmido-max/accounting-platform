/* =========================================================================
   sb.js — طبقة البيانات الحقيقية على Supabase (REST + Auth).
   بتحل محل النسخة المحلية (db.js) لما يكون فيه إعداد اتصال.
   كل الصلاحيات متطبقة في الداتابيز (RLS): الواجهة بتطلب، والسيرفر بيرفض.
   ========================================================================= */
(function () {
  var CFG = window.SB_CONFIG || {
    url: 'https://gpqbaosupufrmgngdpzp.supabase.co',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdwcWJhb3N1cHVmcm1nbmdkcHpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTU3NzUsImV4cCI6MjExMTg5MTc3NX0.XVvTzUcSYI1ZTFMdq_NEZl0HOzO-ZtSL8s2FWpCC1tc'
  };
  var S = { token: null, user: null, profile: null };

  function fail(code, message) { var e = new Error(message); e.code = code; return e; }

  /* منع أي تواصل خارج المنصة في النصوص الحرة: أرقام موبايل (مصري/دولي/أرقام هندية)،
     إيميلات، لينكات، وهاندلز. نفس الفحص موجود في السيرفر كـtrigger، وده بيسبق عشان
     الطالب يشوف الرسالة على طول من غير رحلة للسيرفر. */
  function normalizeDigits(v) {
    return String(v == null ? '' : v).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (ch) {
      var i = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(ch);
      return i >= 0 ? String(i) : String('\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9'.indexOf(ch));
    });
  }
  function hasContact(text) {
    var d = normalizeDigits(text);
    if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(d)) return true;
    if (/(https?:\/\/|www\.|wa\.me|t\.me|whatsapp\.com|telegram\.me|tiktok\.com|instagram\.com|facebook\.com|fb\.com|snapchat\.com)/i.test(d)) return true;
    var flat = d.replace(/[\s\-._()]/g, '');
    if (/\+?\d{9,}/.test(flat)) return true;
    if (/(^|\s)@[A-Za-z0-9_.]{3,}/.test(d)) return true;
    if (/(واتس|واتساب|تلجرام|تليجرام|انستجرام|انستقرام|فيسبوك|تيك\s*توك|سناب)\s*[:\uFF1A]?\s*(\+?\d|@)/.test(d)) return true;
    return false;
  }
  var CONTACT_MSG = 'مش مسموح تكتب رقم موبايل أو إيميل أو لينك في التعليقات.';
  var CONTACT_NAME_MSG = 'مش مسموح تحط رقم موبايل أو إيميل أو لينك في الاسم.';
  /* توحيد المدخلات: كيبورد الموبايل ساعات بيضيف مسافة أو علامات اتجاه مخفية، والأرقام العربي ممكن تدخل مكان الإنجليزي. */
  function cleanEmail(v) { return normalizeDigits(String(v == null ? '' : v)).replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '').trim().toLowerCase(); }
  function cleanPassword(v) { return normalizeDigits(String(v == null ? '' : v)).replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '').trim(); }
  function passwordCandidates(raw) {
    var r = String(raw == null ? '' : raw);
    var list = [cleanPassword(r), r, r.trim(), normalizeDigits(r)];
    return list.filter(function (x, i) { return x && list.indexOf(x) === i; });
  }
  function isEmail(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v || '').trim()); }

  /* كود تفعيل مقروء: حروف وأرقام كبيرة من غير الملتبس (O/0/I/1) */
  var CODE_AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function rndCode(n) {
    var out = '';
    for (var i = 0; i < n; i++) out += CODE_AB.charAt(Math.floor(Math.random() * CODE_AB.length));
    return out;
  }
  function genCode(days) { return rndCode(5) + '-' + (days || 30) + 'D-' + rndCode(4); }

  function headers(extra) {
    var h = { apikey: CFG.key, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (S.token || CFG.key) };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  async function rest(path, opts) {
    opts = opts || {};
    var res = await fetch(CFG.url + '/rest/v1/' + path, {
      method: opts.method || 'GET',
      headers: headers(opts.prefer ? { Prefer: opts.prefer } : null),
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body)
    });
    var text = await res.text();
    var data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) {
      var msg = (data && (data.message || data.msg || data.hint)) || ('HTTP ' + res.status);
      var raw = msg;
      try { raw = msg + ' ' + JSON.stringify(data || {}); } catch (e) {}
      /* السيرفر بيرفض أي رقم/إيميل/لينك بكود CONTACT_BLOCKED — بنترجمه لرسالة مفهومة */
      if (/CONTACT_BLOCKED/i.test(raw)) {
        var ce = fail('CONTACT', CONTACT_MSG);
        ce.status = res.status; ce.detail = data; ce.contactBlocked = true;
        throw ce;
      }
      var err = fail(res.status === 403 || (data && data.code === '42501') ? 'PERMISSION_DENIED' : 'SB_' + res.status, msg);
      err.status = res.status; err.detail = data;
      throw err;
    }
    return data;
  }

  async function authPost(path, body) {
    var res = await fetch(CFG.url + '/auth/v1/' + path, { method: 'POST', headers: { apikey: CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    var data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) {
      var code = (data && (data.error_code || data.code)) || '';
      var map = {
        email_not_confirmed: ['EMAIL_CONFIRM', 'الحساب موجود بس محتاج تأكيد الإيميل. افتح إيميلك واضغط لينك التأكيد وبعدين ادخل.'],
        invalid_grant: ['BAD_CREDENTIALS', 'الإيميل أو الباسورد غلط.'],
        invalid_credentials: ['BAD_CREDENTIALS', 'الإيميل أو الباسورد غلط.'],
        user_already_exists: ['DUP', 'الحساب ده موجود بالفعل. جرّب تسجيل الدخول.'],
        email_exists: ['DUP', 'الإيميل ده متسجل بالفعل. جرّب تسجيل الدخول.'],
        weak_password: ['WEAK', 'الباسورد ضعيف. اكتب 6 حروف على الأقل.'],
        signup_disabled: ['DISABLED', 'التسجيل مقفول دلوقتي.']
      };
      var m = map[code] || ['AUTH', (data && (data.msg || data.message)) || 'مشكلة في تسجيل الدخول.'];
      throw fail(m[0], m[1]);
    }
    return data;
  }

  /* الجلسة بتتحفظ في المتصفح عشان الدخول يفضل بعد الـrefresh.
     لو التخزين مقفول (إطار مضمّن أو متصفح بيمنعه) بنكمل من غير حفظ. */
  var STORE = 'acc_sb_session_v1';
  function storeGet() { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return null; } }
  function storeSet(v) { try { if (v) localStorage.setItem(STORE, JSON.stringify(v)); else localStorage.removeItem(STORE); } catch (e) {} }
  function expOf(d) { return (d && d.expires_at) || ((d && d.expires_in) ? Math.floor(Date.now() / 1000) + d.expires_in : null); }
  function saveSession(d) {
    if (!d || !d.access_token) return;
    storeSet({ token: d.access_token, refresh: d.refresh_token || null, exp: expOf(d), user: d.user || S.user || null });
  }
  function setSession(d) { S.token = d.access_token; S.user = d.user; saveSession(d); }
  function clearSession() { S.token = null; S.user = null; S.profile = null; storeSet(null); }

  /* بنرجّع الجلسة المحفوظة، وبنجدد التوكن لو انتهى. */
  async function restore() {
    var s = storeGet();
    if (!s || !s.token || !s.user) return false;
    var now = Math.floor(Date.now() / 1000);
    if (s.exp && s.exp - 60 < now) {
      if (!s.refresh) { storeSet(null); return false; }
      try {
        var d = await authPost('token?grant_type=refresh_token', { refresh_token: s.refresh });
        S.token = d.access_token; S.user = d.user || s.user;
        saveSession({ access_token: d.access_token, refresh_token: d.refresh_token || s.refresh, expires_at: expOf(d), user: S.user });
      } catch (e) { clearSession(); return false; }
    } else {
      S.token = s.token; S.user = s.user;
    }
    try { await loadProfile(); } catch (e) { clearSession(); return false; }
    return !!S.profile;
  }

  /* محاولة كتابة رقم/إيميل/لينك اتسجلت مرفوضة في السيرفر: الـtrigger بيرجّع الـtransaction
     فمش بيقدر يكتب في audit_log — بنسجلها من هنا بالـrpc. */
  async function logContactBlocked(lessonId) {
    try { await rest('rpc/log_contact_blocked', { method: 'POST', body: { p_lesson: lessonId || null } }); } catch (e) {}
  }

  /* البروفايل هو مصدر الدور والاسم. لو التريجر لسه ما عملوش، بنحاول نعمله مرة. */
  async function loadProfile() {
    if (!S.user) { S.profile = null; return null; }
    var rows = await rest('profiles?id=eq.' + S.user.id + '&select=*');
    if (!rows || !rows.length) {
      try {
        await rest('profiles', {
          method: 'POST', prefer: 'return=representation',
          body: [{ id: S.user.id, full_name: (S.user.user_metadata && S.user.user_metadata.full_name) || S.user.email, email: S.user.email, role: 'student' }]
        });
        rows = await rest('profiles?id=eq.' + S.user.id + '&select=*');
      } catch (e) { /* البوليصة ممكن تمنع الإنشاء — مش مشكلة، بنكمل */ }
    }
    var p = rows && rows[0];
    S.profile = {
      id: S.user.id,
      name: (p && (p.full_name || p.email)) || S.user.email,
      role: (p && p.role) || 'student',
      email: (p && p.email) || S.user.email,
      phone: (p && p.phone) || '',
      status: (p && p.status) || 'active'
    };
    return S.profile;
  }

  function me() { return S.profile; }
  function need() { if (!S.profile) throw fail('LOGIN', 'لازم تسجل الدخول الأول.'); return S.profile; }
  function nameOf(id, map) { var p = map[id]; return p ? (p.full_name || 'مستخدم') : 'مستخدم'; }

  async function profilesMap(ids) {
    var uniq = (ids || []).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
    if (!uniq.length) return {};
    var rows = await rest('public_profiles?id=in.(' + uniq.join(',') + ')&select=id,full_name,role');
    var out = {};
    (rows || []).forEach(function (p) { out[p.id] = p; });
    return out;
  }

  async function mySubs() {
    if (!S.profile) return [];
    return await rest('subscriptions?user_id=eq.' + S.profile.id + '&select=*');
  }

  function activeSub(subs, subjectId) {
    var now = Date.now();
    return (subs || []).some(function (x) {
      return x.subject_id === subjectId && x.status === 'active' && (!x.ends_at || new Date(x.ends_at).getTime() > now);
    });
  }

  /* كل الدرس المتاح للمستخدم من غير محتوى: من lesson_catalog (view آمن).
     المحتوى نفسه بييجي من lessons، والـRLS بيرجّع بس الصفوف المسموح بها. */
  async function subjectBundle(id) {
    var [subj, units, cat, lessons, media, subs, prog] = await Promise.all([
      rest('subjects?id=eq.' + id + '&select=*'),
      rest('units?subject_id=eq.' + id + '&select=*&order=position'),
      rest('lesson_catalog?subject_id=eq.' + id + '&select=*&order=position'),
      rest('lessons?subject_id=eq.' + id + '&select=id,content,practice'),
      rest('lesson_media?select=*'),
      mySubs(),
      S.profile ? rest('lesson_progress?user_id=eq.' + S.profile.id + '&select=lesson_id,completed_at') : Promise.resolve([])
    ]);
    var sub = (subj || [])[0];
    if (!sub) throw fail('NOT_FOUND', 'المادة مش موجودة أو مش منشورة.');
    var content = {};
    (lessons || []).forEach(function (l) { content[l.id] = l; });
    var done = {};
    (prog || []).forEach(function (p) { if (p.completed_at) done[p.lesson_id] = true; });
    var counts = {};
    var comments = await rest('comments?select=lesson_id,block_ref,deleted_at');
    (comments || []).forEach(function (c) { if (!c.deleted_at) counts[c.lesson_id] = (counts[c.lesson_id] || 0) + 1; });
    return { sub: sub, units: units || [], cat: cat || [], content: content, media: media || [], subs: subs || [], done: done, counts: counts };
  }

  function decorate(row, b, subscribed, manage) {
    var open = manage || subscribed || row.access === 'free';
    var out = {
      id: row.id, code: row.code, title: row.title, access: row.access, status: row.status,
      position: row.position, template: row.template || 'radial', pages: row.pages,
      unit_id: row.unit_id, subject_id: row.subject_id,
      media: (b.media || []).filter(function (m) { return m.lesson_id === row.id; }),
      comments_count: b.counts[row.id] || 0,
      done: !!b.done[row.id],
      locked: !open
    };
    var c = b.content[row.id];
    if (open && c) { out.content = c.content; out.practice = c.practice; }
    return out;
  }

  /* ------------------------------ الواجهة ------------------------------ */
  var DB = {
    mode: 'supabase',
    async ready() {
      if (!S.token) { try { await restore(); } catch (e) { clearSession(); } }
      return true;
    },
    reset() { clearSession(); },

    lessonVideos: {
      /* رابط فيديو موقّت (ساعتين). السيرفر بيتحقق من الاشتراك قبل ما يطلّعه. */
      async videoUrl(code) {
        var name = 'lesson-' + String(code).replace('.', '-') + '.mp4';
        var res = await fetch(CFG.url + '/storage/v1/object/sign/lesson-videos/' + name, { method: 'POST', headers: headers(), body: JSON.stringify({ expiresIn: 7200 }) });
        var data = null; try { data = await res.json(); } catch (e) {}
        if (!res.ok || !data || !data.signedURL) throw fail('VIDEO_LOCKED', 'الفيديو ده مش متاح لحسابك.');
        return CFG.url + '/storage/v1' + data.signedURL;
      }
    },

    auth: {
      current() { return S.profile; },
      async signIn(identifier, password) {
        var id = cleanEmail(identifier);
        if (!isEmail(id)) throw fail('PHONE_LOGIN', 'الدخول بالموبايل لسه مش متفعّل. ادخل بالإيميل.');
        var d = null, lastErr = null, cands = passwordCandidates(password);
        for (var i = 0; i < cands.length && !d; i++) {
          try { d = await authPost('token?grant_type=password', { email: id, password: cands[i] }); }
          catch (e) { lastErr = e; if (!e || e.code !== 'BAD_CREDENTIALS') throw e; }
        }
        if (!d) throw lastErr;
        setSession(d);
        var p = await loadProfile();
        if (p.status !== 'active') { clearSession(); throw fail('BLOCKED', 'الحساب موقوف. كلّم الإدارة.'); }
        return p;
      },
      async signUp(o) {
        var id = cleanEmail(o.identifier);
        o = Object.assign({}, o, { password: cleanPassword(o.password) });
        if (!o.name || !id || !o.password) throw fail('MISSING', 'كل الحقول مطلوبة.');
        if (o.password.length < 6) throw fail('WEAK', 'الباسورد لازم 6 حروف على الأقل.');
        if (!isEmail(id)) throw fail('PHONE_SIGNUP', 'التسجيل بالموبايل لسه مش متفعّل. سجّل بالإيميل.');
        if (hasContact(o.name)) throw fail('CONTACT_NAME', CONTACT_NAME_MSG);
        var d;
        try {
          d = await authPost('signup', { email: id, password: o.password, data: { full_name: o.name } });
        } catch (e) {
          if (e && /CONTACT_BLOCKED/i.test(String((e.detail && e.detail.msg) || e.message || ''))) throw fail('CONTACT_NAME', CONTACT_NAME_MSG);
          throw e;
        }
        if (d && d.access_token) { setSession(d); return await loadProfile(); }
        throw fail('EMAIL_CONFIRM', 'اتعمل حسابك. افتح إيميلك واضغط لينك التأكيد وبعدين ادخل.');
      },
      async signOut() {
        try { if (S.token) await fetch(CFG.url + '/auth/v1/logout', { method: 'POST', headers: headers() }); } catch (e) {}
        clearSession();
      }
    },

    catalog: {
      async subjects() {
        var [subs, units, cat, prog, mysubs] = await Promise.all([
          rest('subjects?select=*'),
          rest('units?select=id,subject_id'),
          rest('lesson_catalog?select=id,subject_id,access'),
          S.profile ? rest('lesson_progress?user_id=eq.' + S.profile.id + '&select=lesson_id,completed_at') : Promise.resolve([]),
          mySubs()
        ]);
        var doneIds = {};
        (prog || []).forEach(function (p) { if (p.completed_at) doneIds[p.lesson_id] = true; });
        var owners = await profilesMap((subs || []).map(function (s) { return s.owner_id; }));
        return (subs || []).map(function (sub) {
          var ls = (cat || []).filter(function (l) { return l.subject_id === sub.id; });
          return Object.assign({}, sub, {
            units_count: (units || []).filter(function (u) { return u.subject_id === sub.id; }).length,
            lessons_count: ls.length,
            done_count: ls.filter(function (l) { return doneIds[l.id]; }).length,
            subscribed: activeSub(mysubs, sub.id),
            can_manage: !!S.profile && (S.profile.role === 'admin' || sub.owner_id === S.profile.id),
            owner: nameOf(sub.owner_id, owners)
          });
        });
      },
      async subject(id) {
        var b = await subjectBundle(id);
        var manage = !!S.profile && (S.profile.role === 'admin' || b.sub.owner_id === S.profile.id);
        var subscribed = activeSub(b.subs, id);
        var owners = await profilesMap([b.sub.owner_id]);
        var units = b.units.map(function (un) {
          return Object.assign({}, un, {
            lessons: b.cat.filter(function (l) { return l.unit_id === un.id; })
              .sort(function (x, y) { return x.position - y.position; })
              .map(function (l) { return decorate(l, b, subscribed, manage); })
          });
        });
        return Object.assign({}, b.sub, {
          units: units,
          owner: nameOf(b.sub.owner_id, owners),
          subscribed: subscribed,
          can_manage: manage,
          lessons_count: b.cat.length
        });
      },
      async lesson(code) {
        var rows = await rest('lesson_catalog?code=eq.' + encodeURIComponent(code) + '&select=*&limit=1');
        var row = rows && rows[0];
        if (!row) throw fail('NOT_FOUND', 'الدرس مش موجود.');
        var [subj, units, sib, media, content, prog, subs] = await Promise.all([
          rest('subjects?id=eq.' + row.subject_id + '&select=*'),
          rest('units?id=eq.' + row.unit_id + '&select=*'),
          rest('lesson_catalog?unit_id=eq.' + row.unit_id + '&select=*&order=position'),
          rest('lesson_media?lesson_id=eq.' + row.id + '&select=*'),
          rest('lessons?id=eq.' + row.id + '&select=id,content,practice'),
          S.profile ? rest('lesson_progress?user_id=eq.' + S.profile.id + '&lesson_id=eq.' + row.id + '&select=lesson_id,completed_at') : Promise.resolve([]),
          mySubs()
        ]);
        var sub = (subj || [])[0] || {};
        var manage = !!S.profile && (S.profile.role === 'admin' || sub.owner_id === S.profile.id);
        var subscribed = activeSub(subs, row.subject_id);
        var open = manage || subscribed || row.access === 'free';
        var c = (content || [])[0];
        var idx = (sib || []).findIndex(function (x) { return x.id === row.id; });
        var base = Object.assign({
          subscribed: subscribed, open: open,
          id: row.id, code: row.code, title: row.title, access: row.access, status: row.status,
          position: row.position, template: row.template || 'radial', pages: row.pages,
          unit_id: row.unit_id, subject_id: row.subject_id,
          unit: (units || [])[0] || null, subject: sub,
          media: media || [],
          done: !!(prog && prog[0] && prog[0].completed_at),
          prev: (sib || [])[idx - 1] || null,
          next: (sib || [])[idx + 1] || null
        });
        return open && c ? Object.assign(base, { content: c.content, practice: c.practice }) : base;
      },
      async markDone(lessonId, done) {
        var u = need();
        if (done) {
          await rest('lesson_progress', {
            method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal',
            body: [{ user_id: u.id, lesson_id: lessonId, completed_at: new Date().toISOString() }]
          });
        } else {
          await rest('lesson_progress?user_id=eq.' + u.id + '&lesson_id=eq.' + lessonId, { method: 'DELETE' });
        }
        return true;
      }
    },

    access: {
      check(lesson) {
        var u = S.profile;
        if (!u) return { allowed: false, reason: 'login' };
        if (u.role === 'admin') return { allowed: true };
        if (lesson.subject && lesson.subject.owner_id === u.id) return { allowed: true };
        if (lesson.subscribed) return { allowed: true, tier: 1 };
        if (lesson.access === 'free') return { allowed: true, free: true };
        return { allowed: false, reason: 'upgrade' };
      },
      async subscribe(subjectId, planId) {
        var u = need();
        var plans = await rest('plans?subject_id=eq.' + subjectId + '&select=*&order=days');
        var plan = (plans || []).filter(function (p) { return p.id === planId; })[0] || (plans || [])[0] || { days: 30 };
        var row = {
          user_id: u.id, subject_id: subjectId, status: 'active',
          starts_at: new Date().toISOString(),
          ends_at: new Date(Date.now() + (plan.days || 30) * 864e5).toISOString(),
          source: 'manual'
        };
        try {
          var out = await rest('subscriptions', { method: 'POST', prefer: 'return=representation', body: [row] });
          return (out || [])[0] || row;
        } catch (e) {
          throw fail('UPGRADE_CLOSED', 'الترقية بتتفعل بكود من المعلم أو من الإدارة. كلّم معلمك.');
        }
      },
      /* تفعيل الكود بيتم في الداتابيز (rpc/redeem_code): هي اللي بتتحقق من الصلاحية
         والاستخدام والصلاحية الزمنية، والواجهة بس بتترجم الرفض لرسالة مفهومة. */
      async redeem(code) {
        need();
        var txt = String(code || '').trim();
        if (!txt) throw fail('EMPTY', 'اكتب الكود الأول.');
        try {
          var out = await rest('rpc/redeem_code', { method: 'POST', body: { p_code: txt } });
          return Array.isArray(out) ? out[0] : out;
        } catch (e) {
          var raw = String((e.detail && (e.detail.message || e.detail.msg || e.detail.hint)) || e.message || '');
          var map = [
            [/LOGIN_REQUIRED/i, 'LOGIN', 'لازم تسجل الدخول الأول عشان تفعّل الكود.'],
            [/BAD_CODE/i, 'BAD_CODE', 'الكود غير صحيح. راجع الحروف والأرقام وجرّب تاني.'],
            [/EXPIRED/i, 'EXPIRED', 'الكود ده انتهت صلاحيته. كلّم معلمك يجدده.'],
            [/FULL/i, 'FULL', 'الكود ده استنفد عدد مرات الاستخدام.'],
            [/USED/i, 'USED', 'انت استخدمت الكود ده قبل كده.'],
            [/not found|does not exist|schema cache/i, 'REDEEM_OFF', 'تفعيل الأكواد مش متاح دلوقتي. جرّب بعد شوية أو كلّم معلمك.']
          ];
          for (var i = 0; i < map.length; i++) if (map[i][0].test(raw)) throw fail(map[i][1], map[i][2]);
          throw fail('REDEEM', 'مش عرفنا نفعّل الكود دلوقتي. راجع اتصالك وجرّب تاني، ولو المشكلة استمرت كلّم معلمك.');
        }
      },
      async mine() {
        if (!S.profile) return [];
        var subs = await mySubs();
        var subs2 = await rest('subjects?select=*');
        return (subs || []).map(function (x) {
          return Object.assign({}, x, { subject: (subs2 || []).filter(function (s) { return s.id === x.subject_id; })[0] || null });
        });
      }
    },

    comments: {
      async list(lessonId, blockRef) {
        var q = 'comments?lesson_id=eq.' + lessonId + '&select=*&order=created_at';
        if (blockRef != null) q += '&block_ref=eq.' + encodeURIComponent(blockRef);
        var rows = await rest(q);
        var l = await rest('lesson_catalog?id=eq.' + lessonId + '&select=subject_id&limit=1');
        var subjId = l && l[0] && l[0].subject_id;
        var sub = subjId ? await rest('subjects?id=eq.' + subjId + '&select=owner_id') : [];
        var u = S.profile;
        var mod = !!u && (u.role === 'admin' || (sub[0] && sub[0].owner_id === u.id));
        var people = await profilesMap((rows || []).map(function (c) { return c.user_id; }).concat((rows || []).map(function (c) { return c.hidden_by || c.deleted_by; })));
        return (rows || [])
          .filter(function (c) { return !c.hidden_at || mod || (u && c.user_id === u.id); })
          .map(function (c) {
            var author = people[c.user_id] || { full_name: 'مستخدم' };
            return Object.assign({}, c, {
              author: author.full_name || 'مستخدم',
              author_role: author.role || 'student',
              mine: !!u && c.user_id === u.id,
              hidden: !!c.hidden_at,
              can_delete: !!u && !c.deleted_at && (c.user_id === u.id || u.role === 'admin'),
              can_restore: !!u && !!c.deleted_at && u.role === 'admin',
              can_hide: !!u && !c.hidden_at && !c.deleted_at && mod && c.user_id !== u.id,
              can_unhide: !!u && !!c.hidden_at && mod,
              hidden_by_name: c.hidden_by && people[c.hidden_by] ? people[c.hidden_by].full_name : null,
              deleted_by_name: c.deleted_by && people[c.deleted_by] ? people[c.deleted_by].full_name : null
            });
          });
      },
      async counts(lessonId) {
        var rows = await rest('comments?lesson_id=eq.' + lessonId + '&select=block_ref,deleted_at');
        var out = {};
        (rows || []).forEach(function (c) { if (!c.deleted_at) out[c.block_ref] = (out[c.block_ref] || 0) + 1; });
        return out;
      },
      async add(o) {
        var u = need();
        var body = String(o.body || '').trim();
        if (!body) throw fail('EMPTY', 'اكتب تعليقك الأول.');
        if (hasContact(body)) throw fail('CONTACT', CONTACT_MSG);
        var bans = await rest('bans?user_id=eq.' + u.id + '&revoked_at=is.null&select=id,subject_id');
        if ((bans || []).length) {
          var l = await rest('lesson_catalog?id=eq.' + o.lessonId + '&select=subject_id&limit=1');
          var sid = l && l[0] && l[0].subject_id;
          if ((bans || []).some(function (b) { return b.subject_id === sid; })) throw fail('BANNED', 'تم منعك من التعليق على المادة دي. كلّم المعلم.');
        }
        var out;
        try {
          out = await rest('comments', {
            method: 'POST', prefer: 'return=representation',
            body: [{ lesson_id: o.lessonId, block_ref: o.blockRef || 'general', user_id: u.id, body: body.slice(0, 1200) }]
          });
        } catch (e) {
          if (e && e.contactBlocked) { await logContactBlocked(o.lessonId); }
          throw e;
        }
        return (out || [])[0];
      },
      async remove(id) {
        var u = need();
        try {
          await rest('comments?id=eq.' + id, { method: 'PATCH', prefer: 'return=minimal', body: { deleted_at: new Date().toISOString(), deleted_by: u.id } });
          return true;
        } catch (e) {
          throw fail('PERMISSION_DENIED', 'مرفوض: مينفعش تمسح تعليق كتبه حد تاني.');
        }
      },
      async restore(id) {
        var u = need();
        if (u.role !== 'admin') throw fail('PERMISSION_DENIED', 'الاسترجاع للإدارة بس.');
        await rest('comments?id=eq.' + id, { method: 'PATCH', prefer: 'return=minimal', body: { deleted_at: null, deleted_by: null } });
        return true;
      }
    },

    moderation: {
      async hide(commentId, reason) {
        var u = need();
        await rest('comments?id=eq.' + commentId, {
          method: 'PATCH', prefer: 'return=minimal',
          body: { hidden_at: new Date().toISOString(), hidden_by: u.id, hidden_reason: reason || '' }
        });
        return true;
      },
      async unhide(commentId) {
        need();
        await rest('comments?id=eq.' + commentId, { method: 'PATCH', prefer: 'return=minimal', body: { hidden_at: null, hidden_by: null, hidden_reason: null } });
        return true;
      },
      async ban(o) {
        var u = need();
        await rest('bans', { method: 'POST', prefer: 'return=representation', body: [{ subject_id: o.subjectId, user_id: o.userId, reason: o.reason || '', by: u.id }] });
        return true;
      },
      async unban(banId) {
        var u = need();
        await rest('bans?id=eq.' + banId, { method: 'PATCH', prefer: 'return=minimal', body: { revoked_at: new Date().toISOString(), revoked_by: u.id } });
        return true;
      },
      async list(subjectId) {
        var rows = await rest('bans?subject_id=eq.' + subjectId + '&select=*&order=created_at.desc');
        var people = await profilesMap((rows || []).map(function (b) { return b.user_id; }));
        return (rows || []).map(function (b) {
          return Object.assign({}, b, { user_name: nameOf(b.user_id, people), active: !b.revoked_at });
        });
      },
      async queue() {
        var rows = await rest('comments?hidden_at=not.is.null&select=*&order=hidden_at.desc');
        var people = await profilesMap((rows || []).map(function (c) { return c.user_id; }));
        return (rows || []).map(function (c) { return Object.assign({}, c, { author: nameOf(c.user_id, people) }); });
      }
    },

    media: {
      async set(o) {
        var u = need();
        var body = { lesson_id: o.lessonId, part: o.part || 'شرح', title: o.title || '', provider: 'youtube', url: o.youtubeId || '', kind: 'video' };
        var existing = await rest('lesson_media?lesson_id=eq.' + o.lessonId + '&part=eq.' + encodeURIComponent(body.part) + '&select=id');
        if (existing && existing[0]) {
          await rest('lesson_media?id=eq.' + existing[0].id, { method: 'PATCH', prefer: 'return=minimal', body: { url: body.url, title: body.title } });
        } else {
          await rest('lesson_media', { method: 'POST', prefer: 'return=minimal', body: [Object.assign({ created_by: u.id }, body)] });
        }
        return true;
      }
    },

    teacher: {
      async mySubjects() {
        var all = await this._subjectsWithCounts();
        var u = need();
        return all.filter(function (s) { return u.role === 'admin' || s.owner_id === u.id; });
      },
      async _subjectsWithCounts() {
        var [subs, units, cat] = await Promise.all([
          rest('subjects?select=*'), rest('units?select=id,subject_id'), rest('lesson_catalog?select=id,subject_id,status')
        ]);
        return (subs || []).map(function (s) {
          return Object.assign({}, s, {
            units_count: (units || []).filter(function (u) { return u.subject_id === s.id; }).length,
            lessons_count: (cat || []).filter(function (l) { return l.subject_id === s.id; }).length
          });
        });
      },
      async createSubject(o) {
        var u = need();
        var slug = String(o.title || 'subject').trim().replace(/\s+/g, '-').slice(0, 40) + '-' + Math.random().toString(36).slice(2, 6);
        var out = await rest('subjects', {
          method: 'POST', prefer: 'return=representation',
          body: [{ title: o.title, slug: slug, grade: o.grade || '', term: o.term || '', description: o.description || '', status: 'draft', owner_id: u.id }]
        });
        return (out || [])[0];
      },
      async addUnit(o) {
        var u = need();
        var n = await rest('units?subject_id=eq.' + o.subjectId + '&select=id');
        var out = await rest('units', {
          method: 'POST', prefer: 'return=representation',
          body: [{ subject_id: o.subjectId, n: (n || []).length + 1, title: o.title, pages: o.pages || '', position: (n || []).length }]
        });
        return (out || [])[0];
      },
      async addLesson(o) {
        var u = need();
        var sib = await rest('lesson_catalog?unit_id=eq.' + o.unitId + '&select=id,code');
        var code = o.code || ((sib || []).length + 1) + '.1';
        var out = await rest('lessons', {
          method: 'POST', prefer: 'return=representation',
          body: [{
            subject_id: o.subjectId, unit_id: o.unitId, code: code, title: o.title, pages: o.pages || '',
            content: o.content || { blocks: [], infographics: [], cards: [] }, practice: o.practice || [],
            access: o.access || 'paid', status: 'draft', position: (sib || []).length, created_by: u.id
          }]
        });
        return (out || [])[0];
      },
      async setTemplate(lessonId, kind) {
        need();
        var ok = ['radial', 'flow', 'pyramid', 'rings'];
        if (ok.indexOf(kind) < 0) throw fail('BAD_TEMPLATE', 'نوع المخطط مش معروف.');
        await rest('lessons?id=eq.' + lessonId, { method: 'PATCH', prefer: 'return=minimal', body: { template: kind } });
        return kind;
      },
      async setStatus(subjectId, status) {
        need();
        await rest('subjects?id=eq.' + subjectId, { method: 'PATCH', prefer: 'return=minimal', body: { status: status } });
        return status;
      },
      async setLessonAccess(lessonId, access) {
        need();
        await rest('lessons?id=eq.' + lessonId, { method: 'PATCH', prefer: 'return=minimal', body: { access: access } });
        return access;
      },
      async archive(subjectId) {
        need();
        await rest('subjects?id=eq.' + subjectId, { method: 'PATCH', prefer: 'return=minimal', body: { status: 'archived' } });
        return true;
      }
    },

    /* طلبات المعلمين (ملف → مادة) لسه مش في الـschema، فبتشتغل في الجلسة الحالية بس */
    uploads: (function () {
      var mem = [];
      return {
        async mine() { var u = S.profile; return mem.filter(function (x) { return u && x.teacher_id === u.id; }); },
        async list() { return mem.slice(); },
        async create(o) {
          var u = need();
          var row = Object.assign({ id: 'up-' + Date.now(), teacher_id: u.id, status: 'pending', created_at: new Date().toISOString() }, o);
          mem.push(row); return row;
        },
        async setStatus(id, status, adminNote) { var r = mem.filter(function (x) { return x.id === id; })[0]; if (r) { r.status = status; r.admin_note = adminNote || ''; } return r; },
        async markPublished(id, subjectId) { var r = mem.filter(function (x) { return x.id === id; })[0]; if (r) { r.status = 'published'; r.subject_id = subjectId; } return r; }
      };
    })(),

    admin: {
      async codes() {
        var rows = await rest('activation_codes?select=*&order(code)');
        return rows || [];
      },
      /* أكواد التفعيل: المعلم بيعمل/يقرا أكواد مادته بس (RLS بتحمي، والـcreated_by بيتسجل من السيرفر) */
      async listCodes(subjectId) {
        need();
        var rows = await rest('activation_codes?subject_id=eq.' + subjectId + '&select=*&order=created_at.desc');
        return rows || [];
      },
      async createCode(o) {
        need();
        var body = {
          code: genCode(o.days),
          subject_id: o.subjectId,
          days: o.days || 30,
          max_uses: o.maxUses || 1
        };
        /* من غير تاريخ = الكود من غير انتهاء (مفيش expires_at خالص).
           ولو فيه تاريخ، الانتهاء آخر اليوم بتوقيت القاهرة مش منتصف ليل UTC. */
        if (o.expiresAt) {
          var m = String(o.expiresAt).match(/^(\d{4})-(\d{2})-(\d{2})$/);
          if (m) body.expires_at = m[1] + '-' + m[2] + '-' + m[3] + 'T23:59:59+02:00';
          else {
            var d = new Date(o.expiresAt);
            if (!isNaN(d.getTime())) body.expires_at = d.toISOString();
          }
        }
        var out = await rest('activation_codes', { method: 'POST', prefer: 'return=representation', body: [body] });
        return (out || [])[0] || body;
      },
      async createCodes(o) {
        var u = need();
        var body = [];
        for (var i = 0; i < (o.count || 1); i++) {
          body.push({
            code: 'ACC-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
            subject_id: o.subjectId, days: o.days || 30, created_by: u.id,
            max_uses: o.maxUses || 1, used_count: 0
          });
        }
        var out = await rest('activation_codes', { method: 'POST', prefer: 'return=representation', body: body });
        return out || [];
      },
      async audit(limit) {
        var rows = await rest('audit_log?select=*&order=at.desc&limit=' + (limit || 60));
        return rows || [];
      },
      async users() {
        var rows = await rest('profiles?select=*&order(created_at.desc)');
        return (rows || []).map(function (p) {
          return { id: p.id, name: p.full_name || p.email || 'مستخدم', email: p.email, phone: p.phone, role: p.role, status: p.status, created_at: p.created_at };
        });
      },
      async setUserStatus(userId, status) {
        need();
        await rest('profiles?id=eq.' + userId, { method: 'PATCH', prefer: 'return=minimal', body: { status: status } });
        return true;
      },
      async stats() {
        var [p, l, c, a] = await Promise.all([
          rest('profiles?select=id'), rest('lesson_catalog?select=id'),
          rest('comments?select=id,deleted_at'), rest('audit_log?select=id,result')
        ]);
        return {
          users: (p || []).length,
          lessons: (l || []).length,
          comments: (c || []).filter(function (x) { return !x.deleted_at; }).length,
          denied: (a || []).filter(function (x) { return x.result === 'denied'; }).length
        };
      }
    }
  };

  /* واجهة مختصرة لأكواد التفعيل (المعلم والإدارة) */
  DB.codes = { list: DB.admin.listCodes, create: DB.admin.createCode };

  window.SBDB = DB;
  window.DB = DB;           // app.js بيقرا DB من الـglobal، فممكن نستبدلها قبل التحميل
  window.SB_LIVE = true;
})();
