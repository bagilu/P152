// Same controls and map instance as free exploration; no additional map.
async function mountLesson({map,li,panel,layerCatalog}){
 const root=document.querySelector('#lesson-panel'),tr=a=>a[li];root.hidden=false;
 const heading=document.createElement('h2');heading.id='lesson-heading';heading.textContent=tr(['載入課程…','Loading lesson…','授業読込中…']);root.append(heading);
 try{
 const response=await fetch('data/lessons/terrace.json?v=0.009');if(!response.ok)throw Error('lesson unavailable');const course=await response.json();
 const badge=document.createElement('p');badge.className='lesson-note';badge.textContent=tr(['教材草稿・待專業審閱','Draft • expert review pending','教材案・専門監修待ち']);root.append(badge); const credits=document.createElement('div');credits.className='lesson-credits';root.append(credits);mountCourseCredits(credits,course.id);
 const progress=document.createElement('p');progress.className='lesson-progress';root.append(progress);
 const content=document.createElement('div');content.className='lesson-content';root.append(content);
 const nav=document.createElement('div');nav.className='lesson-nav';root.append(nav);
 let index=0,answers=new Map(),revision=0;
 function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=tr(label);b.onclick=fn;nav.append(b);return b;}
 const prev=button(['上一步','Back','前へ'],()=>{if(index>0){index--;render();}});
 const next=button(['下一步','Next','次へ'],()=>{if(index<course.steps.length-1){index++;render();}});
 button(['重現本步地圖','Reset step map','このステップの地図'],()=>apply(course.steps[index]));
 const minimize=button(['收合教材','Hide lesson','教材を閉じる'],()=>{const hidden=root.classList.toggle('lesson-minimized');minimize.textContent=hidden?tr(['展開教材','Show lesson','教材を開く']):tr(['收合教材','Hide lesson','教材を閉じる']);minimize.setAttribute('aria-expanded',String(!hidden));});minimize.setAttribute('aria-expanded','true');
 const exit=document.createElement('a');exit.href='explore.html?lang='+encodeURIComponent(language);exit.textContent=tr(['自由探索','Free exploration','自由探索']);nav.append(exit);
 async function apply(step){
 const ticket=++revision;
 const controls=[...panel.querySelectorAll('input[type=radio],input[type=checkbox]')];
 const base=controls.find(c=>c.type==='radio'&&c.value===step.base);
 if(base&&!base.checked){base.checked=true;base.dispatchEvent(new Event('change'));}
 // Toggle only layers in this step or active controls; skip pending disabled async controls.
 for(const c of controls.filter(c=>c.type==='checkbox')){const on=step.overlays.includes(c.value);if(c.disabled){const observer=new MutationObserver(()=>{if(c.disabled)return;observer.disconnect();if(ticket===revision&&c.checked!==on){c.checked=on;c.dispatchEvent(new Event('change'));}});observer.observe(c,{attributes:true,attributeFilter:['disabled']});continue;}if(c.checked!==on){c.checked=on;c.dispatchEvent(new Event('change'));}}
 map.easeTo({center:step.center,zoom:step.zoom,bearing:0,pitch:0,duration:650});
 }
 function render(){
 const step=course.steps[index];heading.textContent=tr(step.title);progress.textContent=(index+1)+' / '+course.steps.length+' · '+tr(course.title);content.replaceChildren();
 const p=document.createElement('p');p.textContent=tr(step.body);content.append(p);
 const task=document.createElement('p');task.className='lesson-task';task.textContent=tr(step.task);content.append(task);
 if(step.source){const a=document.createElement('a');a.href=step.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent=tr(['資料來源','Reference','出典']);content.append(a);}
 if(step.quiz)course.quiz.forEach((item,i)=>{const fs=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=tr(item.q);fs.append(legend);const feedback=document.createElement('p');feedback.setAttribute('role','status');function update(){if(!answers.has(i))return;feedback.textContent=(answers.get(i)===item.correct?tr(['正確。','Correct. ','正解。']):tr(['再想想。','Try again. ','もう一度。']))+tr(item.why);}item.options.forEach((option,j)=>{const l=document.createElement('label'),r=document.createElement('input');r.type='radio';r.name='lesson-quiz-'+i;r.checked=answers.get(i)===j;r.onchange=()=>{answers.set(i,j);update()};l.append(r,document.createTextNode(' '+tr(option)));fs.append(l);});fs.append(feedback);update();content.append(fs);});
 prev.disabled=index===0;next.disabled=index===course.steps.length-1;apply(step);
 }
 render();
 }catch(e){heading.textContent=tr(['課程載入失敗，仍可自由探索地圖。','Lesson unavailable; you can still explore the map.','授業読込失敗。地図の自由探索は可能。']);}
}
