// Educational profile from z12 Terrain-RGB; missing samples remain null.
// Great-circle sampling on a spherical Earth, nearest-neighbor DEM pixel.
function profileSamples(a,b){
 const rad=Math.PI/180,R=6371008.8,vec=p=>{const x=p[0]*rad,y=p[1]*rad;return [Math.cos(y)*Math.cos(x),Math.cos(y)*Math.sin(x),Math.sin(y)]};
 const u=vec(a),v=vec(b),angle=Math.acos(Math.max(-1,Math.min(1,u.reduce((s,x,i)=>s+x*v[i],0)))),distance=R*angle;
 if(distance<50||distance>50000)throw Error('distance');
 const n=Math.min(1000,Math.max(2,Math.ceil(distance/40)+1)),sin=Math.sin(angle);
 return Array.from({length:n},(_,i)=>{const t=i/(n-1),p=u.map((x,j)=>(Math.sin((1-t)*angle)*x+Math.sin(t*angle)*v[j])/sin);return {distance:t*distance,coord:[Math.atan2(p[1],p[0])/rad,Math.atan2(p[2],Math.hypot(p[0],p[1]))/rad],h:null};});
}
function profilePixel(p){const n=2**12*256,lat=p[1]*Math.PI/180,x=Math.floor((p[0]+180)/360*n),y=Math.floor((1-Math.asinh(Math.tan(lat))/Math.PI)/2*n);return {x:Math.floor(x/256),y:Math.floor(y/256),px:(y%256)*256+x%256};}
async function readProfile(samples,signal){
 const groups=new Map();
 for(const s of samples){const [x,y]=s.coord;if(x<terrainBounds[0]||x>terrainBounds[2]||y<terrainBounds[1]||y>terrainBounds[3])continue;const p=profilePixel(s.coord),key=p.x+'/'+p.y;if(!groups.has(key))groups.set(key,{x:p.x,y:p.y,items:[]});groups.get(key).items.push([s,p.px]);}
 const queue=[...groups.values()];let next=0;
 await Promise.all(Array.from({length:Math.min(4,queue.length)},async()=>{while(next<queue.length){if(signal.aborted)throw new DOMException('Aborted','AbortError');const g=queue[next++];try{const h=await readDem(12,g.x,g.y,signal);for(const [s,i] of g.items){const v=h?.[i];if(Number.isFinite(v)&&v>-10000&&v<9000)s.h=v;}}catch(e){if(signal.aborted)throw e;}}}));
 return samples;
}
function mountTerrainProfile({map,li,panel}){
 const tr=a=>a[li],root=document.querySelector('#profile-panel'),id='p152-profile',empty={type:'FeatureCollection',features:[]};
 const make=(tag,txt,parent)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(parent)parent.append(e);return e;};
 let points=[],markers=[],active=false,controller=null,revision=0,probe=null,probeSamples=null,selectProbe=null,sections=[],selected=0,loading=false;
 const colors=['#376c43','#b44928','#365f9d'];
 function removeProbe(){probe?.remove();probe=null;probeSamples=null;selectProbe=null;}
 map.addSource(id,{type:'geojson',data:empty});map.addLayer({id,type:'line',source:id,paint:{'line-color':['coalesce',['get','color'],'#b44928'],'line-width':3,'line-dasharray':[3,2]}});
 const title=make('h2',tr(['地形剖面','Terrain profile','地形断面']),root);title.id='profile-title';
 const controls=make('div','',root);controls.className='profile-controls';
 const status=make('p','',root);status.setAttribute('role','status');
 const results=make('div','',root);results.className='profile-results';
 const note=make('p',tr(['高程取自內政部20m DEM衍生圖磚（z12；臺灣約35m像素）。最近鄰取樣；零高程與海域無資料可能無法區分；原始資料年份及服務可用性未驗證。非測量成果。','MOI 20 m DEM-derived tiles (z12, about 35 m pixels in Taiwan). Nearest-neighbor sampling; zero elevation and sea/no-data may be indistinguishable. Source vintage and service availability unverified. Not a survey.','内政部20m DEM由来のタイル（z12、台湾付近約35m画素）。最近傍サンプリング。標高0と海域・欠測を区別できない場合あり。原資料年次・稼働未確認。測量成果ではない。']),root);note.className='profile-note';
 const source=make('a',tr(['高程資料來源','Elevation source','標高データ出典']),note);source.href='https://github.com/OsmHackTW/terrain-rgb';source.target='_blank';source.rel='noopener noreferrer';
 function btn(txt,fn){const b=make('button',tr(txt),controls);b.type='button';b.onclick=fn;return b;}
 function redrawMap(){
 for(const m of markers)m.remove();markers=[];
 const features=sections.map(s=>({type:'Feature',properties:{color:s.color},geometry:{type:'LineString',coordinates:s.samples.map(v=>v.coord)}}));
 for(const s of sections){marker(s.samples[0].coord,'A'+s.number,s.color);marker(s.samples.at(-1).coord,'B'+s.number,s.color);}
 if(points.length===1)marker(points[0],'A'+nextNumber(),colors[nextNumber()-1]);
 map.getSource(id).setData({type:'FeatureCollection',features});
 }
 function nextNumber(){return [1,2,3].find(n=>!sections.some(s=>s.number===n));}
 function updateButtons(){add.disabled=sections.length>=3||active||loading;cancel.disabled=!active&&!loading;}
 function cancelSelection(){if(!active&&!loading)return;revision++;controller?.abort();controller=null;active=false;loading=false;points=[];map.getCanvas().style.cursor='';redrawMap();updateButtons();if(sections.length)render(sections[selected].samples);else status.textContent=tr(['已停止選點。可重新開始。','Selection stopped. Start again.','選点を中止しました。再開できます。']);}
 function clear(){removeProbe();revision++;controller?.abort();controller=null;active=false;loading=false;points=[];sections=[];selected=0;map.getCanvas().style.cursor='';redrawMap();results.replaceChildren();status.textContent='';updateButtons();}
 function start(){root.hidden=false;if(active||loading||sections.length>=3){updateButtons();return;}points=[];active=true;map.getCanvas().style.cursor='crosshair';status.textContent=tr(['請選擇新剖面的 A、B 點（50m–50km）。','Choose A and B for a new section (50 m–50 km).','新しい断面のA・B点を選択（50m～50km）。']);updateButtons();if(matchMedia('(max-width:720px)').matches&&!document.body.classList.contains('sidebar-hidden'))document.querySelector('#layer-close')?.click();}
 const add=btn(['新增剖面','Add section','断面を追加'],start);
 const cancel=btn(['取消選點／讀取','Cancel selection/load','選点・読込中止'],cancelSelection);
 btn(['全部清除','Clear all','すべてクリア'],clear);btn(['關閉','Close','閉じる'],()=>{clear();root.hidden=true});
 const trigger=document.createElement('button');trigger.type='button';trigger.className='profile-trigger';trigger.textContent=tr(['地形剖面 A–B','Terrain profile A–B','地形断面 A–B']);trigger.onclick=()=>{root.hidden=false;if(!sections.length)start();else updateButtons();};panel.before(trigger);
 function marker(p,label,color){const el=make('span',label);el.className='profile-point';el.style.background=color;markers.push(new maplibregl.Marker({element:el}).setLngLat(p).addTo(map));}
 updateButtons();
 function render(samples){
 removeProbe();results.replaceChildren();const current=sections[selected];if(!current)return;const valid=sections.flatMap(s=>s.samples).filter(s=>Number.isFinite(s.h));if(!valid.length){status.textContent=tr(['無可用高程：圖磚可能無法載入，請重試或更換位置。','No elevation samples. Tiles may be unavailable; retry or choose another location.','標高データなし。再試行または別の場所を選択。']);return;}
 const distance=Math.max(...sections.map(s=>s.samples.at(-1).distance)),min=Math.min(...valid.map(s=>s.h)),max=Math.max(...valid.map(s=>s.h)),lo=Math.floor(min/10)*10,hi=Math.max(lo+10,Math.ceil(max/10)*10);
 status.textContent=tr(['剖面比較（最多3條）','Compare sections (up to 3)','断面比較（最大3本）'])+' · '+sections.length+'/3';
 const legend=make('div','',results);legend.className='profile-legend';
 sections.forEach((s,i)=>{const row=make('div','',legend);row.className='profile-legend-row';const button=make('button','',row);button.type='button';button.setAttribute('aria-pressed',String(i===selected));button.style.borderLeft='5px solid '+s.color;
 const good=s.samples.filter(v=>Number.isFinite(v.h));const h=good.map(v=>v.h);
 button.textContent=tr(['剖面','Section ','断面'])+s.number+' · '+(s.samples.at(-1).distance/1000).toFixed(2)+' km · '+(h.length?Math.round(Math.min(...h))+'–'+Math.round(Math.max(...h))+' m':tr(['缺值','No data','欠測']))+' · '+good.length+'/'+s.samples.length;
 button.onclick=()=>{if(active||loading)return;selected=i;render(s.samples);};
 const del=make('button',tr(['刪除','Remove','削除']),row);del.type='button';del.setAttribute('aria-label',tr(['刪除剖面','Remove section ','断面を削除 '])+s.number);del.onclick=()=>{if(active||loading)return;sections.splice(i,1);selected=Math.max(0,Math.min(selected-(i<selected?1:0),sections.length-1));redrawMap();updateButtons();if(sections.length)render(sections[selected].samples);else{removeProbe();results.replaceChildren();status.textContent='';}};});
 const stats=make('p',tr(['共同距離軸與高程軸；短剖面不拉伸。','Shared distance and elevation axes; shorter sections are not stretched.','距離・標高軸を統一。短い断面は引き伸ばさない。']),results);stats.className='profile-note';
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 640 190');svg.setAttribute('role','img');svg.setAttribute('aria-label',tr(['距離與高程剖面圖，缺值處斷線，縱向比例自動調整。','Elevation by distance, gaps remain blank, vertical scale auto-adjusted.','距離と標高の断面図。欠測は空白、縦軸自動調整。']));results.append(svg);
 const elem=(tag,attrs,txt)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(txt!==undefined)e.textContent=txt;svg.append(e);return e;};
 const X=s=>52+s.distance/distance*572,Y=h=>155-(h-lo)/(hi-lo)*135;
 for(let i=0;i<=4;i++){const h=lo+(hi-lo)*i/4,y=Y(h);elem('line',{x1:52,x2:624,y1:y,y2:y,stroke:'#d9e1d7'});elem('text',{x:46,y:y+4,'text-anchor':'end','font-size':11,fill:'#334a38'},Math.round(h)+' m');}
 for(let i=0;i<=4;i++){const x=52+i*143;elem('text',{x,y:175,'text-anchor':i===0?'start':i===4?'end':'middle','font-size':11,fill:'#334a38'},(distance*i/4000).toFixed(2)+' km');}
 for(const s of sections){let path='',pen=false;for(const v of s.samples){if(!Number.isFinite(v.h)){pen=false;continue;}path+=(pen?'L':'M')+X(v).toFixed(2)+' '+Y(v.h).toFixed(2)+' ';pen=true;}
 elem('path',{d:path,fill:'none',stroke:s.color,'stroke-width':s===current?3:2,'stroke-opacity':s===current?1:.78});
 }
 for(const [s,label] of [[samples[0],'A'+current.number],[samples.at(-1),'B'+current.number]]){elem('text',{x:X(s),y:12,'font-size':12,'font-weight':'bold',fill:current.color,'text-anchor':label[0]==='A'?'start':'end'},label);}
 // A single selection state drives the map marker, chart cursor and keyboard/touch slider.
 const guide=elem('line',{x1:52,x2:52,y1:20,y2:155,stroke:'#b44928','stroke-width':1.5,'stroke-dasharray':'4 3','pointer-events':'none'});
 const dot=elem('circle',{cx:52,cy:155,r:4.5,fill:'#b44928',stroke:'#fff','stroke-width':1.5,'pointer-events':'none'});
 const hit=elem('rect',{x:52,y:20,width:572,height:135,fill:'transparent',class:'profile-hit'});
 const readout=make('p','',results);readout.className='profile-readout';
 const slider=make('input','',results);slider.type='range';slider.min='0';slider.max=String(samples.length-1);slider.step='1';slider.className='profile-scrubber';slider.setAttribute('aria-label',tr(['沿剖面移動觀察點','Move observation point along profile','断面上の観察点を移動']));
 const hint=make('p',tr(['移動圖表游標、拖曳滑桿，或點選地圖剖面線附近（20像素內）。','Move over the chart, drag the slider, or click near the map section line (within 20 pixels).','グラフ上のカーソル、スライダー、または地図の断面線付近（20ピクセル以内）を操作。']),results);hint.className='profile-note';
 const el=make('span','');el.className='profile-probe';el.setAttribute('aria-hidden','true');
 probe=new maplibregl.Marker({element:el,anchor:'center'}).setLngLat(samples[0].coord).addTo(map);
 probeSamples=samples;el.style.borderColor=current.color;el.style.setProperty('--probe-color',current.color);
 selectProbe=i=>{i=Math.max(0,Math.min(samples.length-1,Math.round(i)));const s=samples[i],ok=Number.isFinite(s.h),x=X(s);slider.value=String(i);guide.setAttribute('x1',x);guide.setAttribute('x2',x);dot.setAttribute('visibility',ok?'visible':'hidden');dot.setAttribute('cx',x);if(ok)dot.setAttribute('cy',Y(s.h));probe.setLngLat(s.coord);el.classList.toggle('profile-probe-missing',!ok);
 const value=tr(['距 A 點','From A','A点から'])+' '+(s.distance/1000).toFixed(3)+' km · '+tr(['高程','Elevation','標高'])+' '+(ok?Math.round(s.h)+' m':tr(['缺值','No data','欠測']));readout.textContent=value;slider.setAttribute('aria-valuetext',value);};
 slider.oninput=()=>selectProbe(Number(slider.value));
 function pickChart(e){const matrix=svg.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());selectProbe((p.x-52)/572*distance/samples.at(-1).distance*(samples.length-1));}
 hit.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons===1)pickChart(e)});
 hit.addEventListener('pointerdown',e=>{if(e.button!==0)return;hit.setPointerCapture(e.pointerId);pickChart(e)});
 hit.addEventListener('pointercancel',()=>{});
 selectProbe(0);
 const info=make('p',tr(['縱軸自動縮放；圖形外觀不代表真實坡角。取樣間隔約 ','Vertical scale is automatic; visual slope is not the actual slope angle. Sample spacing ~ ','縦軸自動調整。見かけの傾斜は実際の角度ではない。標本間隔約 '])+Math.round(samples.at(-1).distance/(samples.length-1))+' m',results);info.className='profile-note';
 }
 map.on('click',async e=>{if(!active){if(!root.hidden&&!loading&&sections.length){let best=Infinity,index=-1,section=-1;for(const [j,s] of sections.entries())for(let i=0;i<s.samples.length;i++){const p=map.project(s.samples[i].coord),d=Math.hypot(p.x-e.point.x,p.y-e.point.y);if(d<best){best=d;index=i;section=j;}}if(best<=20&&index>=0){if(section!==selected){selected=section;render(sections[selected].samples);}selectProbe?.(index);}}return;}const p=[e.lngLat.lng,e.lngLat.lat];if(p[0]<terrainBounds[0]||p[0]>terrainBounds[2]||p[1]<terrainBounds[1]||p[1]>terrainBounds[3]){status.textContent=tr(['請選擇臺灣高程資料範圍內的位置。','Choose a point within Taiwan DEM bounds.','台湾DEM範囲内を選択。']);return;}if(!points.length){points=[p];redrawMap();status.textContent=tr(['請選擇 B 點。','Choose B.','B点を選択。']);return;}
 let samples;try{samples=profileSamples(points[0],p);}catch{status.textContent=tr(['兩點距離須介於50公尺與50公里。請重新選擇 B。','Distance must be 50 m–50 km. Choose B again.','距離50m～50km。B点を再選択。']);return;}
 const number=nextNumber();points=[];active=false;loading=true;map.getCanvas().style.cursor='';redrawMap();updateButtons();
 const token=++revision;controller=new AbortController();const c=controller;status.textContent=tr(['正在取得高程…','Sampling elevation…','標高取得中…']);try{await readProfile(samples,c.signal);if(token!==revision)return;loading=false;controller=null;if(!samples.some(s=>Number.isFinite(s.h))){status.textContent=tr(['無可用高程，未新增剖面。請重試。','No elevation data; section not added. Retry.','標高データなし。断面未追加。再試行してください。']);updateButtons();return;}
 sections.push({number,color:colors[number-1],samples});selected=sections.length-1;redrawMap();updateButtons();render(samples);
 }catch{if(token===revision){loading=false;controller=null;updateButtons();status.textContent=tr(['高程載入失敗。','Elevation load failed.','標高取得失敗。']);}}

 });
 return {start,cancelSelection};
}
