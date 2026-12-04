(function(){const D=(a,t)=>document.querySelector(a),l=a=>String(a??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),y=a=>l(a).replace(/\n/g,"<br>"),b={route:{name:"home",id:"",q:new URLSearchParams},tab:"شرح",quiz:{},drawer:null,loginMode:"in",preview:null,ownerTab:"overview",openUnits:{},importing:!1,busy:!1},L=[{k:"شرح",label:"الشرح"},{k:"انفوجرافيك",label:"الإنفوجرافيك"},{k:"خريطة",label:"المخطط"},{k:"كروت",label:"الفلاش كاردز"},{k:"ورقة عمل",label:"ورقة العمل"},{k:"كويز",label:"الكويز"},{k:"فيديو",label:"الفيديو"}],O={home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>',teacher:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 6a3 3 0 0 1 0 6"/><path d="M17 14a5 5 0 0 1 4 5"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',lock:'<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',shield:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',comment:'<path d="M21 12a8 8 0 0 1-8 8H8l-5 3 1.5-5A8 8 0 1 1 21 12z"/>',trash:'<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>',undo:'<path d="M9 7 4 12l5 5"/><path d="M4 12h9a6 6 0 0 1 0 12h-2"/>',plus:'<path d="M12 5v14M5 12h14"/>',print:'<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 16h10v4H7z"/>',play:'<path d="M8 5l11 7-11 7z"/>',check:'<path d="M4 12l5 5L20 6"/>',alert:'<path d="M12 4 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'};function h(a,t){return'<svg width="'+(t||14)+'" height="'+(t||14)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;flex:0 0 auto">'+(O[a]||"")+"</svg>"}function T(a){const t=String(a||"").trim();if(!t)return"";if(/^[\w-]{11}$/.test(t))return t;const s=t.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);return s?s[1]:""}function v(a,t){const s=D("#toasts");if(!s){alert(a);return}const e=document.createElement("div");e.className="toast "+(t||""),e.innerHTML='<span class="tdot '+(t||"")+'"></span><span>'+l(a)+"</span>",s.appendChild(e),setTimeout(()=>{e.style.opacity="0",e.style.transform="translateY(6px)",e.style.transition=".3s",setTimeout(()=>e.remove(),320)},4200)}function w(a){if(!a)return"";const t=new Date(a),s=(Date.now()-t)/1e3;return s<60?"دلوقتي":s<3600?"قبل "+Math.floor(s/60)+" دقيقة":s<86400?"قبل "+Math.floor(s/3600)+" ساعة":s<86400*7?"قبل "+Math.floor(s/86400)+" يوم":t.toLocaleDateString("ar-EG",{day:"numeric",month:"short",year:"numeric"})}const M=a=>({submitted:"تم الإرسال",review:"تحت المراجعة",published:"منشور",rejected:"محتاج تعديل"})[a]||a,S=a=>({submitted:"gray",review:"amber",published:"green",rejected:"red"})[a]||"gray",k=a=>({student:"طالب",teacher:"معلم",admin:"إدارة"})[a]||a,B=a=>a==="teacher"?"violet":a==="admin"?"amber":"gray",I=a=>(a||"?").trim().charAt(0);function V(){const a=(__LOC.hash||"").replace(/^#\/?/,""),[t,s]=a.split("?"),e=t.split("/").filter(Boolean);return{name:e[0]||"home",id:e[1]?decodeURIComponent(e[1]):"",q:new URLSearchParams(s||"")}}function A(a){if(!a)return[];const t=[{href:"#/home",label:"الرئيسية",icon:h("home",18),k:"home"}];return(a.role==="teacher"||a.role==="admin")&&t.push({href:"#/teacher",label:"لوحة المعلم",icon:h("teacher",18),k:"teacher"}),a.role==="admin"&&t.push({href:"#/admin",label:"لوحة المالك",icon:h("gear",18),k:"admin"}),t.push({href:"#/me",label:"حسابي",icon:h("user",18),k:"me"}),t}function H(a,t){if(!a)return t+'<div class="toasts" id="toasts"></div>';const s=A(a),e=b.route.name;return`
      <header class="topbar"><div class="topbar-in">
        <a class="logo" href="#/home"><span class="mark">مح</span><span>منصة المحاسبة</span></a>
        <nav class="nav">
          ${s.map(i=>`<a href="${i.href}" class="${e===i.k?"active":""}">${i.label}</a>`).join("")}
        </nav>
        ${a?`<div class="userchip">
          <span class="avatar ${a.role==="teacher"?"t":a.role==="admin"?"a":""}">${l(I(a.name))}</span>
          <span class="who"><b>${l(a.name)}</b><span>${k(a.role)}</span></span>
        </div>`:""}
      </div></header>
      <main id="view">${t}</main>
      ${a?`<nav class="bottombar">${s.map(i=>`<a href="${i.href}" class="${e===i.k?"active":""}"><i>${i.icon}</i>${i.label}</a>`).join("")}</nav>`:""}
      <div class="toasts" id="toasts"></div>`}function U(a){const t=a&&a.message||String(a);return`<div class="lockcard" style="max-width:560px;margin:40px auto">
      <div class="big" style="color:var(--brand-700)">${h("lock",34)}</div>
      <h3>الصفحة دي مش متاحة لحسابك</h3>
      <p class="sub">${l(t)}</p>
      <div class="pill-row"><a class="btn btn-primary" href="#/home">رجوع للرئيسية</a></div>
    </div>`}function j(){try{var a=document.querySelector(".acc-shell");a&&(a.scrollTop=0),document.scrollingElement&&(document.scrollingElement.scrollTop=0),window.scrollTo(0,0)}catch{}}let z=0;async function m(){const a=++z;b.route=V();const t=DB.auth.current();if(!t&&b.route.name!=="login"){__LOC.hash="#/login";return}if(t&&b.route.name==="login"){__LOC.hash="#/home";return}let s="";try{s=await({login:X,home:q,subject:N,lesson:F,paywall:R,teacher:rt,admin:mt,me:P}[b.route.name]||q)(b.route.id,b.route.q)}catch(e){console.error(e),s=U(e)}a===z&&(D("#app").innerHTML=H(t,s),j(),C(),b.drawer&&lt(),setTimeout(j,0),setTimeout(j,60),setTimeout(j,200),setTimeout(j,500))}window.__render=m,window.__toast=v,window.__state=b,document.addEventListener("click",async a=>{const t=a.target.closest("[data-act]");if(!t)return;const s=t.dataset.act;try{if(s==="login-mode"){b.loginMode=t.dataset.mode,m();return}if(s==="toggle-unit"){const e=t.dataset.unit,i=!!(t.parentElement&&t.parentElement.querySelector(".unit-body"));b.openUnits[e]=!i,m();return}if(s==="open-lesson"){__LOC.hash="#/lesson/"+t.dataset.code;return}if(s==="logout"){await DB.auth.signOut(),b.drawer=null,__LOC.hash="#/login";return}if(s==="tab"){b.tab=t.dataset.tab,m();return}if(s==="flip"){t.classList.toggle("on");return}if(s==="open-comments"){b.drawer={lessonId:t.dataset.lesson,block:t.dataset.block,label:t.dataset.label||"الدرس كله"},m();return}if(s==="close-drawer"){b.drawer=null,m();return}if(s==="del-comment"){await DB.comments.remove(t.dataset.id),v("تم حذف تعليقك (حذف ناعم — البيانات بتتحفظ في السجل).","ok"),m();return}if(s==="restore-comment"){await DB.comments.restore(t.dataset.id),v("تم استرجاع التعليق.","ok"),m();return}if(s==="tpl"){const i=t.tagName==="SELECT"?t.value:t.dataset.kind;await DB.teacher.setTemplate(t.dataset.id,i),v("تم تغيير شكل المخطط.","ok"),m();return}if(s==="opt"){const e=t.dataset.q,i=+t.dataset.i;b.quiz[e]={pick:i,checked:!0},m();return}if(s==="subscribe"){await DB.access.subscribe(t.dataset.subject,t.dataset.plan),v("تم تفعيل الاشتراك (وضع تجريبي).","ok"),__LOC.hash="#/subject/"+t.dataset.subject;return}if(s==="copy-code"){const e=t.dataset.code||"";try{await navigator.clipboard.writeText(e),v("تم نسخ الكود: "+e,"ok")}catch{v("الكود: "+e,"ok")}return}if(s==="focus-code"){const e=D('[data-form="redeem"] input[name="code"]');e&&(e.focus(),e.scrollIntoView({block:"center"}));return}if(s==="publish"){await DB.teacher.setStatus(t.dataset.id,t.dataset.status),v(t.dataset.status==="published"?"تم النشر.":"تم إلغاء النشر.","ok"),m();return}if(s==="archive"){await DB.teacher.archive(t.dataset.id),v("تمت الأرشفة (مفيش حذف نهائي).","warn"),m();return}if(s==="hide-comment"){await DB.moderation.hide(t.dataset.id,"مخالف لقواعد المنصة"),v("تم إخفاء التعليق (اتسجل في سجل التدقيق).","warn"),m();return}if(s==="unhide-comment"){await DB.moderation.unhide(t.dataset.id),v("تم إرجاع التعليق.","ok"),m();return}if(s==="ban-now"){const e=(__LOC.hash.split("/")[2]||"").split("?")[0];await DB.moderation.ban({subjectId:e,userId:t.dataset.id,reason:"مخالف لقواعد المنصة"}),v("تم حظر الطالب من التعليق على المادة.","warn"),m();return}if(s==="unban"){await DB.moderation.unban(t.dataset.id),v("تم فك الحظر.","ok"),m();return}if(s==="owner-tab"){b.ownerTab=t.dataset.tab,m();return}if(s==="suspend-user"){await DB.admin.setUserStatus(t.dataset.id,t.dataset.status),v(t.dataset.status==="active"?"تم تنشيط الحساب.":"تم إيقاف الحساب.","warn"),m();return}if(s==="upload-review"){await DB.uploads.setStatus(t.dataset.id,"review"),v("الطلب بقى تحت المراجعة.","ok"),m();return}if(s==="upload-reject"){await DB.uploads.setStatus(t.dataset.id,"rejected","محتاج تعديل — راجع الملاحظات"),v("تم رفض الطلب (مسجل في التدقيق).","warn"),m();return}if(s==="upload-publish"){const i=(await DB.uploads.list()).find(p=>p.id===t.dataset.id);if(!i)throw new Error("الطلب مش موجود.");const d=IMPORTER.parse(i.text);if(!d.units.length)throw new Error("الملف مش مفهوم — راجع التنسيق.");const r=await DB.teacher.createSubject({title:i.title,grade:i.grade,term:i.term,description:i.note});let o=0;for(const p of d.units){const f=await DB.teacher.addUnit({subjectId:r.id,title:p.title,pages:p.pages,big:p.big});for(const g of p.lessons)await DB.teacher.addLesson({subjectId:r.id,unitId:f.id,title:g.title,pages:g.pages,code:g.code,content:{blocks:g.blocks||[],infographics:[],cards:g.cards||[]},practice:g.practice||[]}),o++}await DB.teacher.setStatus(r.id,"published"),await DB.uploads.markPublished(i.id,r.id),v('اتنشرت مادة "'+i.title+'" بـ'+o+" درس.","ok"),__LOC.hash="#/subject/"+r.id;return}if(s==="toggle-access"){await DB.teacher.setLessonAccess(t.dataset.id,t.dataset.access),v("تم تغيير نوع الدرس (مجاني/مدفوع).","ok"),m();return}if(s==="mark-done"){await DB.catalog.markDone(t.dataset.id,t.dataset.done==="1"),m();return}if(s==="print"){window.print();return}if(s==="demo"){const e=t.dataset.role,i={student:["sara@mail.com","12345678"],teacher:["teacher@mail.com","12345678"],admin:["admin@mail.com","12345678"]}[e],d=D("#loginForm");d&&(d.identifier.value=i[0],d.password.value=i[1]),await DB.auth.signIn(i[0],i[1]),v("أهلاً بيك — دخلت كـ"+k(e),"ok"),__LOC.hash="#/home";return}if(s==="reset-demo"){DB.reset(),__LOC.hash="#/login",m();return}}catch(e){v(e.message||String(e),"err")}});async function E(a){if(a.__busy)return;const t=a.dataset.form,s=a.querySelector("button[type=submit]"),e=d=>a[d]?a[d].value:"",i=Array.from(a.querySelectorAll("[required]")).find(d=>!String(d.value||"").trim());if(i){i.focus(),v("املا الحقول المطلوبة الأول.","warn");return}a.__busy=!0;try{if(s&&(s.disabled=!0),t==="login")await DB.auth.signIn(e("identifier"),e("password")),v("أهلاً بيك 👋","ok"),__LOC.hash="#/home",m();else if(t==="signup")await DB.auth.signUp({name:e("name"),identifier:e("identifier"),password:e("password"),role:e("role")}),v("تم إنشاء الحساب.","ok"),__LOC.hash="#/home",m();else if(t==="comment"){const d=b.drawer||{};await DB.comments.add({lessonId:a.dataset.lesson,blockRef:d.block||"general",body:e("body")}),a.reset(),v("تم إضافة تعليقك.","ok"),m()}else if(t==="redeem")await DB.access.redeem(e("code")),v("تم تفعيل الكود ✅","ok"),m();else if(t==="subject"){const d=await DB.teacher.createSubject({title:e("title"),grade:e("grade"),term:e("term"),description:e("description")});v("تم إنشاء المادة كمسودة.","ok"),__LOC.hash="#/teacher/"+d.id}else if(t==="unit")await DB.teacher.addUnit({subjectId:a.dataset.subject,title:e("title"),pages:e("pages"),big:e("big")}),v("تمت إضافة الوحدة.","ok"),m();else if(t==="lesson")await DB.teacher.addLesson({subjectId:a.dataset.subject,unitId:e("unit"),title:e("title"),pages:e("pages")}),v("تمت إضافة الدرس (مسودة).","ok"),m();else if(t==="video")await DB.media.set({lessonId:a.dataset.lesson,part:e("part"),title:e("title"),youtubeId:T(e("youtube"))}),v("تم حفظ مكان الفيديو.","ok"),m();else if(t==="ban")await DB.moderation.ban({subjectId:a.dataset.subject,userId:e("student"),reason:e("reason")}),v("تم حظر الطالب من التعليق على المادة دي.","warn"),m();else if(t==="upload"){const d=a.querySelector("input[type=file]");let r=e("text"),o="نص ملصوق";d&&d.files&&d.files[0]&&(r=await d.files[0].text(),o=d.files[0].name),await DB.uploads.create({title:e("title"),grade:e("grade"),term:e("term"),note:e("note"),filename:o,text:r}),a.reset(),v('تم إرسال الملف — هيتحوّل ويتراجع ويتنشر باسم "'+e("title")+'".',"ok"),m()}else if(t==="admin-import"){const d=e("text"),r=a.querySelector("input[type=file]");let o=d;!o&&r&&r.files&&r.files[0]&&(o=await r.files[0].text());const p=IMPORTER.parse(o);b.preview=Object.assign({},p,{title:e("title")||"مادة جديدة",grade:e("grade"),term:e("term"),description:e("description")}),v("تم التحويل: "+p.stats.units+" وحدة، "+p.stats.lessons+" درس.","ok"),m()}else if(t==="admin-import-save"){const d=b.preview;if(!d)throw new Error("مفيش محتوى محوّل.");const r=await DB.teacher.createSubject({title:d.title,grade:d.grade,term:d.term,description:d.description});let o=0;for(const p of d.units){const f=await DB.teacher.addUnit({subjectId:r.id,title:p.title,pages:p.pages,big:p.big});for(const g of p.lessons)await DB.teacher.addLesson({subjectId:r.id,unitId:f.id,title:g.title,pages:g.pages,code:g.code,content:{blocks:g.blocks||[],infographics:[],cards:g.cards||[]},practice:g.practice||[]}),o++}b.preview=null,v("اتعملت المادة بـ"+o+" درس (مسودة). راجعها وبعدين انشرها.","ok"),__LOC.hash="#/teacher/"+r.id}else if(t==="gen-code"){const d=await DB.codes.create({subjectId:a.dataset.subject,days:+e("days")||30,maxUses:+e("maxUses")||1,expiresAt:e("expires")||null});v("تم إنشاء الكود: "+(d&&d.code?d.code:""),"ok"),m()}else if(t==="codes"){const d=await DB.admin.createCodes({subjectId:e("subject"),days:+e("days"),count:+e("count"),maxUses:+e("maxUses")});v("تم توليد "+d.length+" كود.","ok"),m()}else if(t==="import"){const d=e("text"),r=a.querySelector("input[type=file]");let o=d;!o&&r&&r.files&&r.files[0]&&(o=await r.files[0].text());const p=IMPORTER.parse(o);b.preview=Object.assign({},p,{subjectId:a.dataset.subject,unitId:e("unit")}),v("تم التحويل: "+p.stats.units+" وحدة، "+p.stats.lessons+" درس.","ok"),m()}else if(t==="import-save"){const d=b.preview;if(!d)throw new Error("مفيش محتوى محوّل.");let r=0,o=0;for(const p of d.units){let f=o===0&&d.unitId&&d.unitId!=="new"?d.unitId:null;f||(f=(await DB.teacher.addUnit({subjectId:d.subjectId,title:p.title||"وحدة جديدة",pages:p.pages||"",big:p.big||""})).id);for(const g of p.lessons)await DB.teacher.addLesson({subjectId:d.subjectId,unitId:f,title:g.title,pages:g.pages,code:g.code,content:{blocks:g.blocks||[],infographics:[],cards:g.cards||[]},practice:g.practice||[]}),r++;o++}b.preview=null,v("تم حفظ "+r+" درس في المادة.","ok"),__LOC.hash="#/teacher/"+d.subjectId}}catch(d){v(d.message||String(d),"err")}finally{s&&(s.disabled=!1),a.__busy=!1}}document.addEventListener("submit",a=>{const t=a.target.closest("form[data-form]");t&&(a.preventDefault(),E(t))}),document.addEventListener("click",a=>{const t=a.target.closest('button[type="submit"]');if(!t||t.disabled)return;const s=t.closest("form[data-form]");s&&(a.preventDefault(),E(s))}),window.addEventListener("hashchange",()=>{b.drawer=null,b.tab="شرح",m()});async function X(){const a=b.loginMode==="up";return`<div class="auth">
      <div class="brandside">
        <div>
          <div class="logo" style="color:#fff;font-size:18px"><span class="mark" style="background:rgba(255,255,255,.18)">مح</span> منصة المحاسبة</div>
          <h2 style="margin-top:34px">مقرر المحاسبة التفاعلي<br>بقى منصة كاملة</h2>
          <p>دروس وإنفوجرافيك وكويزات وفيديوهات شرح — للطالب حساب، وللمعلم لوحة يضيف منها مادته.</p>
          <div class="feat">
            <div><i>${h("lock")}</i><span>دخول بالإيميل أو رقم الموبايل</span></div>
            <div><i>${h("film")}</i><span>فيديو شرح لكل جزء + تعليقات على أي سطر</span></div>
            <div><i>${h("teacher")}</i><span>المعلم يضيف مادته وأداة تحوّل ملفه لنفس التنسيق</span></div>
            <div><i>${h("shield")}</i><span>محدش يقدر يمسح بيانات حد تاني — محفوظة في سجل</span></div>
          </div>
        </div>
        <div style="font-size:12px;color:#99f6e4">${window.SB_LIVE?"نسخة حية · متوصل بالسيرفر (بيانات حقيقية) · آخر تحديث 3 ديسمبر 2026، 10:45 م":"نسخة تجريبية — البيانات بتتخزن على الجهاز ده بس"}</div>
      </div>
      <div class="authside"><div class="authbox">
        <h3 style="font-size:22px">${a?"إنشاء حساب جديد":"تسجيل الدخول"}</h3>
        <p class="sub" style="margin-bottom:16px">${a?"طالب أو معلم — الإدارة بتفعّل المواد.":"ادخل بالإيميل أو رقم الموبايل والباسورد."}</p>
        <div class="seg">
          <button data-act="login-mode" data-mode="in" class="${a?"":"on"}">دخول</button>
          <button data-act="login-mode" data-mode="up" class="${a?"on":""}">حساب جديد</button>
        </div>
        ${a?`
        <form data-form="signup">
          <div class="field"><label>الاسم</label><input name="name" placeholder="مثال: سارة محمد" required></div>
          <div class="field"><label>الإيميل أو رقم الموبايل</label><input name="identifier" placeholder="name@mail.com أو 01012345678" required></div>
          <div class="field"><label>الباسورد</label><input name="password" type="password" placeholder="6 حروف على الأقل" required></div>
          <button class="btn btn-primary" type="submit" style="width:100%">إنشاء الحساب</button>
        </form>`:`
        <form id="loginForm" data-form="login">
          <div class="field"><label>الإيميل أو رقم الموبايل</label><input name="identifier" placeholder="name@mail.com أو 01012345678" required></div>
          <div class="field"><label>الباسورد</label><input name="password" type="password" placeholder="••••••••" required></div>
          <button class="btn btn-primary" type="submit" style="width:100%">دخول</button>
        </form>
        ${window.SB_LIVE?"":`<div style="margin-top:16px">
          <div class="hint" style="margin-bottom:6px">دخول فوري بحساب جاهز (ضغطة واحدة):</div>
          <div class="demo">
            <button data-act="demo" data-role="student">طالب</button>
            <button data-act="demo" data-role="teacher">معلم</button>
            <button data-act="demo" data-role="admin">إدارة</button>
          </div>
          <div class="hint" style="margin-top:8px">الباسورد للكل: 12345678</div>
        </div>`}`}
        <div class="small-note" style="margin-top:18px">${window.SB_LIVE?"حسابك محفوظ على السيرفر، والباسورد مشفّر — مش على جهازك.":"في النسخة الحقيقية: تأكيد الإيميل/OTP على الموبايل، وباسورد مشفر — مش مخزّن على الجهاز."}</div>
      </div></div>
    </div>`}async function q(){const a=DB.auth.current(),t=await DB.catalog.subjects(),e=(await DB.access.mine()).filter(d=>new Date(d.ends_at)>new Date),i=t.filter(d=>d.status==="published");return a.role==="student"&&i.length===1?(__LOC.hash="#/subject/"+i[0].id,""):`
      <div class="page-head">
        <div>
          <div class="eyebrow">لوحة الطالب</div>
          <h1 class="h1">أهلاً ${l(a.name.split(" ")[0])}</h1>
          <div class="sub">${a.role==="student"?"كمّل من حيث ما وقفت.":"أنت داخل بصلاحيات "+k(a.role)+"."}</div>
        </div>
        <div class="spacer"></div>
        ${e.length?`<span class="chip green">اشتراك فعّال لحد ${new Date(e[0].ends_at).toLocaleDateString("ar-EG",{day:"numeric",month:"long"})}</span>`:'<span class="chip">الخطة المجانية</span>'}
      </div>
      ${e.length?"":`<div class="card pad" style="margin-bottom:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
        <div style="flex:1;min-width:220px"><b>أنت على الخطة المجانية</b><div class="sub">الدرس الأول مفتوح كامل (شرح، إنفوجرافيك، كويز، تعليقات). الترقية تفتح باقي الدروس وفيديوهات الشرح.</div></div>
        <a class="btn btn-primary btn-sm" href="#/paywall/${i[0]?i[0].id:"s-acc"}">شوف خطط الترقية</a>
      </div>`}
      <div class="grid g2">
        ${i.map(d=>`
          <div class="card pad">
            <div class="pill-row" style="justify-content:space-between">
              <span class="chip">${d.units_count} وحدات · ${d.lessons_count} درس</span>
              ${d.subscribed?'<span class="chip green">مشترك</span>':'<span class="chip">مجاني</span>'}
            </div>
            <h3 style="margin:10px 0 4px;font-size:18px">${l(d.title)}</h3>
            <div class="sub">${l(d.grade)} · ${l(d.term)}</div>
            <p class="sub" style="margin-top:8px">${l(d.description||"")}</p>
            <div style="height:8px;border-radius:99px;background:#eef2f6;overflow:hidden;margin:12px 0 6px">
              <i style="display:block;height:100%;width:${d.lessons_count?Math.round(d.done_count/d.lessons_count*100):0}%;background:linear-gradient(90deg,#0d9488,#14b8a6)"></i>
            </div>
            <div class="hint">خلصت ${d.done_count} من ${d.lessons_count} درس</div>
            <div class="pill-row" style="margin-top:12px">
              <a class="btn btn-primary btn-sm" href="#/subject/${d.id}">افتح المادة</a>
              ${d.can_manage?`<a class="btn btn-sm" href="#/teacher/${d.id}">إدارة المادة</a>`:""}
            </div>
          </div>`).join("")}
      </div>
      ${a.role==="teacher"||a.role==="admin"?`
      <div class="grid g2" style="margin-top:16px">
        <div class="card pad">
          <span class="chip violet">معلم</span>
          <h3 style="margin:8px 0 4px">لوحة المعلم</h3>
          <p class="sub">أضف مادة، وحدات ودروس، وحوّل ملفك لنفس تنسيق البرنامج بالذكاء الاصطناعي.</p>
          <a class="btn btn-primary btn-sm" href="#/teacher">افتح لوحة المعلم</a>
        </div>
        ${a.role==="admin"?`<div class="card pad">
          <span class="chip amber">إدارة</span>
          <h3 style="margin:8px 0 4px">لوحة التحكم</h3>
          <p class="sub">نشر المواد، أكواد التفعيل، وسجل التدقيق (كل محاولة حذف أو تعديل).</p>
          <a class="btn btn-primary btn-sm" href="#/admin">افتح لوحة التحكم</a>
        </div>`:""}
      </div>`:""}`}async function R(a){const t=await DB.catalog.subject(a),s=t.plans||[],e=s.find(d=>d.id==="free")||{name:"مجاني"},i=s.filter(d=>d.id!=="free");return`
      <div class="page-head"><div>
        <div class="eyebrow">الترقية</div>
        <h1 class="h1">اختار خطتك في ${l(t.title)}</h1>
        <div class="sub">التسجيل مجاني، والدرس الأول مفتوح. الترقية تفتح باقي المحتوى — والدفع يتفعّل وقت ما تحب.</div>
      </div></div>
      <div class="grid g2">
        <div class="card pad">
          <span class="chip">الخطة الحالية</span>
          <h3 style="margin:8px 0 4px">${l(e.name)}</h3>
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
          <h3 style="margin:8px 0 10px">تفتح باقي الـ${t.lessons_count} درس</h3>
          ${i.map(d=>`
            <div style="border:1px solid var(--line);border-radius:14px;padding:13px;margin-bottom:9px;display:flex;align-items:center;gap:12px;background:#fff">
              <div style="flex:1"><b>${l(d.name)}</b><div class="hint">${d.days} يوم · كل الدروس + فيديوهات الشرح + التعليقات</div></div>
              <div style="font-weight:900;font-size:17px">${d.price} <small>ج.م</small></div>
              ${window.SB_LIVE?'<button class="btn btn-primary btn-sm" data-act="focus-code">فعّل بكود</button>':`<button class="btn btn-primary btn-sm" data-act="subscribe" data-subject="${t.id}" data-plan="${d.id}">ترقية</button>`}
            </div>`).join("")}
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
          <div class="hint" style="margin-top:8px">${window.SB_LIVE?"الكود بيجي من معلم المادة أو من الإدارة.":'كود تجريبي: <b class="mono">ACC-TRIAL-2026</b>'}</div>
        </div>
        <div class="card pad">
          <h3 style="margin-bottom:10px">ليه الترقية منفصلة عن الدفع؟</h3>
          <div class="sub">المنصة بتسجّل الترقية في قاعدة البيانات (subscriptions + activation_codes). لما تقرر بوابة الدفع، بنربطها بنفس الجدول — من غير ما نعيد بناء المحتوى أو الصلاحيات.</div>
        </div>
      </div>`}async function P(){const a=DB.auth.current(),t=await DB.access.mine();return`
      <div class="page-head"><div><div class="eyebrow">حسابي</div><h1 class="h1">${l(a.name)}</h1>
      <div class="sub">${k(a.role)} · ${l(a.email||a.phone)}</div></div></div>
      <div class="grid g2">
        <div class="card pad">
          <h3 style="margin-bottom:10px">بيانات الحساب</h3>
          <div class="field"><label>الاسم</label><input value="${l(a.name)}" readonly></div>
          <div class="field"><label>الإيميل</label><input value="${l(a.email||"—")}" readonly></div>
          <div class="field"><label>الموبايل</label><input value="${l(a.phone||"—")}" readonly dir="ltr"></div>
          <div class="pill-row"><button class="btn" data-act="logout">تسجيل خروج</button>
          <button class="btn btn-danger" data-act="reset-demo">مسح بيانات النسخة التجريبية</button></div>
        </div>
        <div class="card pad">
          <h3 style="margin-bottom:10px">اشتراكاتي</h3>
          ${t.length?t.map(s=>`<div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:9px 0">
            <div style="flex:1"><b>${l(s.subject?s.subject.title:"")}</b><div class="hint">لحد ${new Date(s.ends_at).toLocaleDateString("ar-EG")}</div></div>
            <span class="chip ${new Date(s.ends_at)>new Date?"green":"red"}">${new Date(s.ends_at)>new Date?"فعّال":"منتهي"}</span>
          </div>`).join(""):'<div class="empty">مفيش اشتراكات.</div>'}
          <a class="btn btn-sm" href="#/home">تصفح المواد</a>
        </div>
      </div>`}async function N(a){const t=await DB.catalog.subject(a),s=DB.auth.current(),e=r=>s.role==="admin"||t.owner_id===s.id||t.subscribed||r.access==="free",i=t.lessons_count;let d=0;return t.units.forEach(r=>r.lessons.forEach(o=>{o.done&&d++})),`
      <div class="hero">
        <div class="pill-row">
          <span class="chip" style="background:rgba(255,255,255,.18);color:#fff;border-color:transparent">${l(t.grade)}</span>
          <span class="chip" style="background:rgba(255,255,255,.18);color:#fff;border-color:transparent">${l(t.term)}</span>
          ${t.status!=="published"?'<span class="chip amber">مسودة</span>':""}
        </div>
        <h2 style="margin-top:10px">${l(t.title)}</h2>
        <div style="color:#d1fae5;font-size:13.5px;margin-top:4px">${l(t.description||"")}</div>
        <div class="meta"><span>${t.units.length} وحدات</span><span>${i} درس</span><span>${t.subscribed?"اشتراكك فعّال":"مشتركش"}</span></div>
        <div class="bar"><i style="width:${i?Math.round(d/i*100):0}%"></i></div>
        <div style="color:#d1fae5;font-size:12px;margin-top:6px">خلصت ${d} من ${i}</div>
        <div class="pill-row" style="margin-top:14px">
          ${t.can_manage?`<a class="btn btn-sm" href="#/teacher/${t.id}">إدارة المادة</a>`:""}
          ${!t.subscribed&&s.role==="student"?`<a class="btn btn-sm" href="#/paywall/${t.id}">ترقية لفتح باقي الدروس</a>`:""}
        </div>
      </div>
      <div style="margin-top:18px">
        ${t.units.map((r,o)=>{const p=b.openUnits[r.id]!==!1&&(b.openUnits[r.id]||o===0);return`<div class="unit">
            <div class="unit-head" data-act="toggle-unit" data-unit="${r.id}">
              <div class="unit-num">${r.n}</div>
              <div style="flex:1"><h4>${l(r.title)}</h4><div class="u-meta">${l(r.pages||"")} · ${r.lessons.length} دروس</div></div>
              <span class="chip gray">${p?"▲":"▼"}</span>
            </div>
            ${p?`<div class="unit-body">${r.lessons.map(f=>`
              <div class="lrow" data-act="open-lesson" data-code="${f.code}">
                <span class="code">${l(f.code)}</span>
                <div class="t">${l(f.title)}<div class="pg">${l(f.pages||"")}</div></div>
                ${f.done?'<span class="chip green">خلصته</span>':""}
                ${f.media&&f.media.length?'<span class="badge">'+h("film",11)+"</span>":""}
                ${f.comments_count?`<span class="badge">${h("comment",11)} ${f.comments_count}</span>`:""}
                ${e(f)?f.access==="free"&&!t.subscribed?'<span class="chip" style="font-size:10px">مجاني</span>':"":'<span class="badge">'+h("lock",11)+" مدفوع</span>"}
              </div>`).join("")}</div>`:""}
          </div>`}).join("")}
      </div>`}async function F(a){const t=await DB.catalog.lesson(a);DB.auth.current();const s=DB.access.check(t),e=`
      <div class="page-head">
        <div>
          <div class="eyebrow"><a href="#/subject/${t.subject_id}">${l(t.subject.title)}</a> · الوحدة ${t.unit.n}</div>
          <h1 class="h1">${l(t.title)}</h1>
          <div class="sub">درس ${l(t.code)} · ${l(t.pages||"")} ${s.free?"· مفتوح مجانًا":""}
            ${t.needs_teacher&&["teacher","admin"].indexOf(DB.auth.current().role)>=0?'<span class="chip amber" style="margin-inline-start:6px">محتاج مراجعة معلم — محتواه قليل والأسئلة أقل من 5</span>':""}</div>
        </div>
        <div class="spacer"></div>
        ${s.allowed?`<button class="btn btn-sm ${t.done?"btn-ghost":""}" data-act="mark-done" data-id="${t.id}" data-done="${t.done?"0":"1"}">${t.done?h("check",12)+" خلصته":"علّمه كمكتمل"}</button>`:""}
      </div>`;if(!s.allowed)return e+`
        <div class="lockcard">
          <div class="big" style="color:var(--brand-700)">${h("lock",36)}</div>
          <h3>الدرس ده في الجزء المدفوع</h3>
          <p class="sub" style="max-width:46ch">الخطة المجانية بتفتح الدرس الأول بس. الترقية بتفتح باقي دروس ${l(t.subject.title)}: الشرح، الإنفوجرافيك، أوراق العمل، الكويزات، وفيديوهات الشرح.</p>
          <div class="pill-row">
            <a class="btn btn-primary" href="#/paywall/${t.subject_id}">ترقية الحساب</a>
            <a class="btn" href="#/lesson/1.1">شوف درس مجاني</a>
          </div>
        </div>`;const i=await DB.comments.counts(t.id),d=`<div class="tabs">${L.map(o=>`<button class="tab ${b.tab===o.k?"active":""}" data-act="tab" data-tab="${o.k}">${o.label}${o.k==="فيديو"&&t.media.length?" ·":""}</button>`).join("")}</div>`;let r="";return b.tab==="شرح"?r=J(t,i):b.tab==="انفوجرافيك"?r=K(t):b.tab==="خريطة"?r=W(t):b.tab==="كروت"?r=Q(t):b.tab==="ورقة عمل"?r=Z(t):b.tab==="كويز"?r=tt(t):r=st(t),e+d+`<div class="lesson-grid">
      <div>${r}</div>
      <aside class="side-comments">${ot(t.id,"all","كل التعليقات")}</aside>
    </div>
    <div class="pill-row" style="margin-top:16px;justify-content:space-between">
      ${t.prev?`<a class="btn btn-sm" href="#/lesson/${t.prev.code}">→ ${l(t.prev.title)}</a>`:"<span></span>"}
      ${t.next?`<a class="btn btn-sm btn-primary" href="#/lesson/${t.next.code}">${l(t.next.title)} ←</a>`:"<span></span>"}
    </div>`}function G(a,t,s,e){const i=e&&e[t]?e[t]:0;return`<div class="b-tools"><button class="b-btn" data-act="open-comments" data-lesson="${a.id}" data-block="${t}" data-label="${l(s)}">${h("comment",11)} ${i?i+" تعليق":"علّق"}</button></div>`}function J(a,t){const s=a.content.blocks||[];return s.length?'<div class="card pad">'+s.map((e,i)=>{const d="b:"+i,r="سطر "+(i+1);let o="";return e.t==="def"?o=`<div class="def">${y(e.x)}</div>`:e.t==="note"?o=`<div class="note"><b>ملاحظة: </b>${y(e.x)}</div>`:e.t==="ul"?o=`<ul class="ul">${(e.x||[]).map(p=>`<li>${y(p)}</li>`).join("")}</ul>`:e.t==="tbl"?o=`<table class="tbl"><thead><tr>${(e.head||[]).map(p=>`<th>${l(p)}</th>`).join("")}</tr></thead><tbody>${(e.rows||[]).map(p=>`<tr>${p.map(f=>`<td>${y(f)}</td>`).join("")}</tr>`).join("")}</tbody></table>`:o=`<p>${y(e.x)}</p>`,`<div class="block">${G(a,d,r,t)}${o}</div>`}).join("")+`<div class="sep"></div><div class="pill-row"><button class="btn btn-sm" data-act="open-comments" data-lesson="${a.id}" data-block="general" data-label="تعليق عام على الدرس">${h("comment",11)} أضف تعليق على الدرس</button></div></div>`:'<div class="card pad empty">مفيش شرح مكتوب للدرس ده لسه.</div>'}const x=(a,t)=>{const s=String(a||"").replace(/\s+/g," ").trim();if(s.length<=t)return s;const e=s.slice(0,t),i=e.lastIndexOf(" ");return(i>t*.6?e.slice(0,i):e).replace(/[،.:؛]$/,"")+"…"};function Y(a){const t=a.content||{},s=t.blocks||[],e=[],i=s.filter(u=>u.t==="p"&&u.x),d=s.find(u=>u.t==="def"&&u.x),r=s.filter(u=>u.t==="ul"),o=s.filter(u=>u.t==="tbl"),p=s.find(u=>u.t==="note"&&u.x),f=t.cards||[],c=(((t.infographics||[])[0]||{}).cards||[]).filter(u=>u.h);if(d?e.push({t:"المفهوم",c:"teal",leaves:[x(d.x,90)]}):i.length&&e.push({t:"المفهوم",c:"teal",leaves:[x(i[0].x,90)]}),r.length){const u=r.reduce(($,_)=>$.concat(_.x||[]),[]).slice(0,4).map($=>x($,55));u.length&&e.push({t:"النقاط الأساسية",c:"emerald",leaves:u})}o.slice(0,2).forEach(u=>{const $=(u.rows||[]).map(_=>x(_[0],45)).slice(0,4);$.length&&e.push({t:u.head&&u.head[0]||"جدول",c:"amber",leaves:$})}),p&&e.push({t:"مثال من الكتاب",c:"violet",leaves:[x(p.x,95)]});const n=d?i:i.slice(1);if(n.length&&e.length<5&&e.push({t:"من نص الدرس",c:"emerald",leaves:n.slice(0,3).map(u=>x(u.x,60))}),c.length&&e.length<5&&e.push({t:"أفكار الدرس",c:"violet",leaves:c.map(u=>x(u.h,40)).slice(0,4)}),f.length){const u=f.slice(0,3).map($=>x($[0],50)).filter(Boolean);u.length&&e.push({t:"أسئلة للمراجعة",c:"sky",leaves:u})}if((a.practice||[]).length&&e.push({t:"كويز الدرس",c:"rose",leaves:[a.practice.length+" أسئلة تفاعلية","بتصحيح وتفسير فوري"]}),e.length<3&&i.length){const $=String(i[0].x).split(/[.؟!،]\s*/).map(_=>_.trim()).filter(_=>_.length>12).slice(0,4).map(_=>x(_,45));$.length>=2&&e.push({t:"المطلوب منك",c:"amber",leaves:$})}return e.length<3&&t.sim&&e.push({t:"تدريب تفاعلي",c:"rose",leaves:["افتح تبويب الورقة وحل خطوة بخطوة","النتيجة بتتحفظ مع تقدّمك"]}),{center:a.title,code:a.code,pages:a.pages,branches:e.filter(u=>u.leaves.length).slice(0,6)}}function W(a){const t=a.template||"radial",s=DB.auth.current(),i=s&&(s.role==="admin"||a.subject&&a.subject.owner_id===s.id)?`<div class="tpl-row">
      <span class="hint" style="font-weight:700">شكل المخطط:</span>
      ${DIAGRAMS.TYPES.map(r=>`<button class="tpl-btn ${r.k===t?"on":""}" data-act="tpl" data-id="${a.id}" data-kind="${r.k}">${r.name}</button>`).join("")}
    </div>`:"",d=t==="radial"&&window.NB?window.NB.boardFor(a):"";return d?i+'<div class="card pad">'+d+"</div>":i+DIAGRAMS.render(t,Y(a))}function K(a,t){const s=a.content.infographics||[],e=window.NB&&window.NB.boardFor?window.NB.boardFor(a):"",i=e?`<div class="card pad" style="margin-bottom:14px">${e}</div>`:"";return s.length?i+s.map((d,r)=>`<div class="card pad" style="margin-bottom:14px">
      <div class="pill-row" style="justify-content:space-between">
        <div><div class="eyebrow">${l(d.unitLabel||"")}</div><h3 style="font-size:17px">${l(d.title||"")}</h3>
        <div class="hint">${l(d.subtitle||"")}</div></div>
        <button class="b-btn" data-act="open-comments" data-lesson="${a.id}" data-block="info:${r}" data-label="إنفوجرافيك: ${l(d.title||"")}">${h("comment",11)} علّق على الإنفوجرافيك</button>
      </div>
      <div class="info-grid" style="margin-top:12px">
        ${(d.cards||[]).map(o=>`<div class="icard">
          <div class="n">${l(o.n)}</div><h5>${l(o.h)}</h5><p>${y(o.b)}</p>
          <div style="margin-top:8px"><button class="b-btn" data-act="open-comments" data-lesson="${a.id}" data-block="info:${r}:${l(o.n)}" data-label="كارت ${l(o.n)}: ${l(o.h)}">${h("comment",11)}</button></div>
        </div>`).join("")}
      </div></div>`).join(""):i||'<div class="card pad empty">الإنفوجرافيك لسه ما اتعملش للدرس ده.</div>'}function Q(a,t){const s=a.content.cards||[];return s.length?`<div class="card pad"><div class="pill-row" style="justify-content:space-between;margin-bottom:10px">
      <div><b>${s.length} كارت</b> <span class="hint">اضغط على الكارت يظهر الجواب</span></div>
      <button class="b-btn" data-act="open-comments" data-lesson="${a.id}" data-block="cards" data-label="الفلاش كاردز">${h("comment",11)} تعليقات</button></div>
      <div class="flash">${s.map(e=>`<div class="flip" data-act="flip"><div class="q">${l(e[0])}</div><div class="a">${y(e[1])}</div></div>`).join("")}</div></div>`:'<div class="card pad empty">مفيش فلاش كاردز للدرس ده.</div>'}function Z(a){const t=a.practice||[];return`<div class="card pad">
      <div class="pill-row" style="justify-content:space-between;margin-bottom:10px">
        <div><b>ورقة عمل: ${l(a.title)}</b><div class="hint">${l(a.pages||"")} · ${t.length} سؤال</div></div>
        <button class="btn btn-sm" data-act="print">${h("print",12)} طباعة / PDF</button>
      </div>
      ${t.length?t.map((s,e)=>`<div style="border-bottom:1px solid var(--line);padding:10px 0">
        <div style="font-weight:700;font-size:13.5px">${e+1}. ${l(s.q)}</div>
        <div class="hint" style="margin-top:4px">${(s.o||[]).map((i,d)=>["أ","ب","ج","د"][d]+") "+l(i[0])).join("   ")}</div>
      </div>`).join(""):'<div class="empty">مفيش أسئلة على الدرس ده.</div>'}
      <div class="small-note" style="margin-top:10px">في النسخة النهائية: ورقة العمل تتولد PDF باسم الطالب وتتصحح تلقائيًا.</div>
    </div>`}function tt(a){const t=a.practice||[];if(!t.length)return'<div class="card pad empty">مفيش كويز على الدرس ده لسه.</div>';let s=0,e=0;return t.forEach(i=>{const d=b.quiz[i.id];d&&(e++,d.pick===i.a&&s++)}),`<div class="card pad">
      <div class="pill-row" style="justify-content:space-between;margin-bottom:12px">
        <div><b>كويز الدرس</b><div class="hint">${t.length} سؤال · صح/غلط مع تفسير</div></div>
        <span class="chip ${e===t.length?s===t.length?"green":"amber":"gray"}">${e?s+" / "+t.length:"لسه مبدءتش"}</span>
      </div>
      ${t.map(i=>{const d=b.quiz[i.id]||{};return`<div class="q"><div class="qq">${l(i.q)}</div>
          ${(i.o||[]).map((r,o)=>`<div class="opt ${d.checked?o===i.a?"ok":d.pick===o?"bad":"":d.pick===o?"sel":""}" data-act="opt" data-q="${i.id}" data-i="${o}"><span class="k">${["أ","ب","ج","د"][o]}</span><span>${l(r[0])}</span></div>`).join("")}
          ${d.checked?`<div class="exp">${d.pick===i.a?"صح. ":"غلط — الإجابة الصح: "+["أ","ب","ج","د"][i.a]+". "}${l(i.e||"")}</div>`:""}
        </div>`}).join("")}
    </div>`}var at={"1.1":["ماهية المحاسبة والمبادئ والأسس","6:15"],"1.2":["المعادلة المحاسبية وهيكل المركز المالي","5:08"],"1.3":["قاعدة القيد المزدوج وقواعد التسجيل","5:17"],"1.4":["ميزان المراجعة واكتشاف الأخطاء","5:30"],"1.5":["من ميزان المراجعة إلى الحسابات الختامية","5:35"],"1.6":["طريقة الإجابة التحليلية: الحكم - التفسير - الدليل","6:25"],"1.7":["سؤال JRE للوحدة الأولى وتطبيق تحليل المعاملات","6:39"],"1.8":["ورقة عمل: ميزان مراجعة منشأة سلمى","6:49"]};function et(a){var t=at[String(a.code)];if(!t)return"";var s="./videos/lesson-"+String(a.code).replace(".","-")+".mp4";return'<div class="video" style="margin-bottom:12px"><video controls preload="metadata" playsinline style="width:100%;border-radius:12px;background:#000;display:block" src="'+s+'" data-local-video="'+l(String(a.code))+'"></video><div class="cap"><b>'+l(t[0])+"</b><span>"+t[1]+"</span></div></div>"}function st(a){const t=a.media||[],s=DB.auth.current().role==="admin"||a.subject.owner_id===DB.auth.current().id;return`<div class="card pad">
      <h3 style="margin-bottom:10px">فيديوهات الشرح</h3>
      ${et(a)}
      ${t.length?t.map(e=>`
        <div class="video ${e.youtube_id?"":"empty"}" style="margin-bottom:12px">
          <div class="frame">
            <span class="tag chip">${l(e.part||"شرح")}</span>
            ${e.youtube_id?`<iframe src="https://www.youtube-nocookie.com/embed/${l(e.youtube_id)}" title="${l(e.title||"")}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`:`<div class="play" data-act="open-comments" data-lesson="${a.id}" data-block="video" data-label="فيديو الشرح">${h("film",18)}</div>`}
          </div>
          <div class="cap"><b style="color:#fff">${l(e.title||"فيديو الشرح")}</b><span>${l(e.duration||"")}</span>
          <span style="margin-inline-start:auto">${e.youtube_id?"يوتيوب غير مدرج":"مكان الفيديو — لسه فاضي"}</span></div>
        </div>`).join(""):`<div class="video empty"><div class="frame"><div class="play">${h("film",18)}</div></div><div class="cap">مكان فيديو الشرح — المعلم بيرفعه لكل جزء</div></div>`}
      <div class="pill-row" style="margin-top:12px"><button class="btn btn-sm" data-act="open-comments" data-lesson="${a.id}" data-block="video" data-label="فيديو الشرح">💬 تعليقات على الفيديو</button></div>
      ${s?`<div class="sep"></div>
        <details><summary style="cursor:pointer;font-weight:800;font-size:13px">إضافة / تعديل فيديو الدرس</summary>
        <form data-form="video" data-lesson="${a.id}" style="margin-top:10px">
          <div class="grid g2">
            <div class="field"><label>الجزء</label><select name="part">${L.map(e=>`<option>${e.k}</option>`).join("")}</select></div>
            <div class="field"><label>لينك الفيديو من يوتيوب</label><input name="youtube" placeholder="https://youtu.be/XXXXXXXXXXX" dir="ltr"></div>
          </div>
          <div class="field"><label>عنوان الفيديو</label><input name="title" placeholder="فيديو شرح: ..."></div>
          <button class="btn btn-primary btn-sm" type="submit">حفظ</button>
          <div class="hint" style="margin-top:6px">الفيديو يترفع على قناتك على يوتيوب (غير مدرج) واللينك بيتحط هنا — المشغّل جوه الدرس، ومفيش تكلفة استضافة عندنا.</div>
        </form></details>`:""}
    </div>`}function it(a){return a.length?(DB.auth.current(),a.map(t=>`<div class="cmt ${t.deleted_at?"deleted":""}">
      <div class="ch">
        <span class="avatar ${t.author_role==="teacher"?"t":t.author_role==="admin"?"a":""}" style="width:22px;height:22px;font-size:10px">${l(I(t.author))}</span>
        <b>${l(t.author)}</b>
        <span class="chip ${B(t.author_role)}" style="font-size:10px;padding:1px 6px">${k(t.author_role)}</span>
        <span class="when">${w(t.created_at)}</span>
      </div>
      <p>${y(t.body)}</p>
      ${t.hidden?`<div class="warnbox" style="margin:6px 0;font-size:11.5px">مخفي ${t.hidden_by_name?"بواسطة "+l(t.hidden_by_name):""}${t.hidden_reason?" — "+l(t.hidden_reason):""}</div>`:""}
      <div class="acts">
        ${t.block_ref&&t.block_ref!=="general"?`<span class="anchor">${l(dt(t.block_ref))}</span>`:""}
        ${t.deleted_at?`<span class="hint">محذوف ${t.deleted_by_name?"بواسطة "+l(t.deleted_by_name):""} — البيانات محفوظة في السجل</span>`:""}
        ${t.can_hide?`<button class="b-btn" data-act="hide-comment" data-id="${t.id}">${h("shield",11)} إخفاء</button>`:""}
        ${t.can_unhide?`<button class="b-btn" data-act="unhide-comment" data-id="${t.id}">${h("undo",11)} إرجاع</button>`:""}
        ${t.can_delete?`<button class="b-btn" data-act="del-comment" data-id="${t.id}">${h("trash",11)} حذف</button>`:""}
        ${t.can_restore?`<button class="b-btn" data-act="restore-comment" data-id="${t.id}">${h("undo",11)} استرجاع</button>`:""}
      </div></div>`).join("")):'<div class="empty">مفيش تعليقات هنا لسه. كن أول واحد يعلّق.</div>'}function dt(a){return a.startsWith("b:")?"سطر "+(+a.slice(2)+1):a.startsWith("info:")?"إنفوجرافيك":a==="video"?"فيديو الشرح":a==="cards"?"فلاش كاردز":a}async function C(){const a=Array.from(document.querySelectorAll("[data-comments]"));for(const t of a){const[s,e]=t.dataset.comments.split("|");try{t.innerHTML=it(await DB.comments.list(s,e==="all"?null:e))}catch(i){t.innerHTML='<div class="empty">'+l(i.message)+"</div>"}}}function nt(a,t,s){return`<section class="cmt-inline" id="cmt-inline">
        <div class="dh"><div style="flex:1"><b>التعليقات</b><div class="hint">${l(s||"")}</div></div>
        <button class="btn btn-sm" data-act="close-drawer">× إغلاق</button></div>
        <div class="db" data-comments="${a}|${t}"></div>
        <div class="df"><form data-form="comment" data-lesson="${a}">
          <textarea name="body" placeholder="اكتب تعليقك…" required style="width:100%;min-height:64px;border:1px solid var(--line);border-radius:10px;padding:9px;font-family:inherit;font-size:13px;resize:vertical"></textarea>
          <button class="btn btn-primary btn-sm" type="submit" style="width:100%;margin-top:8px">إرسال التعليق</button>
          <div class="hint" style="margin-top:6px">التعليق بيتسجل باسمك ووقته، ومحدش يقدر يمسحه غيرك (أو الإدارة).</div>
        </form></div>
      </section>`}function lt(){const a=b.drawer;if(!a||document.getElementById("cmt-inline"))return;const t=a.block||"general",s=nt(a.lessonId,t,a.label);let e=null;try{const i=document.querySelectorAll('[data-act="open-comments"]');for(const d of i)if((d.dataset.block||"general")===t&&(e=d.closest(".block, .icard, .card, .pill-row"),e))break}catch{}if(e)e.insertAdjacentHTML("afterend",s);else{const i=document.getElementById("view");i&&i.insertAdjacentHTML("afterbegin",s)}try{C()}catch{}}function ot(a,t,s){return`<div class="card">
      <div class="pill-row" style="justify-content:space-between;padding:12px 14px;border-bottom:1px solid var(--line)">
        <b style="font-size:13px">${l(s)}</b>
        <button class="b-btn" data-act="open-comments" data-lesson="${a}" data-block="${t}" data-label="${l(s)}">${h("plus",11)} تعليق</button>
      </div>
      <div style="padding:12px 14px;max-height:520px;overflow:auto" data-comments="${a}|${t}"></div>
    </div>`}async function rt(a){if(a)return ct(a);if(DB.auth.current().role==="student")throw new Error("لوحة المعلم للمعلمين والإدارة بس.");const s=await DB.teacher.mySubjects(),e=await DB.uploads.mine();return`
      <div class="page-head">
        <div><div class="eyebrow">لوحة المعلم</div><h1 class="h1">موادي</h1>
        <div class="sub">ارفع ملفك باسم المادة اللي تحبها، وفريق المنصة بيحوّله وينشره — وتتابع الحالة من "طلباتي".</div></div>
      </div>
      <div class="grid g3" style="margin-bottom:16px">
        <div class="kpi"><b>${s.length}</b><span>مادة</span></div>
        <div class="kpi"><b>${s.reduce((i,d)=>i+d.lessons_count,0)}</b><span>درس</span></div>
        <div class="kpi"><b>${s.reduce((i,d)=>i+d.comments_count,0)}</b><span>تعليق من الطلبة</span></div>
      </div>
      <div class="grid g2">
        ${s.map(i=>`<div class="card pad">
          <div class="pill-row" style="justify-content:space-between">
            <span class="chip ${i.status==="published"?"green":i.status==="archived"?"red":"amber"}">${i.status==="published"?"منشورة":i.status==="archived"?"مؤرشفة":"مسودة"}</span>
            <span class="hint">${i.units_count} وحدات · ${i.lessons_count} درس · ${i.free_count} مجاني</span>
          </div>
          <h3 style="margin:10px 0 4px">${l(i.title)}</h3>
          <div class="sub">${l(i.grade||"")} ${l(i.term||"")}</div>
          <div class="pill-row" style="margin-top:12px">
            <a class="btn btn-primary btn-sm" href="#/teacher/${i.id}">إدارة المحتوى</a>
            ${i.status!=="published"?`<button class="btn btn-sm" data-act="publish" data-id="${i.id}" data-status="published">نشر</button>`:`<button class="btn btn-sm" data-act="publish" data-id="${i.id}" data-status="draft">إلغاء النشر</button>`}
          </div>
        </div>`).join("")}
      </div>
      <div class="card pad" style="margin-top:16px;border-color:var(--brand-100)">
        <h3 style="margin-bottom:6px">${h("plus",16)} ارفع مادة للتحويل والنشر</h3>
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
        ${e.length?e.map(i=>`<div style="display:flex;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:9px 0">
          <div style="flex:1"><b>${l(i.title)}</b><div class="hint">${l(i.filename)} · ${w(i.created_at)}</div></div>
          <span class="chip ${S(i.status)}">${M(i.status)}</span>
          ${i.subject_id?`<a class="btn btn-sm" href="#/subject/${i.subject_id}">افتح المادة</a>`:""}
        </div>`).join(""):'<div class="empty">مفيش طلبات لسه.</div>'}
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
      </div>`}async function ct(a){const t=await DB.catalog.subject(a);if(!t.can_manage)throw new Error("المادة دي مش بتاعتك — مينفعش تعدل فيها.");const s=t.units.reduce((c,n)=>c+n.lessons.length,0),e=t.units.reduce((c,n)=>c.concat(n.lessons.map(u=>u.id)),[]),i=[];for(const c of e.slice(0,6))(await DB.comments.list(c,null)).forEach(u=>i.push(u));i.sort((c,n)=>new Date(n.created_at)-new Date(c.created_at)),i.splice(8);const d=await DB.moderation.list(t.id),r=await DB.codes.list(t.id),o=DB.auth.current().role==="admin"?await DB.admin.users():[],p=o.length?o:[{id:"u-student",name:"سارة محمد",role:"student"},{id:"u-student2",name:"يوسف علي",role:"student"}],f={};i.forEach(c=>{c.author_role==="student"&&(f[c.user_id]=!0)});const g=p.filter(c=>c.role==="student").sort((c,n)=>(f[n.id]?1:0)-(f[c.id]?1:0));return`
      <div class="page-head">
        <div><div class="eyebrow"><a href="#/teacher">لوحة المعلم</a> · إدارة المادة</div>
        <h1 class="h1">${l(t.title)}</h1>
        <div class="sub">${t.units.length} وحدات · ${s} درس · صاحبها: ${l(t.owner)}</div></div>
        <div class="spacer"></div>
        <div class="pill-row">
          <span class="chip ${t.status==="published"?"green":"amber"}">${t.status==="published"?"منشورة":"مسودة"}</span>
          ${t.status==="published"?`<button class="btn btn-sm" data-act="publish" data-id="${t.id}" data-status="draft">إلغاء النشر</button>`:`<button class="btn btn-primary btn-sm" data-act="publish" data-id="${t.id}" data-status="published">نشر المادة</button>`}
          <a class="btn btn-sm" href="#/subject/${t.id}">معاينة كطالب</a>
        </div>
      </div>
      <div class="grid g2">
        <div>
          ${t.units.map(c=>`<div class="unit">
            <div class="unit-head"><div class="unit-num">${c.n}</div>
              <div style="flex:1"><h4>${l(c.title)}</h4><div class="u-meta">${l(c.pages||"")} · ${c.lessons.length} دروس</div></div></div>
            <div class="unit-body">${c.lessons.map(n=>`<div class="lrow">
              <span class="code">${l(n.code)}</span>
              <div class="t">${l(n.title)}<div class="pg">${l(n.pages||"")} · ${(n.content.blocks||[]).length} فقرة · ${(n.content.cards||[]).length} كارت · ${(n.practice||[]).length} سؤال</div></div>
              <button class="b-btn" data-act="toggle-access" data-id="${n.id}" data-access="${n.access==="free"?"paid":"free"}" title="اضغط لتغيير النوع">${n.access==="free"?"مجاني":"مدفوع"}</button>
              <select data-act="tpl" data-id="${n.id}" style="font-size:11px;border-radius:8px;padding:4px 6px">
                ${DIAGRAMS.TYPES.map(u=>`<option value="${u.k}" ${(n.template||"radial")===u.k?"selected":""}>${u.short}</option>`).join("")}
              </select>
              <span class="chip ${n.status==="published"?"green":"gray"}" style="font-size:10px">${n.status==="published"?"منشور":"مسودة"}</span>
            </div>`).join("")||'<div class="empty">مفيش دروس في الوحدة دي.</div>'}</div>
          </div>`).join("")||'<div class="card pad empty">مفيش وحدات. ابدأ بإضافة وحدة.</div>'}
          <div class="card pad" style="margin-top:12px">
            <h3 style="margin-bottom:10px">إضافة وحدة</h3>
            <form data-form="unit" data-subject="${t.id}">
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
            <h3 style="margin-bottom:6px">${h("shield",16)} الإشراف على التعليقات</h3>
            <p class="sub">إخفاء تعليق مخالف، أو حظر طالب من التعليق على المادة دي. مفيش حذف نهائي — الإدارة تقدر ترجع أي إجراء.</p>
            <div class="sep"></div>
            <b style="font-size:13px">آخر التعليقات</b>
            <div style="margin-top:8px;max-height:260px;overflow:auto">
              ${i.length?i.map(c=>`<div class="cmt ${c.hidden?"deleted":""}">
                <div class="ch"><b>${l(c.author)}</b><span class="chip ${B(c.author_role)}" style="font-size:10px;padding:1px 6px">${k(c.author_role)}</span><span class="when">${w(c.created_at)}</span></div>
                <p>${y(c.body)}</p>
                <div class="acts">
                  ${c.hidden?`<span class="chip red" style="font-size:10px">مخفي</span><button class="b-btn" data-act="unhide-comment" data-id="${c.id}">${h("undo",11)} إرجاع</button>`:`<button class="b-btn" data-act="hide-comment" data-id="${c.id}">${h("shield",11)} إخفاء</button>`}
                  ${c.author_role==="student"?`<button class="b-btn" data-act="ban-now" data-id="${c.user_id}">حظر الطالب</button>`:""}
                </div></div>`).join(""):'<div class="empty">مفيش تعليقات على المادة دي.</div>'}
            </div>
            <div class="sep"></div>
            <b style="font-size:13px">المحظورون (${d.length})</b>
            ${d.length?d.map(c=>`<div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:7px 0">
              <div style="flex:1"><b style="font-size:12.5px">${l(c.student)}</b><div class="hint">${l(c.reason)} · ${w(c.created_at)}</div></div>
              <button class="b-btn" data-act="unban" data-id="${c.id}">فك الحظر</button>
            </div>`).join(""):'<div class="hint" style="margin:6px 0">مفيش طلبة محظورين.</div>'}
            <form data-form="ban" data-subject="${t.id}" style="margin-top:10px">
              <div class="grid g2">
                <div class="field"><label>حظر طالب</label><select name="student">${g.map(c=>`<option value="${c.id}">${l(c.name)}</option>`).join("")}</select></div>
                <div class="field"><label>السبب</label><input name="reason" placeholder="مثال: إساءة أو كلام خارج الموضوع"></div>
              </div>
              <button class="btn btn-danger btn-sm" type="submit">حظر من التعليق على المادة</button>
            </form>
          </div>
          <div class="card pad">
            <h3 style="margin-bottom:6px">${h("spark",16)} استيراد محتوى من ملف</h3>
            <p class="sub">ارفع ملف (نص/Markdown/JSON) أو الصق المحتوى، والتحويل بيحصل جوه المنصة بدون أي خدمة مدفوعة، وتشوف معاينة قبل الحفظ.</p>
            <form data-form="import" data-subject="${t.id}">
              <div class="field"><label>الملف</label><input type="file" name="file" accept=".txt,.md,.markdown,.json"></div>
              <div class="field"><label>أو الصق المحتوى هنا</label><textarea name="text" placeholder="الوحدة 1: مدخل...&#10;الدرس 1.1: ...&#10;تعريف: ..."></textarea></div>
              <div class="field"><label>ضيف الدروس على وحدة</label>
                <select name="unit"><option value="new">وحدة جديدة (من الملف)</option>${t.units.map(c=>`<option value="${c.id}">${l(c.title)}</option>`).join("")}</select>
              </div>
              <button class="btn btn-primary btn-sm" type="submit" style="width:100%">حوّل وعاين</button>
            </form>
            <div class="small-note" style="margin-top:10px">التنسيق المطلوب: <b>الوحدة 1:</b> ثم <b>الدرس 1.1:</b> ثم فقرات، و«تعريف:» و«ملاحظة:» و«- » للنقاط، و«س: / ج:» للكروت، و«كويز:» للأسئلة.</div>
          </div>
          ${bt(t,r)}
          ${b.preview?ut():""}
        </div>
      </div>`}function pt(a){const t=a.max_uses||1,s=(a.used_count||0)>=t,e=a.expires_at&&new Date(a.expires_at).getTime()<Date.now();return s?["خلص","red"]:e?["منتهي","amber"]:["شغال","green"]}function bt(a,t){return`<div class="card pad" id="codes" style="margin-top:14px;border-color:var(--brand-100)">
      <div class="pill-row" style="justify-content:space-between">
        <h3 style="margin:0">${h("spark",16)} أكواد التفعيل</h3>
        <span class="chip">${t.length} كود</span>
      </div>
      <p class="sub" style="margin:6px 0 10px">الكود بيفتح باقي دروس المادة للطالب لمدة الأيام اللي تحددها، وبيتقفل بعد عدد الاستخدامات.</p>
      <form data-form="gen-code" data-subject="${a.id}">
        <div class="grid g3">
          <div class="field"><label>عدد الأيام</label><input name="days" type="number" min="1" value="30" required></div>
          <div class="field"><label>عدد الاستخدامات</label><input name="maxUses" type="number" min="1" value="5" required></div>
          <div class="field"><label>ينتهي في (اختياري)</label><input name="expires" type="date"></div>
        </div>
        <button class="btn btn-primary btn-sm" type="submit">إنشاء كود</button>
      </form>
      <div class="sep"></div>
      ${t.length?`<div class="tbl-wrap"><table class="data">
        <thead><tr><th>الكود</th><th>الأيام</th><th>الاستخدامات</th><th>الانتهاء</th><th>الإنشاء</th><th>الحالة</th><th></th></tr></thead>
        <tbody>${t.map(s=>{const e=pt(s);return`<tr>
            <td class="mono" style="font-size:12.5px;letter-spacing:.5px">${l(s.code)}</td>
            <td>${s.days}</td>
            <td>${s.used_count||0} / ${s.max_uses||1}</td>
            <td class="hint">${s.expires_at?w(s.expires_at):"من غير انتهاء"}</td>
            <td class="hint">${w(s.created_at)}</td>
            <td><span class="chip ${e[1]}">${e[0]}</span></td>
            <td><button class="b-btn" data-act="copy-code" data-code="${l(s.code)}">نسخ</button></td>
          </tr>`}).join("")}</tbody></table></div>`:'<div class="empty">مفيش أكواد لسه — اعمل أول كود من الفورم فوق.</div>'}
    </div>`}function ut(){const a=b.preview,t=a.units[0]||{lessons:[]},s=t.lessons[0]||{blocks:[]};return`<div class="card pad" style="margin-top:12px;border-color:var(--brand-100)">
      <div class="pill-row" style="justify-content:space-between"><b>معاينة قبل الحفظ</b><span class="chip green">${a.stats.units} وحدة · ${a.stats.lessons} درس</span></div>
      ${a.warnings.length?`<div class="warnbox" style="margin-top:8px">${a.warnings.map(l).join("<br>")}</div>`:'<div class="okbox" style="margin-top:8px">الملف اتفهم كامل، مفيش تحذيرات.</div>'}
      <div class="imp-preview" style="margin-top:10px">
        <div class="eyebrow">${l(t.title||"")}</div>
        <b>${l(s.title||"")}</b>
        <div style="margin-top:6px;font-size:13px">
          ${(s.blocks||[]).slice(0,3).map(e=>e.t==="def"?`<div class="def">${y(e.x)}</div>`:e.t==="ul"?`<ul class="ul">${(e.x||[]).map(i=>`<li>${y(i)}</li>`).join("")}</ul>`:`<p>${y(e.x)}</p>`).join("")}
        </div>
      </div>
      <form data-form="import-save" style="margin-top:10px">
        <button class="btn btn-primary btn-sm" type="submit">حفظ ${a.stats.lessons} درس في المادة</button>
      </form>
    </div>`}function vt(){const a=b.preview,t=a.units.reduce((s,e)=>s+e.lessons.length,0);return`<div class="imp-preview" style="margin-top:12px">
      <div class="pill-row" style="justify-content:space-between">
        <b>${l(a.title)}</b><span class="chip green">${a.units.length} وحدة · ${t} درس</span>
      </div>
      ${a.warnings.length?`<div class="warnbox" style="margin-top:8px">${a.warnings.map(l).join("<br>")}</div>`:'<div class="okbox" style="margin-top:8px">الملف اتفهم كامل.</div>'}
      <div style="margin-top:8px;font-size:12.5px">${a.units.map(s=>`<div style="border-bottom:1px solid var(--line);padding:5px 0"><b>${l(s.title)}</b> — ${s.lessons.map(e=>l(e.title)).join(" · ")}</div>`).join("")}</div>
      <form data-form="admin-import-save" style="margin-top:10px">
        <button class="btn btn-primary btn-sm" type="submit">إنشاء المادة كمسودة (${t} درس)</button>
        <span class="hint" style="margin-inline-start:8px">بعد الإنشاء تفتح صفحة المادة وتراجعها وتنشرها.</span>
      </form>
    </div>`}async function mt(){const a=DB.auth.current();if(a.role!=="admin")throw new Error("لوحة المالك للإدارة بس.");const t=await DB.admin.stats(),s=await DB.catalog.subjects(),e=await DB.admin.codes(),i=await DB.uploads.list(),d=await DB.admin.audit(60),r=await DB.admin.users(),o=await DB.moderation.queue(),p=b.ownerTab||"overview",g=`<div class="tabs">${[["overview","نظرة عامة"],["subjects","المواد"],["users","المستخدمون"],["comments","التعليقات والمراجعة"],["codes","أكواد التفعيل"],["requests","طلبات المعلمين"],["audit","سجل التدقيق"]].map(([n,u])=>`<button class="tab ${p===n?"active":""}" data-act="owner-tab" data-tab="${n}">${u}${n==="comments"&&o.hidden.length?" · "+o.hidden.length:""}${n==="requests"&&i.filter($=>$.status!=="published").length?" · "+i.filter($=>$.status!=="published").length:""}</button>`).join("")}</div>`;let c="";return p==="overview"?c=`
        <div class="grid g3" style="margin-bottom:16px">
          <div class="kpi"><b>${t.students}</b><span>طالب</span></div>
          <div class="kpi"><b>${t.teachers}</b><span>معلم</span></div>
          <div class="kpi"><b>${t.subjects}</b><span>مادة</span></div>
          <div class="kpi"><b>${t.lessons}</b><span>درس</span></div>
          <div class="kpi"><b>${t.comments}</b><span>تعليق ظاهر</span></div>
          <div class="kpi"><b class="${t.denied?"result-denied":""}">${t.denied}</b><span>محاولة مرفوضة</span></div>
        </div>
        <div class="grid g2">
          <div class="card pad">
            <h3 style="margin-bottom:8px">محتاج نظرة</h3>
            <div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:8px 0"><div style="flex:1">تعليقات مخفية</div><span class="chip ${o.hidden.length?"amber":"gray"}">${o.hidden.length}</span></div>
            <div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:8px 0"><div style="flex:1">طلبات معلمين مفتوحة</div><span class="chip ${i.filter(n=>n.status!=="published").length?"amber":"gray"}">${i.filter(n=>n.status!=="published").length}</span></div>
            <div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:8px 0"><div style="flex:1">طلبة محظورين</div><span class="chip ${o.bans.length?"red":"gray"}">${o.bans.length}</span></div>
            <div style="display:flex;gap:8px;align-items:center;padding:8px 0"><div style="flex:1">محاولات مرفوضة</div><span class="chip ${t.denied?"red":"gray"}">${t.denied}</span></div>
          </div>
          <div class="card pad">
            <h3 style="margin-bottom:8px">آخر الحركات</h3>
            ${d.slice(0,6).map(n=>`<div style="display:flex;gap:8px;border-bottom:1px solid var(--line);padding:6px 0;font-size:12px">
              <span class="hint">${w(n.at)}</span><b>${l(n.actor_name)}</b><span style="flex:1">${l(n.action)}</span>
              <span class="${n.result==="denied"?"result-denied":"result-ok"}">${n.result==="denied"?"مرفوض":"تم"}</span></div>`).join("")}
          </div>
        </div>`:p==="subjects"?c=`<div class="card pad">
        <h3 style="margin-bottom:10px">المواد</h3>
        <div class="tbl-wrap"><table class="data">
          <thead><tr><th>المادة</th><th>المعلم</th><th>دروس</th><th>الحالة</th><th>إجراءات</th></tr></thead>
          <tbody>${s.map(n=>`<tr>
            <td><b>${l(n.title)}</b><div class="hint">${l(n.grade||"")}</div></td>
            <td>${l(n.owner)}</td><td>${n.lessons_count}</td>
            <td><span class="chip ${n.status==="published"?"green":"amber"}">${n.status==="published"?"منشورة":"مسودة"}</span></td>
            <td class="pill-row">
              <a class="b-btn" href="#/teacher/${n.id}">إدارة</a>
              ${n.status==="published"?`<button class="b-btn" data-act="publish" data-id="${n.id}" data-status="draft">إلغاء النشر</button>`:`<button class="b-btn" data-act="publish" data-id="${n.id}" data-status="published">نشر</button>`}
              <button class="b-btn" data-act="archive" data-id="${n.id}">أرشفة</button>
            </td></tr>`).join("")}</tbody>
        </table></div>
        <div class="hint" style="margin-top:8px">مفيش زرار "حذف" في المنصة كلها — أرشفة بس، والبيانات تفضل في السجل.</div>
      </div>`:p==="users"?c=`<div class="card pad">
        <h3 style="margin-bottom:10px">المستخدمون (${r.length})</h3>
        <div class="tbl-wrap"><table class="data">
          <thead><tr><th>الاسم</th><th>النوع</th><th>الدخول</th><th>تعليقات</th><th>اشتراك</th><th>حظر</th><th>الحالة</th><th></th></tr></thead>
          <tbody>${r.map(n=>`<tr>
            <td><b>${l(n.name)}</b></td>
            <td><span class="chip ${B(n.role)}">${k(n.role)}</span></td>
            <td class="hint" dir="ltr">${l(n.email||n.phone||"")}</td>
            <td>${n.comments}</td><td>${n.subs}</td><td>${n.bans}</td>
            <td><span class="chip ${n.status==="active"?"green":"red"}">${n.status==="active"?"نشط":"موقوف"}</span></td>
            <td>${n.id===a.id?"":`<button class="b-btn" data-act="suspend-user" data-id="${n.id}" data-status="${n.status==="active"?"suspended":"active"}">${n.status==="active"?"إيقاف":"تنشيط"}</button>`}</td>
          </tr>`).join("")}</tbody>
        </table></div>
      </div>`:p==="comments"?c=`<div class="grid g2">
        <div class="card pad">
          <h3 style="margin-bottom:8px">مخفي — محتاج مراجعة (${o.hidden.length})</h3>
          ${o.hidden.length?o.hidden.map(n=>`<div class="cmt deleted">
            <div class="ch"><b>${l(n.author)}</b><span class="when">${w(n.created_at)}</span></div>
            <p>${y(n.body)}</p>
            <div class="acts"><span class="anchor">${l(n.code||"")} · ${l(n.lesson||"")}</span>
            <span class="hint">أخفاه ${l(n.by_name)}</span>
            <button class="b-btn" data-act="unhide-comment" data-id="${n.id}">إرجاع</button></div>
          </div>`).join(""):'<div class="empty">مفيش تعليقات مخفية.</div>'}
        </div>
        <div class="card pad">
          <h3 style="margin-bottom:8px">آخر التعليقات الظاهرة</h3>
          ${o.latest.map(n=>`<div class="cmt">
            <div class="ch"><b>${l(n.author)}</b><span class="when">${w(n.created_at)}</span></div>
            <p>${y(n.body)}</p>
            <div class="acts"><span class="anchor">${l(n.code||"")} · ${l(n.lesson||"")}</span>
            <button class="b-btn" data-act="hide-comment" data-id="${n.id}">إخفاء</button></div>
          </div>`).join("")||'<div class="empty">مفيش تعليقات.</div>'}
        </div>
      </div>
      <div class="card pad" style="margin-top:14px">
        <h3 style="margin-bottom:8px">طلبة محظورين (${o.bans.length})</h3>
        ${o.bans.length?`<div class="tbl-wrap"><table class="data"><thead><tr><th>الطالب</th><th>المادة</th><th>السبب</th><th>مين</th><th></th></tr></thead>
          <tbody>${o.bans.map(n=>`<tr><td><b>${l(n.student)}</b></td><td>${l(n.subject||"")}</td><td>${l(n.reason)}</td><td class="hint">${l(n.by_name)} · ${w(n.created_at)}</td>
          <td><button class="b-btn" data-act="unban" data-id="${n.id}">فك الحظر</button></td></tr>`).join("")}</tbody></table></div>`:'<div class="empty">مفيش حظر نشط.</div>'}
      </div>`:p==="codes"?c=`<div class="grid g2">
        <div class="card pad">
          <h3 style="margin-bottom:10px">توليد أكواد</h3>
          <form data-form="codes">
            <div class="grid g2">
              <div class="field"><label>المادة</label><select name="subject">${s.map(n=>`<option value="${n.id}">${l(n.title)}</option>`).join("")}</select></div>
              <div class="field"><label>عدد الأيام</label><input name="days" type="number" value="30" min="1"></div>
              <div class="field"><label>عدد الأكواد</label><input name="count" type="number" value="3" min="1" max="50"></div>
              <div class="field"><label>مرات الاستخدام لكل كود</label><input name="maxUses" type="number" value="1" min="1" max="100"></div>
            </div>
            <button class="btn btn-primary btn-sm" type="submit">توليد</button>
          </form>
        </div>
        <div class="card pad">
          <h3 style="margin-bottom:10px">الأكواد (${e.length})</h3>
          <div style="max-height:420px;overflow:auto">${e.map(n=>`<div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:7px 0">
            <b class="mono" style="font-size:12px">${l(n.code)}</b>
            <span class="hint">${n.days} يوم · ${n.used_by.length}/${n.max_uses}</span>
            <span class="chip ${n.used_by.length>=n.max_uses?"red":"green"}" style="margin-inline-start:auto;font-size:10px">${n.used_by.length>=n.max_uses?"مستنفد":"متاح"}</span>
          </div>`).join("")||'<div class="empty">مفيش أكواد.</div>'}</div>
        </div>
      </div>`:p==="requests"?c=`<div class="card pad">
        <h3 style="margin-bottom:10px">طلبات المعلمين</h3>
        ${i.length?`<div class="tbl-wrap"><table class="data">
          <thead><tr><th>المادة</th><th>المعلم</th><th>الملف</th><th>الحالة</th><th>إجراءات</th></tr></thead>
          <tbody>${i.map(n=>`<tr>
            <td><b>${l(n.title)}</b><div class="hint">${l(n.grade||"")} ${l(n.term||"")}</div></td>
            <td>${l(n.teacher)}</td>
            <td class="hint">${l(n.filename)}<div>${w(n.created_at)}</div></td>
            <td><span class="chip ${S(n.status)}">${M(n.status)}</span></td>
            <td class="pill-row">
              ${n.status==="submitted"?`<button class="b-btn" data-act="upload-review" data-id="${n.id}">بدء المراجعة</button>`:""}
              ${n.status!=="published"?`<button class="b-btn" data-act="upload-publish" data-id="${n.id}">حوّل وانشر</button>`:""}
              ${n.status!=="published"&&n.status!=="rejected"?`<button class="b-btn" data-act="upload-reject" data-id="${n.id}">رفض</button>`:""}
              ${n.subject_id?`<a class="b-btn" href="#/subject/${n.subject_id}">المادة</a>`:""}
            </td></tr>`).join("")}</tbody></table></div>`:'<div class="empty">مفيش طلبات.</div>'}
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
        ${b.preview&&b.preview.title?vt():""}
      </div>`:c=`<div class="card pad">
        <h3 style="margin-bottom:10px">سجل التدقيق (${d.length})</h3>
        <div class="tbl-wrap" style="max-height:600px"><table class="data">
          <thead><tr><th>الوقت</th><th>مين</th><th>العملية</th><th>التفاصيل</th><th>النتيجة</th></tr></thead>
          <tbody>${d.map(n=>`<tr>
            <td class="hint">${w(n.at)}</td><td>${l(n.actor_name)}</td>
            <td class="mono" style="font-size:11.5px">${l(n.action)}</td>
            <td class="hint">${l(n.detail||"")}</td>
            <td class="${n.result==="denied"?"result-denied":"result-ok"}">${n.result==="denied"?"مرفوض":"تم"}</td>
          </tr>`).join("")}</tbody>
        </table></div>
        <div class="hint" style="margin-top:8px">السجل append-only: محدش يقدر يعدله أو يمسح منه — حتى الإدارة.</div>
      </div>`,`
      <div class="page-head"><div><div class="eyebrow">لوحة المالك</div><h1 class="h1">كل حاجة في مكان واحد</h1>
      <div class="sub">المواد، المستخدمون، التعليقات والمراجعة، الأكواد، طلبات المعلمين، والسجل.</div></div></div>
      ${g}${c}`}window.__boot=async()=>{await DB.ready(),__LOC.hash||(__LOC.hash=DB.auth.current()?"#/home":"#/login"),await m()}})();
