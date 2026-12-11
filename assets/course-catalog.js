// Shared public lesson catalog; no account, no persistent learning records.
const coursePhases={question:['提問','Question','問い'],observation:['觀察','Observation','観察'],comparison:['比較','Comparison','比較'],explanation:['解釋','Explanation','説明'],verification:['驗證','Verification','検証']};
let p152Catalog;
function getCourseCatalog(){if(!p152Catalog)p152Catalog=fetch('data/lessons/catalog.json?v=0.016').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}).then(c=>{if(!Array.isArray(c.series))throw Error('Invalid catalog');return c.series;}).catch(e=>{p152Catalog=null;throw e});return p152Catalog;}
async function getCourseEntry(id){const series=await getCourseCatalog();for(const s of series){const course=s.courses.find(c=>c.id===id);if(course)return {series:s,entry:course};}return null;}
function courseUrl(id){return 'explore.html?lesson='+encodeURIComponent(id)+'&lang='+encodeURIComponent(language);}
async function mountCourseCatalog(root){const li=['zh-Hant','en','ja'].indexOf(language),tr=a=>a[li],node=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e;};
root.replaceChildren(node('p',tr(['載入課程…','Loading courses…','授業読込中…'])));
try{const series=await getCourseCatalog();root.replaceChildren();
for(const s of series){const sec=node('section','','course-series');sec.append(node('h2',tr(s.title)),node('p',tr(s.description)));const list=node('div','','course-list');sec.append(list);
for(const [i,c] of s.courses.entries()){const card=node('article','','course-card'),n=node('span',String(i+1).padStart(2,'0'),'course-index'),body=node('div','','course-card-body');card.append(n,body);body.append(node('h3',tr(c.title)),node('p',tr(c.summary)));
const available=['draft','reviewed'].includes(c.status)&&typeof c.file==='string';body.append(node('p',available?(c.status==='draft'?tr(['教材草稿・待專業審閱','Draft · review pending','教材案・監修待ち']):tr(['已審閱','Reviewed','監修済み'])):tr(['規劃中・尚未開放','Planned · not available','計画中・未公開']),'course-status'));
if(available){const credit=node('div');body.append(credit);mountCourseCredits(credit,c.id);const a=node('a',tr(['開始課程','Start lesson','授業を始める']),'btn');a.href=courseUrl(c.id);body.append(a);const teach=node('a',tr(['教師授課','Teaching mode','授業モード']),'btn course-teach-link');teach.href=courseUrl(c.id)+'&mode=teach';body.append(teach);}list.append(card);}root.append(sec);}
}catch{root.replaceChildren(node('p',tr(['課程目錄暫時無法載入。請重新整理或使用自由探索。','Course catalog unavailable. Reload or explore freely.','授業一覧を取得できません。再読込または自由探索へ。'])));}}
