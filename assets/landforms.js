// Label anchors are editorial annotations, never survey points or boundaries.
let landformCatalogPromise;
function loadLandformCatalog(){
 if(!landformCatalogPromise)landformCatalogPromise=fetch('data/landforms/catalog.json?v=0.006').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}).then(c=>{if(!Array.isArray(c.units)||!c.units.length)throw Error('Empty catalog');return c.units;}).catch(e=>{landformCatalogPromise=null;throw e;});
 return landformCatalogPromise;
}
function mountLandforms({map,d,div,cb,li,state}){
 const tr=a=>a[li];let markers=[],enabled=false;
 const info=document.createElement('p');info.className='layer-hint';info.textContent=tr(['名稱位置為概略教學標示；尚無分區邊界。','Approximate educational label positions; boundaries not digitized.','概略の学習用地名。境界は未数値化。']);div.append(info);
 const note=document.createElement('p');note.className='layer-hint';note.setAttribute('role','status');div.append(note);
 function sync(){for(const m of markers){const hidden=!enabled||(d.level==='surface'&&map.getZoom()<10);m.getElement().hidden=hidden;if(hidden&&m.getPopup()?.isOpen())m.togglePopup();}}
 map.on('zoomend',sync);
 cb.onchange=async()=>{enabled=cb.checked;if(!enabled){state.overlays.delete(d.id);sync();return;}cb.disabled=true;try{
 if(!markers.length){const units=await loadLandformCatalog();for(const u of units.filter(u=>d.level==='surface'?u.type==='surface':u.type!=='surface')){
 const label=document.createElement('button');label.type='button';label.className='landform-label '+u.type;label.textContent=u.names[li];label.title=tr(['概略位置，點選查看來源','Approximate location; click for sources','概略位置。クリックして出典を表示']);
 const el=document.createElement('div');const h=document.createElement('strong');h.textContent=u.names[li];el.append(h);
 const p=document.createElement('p');p.textContent=u.summary[li];el.append(p);
 const q=document.createElement('p');q.textContent=tr(['位置為編輯標示，非測繪中心點；範圍尚未數化，待教師審閱。','Editorial label, not a surveyed center; boundary not digitized; review pending.','編集上の地名位置で、測量中心点ではない。境界未数値化、監修待ち。']);el.append(q);
 const a=document.createElement('a');a.href=u.source;a.textContent=tr(['地理資料來源','Geographic reference','地理資料出典']);a.target='_blank';a.rel='noopener noreferrer';el.append(a);
 const popup=new maplibregl.Popup({offset:18,closeButton:true}).setDOMContent(el);
 const marker=new maplibregl.Marker({element:label,anchor:'center'}).setLngLat(u.anchor).setPopup(popup).addTo(map);markers.push(marker);
 }}
 state.overlays.add(d.id);note.textContent=d.level==='surface'?tr(['放大至第10級以上顯示階面名稱。','Zoom to level 10 or higher to view surface names.','ズーム10以上で段丘面名を表示。']):'';sync();
 }catch(e){enabled=false;cb.checked=false;state.overlays.delete(d.id);for(const m of markers)m.remove();markers=[];note.textContent=tr(['資料載入失敗，請重試。','Catalog unavailable; retry.','読込失敗。再試行してください。']);}finally{cb.disabled=false;}};
}
