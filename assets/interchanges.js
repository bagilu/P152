// Official snapshot only. No inferred intersections or fictitious coordinates.
let interchangePromise;
function interchangeSnapshot(){
 if(!interchangePromise)interchangePromise=fetch('data/transport/interchanges.geojson?v=0.009.4').then(r=>{if(!r.ok)throw Error('Snapshot missing');return r.json()}).then(fc=>{
 validateTransport(fc,true);
 if(!fc.features.every(f=>f.geometry.type==='Point'&&['ordinary','system'].includes(f.properties?.kind)&&typeof f.properties?.name==='string'&&f.properties.name.trim()&&typeof f.properties?.route==='string'))throw Error('Invalid interchange attributes');
 return fc;
 }).catch(e=>{interchangePromise=null;throw e});
 return interchangePromise;
}
function mountInterchanges({map,d,div,cb,li,state}){
 const tr=a=>a[li],id=d.id,system=id==='system-interchanges',kind=system?'system':'ordinary';
 const msg=document.createElement('p');msg.className='layer-hint';msg.setAttribute('role','status');msg.textContent=tr(['官方2023年資料；放大至第10級顯示，名稱自第12級顯示。','Official 2023 dataset; visible from zoom 10, names from 12.','2023年公式資料。ズーム10以上、名称は12以上。']);div.append(msg);
 const a=document.createElement('a');a.href='https://data.gov.tw/dataset/166496';a.target='_blank';a.rel='noopener noreferrer';a.textContent=tr(['高速公路局資料來源','Freeway Bureau dataset','高速公路局データ']);div.append(a);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=48;const g=canvas.getContext('2d');
 g.beginPath();if(system){g.moveTo(24,4);g.lineTo(44,24);g.lineTo(24,44);g.lineTo(4,24);g.closePath();}else{g.arc(24,24,16,0,Math.PI*2);}
 g.fillStyle=system?'#218539':'#ffffff';g.fill();g.strokeStyle=system?'#ffffff':'#218539';g.lineWidth=5;g.stroke();
 map.addImage(id+'-icon',g.getImageData(0,0,48,48),{pixelRatio:2});
 map.addSource(id,{type:'geojson',data:{type:'FeatureCollection',features:[]},attribution:'交通部高速公路局 / Freeway Bureau'});
 map.addLayer({id,type:'symbol',source:id,minzoom:10,layout:{visibility:'none','icon-image':id+'-icon','icon-size':.8,'icon-padding':3,'icon-allow-overlap':false}});
 // DOM marker labels avoid reliance on unavailable glyph service. Limit to visible, spaced points.
 let features=[],markers=[],loaded=false;
 function clear(){for(const m of markers)m.remove();markers=[];}
 function labels(){clear();if(!cb.checked||map.getZoom()<12)return;const bounds=map.getBounds(),used=[];for(const f of features){const p=f.geometry.coordinates;if(!bounds.contains(p))continue;const xy=map.project(p);if(used.some(q=>Math.abs(q.x-xy.x)<100&&Math.abs(q.y-xy.y)<26))continue;used.push(xy);const el=document.createElement('span');el.className='interchange-label';el.textContent=f.properties.name;el.style.cssText='font-size:11px;color:#20532c;background:#fffffff0;padding:2px 4px;border-radius:3px;white-space:nowrap;pointer-events:none';markers.push(new maplibregl.Marker({element:el,anchor:'left',offset:[12,0]}).setLngLat(p).addTo(map));if(markers.length>=100)break;}}
 map.on('moveend',labels);
 function show(on){cb.checked=on;map.setLayoutProperty(id,'visibility',on?'visible':'none');if(on)state.overlays.add(id);else state.overlays.delete(id);labels();}
 cb.onchange=async()=>{if(!cb.checked){show(false);return;}if(loaded){show(true);return;}cb.disabled=true;try{const fc=await interchangeSnapshot();features=fc.features.filter(f=>f.properties.kind===kind);map.getSource(id).setData({type:'FeatureCollection',features});loaded=true;show(true);msg.textContent=tr(['已載入（2023年）：','Loaded (2023): ','読込済（2023年）：'])+features.length;}catch{show(false);msg.textContent=tr(['官方圖資尚未部署或格式不符。','Official snapshot missing or invalid.','公式データ未配備または形式不正。']);}finally{cb.disabled=false;}};
 map.on('click',id,e=>{const p=e.features?.[0]?.properties;if(!p)return;const el=document.createElement('div'),h=document.createElement('strong');h.textContent=p.name;el.append(h);for(const v of [tr(['國道','Route ','国道'])+p.route,p.mileage?tr(['里程：','Mileage: ','距離標：'])+p.mileage:'',tr(['資料年份：2023','Dataset year: 2023','資料年：2023'])]){if(!v)continue;const line=document.createElement('p');line.textContent=v;el.append(line);}new maplibregl.Popup().setLngLat(e.lngLat).setDOMContent(el).addTo(map);});
}
