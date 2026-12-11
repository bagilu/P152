// Same controls and map instance as free exploration; no additional map.
async function mountLesson({map,li,panel,layerCatalog,lessonId,profile}){
 const root=document.querySelector('#lesson-panel'),tr=a=>a[li];root.hidden=false;
 const heading=document.createElement('h2');heading.id='lesson-heading';heading.textContent=tr(['載入課程…','Loading lesson…','授業読込中…']);root.append(heading);
 try{
 const found=await getCourseEntry(lessonId);if(!found||!['draft','reviewed'].includes(found.entry.status)||!/^[a-z0-9-]+\.json$/.test(found.entry.file))throw Error('lesson unavailable');const response=await fetch('data/lessons/'+found.entry.file+'?v=0.015');if(!response.ok)throw Error('lesson unavailable');const course=await response.json();if(course.id!==lessonId||!course.steps?.length||!course.steps.every(s=>coursePhases[s.phase]))throw Error('invalid lesson');
 const badge=document.createElement('p');badge.className='lesson-note';badge.textContent=tr(['教材草稿・待專業審閱','Draft • expert review pending','教材案・専門監修待ち']);badge.textContent=course.reviewStatus==='reviewed'?tr(['教材已審閱','Reviewed lesson','監修済み教材']):badge.textContent;root.append(badge); const credits=document.createElement('div');credits.className='lesson-credits';root.append(credits);mountCourseCredits(credits,course.id);
 const progress=document.createElement('p');progress.className='lesson-progress';root.append(progress);const phasebar=document.createElement('div');phasebar.className='phasebar';root.append(phasebar);const meter=document.createElement('progress');meter.max=course.steps.length;meter.value=0;meter.setAttribute('aria-label',tr(['本次學習進度','Session learning progress','今回の学習進捗']));root.append(meter);
 const content=document.createElement('div');content.className='lesson-content';root.append(content);
 const nav=document.createElement('div');nav.className='lesson-nav';root.append(nav);
 let index=0,answers=new Map(),revision=0,done=new Set();
 function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=tr(label);b.onclick=fn;nav.append(b);return b;}
 const prev=button(['上一步','Back','前へ'],()=>{if(index>0){index--;render();}});
 const next=button(['下一步','Next','次へ'],()=>{if(index<course.steps.length-1){index++;render();}});
 button(['重現本步地圖','Reset step map','このステップの地図'],()=>apply(course.steps[index]));
 const minimize=button(['收合教材','Hide lesson','教材を閉じる'],()=>{const hidden=root.classList.toggle('lesson-minimized');minimize.textContent=hidden?tr(['展開教材','Show lesson','教材を開く']):tr(['收合教材','Hide lesson','教材を閉じる']);minimize.setAttribute('aria-expanded',String(!hidden));});minimize.setAttribute('aria-expanded','true');
 const exit=document.createElement('a');exit.href='explore.html?lang='+encodeURIComponent(language);exit.textContent=tr(['自由探索','Free exploration','自由探索']);nav.append(exit);const catalog=document.createElement('a');catalog.href='lessons.html?lang='+encodeURIComponent(language);catalog.textContent=tr(['課程目錄','Course catalog','授業一覧']);nav.append(catalog);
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
 const step=course.steps[index];if(profile)profile.cancelSelection();heading.textContent=tr(step.title);progress.textContent=tr(found.series.title)+' · '+(index+1)+' / '+course.steps.length+' · '+tr(course.title);phasebar.replaceChildren();for(const [key,name] of Object.entries(coursePhases)){const span=document.createElement('span');span.textContent=tr(name);if(key===step.phase)span.setAttribute('aria-current','step');phasebar.append(span);}content.replaceChildren();if(index===0&&course.objectives?.length){const ul=document.createElement('ul');ul.className='lesson-objectives';for(const objective of course.objectives){const li=document.createElement('li');li.textContent=tr(objective);ul.append(li);}content.append(ul);}
 const p=document.createElement('p');p.textContent=tr(step.body);content.append(p);
 if(Number.isInteger(step.evolutionStage))mountEvolutionModel(content,li,step.evolutionStage);
 if(step.irrigationModel)mountIrrigationModel(content,li);
 const task=document.createElement('p');task.className='lesson-task';task.textContent=tr(step.task);content.append(task);if(step.profileTask&&profile){const b=document.createElement('button');b.type='button';b.textContent=tr(['開啟地形剖面工具','Open terrain profile','地形断面ツールを開く']);b.onclick=()=>profile.start();content.append(b);}const complete=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=done.has(index);const stepIndex=index;check.onchange=()=>{if(check.checked)done.add(stepIndex);else done.delete(stepIndex);meter.value=done.size;meter.title=done.size+' / '+course.steps.length;};complete.append(check,document.createTextNode(' '+tr(['我已完成本步觀察任務（自我確認）','I completed this task (self-check)','この観察課題を完了した（自己確認）'])));content.append(complete);
 if(step.source){const a=document.createElement('a');a.href=step.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent=tr(['資料來源','Reference','出典']);content.append(a);}
 if(step.quiz)course.quiz.forEach((item,i)=>{const fs=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=tr(item.q);fs.append(legend);const feedback=document.createElement('p');feedback.setAttribute('role','status');function update(){if(!answers.has(i))return;feedback.textContent=(answers.get(i)===item.correct?tr(['正確。','Correct. ','正解。']):tr(['再想想。','Try again. ','もう一度。']))+tr(item.why);}item.options.forEach((option,j)=>{const l=document.createElement('label'),r=document.createElement('input');r.type='radio';r.name='lesson-quiz-'+i;r.checked=answers.get(i)===j;r.onchange=()=>{answers.set(i,j);update()};l.append(r,document.createTextNode(' '+tr(option)));fs.append(l);});fs.append(feedback);update();content.append(fs);});
 meter.value=done.size;prev.disabled=index===0;next.disabled=index===course.steps.length-1;apply(step);
 }
 render();
 }catch(e){heading.textContent=tr(['課程載入失敗，仍可自由探索地圖。','Lesson unavailable; you can still explore the map.','授業読込失敗。地図の自由探索は可能。']);}
}
