// Public registry only: never store private consent records or unpublished personal details here.
(()=>{
 const li=['zh-Hant','en','ja'].indexOf(language),tr=a=>a[li];
 const roles={instructor:['主講教師','Instructor','担当教員'],author:['教材撰寫','Author','教材執筆'],reviewer:['專業審閱','Reviewer','専門監修'],gis:['圖資建置','GIS contributor','GIS協力'],collaborator:['課程協作','Collaborator','授業協力']};
 const title=tr(['地理教師','Teachers','地理の先生']);
 document.querySelectorAll('[data-teacher-nav]').forEach(e=>e.textContent=title);
 const local=v=>Array.isArray(v)?(v[li]||v[0]||''):typeof v==='string'?v:'';
 const safeLink=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:null}catch{return null}};
 let registryPromise;
 function registry(){
 if(!registryPromise)registryPromise=fetch('data/teachers/registry.json?v=0.014').then(r=>{if(!r.ok)throw Error('Registry unavailable');return r.json()}).then(r=>{
 if(!Array.isArray(r.teachers)||!Array.isArray(r.assignments)||!Array.isArray(r.courses))throw Error('Invalid registry');
 const teachers=r.teachers.filter(t=>t.publicationStatus==='published'&&t.consentConfirmed===true&&typeof t.id==='string'&&local(t.name));
 const ids=new Set(teachers.map(t=>t.id)),courses=new Set(r.courses.map(c=>c.id));
 const assignments=r.assignments.filter(a=>a.publicationStatus==='published'&&a.attributionConfirmed===true&&ids.has(a.teacherId)&&courses.has(a.courseId)&&Object.hasOwn(roles,a.role));
 return {teachers,assignments,courses:r.courses};
 }).catch(e=>{registryPromise=null;throw e;});
 return registryPromise;
 }
 function node(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
 function teacherLink(t){const a=node('a',local(t.name));a.href='teachers.html?lang='+encodeURIComponent(language)+'#'+encodeURIComponent(t.id);return a;}
 window.mountCourseCredits=async(root,courseId)=>{
 if(!root)return;
 root.replaceChildren(node('p',tr(['課程教師資料載入中…','Loading contributors…','担当教員を読込中…']),'teacher-note'));
 try{const r=await registry(),members=r.assignments.filter(a=>a.courseId===String(courseId));root.replaceChildren();
 if(!members.length){root.append(node('p',tr(['授課教師與貢獻者尚未確認','Instructors and contributors not yet confirmed','担当教員・協力者は未定']),'teacher-note'));return;}
 root.append(node('h3',tr(['課程教師與貢獻者','Course contributors','担当教員・協力者']),'credit-heading'));
 const list=node('ul','','credit-list');
 for(const teacher of r.teachers){const assigned=members.filter(a=>a.teacherId===teacher.id);if(!assigned.length)continue;const item=node('li');item.append(teacherLink(teacher),document.createTextNode(' · '+[...new Set(assigned.map(a=>tr(roles[a.role])))].join(' / ')));list.append(item);}
 root.append(list);
 }catch{root.replaceChildren(node('p',tr(['教師資料暫時無法載入','Contributor data unavailable','担当教員データを取得できません']),'teacher-note'));}
 };
 window.mountTeacherDirectory=async(root)=>{
 root.replaceChildren(node('h1',title),node('p',tr(['地理教育的共同參與者。教師資料及課程署名須經本人確認後公開。','Our geography education contributors. Profiles and course credits are published only with consent.','地理教育の協力者。本人確認・同意を得た情報のみ公開します。'])));
 try{const r=await registry();if(!r.teachers.length){root.append(node('article',tr(['教師清冊已建立，目前尚無確認公開的教師資料。','The directory is ready. No confirmed public teacher profiles yet.','教員名簿は準備済みです。公開確認済みの教員情報はまだありません。']),'teacher-empty'));return;}
 const grid=node('div','','teacher-grid');root.append(grid);
 for(const t of r.teachers){const card=node('article','','teacher-card');card.id=t.id;card.append(node('h2',local(t.name)));
 for(const value of [t.affiliation,t.position,t.bio]){if(local(value))card.append(node('p',local(value)));}
 if(Array.isArray(t.expertise)&&t.expertise.length)card.append(node('p',t.expertise.map(local).filter(Boolean).join(' · '),'teacher-note'));
 const url=safeLink(t.profileUrl);if(url){const a=node('a',tr(['機構公開簡介','Institutional profile','所属機関の紹介']));a.href=url;a.target='_blank';a.rel='noopener noreferrer';card.append(a);}
 const assigned=r.assignments.filter(a=>a.teacherId===t.id);card.append(node('h3',tr(['參與課程','Courses','参加授業'])));const list=node('ul','','credit-list');
 for(const c of r.courses){const items=assigned.filter(a=>a.courseId===c.id);if(!items.length)continue;const item=node('li'),a=node('a',local(c.title));const u=new URL(c.href,location.href);if(u.origin===location.origin){u.searchParams.set('lang',language);a.href=u.href;}item.append(a,document.createTextNode(' · '+[...new Set(items.map(a=>tr(roles[a.role])))].join(' / ')));list.append(item);}card.append(list);grid.append(card);}
 if(location.hash){try{document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({block:'start'})}catch{}}
 }catch{root.append(node('p',tr(['教師資料暫時無法載入','Directory unavailable','教員名簿を取得できません']),'teacher-note'));}
 };
})();
