// Route shields are cartographic annotations derived from official road geometry, not surveyed sign positions.
function nationalRouteNumber(value){
 const s=String(value??'').trim().normalize('NFKC').replace(/\s+/g,'');
 const m=s.match(/^(?:國道|國|國高速公路|N)?0*(1|2|3|4|5|6|8|10)(甲|A|a)?(?:號)?$/);
 if(!m)return null;
 const n=m[1]+(m[2]?'甲':'');
 return ['1','2','2甲','3','3甲','4','5','6','8','10'].includes(n)?n:null;
}
function makeNationalShield(n){
 const c=document.createElement('canvas');c.width=80;c.height=80;const g=c.getContext('2d');
 g.beginPath();
 // Five rounded lobes, generated as alternating outer and inner points.
 const pts=Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?25:35;return [40+Math.cos(a)*r,40+Math.sin(a)*r];});
 for(let i=0;i<10;i++){const p=pts[i],q=pts[(i+1)%10],prev=pts[(i+9)%10],a=[(p[0]+prev[0])/2,(p[1]+prev[1])/2],b=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(i===0)g.moveTo(...a);g.quadraticCurveTo(...p,...b);}
 g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle='#218539';g.lineWidth=5;g.stroke();
 g.fillStyle='#202820';g.font='bold '+(n.length>1?26:35)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,40,42);return g.getImageData(0,0,80,80);
}
function buildNationalShieldPoints(fc){
 // Choose actual vertices or segment midpoints, one per route and roughly 1km cell.
 // Rendering collision detection provides further thinning at lower zoom levels.
 const cells=new Map(),unknown=new Set();
 for(const f of fc.features){
 const p=f.properties||{},raw=p.ROADNUM??p.roadnum,n=nationalRouteNumber(raw);
 if(!n){unknown.add(String(raw??''));continue;}
 const lines=f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates;
 for(const line of lines){
 for(let i=1;i<line.length;i++){
 const a=line[i-1],b=line[i],dist=Math.hypot((b[0]-a[0])*101000,(b[1]-a[1])*111000);
 const count=Math.max(1,Math.ceil(dist/900));
 for(let j=0;j<count;j++){
 const t=(j+.5)/count,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
 const key=n+'/'+Math.floor(x*101)+'/'+Math.floor(y*111);
 if(!cells.has(key))cells.set(key,{type:'Feature',properties:{route:n,icon:'p152-national-'+n},geometry:{type:'Point',coordinates:[x,y]}});
 }
 }
 }
 }
 return {data:{type:'FeatureCollection',features:[...cells.values()]},unknown:[...unknown]};
}
function mountNationalShields({map,d,div,cb,li,state}){
 const tr=a=>a[li],id=d.id,empty={type:'FeatureCollection',features:[]};let ready=false;
 const msg=document.createElement('p');msg.className='layer-hint';msg.setAttribute('role','status');msg.textContent=tr(['放大至第8級顯示；位置為地圖標註，非實際路牌位置。','Visible from zoom 8; map annotations, not physical signs.','ズーム8以上。実際の標識位置ではありません。']);div.append(msg);
 map.addSource(id,{type:'geojson',data:empty,attribution:'NLSC / 內政部國土測繪中心'});
 for(const n of ['1','2','2甲','3','3甲','4','5','6','8','10'])map.addImage('p152-national-'+n,makeNationalShield(n),{pixelRatio:2});
 map.addLayer({id,type:'symbol',source:id,minzoom:8,layout:{visibility:'none','icon-image':['get','icon'],'icon-size':['interpolate',['linear'],['zoom'],8,.7,11,.85,14,1], 'icon-padding':12,'icon-allow-overlap':false,'icon-ignore-placement':false}});
 function show(on){cb.checked=on;map.setLayoutProperty(id,'visibility',on?'visible':'none');if(on)state.overlays.add(id);else state.overlays.delete(id);}
 cb.onchange=async()=>{if(!cb.checked){show(false);return;}if(ready){show(true);return;}cb.disabled=true;try{
 const fc=await transportSnapshot('national',false),r=buildNationalShieldPoints(fc);if(!r.data.features.length)throw Error('No recognizable route numbers');
 map.getSource(id).setData(r.data);ready=true;show(true);
 msg.textContent=tr(['放大至第8級顯示。候選標註：','Visible from zoom 8. Candidate annotations: ','ズーム8以上。標注候補：'])+r.data.features.length+(r.unknown.length?tr(['；未識別代碼：','; unrecognized codes: ','；未識別コード：'])+r.unknown.slice(0,10).join(', '):'');
 }catch(e){show(false);msg.textContent=tr(['國道圖資未就緒或編號無法辨識，請重新勾選。','Road snapshot unavailable or route codes unrecognized; retry.','道路データ未配備、または番号を認識できません。再選択してください。']);}finally{cb.disabled=false;}};
}
