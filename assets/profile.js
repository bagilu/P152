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
 let points=[],markers=[],active=false,controller=null,revision=0,probe=null,probeSamples=null,selectProbe=null;
 function removeProbe(){probe?.remove();probe=null;probeSamples=null;selectProbe=null;}
 map.addSource(id,{type:'geojson',data:empty});map.addLayer({id,type:'line',source:id,paint:{'line-color':'#b44928','line-width':3,'line-dasharray':[3,2]}});
 const title=make('h2',tr(['地形剖面','Terrain profile','地形断面']),root);title.id='profile-title';
 const controls=make('div','',root);controls.className='profile-controls';
 const status=make('p','',root);status.setAttribute('role','status');
 const results=make('div','',root);results.className='profile-results';
 const note=make('p',tr(['高程取自內政部20m DEM衍生圖磚（z12；臺灣約35m像素）。最近鄰取樣；零高程與海域無資料可能無法區分；原始資料年份及服務可用性未驗證。非測量成果。','MOI 20 m DEM-derived tiles (z12, about 35 m pixels in Taiwan). Nearest-neighbor sampling; zero elevation and sea/no-data may be indistinguishable. Source vintage and service availability unverified. Not a survey.','内政部20m DEM由来のタイル（z12、台湾付近約35m画素）。最近傍サンプリング。標高0と海域・欠測を区別できない場合あり。原資料年次・稼働未確認。測量成果ではない。']),root);note.className='profile-note';
 const source=make('a',tr(['高程資料來源','Elevation source','標高データ出典']),note);source.href='https://github.com/OsmHackTW/terrain-rgb';source.target='_blank';source.rel='noopener noreferrer';
 function btn(txt,fn){const b=make('button',tr(txt),controls);b.type='button';b.onclick=fn;return b;}
 function cancelSelection(){if(active){active=false;map.getCanvas().style.cursor='';status.textContent=tr(['已停止選點。可重新開始。','Selection stopped. Start again.','選点を中止しました。再開できます。']);}}
 function clear(){removeProbe();revision++;controller?.abort();controller=null;cancelSelection();for(const m of markers)m.remove();markers=[];points=[];map.getSource(id).setData(empty);results.replaceChildren();status.textContent='';}
 function start(){clear();root.hidden=false;active=true;map.getCanvas().style.cursor='crosshair';status.textContent=tr(['請在地圖點選 A 點，再點選 B 點（50m–50km）。','Click A, then B on the map (50 m–50 km).','地図でA点、B点を選択（50m～50km）。']);if(matchMedia('(max-width:720px)').matches&&!document.body.classList.contains('sidebar-hidden'))document.querySelector('#layer-close')?.click();}
 btn(['重新選點','New section','再選点'],start);btn(['取消／清除','Clear','クリア'],clear);btn(['關閉','Close','閉じる'],()=>{clear();root.hidden=true});
 const trigger=document.createElement('button');trigger.type='button';trigger.className='profile-trigger';trigger.textContent=tr(['地形剖面 A–B','Terrain profile A–B','地形断面 A–B']);trigger.onclick=start;panel.before(trigger);
 function marker(p,label){const el=make('span',label);el.className='profile-point';markers.push(new maplibregl.Marker({element:el}).setLngLat(p).addTo(map));}
 function render(samples){
 removeProbe();results.replaceChildren();const valid=samples.filter(s=>Number.isFinite(s.h));if(!valid.length){status.textContent=tr(['無可用高程：圖磚可能無法載入，請重試或更換位置。','No elevation samples. Tiles may be unavailable; retry or choose another location.','標高データなし。再試行または別の場所を選択。']);return;}
 const distance=samples.at(-1).distance,min=Math.min(...valid.map(s=>s.h)),max=Math.max(...valid.map(s=>s.h)),lo=Math.floor(min/10)*10,hi=Math.max(lo+10,Math.ceil(max/10)*10);
 status.textContent=tr(['高程取樣完成','Elevation sampled','標高取得完了'])+' · '+valid.length+'/'+samples.length+(valid.length!==samples.length?tr(['（部分缺值）',' (gaps)','（欠測あり）']):'');
 const stats=make('p',tr(['距離','Distance','距離'])+' '+(distance/1000).toFixed(2)+' km · '+tr(['高程範圍','Elevation range','標高範囲'])+' '+Math.round(min)+'–'+Math.round(max)+' m · Δ '+Math.round(max-min)+' m',results);
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 640 190');svg.setAttribute('role','img');svg.setAttribute('aria-label',tr(['距離與高程剖面圖，缺值處斷線，縱向比例自動調整。','Elevation by distance, gaps remain blank, vertical scale auto-adjusted.','距離と標高の断面図。欠測は空白、縦軸自動調整。']));results.append(svg);
 const elem=(tag,attrs,txt)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(txt!==undefined)e.textContent=txt;svg.append(e);return e;};
 const X=s=>52+s.distance/distance*572,Y=h=>155-(h-lo)/(hi-lo)*135;
 for(let i=0;i<=4;i++){const h=lo+(hi-lo)*i/4,y=Y(h);elem('line',{x1:52,x2:624,y1:y,y2:y,stroke:'#d9e1d7'});elem('text',{x:46,y:y+4,'text-anchor':'end','font-size':11,fill:'#334a38'},Math.round(h)+' m');}
 for(let i=0;i<=4;i++){const x=52+i*143;elem('text',{x,y:175,'text-anchor':i===0?'start':i===4?'end':'middle','font-size':11,fill:'#334a38'},(distance*i/4000).toFixed(2)+' km');}
 let path='',pen=false;for(const s of samples){if(!Number.isFinite(s.h)){pen=false;continue;}path+=(pen?'L':'M')+X(s).toFixed(2)+' '+Y(s.h).toFixed(2)+' ';pen=true;}
 elem('path',{d:path,fill:'none',stroke:'#426b43','stroke-width':2.4});
 for(const [s,label] of [[samples[0],'A'],[samples.at(-1),'B']]){elem('text',{x:X(s),y:12,'font-size':12,'font-weight':'bold',fill:'#b44928','text-anchor':label==='A'?'start':'end'},label);}
 // A single selection state drives the map marker, chart cursor and keyboard/touch slider.
 const guide=elem('line',{x1:52,x2:52,y1:20,y2:155,stroke:'#b44928','stroke-width':1.5,'stroke-dasharray':'4 3','pointer-events':'none'});
 const dot=elem('circle',{cx:52,cy:155,r:4.5,fill:'#b44928',stroke:'#fff','stroke-width':1.5,'pointer-events':'none'});
 const hit=elem('rect',{x:52,y:20,width:572,height:135,fill:'transparent',class:'profile-hit'});
 const readout=make('p','',results);readout.className='profile-readout';
 const slider=make('input','',results);slider.type='range';slider.min='0';slider.max=String(samples.length-1);slider.step='1';slider.className='profile-scrubber';slider.setAttribute('aria-label',tr(['沿剖面移動觀察點','Move observation point along profile','断面上の観察点を移動']));
 const hint=make('p',tr(['移動圖表游標、拖曳滑桿，或點選地圖剖面線附近（20像素內）。','Move over the chart, drag the slider, or click near the map section line (within 20 pixels).','グラフ上のカーソル、スライダー、または地図の断面線付近（20ピクセル以内）を操作。']),results);hint.className='profile-note';
 const el=make('span','');el.className='profile-probe';el.setAttribute('aria-hidden','true');
 probe=new maplibregl.Marker({element:el,anchor:'center'}).setLngLat(samples[0].coord).addTo(map);
 probeSamples=samples;
 selectProbe=i=>{i=Math.max(0,Math.min(samples.length-1,Math.round(i)));const s=samples[i],ok=Number.isFinite(s.h),x=X(s);slider.value=String(i);guide.setAttribute('x1',x);guide.setAttribute('x2',x);dot.setAttribute('visibility',ok?'visible':'hidden');dot.setAttribute('cx',x);if(ok)dot.setAttribute('cy',Y(s.h));probe.setLngLat(s.coord);el.classList.toggle('profile-probe-missing',!ok);
 const value=tr(['距 A 點','From A','A点から'])+' '+(s.distance/1000).toFixed(3)+' km · '+tr(['高程','Elevation','標高'])+' '+(ok?Math.round(s.h)+' m':tr(['缺值','No data','欠測']));readout.textContent=value;slider.setAttribute('aria-valuetext',value);};
 slider.oninput=()=>selectProbe(Number(slider.value));
 function pickChart(e){const matrix=svg.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());selectProbe((p.x-52)/572*(samples.length-1));}
 hit.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons===1)pickChart(e)});
 hit.addEventListener('pointerdown',e=>{if(e.button!==0)return;hit.setPointerCapture(e.pointerId);pickChart(e)});
 hit.addEventListener('pointercancel',()=>{});
 selectProbe(0);
 const info=make('p',tr(['縱軸自動縮放；圖形外觀不代表真實坡角。取樣間隔約 ','Vertical scale is automatic; visual slope is not the actual slope angle. Sample spacing ~ ','縦軸自動調整。見かけの傾斜は実際の角度ではない。標本間隔約 '])+Math.round(distance/(samples.length-1))+' m',results);info.className='profile-note';
 }
 map.on('click',async e=>{if(!active){if(!root.hidden&&probeSamples&&selectProbe){let best=Infinity,index=-1;for(let i=0;i<probeSamples.length;i++){const p=map.project(probeSamples[i].coord),d=Math.hypot(p.x-e.point.x,p.y-e.point.y);if(d<best){best=d;index=i;}}if(best<=20&&index>=0)selectProbe(index);}return;}const p=[e.lngLat.lng,e.lngLat.lat];if(p[0]<terrainBounds[0]||p[0]>terrainBounds[2]||p[1]<terrainBounds[1]||p[1]>terrainBounds[3]){status.textContent=tr(['請選擇臺灣高程資料範圍內的位置。','Choose a point within Taiwan DEM bounds.','台湾DEM範囲内を選択。']);return;}if(!points.length){points=[p];marker(p,'A');status.textContent=tr(['請選擇 B 點。','Choose B.','B点を選択。']);return;}
 let samples;try{samples=profileSamples(points[0],p);}catch{status.textContent=tr(['兩點距離須介於50公尺與50公里。請重新選擇 B。','Distance must be 50 m–50 km. Choose B again.','距離50m～50km。B点を再選択。']);return;}
 points.push(p);marker(p,'B');active=false;map.getCanvas().style.cursor='';map.getSource(id).setData({type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:{type:'LineString',coordinates:samples.map(s=>s.coord)}}]});
 const token=++revision;controller=new AbortController();const c=controller;status.textContent=tr(['正在取得高程…','Sampling elevation…','標高取得中…']);try{await readProfile(samples,c.signal);if(token===revision)render(samples);}catch{if(token===revision)status.textContent=tr(['高程載入失敗。','Elevation load failed.','標高取得失敗。']);}
 });
 return {start,cancelSelection};
}
