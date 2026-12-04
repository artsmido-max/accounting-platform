/* =========================================================================
   db.js — طبقة البيانات (Data layer)
   نفس الواجهة (API) هتتكرر على Supabase في النسخة الحقيقية.
   النسخة دي demo: بتخزّن في localStorage وبتطبّق نفس قواعد الصلاحيات (RLS)
   اللي في supabase/schema.sql، عشان أي محاولة تتجاوز الواجهة تترفض من الطبقة دي.
   ========================================================================= */
(function () {
  const KEY = 'acc_platform_v1';
  const now = () => new Date().toISOString();
  const uid = (p) => p + '-' + Math.random().toString(36).slice(2, 9);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms || 90));
  const fail = (code, msg) => { const e = new Error(msg); e.code = code; return e; };

  let store = null;

  /* ------------------------------ seed ------------------------------ */
  function seed() {
    const s = {
      version: 1,
      users: [
        { id: 'u-student', name: 'سارة محمد', role: 'student', email: 'sara@mail.com', phone: '+201000000001', password: '12345678', status: 'active' },
        { id: 'u-student2', name: 'يوسف علي', role: 'student', email: 'youssef@mail.com', phone: '+201000000002', password: '12345678', status: 'active' },
        { id: 'u-teacher', name: 'أ. محمد عبد الله', role: 'teacher', email: 'teacher@mail.com', phone: '+201000000003', password: '12345678', status: 'active' },
        { id: 'u-admin', name: 'مسؤول المنصة (تجريبي)', role: 'admin', email: 'admin@mail.com', phone: '+201000000000', password: '12345678', status: 'active' }
      ],
      subjects: [{
        id: 's-acc', title: 'المحاسبة المالية', slug: 'accounting',
        grade: 'الثانية الثانوية — البكالوريا المصرية', term: 'الترم الأول',
        description: 'مقرر المحاسبة التفاعلي: 5 وحدات و33 درس، بشرح وإنفوجرافيك وكويزات وأوراق عمل.',
        owner_id: 'u-teacher', status: 'published', color: 'teal', created_at: now(),
        plans: [
          { id: 'free', name: 'مجاني', days: 36500, price: 0, tier: 0 },
          { id: 'm', name: 'شهري', days: 30, price: 99, tier: 1 },
          { id: 't', name: 'الترم كامل', days: 120, price: 249, tier: 1 }
        ]
      }],
      units: [], lessons: [], media: [], comments: [], subs: [], codes: [], audit: [], progress: [], uploads: [], bans: [],
      session: null
    };

    /* --- المحتوى الحقيقي المستخرج من نسخة كانفس (5 وحدات / 33 درس) --- */
    (window.CONTENT && window.CONTENT.units ? window.CONTENT.units : []).forEach((u, i) => {
      const unitId = 'u' + u.n;
      s.units.push({ id: unitId, subject_id: 's-acc', n: u.n, title: u.title, pages: u.pages, big: u.big, color: u.color, position: i });
      u.lessons.forEach((l, j) => {
        s.lessons.push({
          id: 'l-' + l.id, code: l.id, unit_id: unitId, subject_id: 's-acc',
          title: l.title, pages: l.pages,
          content: { blocks: l.blocks || [], infographics: l.infographics || [], cards: l.cards || [], sim: l.sim || null },
          practice: (window.PRACTICE || []).filter((q) => q.l === l.id),
          access: (u.n === 1 && j === 0) ? 'free' : 'paid',   /* الدرس الأول في المادة بس مجاني، والباقي باشتراك */
          needs_teacher: !!l.needs_teacher,
          position: j, status: 'published', created_by: 'u-admin', created_at: now()
        });
        /* مكان فيديو الشرح لكل درس (اللينك بيتحط بعد ما نرفع الفيديو على يوتيوب) */
        if (l.id !== '1.1') {
          s.media.push({
            id: 'm-' + l.id, subject_id: 's-acc', lesson_id: 'l-' + l.id, part: 'شرح',
            title: 'فيديو شرح: ' + l.title, provider: 'youtube', youtube_id: '', duration: '',
            created_by: 'u-teacher', created_at: now()
          });
        }
      });
    });

    /* --- اشتراكات --- */
    /* مفيش اشتراك مبدئي: كل حساب جديد يبدأ على الخطة المجانية (freemium) */

    /* --- أكواد تفعيل --- */
    s.codes.push({ id: 'c-1', code: 'ACC-TRIAL-2026', subject_id: 's-acc', days: 30, max_uses: 5, used_by: ['u-student'], created_by: 'u-admin', created_at: now(), expires_at: null });

    /* --- فيديو شرح (مكان الفيديو) --- */
    s.media.push({ id: 'm-1', subject_id: 's-acc', lesson_id: 'l-1.1', part: 'شرح', title: 'فيديو شرح: ماهية المحاسبة والمبادئ', provider: 'youtube', youtube_id: '', duration: '08:30', created_by: 'u-teacher', created_at: now() });

    /* --- تعليقات --- */
    s.comments.push(
      { id: 'cm-1', subject_id: 's-acc', lesson_id: 'l-1.1', block_ref: 'b:0', user_id: 'u-student', body: 'يعني الحيطة والحذر معناها إننا نسجل الخسارة المتوقعة حتى لو لسه محصلتش؟', parent_id: null, created_at: new Date(Date.now() - 36e5 * 5).toISOString(), deleted_at: null },
      { id: 'cm-2', subject_id: 's-acc', lesson_id: 'l-1.1', block_ref: 'b:0', user_id: 'u-teacher', body: 'بالظبط. الخسارة المحتملة تُعترف بها فورًا، لكن الربح مايتسجلش غير لما يتحقق. مثال الكتاب: مخصص الديون المشكوك في تحصيلها.', parent_id: 'cm-1', created_at: new Date(Date.now() - 36e5 * 4).toISOString(), deleted_at: null },
      { id: 'cm-3', subject_id: 's-acc', lesson_id: 'l-1.1', block_ref: 'video', user_id: 'u-student2', body: 'الفيديو ده وضحلي الفرق بين الاستحقاق والنقدي أكتر من الشرح المكتوب.', parent_id: null, created_at: new Date(Date.now() - 36e5 * 2).toISOString(), deleted_at: null }
    );

    /* --- تعليقات على مادة المعلم (عشان الإشراف) --- */
    s.comments.push(
      { id: 'cm-4', subject_id: 's-eco', lesson_id: 'l-e1.1', block_ref: 'b:0', user_id: 'u-student2', body: 'الدرس ده ملخبط والشرح مش واضح خالص، ومفيش فايدة منه.', parent_id: null, created_at: new Date(Date.now() - 72e5).toISOString(), deleted_at: null },
      { id: 'cm-5', subject_id: 's-eco', lesson_id: 'l-e1.1', block_ref: 'b:1', user_id: 'u-student', body: 'سؤال: الفرق بين الندرة وتكلفة الفرصة البديلة إيه بالظبط؟', parent_id: null, created_at: new Date(Date.now() - 54e5).toISOString(), deleted_at: null }
    );

    /* --- سجل تدقيق مبدئي --- */
    s.audit.push({ id: uid('a'), at: now(), actor_id: 'u-admin', actor_name: 'مسؤول المنصة (تجريبي)', action: 'subject.publish', entity: 'subjects', row_id: 's-acc', result: 'ok', detail: 'نشر مادة المحاسبة (33 درس)' });

    /* --- مادة تجريبية للمعلم (مسودة) --- */
    s.subjects.push({
      id: 's-eco', title: 'الاقتصاد', slug: 'economics', grade: 'الثانية الثانوية — البكالوريا المصرية', term: 'الترم الأول',
      description: 'مادة أضافها المعلم من لوحته — مسودة لحد ما تنشر.', owner_id: 'u-teacher', status: 'draft',
      color: 'violet', created_at: now(), plans: [{ id: 'm', name: 'شهري', days: 30, price: 99 }]
    });
    s.units.push({ id: 'u-e1', subject_id: 's-eco', n: 1, title: 'مدخل إلى علم الاقتصاد', pages: 'ص 5 - 20', big: 'الاقتصاد هو دراسة كيفية تخصيص الموارد النادرة بين الحاجات غير المحدودة.', color: 'from-violet-600 to-purple-600', position: 0 });
    s.lessons.push({
      id: 'l-e1.1', code: '1.1', unit_id: 'u-e1', subject_id: 's-eco', title: 'المشكلة الاقتصادية', pages: 'ص 6 - 9',
      content: { blocks: [{ t: 'def', x: 'المشكلة الاقتصادية هي عدم كفاية الموارد المتاحة لإشباع الحاجات الإنسانية.' }, { t: 'p', x: 'تتمثل في ثلاثة أسئلة: ماذا ننتج؟ كيف ننتج؟ لمن ننتج؟' }], infographics: [], cards: [] },
      access: 'free', practice: [], position: 0, status: 'draft', created_by: 'u-teacher', created_at: now()
    });
    return s;
  }

  function load() {
    if (store) return store;
    try {
      const raw = __LS.getItem(KEY);
      store = raw ? JSON.parse(raw) : seed();
    } catch (e) { store = seed(); }
    if (!store.version) store = seed();
    return store;
  }
  function save() { try { __LS.setItem(KEY, JSON.stringify(store)); } catch (e) {} }

  /* ------------------------------ helpers ------------------------------ */
  const current = () => { const s = load(); return s.session ? s.users.find((u) => u.id === s.session.user_id) || null : null; };
  function need() { const u = current(); if (!u) throw fail('AUTH_REQUIRED', 'لازم تسجّل دخول الأول.'); return u; }
  const userById = (id) => load().users.find((u) => u.id === id) || { id, name: 'مستخدم', role: 'student' };
  const subjectById = (id) => load().subjects.find((x) => x.id === id);
  function canManage(subjectId) {
    const u = current(); if (!u) return false;
    const sub = subjectById(subjectId); if (!sub) return false;
    return u.role === 'admin' || sub.owner_id === u.id;
  }
  function isSubscribed(userId, subjectId) {
    const s = load();
    return s.subs.some((x) => x.user_id === userId && x.subject_id === subjectId && x.status === 'active' && new Date(x.ends_at) > new Date());
  }
  /* صف الدرس بالشكل اللي بييجي من lesson_catalog view بالظبط:
     id, code, title, access, status, position, template — من غير أي محتوى.
     (view مش بيطلّع pages، واللستة بتطبع مدى الصفحات لكل درس، فبناخده من صف الدرس) */
  function catalogRow(l) {
    return {
      id: l.id, code: l.code, title: l.title, access: l.access, status: l.status,
      position: l.position, template: l.template || 'radial',
      pages: l.pages, unit_id: l.unit_id, subject_id: l.subject_id,
      needs_teacher: !!l.needs_teacher
    };
  }
  /* هل المستخدم الحالي مسموح له يقرا محتوى الدرس؟
     نفس قواعد البوليصة: اشتراك فعّال أو إدارة أو مالك المادة، وغير كده الدروس المجانية بس */
  function entitled(sub, l) {
    const u = current();
    if (!u) return l.access === 'free';
    if (u.role === 'admin') return true;
    if (sub && sub.owner_id === u.id) return true;
    if (isSubscribed(u.id, sub ? sub.id : l.subject_id)) return true;
    return l.access === 'free';
  }

  /* كل صف تدقيق لازم يحمل actor_id = auth.uid()، وإلا البوليصة بترفض الإدراج.
     الصف هنا هو نفسه الشكل اللي بيتكتب في audit_log: بنجهزه في مكان واحد عشان
     النسخة المتوصلة بـ Supabase متبعتش صف من غير actor_id أبدًا. */
  /* منع التواصل الخارجي في النصوص الحرة (نفس قاعدة السيرفر) */
  function normalizeDigits(v) {
    return String(v == null ? '' : v).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (ch) {
      var i = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(ch);
      return i >= 0 ? String(i) : String('\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9'.indexOf(ch));
    });
  }
  function hasContact(text) {
    var t = normalizeDigits(text);
    if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(t)) return true;
    if (/(https?:\/\/|www\.|wa\.me|t\.me|whatsapp\.com|telegram\.me|tiktok\.com|instagram\.com|facebook\.com|fb\.com|snapchat\.com)/i.test(t)) return true;
    var flat = t.replace(/[\s\-._()]/g, '');
    if (/\+?\d{9,}/.test(flat)) return true;
    if (/(^|\s)@[A-Za-z0-9_.]{3,}/.test(t)) return true;
    if (/(واتس|واتساب|تلجرام|تليجرام|انستجرام|انستقرام|فيسبوك|تيك\s*توك|سناب)\s*[:\uFF1A]?\s*(\+?\d|@)/.test(t)) return true;
    return false;
  }

  function auditPayload(action, entity, rowId, result, detail) {
    const u = current();
    return {
      actor_id: u ? u.id : null,          // في السحابة: auth.uid()
      actor_name: u ? u.name : 'زائر',
      action, entity, row_id: rowId || null, result: result || 'ok', detail: detail || ''
    };
  }
  function audit(action, entity, rowId, result, detail) {
    const s = load();
    const row = auditPayload(action, entity, rowId, result, detail);
    if (!row.actor_id) return null;   // الزائر مالوش صف تدقيق: البوليصة بترفض actor_id فاضي
    s.audit.unshift(Object.assign({ id: uid('a'), at: now() }, row));
    save();
    return row;
  }

  /* ------------------------------ API ------------------------------ */
  const DB = {
    async ready() { load(); await wait(60); return true; },
    reset() { __LS.removeItem(KEY); store = null; load(); },

    auth: {
      current,
      async signIn(identifier, password) {
        await wait(220);
        const s = load();
        const id = String(identifier || '').trim().toLowerCase();
        const u = s.users.find((x) => (x.email || '').toLowerCase() === id || (x.phone || '').replace(/\s/g, '') === id.replace(/\s/g, ''));
        if (!u || u.password !== password) throw fail('BAD_CREDENTIALS', 'الإيميل/الموبايل أو الباسورد غلط.');
        if (u.status !== 'active') throw fail('BLOCKED', 'الحساب موقوف. كلّم الإدارة.');
        s.session = { user_id: u.id }; save();
        audit('auth.signin', 'users', u.id, 'ok', 'دخول ' + (u.role));
        return u;
      },
      async signUp({ name, identifier, password, role }) {
        await wait(240);
        const s = load();
        const id = String(identifier || '').trim();
        if (!name || !id || !password) throw fail('MISSING', 'كل الحقول مطلوبة.');
        if (password.length < 6) throw fail('WEAK', 'الباسورد لازم 6 حروف على الأقل.');
        if (hasContact(name)) throw fail('CONTACT_NAME', 'مش مسموح تحط رقم موبايل أو إيميل أو لينك في الاسم.');
        const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(id);
        const isPhone = /^\+?\d{9,15}$/.test(id.replace(/\s|-/g, ''));
        if (!isEmail && !isPhone) throw fail('BAD_ID', 'اكتب إيميل صحيح أو رقم موبايل.');
        const dup = s.users.some((x) => (x.email || '').toLowerCase() === id.toLowerCase() || (x.phone || '') === id);
        if (dup) throw fail('DUP', 'الحساب ده موجود بالفعل. جرّب تسجيل الدخول.');
        const u = {
          id: uid('u'), name, role: 'student',   /* التسجيل دايماً طالب: دور المعلم بيتعين من الإدارة، زي البوليصة في السيرفر */
          email: isEmail ? id : '', phone: isEmail ? '' : id, password, status: 'active'
        };
        s.users.push(u); s.session = { user_id: u.id }; save();
        audit('auth.signup', 'users', u.id, 'ok', 'حساب جديد: ' + u.role);
        return u;
      },
      async signOut() { const s = load(); audit('auth.signout', 'users', s.session && s.session.user_id, 'ok', ''); s.session = null; save(); }
    },

    catalog: {
      async subjects() {
        await wait();
        const s = load(); const u = current();
        return s.subjects.filter((sub) => sub.status === 'published' || (u && (u.role === 'admin' || sub.owner_id === u.id)))
          .map((sub) => {
            const units = s.units.filter((x) => x.subject_id === sub.id);
            const lessons = s.lessons.filter((x) => x.subject_id === sub.id);
            const done = u ? s.progress.filter((p) => p.user_id === u.id && lessons.some((l) => l.id === p.lesson_id)).length : 0;
            return {
              ...sub, units_count: units.length, lessons_count: lessons.length, done_count: done,
              subscribed: u ? isSubscribed(u.id, sub.id) : false,
              can_manage: u ? (u.role === 'admin' || sub.owner_id === u.id) : false,
              owner: userById(sub.owner_id).name
            };
          });
      },
      async subject(id) {
        await wait();
        const s = load(); const sub = s.subjects.find((x) => x.id === id);
        if (!sub) throw fail('NOT_FOUND', 'المادة مش موجودة.');
        const u = current();
        const manage = canManage(id);
        const units = s.units.filter((x) => x.subject_id === id).sort((a, b) => a.position - b.position)
          .map((un) => ({
            ...un,
            lessons: s.lessons.filter((l) => l.unit_id === un.id).sort((a, b) => a.position - b.position)
              .map((l) => {
                /* اللستة بتتبني من lesson_catalog view: كل الدروس بتظهر، المقفول منها بيظهر بقفل،
                   والمحتوى نفسه مش بيتبعت غير للمستحق أو للإدارة */
                const row = catalogRow(l);
                const open = manage || entitled(sub, l);
                return Object.assign(row, {
                  media: s.media.filter((m) => m.lesson_id === l.id),
                  comments_count: s.comments.filter((c) => c.lesson_id === l.id && !c.deleted_at).length,
                  done: u ? s.progress.some((p) => p.user_id === u.id && p.lesson_id === l.id) : false,
                  locked: !open
                }, open ? { content: l.content, practice: l.practice } : {});
              })
          }));
        return {
          ...sub, units,
          owner: userById(sub.owner_id).name,
          subscribed: u ? isSubscribed(u.id, id) : false,
          can_manage: canManage(id),
          lessons_count: units.reduce((a, x) => a + x.lessons.length, 0)
        };
      },
      async lesson(code) {
        await wait();
        const s = load(); const l = s.lessons.find((x) => x.code === code);
        if (!l) throw fail('NOT_FOUND', 'الدرس مش موجود.');
        const un = s.units.find((x) => x.id === l.unit_id);
        const sub = s.subjects.find((x) => x.id === l.subject_id);
        const u = current();
        const siblings = s.lessons.filter((x) => x.unit_id === l.unit_id).sort((a, b) => a.position - b.position);
        const open = canManage(l.subject_id) || entitled(sub, l);
        const base = Object.assign(catalogRow(l), {
          unit: un, subject: sub,
          media: s.media.filter((m) => m.lesson_id === l.id),
          done: u ? s.progress.some((p) => p.user_id === u.id && p.lesson_id === l.id) : false,
          prev: siblings[siblings.findIndex((x) => x.id === l.id) - 1] || null,
          next: siblings[siblings.findIndex((x) => x.id === l.id) + 1] || null
        });
        /* المحتوى بييجي بس لما يكون فيه استحقاق: في السحابة القراءة دي بتفشل من RLS،
           وهنا بنحاكيها بنفس النتيجة (مفيش content خالص في الصف) */
        return open ? Object.assign(base, { content: l.content, practice: l.practice }) : base;
      },
      async markDone(lessonId, done) {
        const u = need(); const s = load();
        s.progress = s.progress.filter((p) => !(p.user_id === u.id && p.lesson_id === lessonId));
        if (done) s.progress.push({ user_id: u.id, lesson_id: lessonId, at: now() });
        save(); return true;
      }
    },

    access: {
      check(lesson) {
        const u = current();
        if (!u) return { allowed: false, reason: 'login' };
        if (u.role === 'admin') return { allowed: true };
        if (lesson.subject && lesson.subject.owner_id === u.id) return { allowed: true };
        if (isSubscribed(u.id, lesson.subject_id)) return { allowed: true, tier: 1 };
        if (lesson.access === 'free') return { allowed: true, free: true };   // الخطة المجانية
        return { allowed: false, reason: 'upgrade' };
      },
      async subscribe(subjectId, planId) {
        const u = need(); const s = load();
        const sub = s.subjects.find((x) => x.id === subjectId);
        const plan = (sub.plans || []).find((p) => p.id === planId) || { days: 30, name: 'شهري', tier: 1 };
        const row = { id: uid('sub'), user_id: u.id, subject_id: subjectId, status: 'active', starts_at: now(), ends_at: new Date(Date.now() + plan.days * 864e5).toISOString(), source: 'manual' };
        s.subs = s.subs.filter((x) => !(x.user_id === u.id && x.subject_id === subjectId));
        s.subs.push(row); save();
        audit('sub.activate', 'subscriptions', row.id, 'ok', plan.name + ' — ' + plan.days + ' يوم');
        return row;
      },
      async redeem(code) {
        const u = need(); const s = load();
        const c = s.codes.find((x) => x.code.toUpperCase() === String(code || '').trim().toUpperCase());
        if (!c) throw fail('BAD_CODE', 'الكود غير صحيح.');
        if (c.expires_at && new Date(c.expires_at) < new Date()) throw fail('EXPIRED', 'الكود منتهي.');
        if (c.used_by.includes(u.id)) throw fail('USED', 'استخدمت الكود ده قبل كده.');
        if (c.used_by.length >= c.max_uses) throw fail('FULL', 'الكود استنفد عدد مرات الاستخدام.');
        c.used_by.push(u.id);
        const row = { id: uid('sub'), user_id: u.id, subject_id: c.subject_id, status: 'active', starts_at: now(), ends_at: new Date(Date.now() + c.days * 864e5).toISOString(), source: 'code' };
        s.subs = s.subs.filter((x) => !(x.user_id === u.id && x.subject_id === c.subject_id));
        s.subs.push(row); save();
        audit('sub.redeem', 'activation_codes', c.id, 'ok', 'كود ' + c.code + ' — ' + c.days + ' يوم');
        return row;
      },
      async mine() {
        const u = current(); if (!u) return [];
        const s = load();
        return s.subs.filter((x) => x.user_id === u.id).map((x) => ({ ...x, subject: subjectById(x.subject_id) }));
      }
    },

    comments: {
      async list(lessonId, blockRef) {
        await wait(70);
        const s = load(); const u = current();
        const l0 = s.lessons.find((x) => x.id === lessonId);
        const mod = !!u && l0 && (u.role === 'admin' || subjectById(l0.subject_id).owner_id === u.id);
        return s.comments.filter((c) => c.lesson_id === lessonId && (blockRef == null || c.block_ref === blockRef))
          .filter((c) => !c.hidden_at || mod || (u && c.user_id === u.id))
          .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
          .map((c) => {
            const author = userById(c.user_id);
            return {
              ...c, author: author.name, author_role: author.role,
              mine: !!u && c.user_id === u.id,
              hidden: !!c.hidden_at,
              can_delete: !!u && !c.deleted_at && (c.user_id === u.id || u.role === 'admin'),
              can_restore: !!u && !!c.deleted_at && u.role === 'admin',
              can_hide: !!u && !c.hidden_at && !c.deleted_at && mod && c.user_id !== u.id,
              can_unhide: !!u && !!c.hidden_at && mod,
              hidden_by_name: c.hidden_by ? userById(c.hidden_by).name : null,
              deleted_by_name: c.deleted_by ? userById(c.deleted_by).name : null
            };
          });
      },
      async counts(lessonId) {
        const s = load(); const out = {};
        s.comments.filter((c) => c.lesson_id === lessonId && !c.deleted_at).forEach((c) => { out[c.block_ref] = (out[c.block_ref] || 0) + 1; });
        return out;
      },
      async add({ lessonId, blockRef, body }) {
        await wait(160);
        const u = need();
        const s = load();
        const l = s.lessons.find((x) => x.id === lessonId);
        if (!l) throw fail('NOT_FOUND', 'الدرس مش موجود.');
        const isOwnerOrAdmin = u.role === 'admin' || subjectById(l.subject_id).owner_id === u.id;
        const canRead = l.access === 'free' || isSubscribed(u.id, l.subject_id);
        if (!isOwnerOrAdmin && !canRead) throw fail('NO_ACCESS', 'الدرس ده في الجزء المدفوع — رقّي حسابك عشان تعلّق.');
        if (!body || !body.trim()) throw fail('EMPTY', 'اكتب تعليقك الأول.');
        if (hasContact(body)) throw fail('CONTACT', 'مش مسموح تكتب رقم موبايل أو إيميل أو لينك في التعليقات.');
        const ban = (s.bans || []).find((b) => b.subject_id === l.subject_id && b.user_id === u.id && !b.revoked_at);
        if (ban) { audit('comment.add', 'comments', lessonId, 'denied', 'محظور من التعليق على ' + l.subject_id); throw fail('BANNED', 'تم منعك من التعليق على المادة دي. كلّم المعلم.'); }
        const c = { id: uid('cm'), subject_id: l.subject_id, lesson_id: lessonId, block_ref: blockRef || 'general', user_id: u.id, body: body.trim().slice(0, 1200), parent_id: null, created_at: now(), deleted_at: null };
        s.comments.push(c); save();
        audit('comment.add', 'comments', c.id, 'ok', 'على ' + (blockRef || 'general'));
        return c;
      },
      /* الصلاحية هنا متعمّدة إنها تتطبق في طبقة البيانات مش في الواجهة:
         أي عميل يحاول يمسح تعليق مش بتاعه بياخد رفض، والمحاولة تتسجل. */
      async remove(id) {
        await wait(140);
        const u = need(); const s = load();
        const c = s.comments.find((x) => x.id === id);
        if (!c) throw fail('NOT_FOUND', 'التعليق مش موجود.');
        const own = c.user_id === u.id;
        const admin = u.role === 'admin';
        if (!own && !admin) {
          audit('comment.delete', 'comments', id, 'denied', 'محاولة حذف تعليق ' + userById(c.user_id).name + ' بواسطة ' + u.name);
          throw fail('PERMISSION_DENIED', 'مرفوض: مينفعش تمسح تعليق كتبه حد تاني.');
        }
        if (c.deleted_at) throw fail('ALREADY', 'التعليق محذوف بالفعل.');
        c.deleted_at = now(); c.deleted_by = u.id; save();
        audit('comment.delete', 'comments', id, 'ok', own ? 'صاحب التعليق حذفه (حذف ناعم)' : 'الإدارة حذفت تعليق ' + userById(c.user_id).name);
        return true;
      },
      async restore(id) {
        await wait(120);
        const u = need(); const s = load();
        if (u.role !== 'admin') { audit('comment.restore', 'comments', id, 'denied', 'محاولة استرجاع بدون صلاحية'); throw fail('PERMISSION_DENIED', 'الاسترجاع للإدارة بس.'); }
        const c = s.comments.find((x) => x.id === id);
        if (!c) throw fail('NOT_FOUND', 'مش موجود.');
        c.deleted_at = null; c.deleted_by = null; save();
        audit('comment.restore', 'comments', id, 'ok', 'استرجاع تعليق');
        return true;
      }
    },

    /* ------------------ إشراف المعلم: إخفاء + حظر + سجل ------------------ */
    moderation: {
      async hide(commentId, reason) {
        await wait(140);
        const u = need(); const s = load();
        const c = s.comments.find((x) => x.id === commentId);
        if (!c) throw fail('NOT_FOUND', 'التعليق مش موجود.');
        const l = s.lessons.find((x) => x.id === c.lesson_id);
        const canMod = u.role === 'admin' || (l && subjectById(l.subject_id).owner_id === u.id);
        if (!canMod) { audit('comment.hide', 'comments', commentId, 'denied', 'محاولة إخفاء بدون صلاحية'); throw fail('PERMISSION_DENIED', 'الإخفاء لصاحب المادة أو الإدارة بس.'); }
        c.hidden_at = now(); c.hidden_by = u.id; c.hidden_reason = reason || 'مخالف لقواعد المنصة';
        save();
        audit('comment.hide', 'comments', commentId, 'ok', 'إخفاء تعليق ' + userById(c.user_id).name + ' — ' + c.hidden_reason);
        return true;
      },
      async unhide(commentId) {
        await wait(120);
        const u = need(); const s = load();
        const c = s.comments.find((x) => x.id === commentId);
        if (!c) throw fail('NOT_FOUND', 'مش موجود.');
        const l = s.lessons.find((x) => x.id === c.lesson_id);
        const canMod = u.role === 'admin' || (l && subjectById(l.subject_id).owner_id === u.id);
        if (!canMod) { audit('comment.unhide', 'comments', commentId, 'denied', 'بدون صلاحية'); throw fail('PERMISSION_DENIED', 'مش من صلاحيتك.'); }
        c.hidden_at = null; c.hidden_by = null; c.hidden_reason = null; save();
        audit('comment.unhide', 'comments', commentId, 'ok', 'إرجاع تعليق ' + userById(c.user_id).name);
        return true;
      },
      async ban({ subjectId, userId, reason }) {
        await wait(160);
        const u = need(); const s = load();
        if (!(u.role === 'admin' || canManage(subjectId))) {
          audit('student.ban', 'bans', subjectId, 'denied', 'محاولة حظر بدون ملكية المادة');
          throw fail('PERMISSION_DENIED', 'الحظر لصاحب المادة أو الإدارة بس.');
        }
        const target = s.users.find((x) => x.id === userId);
        if (!target) throw fail('NOT_FOUND', 'الطالب مش موجود.');
        if (target.role !== 'student') throw fail('FORBIDDEN', 'الحظر للطلبة بس.');
        const already = (s.bans || []).find((b) => b.subject_id === subjectId && b.user_id === userId && !b.revoked_at);
        if (already) throw fail('ALREADY', 'الطالب محظور بالفعل من المادة دي.');
        const row = { id: uid('ban'), subject_id: subjectId, user_id: userId, by: u.id, reason: reason || 'مخالف لقواعد المنصة', created_at: now(), revoked_at: null };
        s.bans.push(row); save();
        audit('student.ban', 'bans', row.id, 'ok', 'حظر ' + target.name + ' من ' + (subjectById(subjectId) || {}).title + ' — ' + row.reason);
        return row;
      },
      async unban(banId) {
        await wait(140);
        const u = need(); const s = load();
        const b = (s.bans || []).find((x) => x.id === banId);
        if (!b) throw fail('NOT_FOUND', 'الحظر مش موجود.');
        if (!(u.role === 'admin' || canManage(b.subject_id))) {
          audit('student.unban', 'bans', banId, 'denied', 'بدون صلاحية');
          throw fail('PERMISSION_DENIED', 'مش من صلاحيتك.');
        }
        b.revoked_at = now(); b.revoked_by = u.id; save();
        audit('student.unban', 'bans', banId, 'ok', 'فك حظر ' + userById(b.user_id).name);
        return true;
      },
      async list(subjectId) {
        const u = need(); const s = load();
        if (!(u.role === 'admin' || canManage(subjectId))) throw fail('PERMISSION_DENIED', 'مش من صلاحيتك.');
        return (s.bans || []).filter((b) => b.subject_id === subjectId && !b.revoked_at)
          .map((b) => ({ ...b, student: userById(b.user_id).name, by_name: userById(b.by).name }));
      },
      async queue() {
        const u = need(); const s = load();
        if (u.role !== 'admin') throw fail('PERMISSION_DENIED', 'الإدارة بس.');
        return {
          hidden: s.comments.filter((c) => c.hidden_at).map((c) => {
            const l = s.lessons.find((x) => x.id === c.lesson_id) || {};
            return { ...c, author: userById(c.user_id).name, lesson: l.title, code: l.code, by_name: c.hidden_by ? userById(c.hidden_by).name : '' };
          }),
          latest: s.comments.filter((c) => !c.hidden_at && !c.deleted_at).slice(-12).reverse().map((c) => {
            const l = s.lessons.find((x) => x.id === c.lesson_id) || {};
            return { ...c, author: userById(c.user_id).name, lesson: l.title, code: l.code };
          }),
          bans: (s.bans || []).filter((b) => !b.revoked_at).map((b) => ({
            ...b, student: userById(b.user_id).name, subject: (subjectById(b.subject_id) || {}).title, by_name: userById(b.by).name
          }))
        };
      }
    },

    media: {
      async set({ lessonId, part, title, youtubeId }) {
        await wait(140);
        const u = need(); const s = load();
        const l = s.lessons.find((x) => x.id === lessonId);
        if (!l) throw fail('NOT_FOUND', 'الدرس مش موجود.');
        if (!(u.role === 'admin' || subjectById(l.subject_id).owner_id === u.id)) {
          audit('media.set', 'lesson_media', lessonId, 'denied', 'محاولة إضافة فيديو بدون ملكية المادة');
          throw fail('PERMISSION_DENIED', 'تقدر تضيف فيديو لمادتك بس.');
        }
        const row = s.media.find((m) => m.lesson_id === lessonId && m.part === part);
        if (row) { row.title = title || row.title; row.youtube_id = youtubeId || ''; row.created_by = u.id; }
        else s.media.push({ id: uid('m'), subject_id: l.subject_id, lesson_id: lessonId, part, title, provider: 'youtube', youtube_id: youtubeId || '', duration: '', created_by: u.id, created_at: now() });
        save(); audit('media.set', 'lesson_media', lessonId, 'ok', 'فيديو جزء ' + part);
        return true;
      }
    },

    teacher: {
      async mySubjects() {
        const u = need(); const s = load();
        if (u.role === 'student') return [];
        return s.subjects.filter((x) => u.role === 'admin' || x.owner_id === u.id).map((sub) => ({
          ...sub,
          units_count: s.units.filter((x) => x.subject_id === sub.id).length,
          lessons_count: s.lessons.filter((x) => x.subject_id === sub.id).length,
          comments_count: s.comments.filter((c) => c.subject_id === sub.id && !c.deleted_at).length,
          free_count: s.lessons.filter((x) => x.subject_id === sub.id && x.access === 'free').length
        }));
      },
      async createSubject({ title, grade, term, description }) {
        await wait(220);
        const u = need();
        if (u.role === 'student') throw fail('FORBIDDEN', 'الطلبة ميعملوش مواد.');
        if (!title || !title.trim()) throw fail('MISSING', 'اسم المادة مطلوب.');
        const s = load();
        const sub = {
          id: uid('s'), title: title.trim(), slug: title.trim().replace(/\s+/g, '-'),
          grade: grade || '', term: term || '', description: description || '',
          owner_id: u.id, status: 'draft', color: 'violet', created_at: now(),
          plans: [{ id: 'm', name: 'شهري', days: 30, price: 99 }]
        };
        s.subjects.push(sub); save();
        audit('subject.create', 'subjects', sub.id, 'ok', title);
        return sub;
      },
      async addUnit({ subjectId, title, pages, big }) {
        await wait(160);
        const u = need();
        if (!canManage(subjectId)) { audit('unit.create', 'units', subjectId, 'denied', 'بدون ملكية'); throw fail('PERMISSION_DENIED', 'المادة دي مش بتاعتك.'); }
        const s = load();
        const n = s.units.filter((x) => x.subject_id === subjectId).length + 1;
        const row = { id: uid('u'), subject_id: subjectId, n, title: title || ('الوحدة ' + n), pages: pages || '', big: big || '', color: 'from-teal-600 to-emerald-600', position: n - 1 };
        s.units.push(row); save(); audit('unit.create', 'units', row.id, 'ok', title);
        return row;
      },
      async addLesson({ subjectId, unitId, title, pages, content, practice, code: wantedCode, access }) {
        await wait(180);
        const u = need();
        if (!canManage(subjectId)) { audit('lesson.create', 'lessons', unitId, 'denied', 'بدون ملكية'); throw fail('PERMISSION_DENIED', 'المادة دي مش بتاعتك.'); }
        const s = load();
        const un = s.units.find((x) => x.id === unitId);
        if (!un) throw fail('NOT_FOUND', 'الوحدة مش موجودة.');
        const siblings = s.lessons.filter((x) => x.unit_id === unitId);
        const code = wantedCode || (un.n + '.' + (siblings.length + 1));
        const row = {
          id: uid('l'), code, unit_id: unitId, subject_id: subjectId, title: title || ('درس ' + code), pages: pages || '',
          content: content || { blocks: [], infographics: [], cards: [] }, practice: practice || [],
          access: access || (s.lessons.filter((x) => x.subject_id === subjectId).length === 0 ? 'free' : 'paid'),
          position: siblings.length, status: 'draft', created_by: u.id, created_at: now()
        };
        s.lessons.push(row); save(); audit('lesson.create', 'lessons', row.id, 'ok', code + ' — ' + row.title);
        return row;
      },
      async setTemplate(lessonId, kind) {
        await wait(120);
        const u = need();
        const s = load();
        const l = s.lessons.find((x) => x.id === lessonId || x.code === lessonId);
        if (!l) throw fail('NOT_FOUND', 'الدرس مش موجود.');
        if (!canManage(l.subject_id)) { audit('lesson.template', 'lessons', l.id, 'denied', 'بدون صلاحية'); throw fail('PERMISSION_DENIED', 'الدرس ده مش بتاعك.'); }
        const ok = ['radial', 'flow', 'pyramid', 'rings'];
        if (ok.indexOf(kind) < 0) throw fail('BAD_TEMPLATE', 'نوع المخطط مش معروف.');
        l.template = kind; save();
        audit('lesson.template', 'lessons', l.id, 'ok', l.code + ' → ' + kind);
        return l.template;
      },
      async setStatus(subjectId, status) {
        await wait(160);
        const u = need();
        if (!canManage(subjectId)) { audit('subject.status', 'subjects', subjectId, 'denied', 'بدون صلاحية'); throw fail('PERMISSION_DENIED', 'مش من صلاحيتك.'); }
        const s = load(); const sub = subjectById(subjectId);
        sub.status = status; save();
        audit('subject.' + status, 'subjects', subjectId, 'ok', sub.title + ' → ' + status);
        return true;
      },
      /* تحديد أي درس مجاني وأي درس مدفوع — بيتغير من غير أي rework للمحتوى */
      async setLessonAccess(lessonId, access) {
        await wait(140);
        const u = need(); const s = load();
        const l = s.lessons.find((x) => x.id === lessonId);
        if (!l) throw fail('NOT_FOUND', 'الدرس مش موجود.');
        if (!canManage(l.subject_id)) { audit('lesson.access', 'lessons', lessonId, 'denied', 'بدون ملكية المادة'); throw fail('PERMISSION_DENIED', 'الدرس ده مش في مادة بتاعتك.'); }
        l.access = access === 'free' ? 'free' : 'paid'; save();
        audit('lesson.access', 'lessons', lessonId, 'ok', l.code + ' → ' + (l.access === 'free' ? 'مجاني' : 'مدفوع'));
        return l.access;
      },
      /* ممنوع الحذف نهائيًا — أرشفة بس، وبتتسجل في التدقيق */
      async archive(subjectId) {
        const u = need(); const s = load();
        if (u.role !== 'admin' && !canManage(subjectId)) {
          audit('subject.delete', 'subjects', subjectId, 'denied', 'محاولة حذف/أرشفة بدون صلاحية');
          throw fail('PERMISSION_DENIED', 'مينفعش تحذف مادة مش بتاعتك.');
        }
        const sub = subjectById(subjectId);
        sub.status = 'archived'; save();
        audit('subject.archive', 'subjects', subjectId, 'ok', 'أرشفة ' + sub.title + ' (مفيش حذف نهائي)');
        return true;
      }
    },

    /* طلبات المعلمين: ملف يترفع → مراجعة → نشر تحت اسم المادة اللي اختاره المعلم */
    uploads: {
      async mine() {
        const u = need(); const s = load();
        return s.uploads.filter((x) => x.teacher_id === u.id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      },
      async list() {
        const u = need();
        if (u.role !== 'admin') throw fail('PERMISSION_DENIED', 'الإدارة بس.');
        const s = load();
        return s.uploads.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .map((x) => ({ ...x, teacher: userById(x.teacher_id).name }));
      },
      async create({ title, grade, term, note, filename, text }) {
        await wait(220);
        const u = need();
        if (u.role === 'student') throw fail('FORBIDDEN', 'رفع المواد للمعلمين بس.');
        if (!title || !title.trim()) throw fail('MISSING', 'اكتب اسم المادة.');
        if (!text || !text.trim()) throw fail('MISSING', 'الملف فاضي أو مش مقروء (نص/Markdown/JSON).');
        const s = load();
        const row = {
          id: uid('up'), teacher_id: u.id, title: title.trim(), grade: grade || '', term: term || '',
          note: note || '', filename: filename || 'file.txt', size: text.length,
          text: text.slice(0, 200000), status: 'submitted', subject_id: null, admin_note: '',
          created_at: now(), updated_at: now()
        };
        s.uploads.push(row); save();
        audit('upload.create', 'uploads', row.id, 'ok', title + ' — ' + row.filename);
        return row;
      },
      async setStatus(id, status, adminNote) {
        await wait(140);
        const u = need();
        if (u.role !== 'admin') { audit('upload.status', 'uploads', id, 'denied', 'بدون صلاحية إدارة'); throw fail('PERMISSION_DENIED', 'الإدارة بس تقدر تغيّر حالة الطلب.'); }
        const s = load(); const row = s.uploads.find((x) => x.id === id);
        if (!row) throw fail('NOT_FOUND', 'الطلب مش موجود.');
        row.status = status; row.admin_note = adminNote || row.admin_note || ''; row.updated_at = now();
        save(); audit('upload.' + status, 'uploads', id, 'ok', row.title);
        return row;
      },
      async markPublished(id, subjectId) {
        await wait(140);
        const u = need();
        if (u.role !== 'admin') throw fail('PERMISSION_DENIED', 'الإدارة بس.');
        const s = load(); const row = s.uploads.find((x) => x.id === id);
        if (!row) throw fail('NOT_FOUND', 'الطلب مش موجود.');
        row.status = 'published'; row.subject_id = subjectId; row.updated_at = now();
        save(); audit('upload.published', 'uploads', id, 'ok', row.title + ' → ' + subjectId);
        return row;
      }
    },

    admin: {
      async codes() {
        const u = need();
        if (u.role !== 'admin') throw fail('PERMISSION_DENIED', 'الإدارة بس.');
        return load().codes.slice().reverse().map((c) => ({ ...c, subject: subjectById(c.subject_id) }));
      },
      async createCodes({ subjectId, days, count, maxUses }) {
        await wait(200);
        const u = need();
        if (u.role !== 'admin') throw fail('PERMISSION_DENIED', 'الإدارة بس.');
        const s = load(); const out = [];
        for (let i = 0; i < (count || 1); i++) {
          const code = 'ACC-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
          const row = { id: uid('c'), code, subject_id: subjectId, days: days || 30, max_uses: maxUses || 1, used_by: [], created_by: u.id, created_at: now(), expires_at: null };
          s.codes.push(row); out.push(row);
        }
        save(); audit('codes.create', 'activation_codes', subjectId, 'ok', (count || 1) + ' كود × ' + (days || 30) + ' يوم');
        return out;
      },
      async audit(limit) {
        const u = need();
        if (u.role !== 'admin') throw fail('PERMISSION_DENIED', 'الإدارة بس.');
        return load().audit.slice(0, limit || 60);
      },
      async users() {
        const u = need();
        if (u.role !== 'admin') throw fail('PERMISSION_DENIED', 'الإدارة بس.');
        const s = load();
        return s.users.map((x) => ({
          ...x, password: undefined,
          comments: s.comments.filter((c) => c.user_id === x.id && !c.deleted_at).length,
          subs: s.subs.filter((y) => y.user_id === x.id && new Date(y.ends_at) > new Date()).length,
          bans: (s.bans || []).filter((b) => b.user_id === x.id && !b.revoked_at).length
        }));
      },
      async setUserStatus(userId, status) {
        const u = need();
        if (u.role !== 'admin') throw fail('PERMISSION_DENIED', 'الإدارة بس.');
        const s = load(); const t = s.users.find((x) => x.id === userId);
        if (!t) throw fail('NOT_FOUND', 'مش موجود.');
        if (t.id === u.id) throw fail('FORBIDDEN', 'مش هتقدر توقف حسابك.');
        t.status = status === 'active' ? 'active' : 'suspended'; save();
        audit('user.' + t.status, 'users', userId, 'ok', t.name);
        return true;
      },
      async stats() {
        const s = load();
        return {
          users: s.users.length, students: s.users.filter((u) => u.role === 'student').length,
          teachers: s.users.filter((u) => u.role === 'teacher').length,
          subjects: s.subjects.filter((x) => x.status !== 'archived').length,
          lessons: s.lessons.length, comments: s.comments.filter((c) => !c.deleted_at).length,
          denied: s.audit.filter((a) => a.result === 'denied').length
        };
      }
    }
  };

  window.DB = DB;
})();
