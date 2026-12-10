// Official, prevalidated snapshots only. No fake geometry, no external keys.
function validateTransport(fc,point){
 const types=point?['Point','MultiPoint']:['LineString','MultiLineString'];
 function coords(c){return Array.isArray(c)&&c.length>0&&(typeof c[0]==='number'?c.length>=2&&Number.isFinite(c[0])&&Number.isFinite(c[1])&&c[0]>=116&&c[0]<=124&&c[1]>=19&&c[1]<=28:c.every(coords));}
 if(fc?.type!=='FeatureCollection'||!Array.isArray(fc.features)||!fc.features.length||!fc.features.every(x=>x.type==='Feature'&&types.includes(x.geometry?.type)&&coords(x.geometry.coordinates)))throw Error('Invalid or empty Taiwan WGS84 dataset');
 return fc;
}
const transportPending=new Map();
function transportSnapshot(id,point){if(!transportPending.has(id)){transportPending.set(id,readTransportSnapshot(id,point).catch(e=>{transportPending.delete(id);throw e;}));}return transportPending.get(id);}
async function readTransportSnapshot(id,point){
 const r=await fetch('data/transport/'+id+'.geojson.gz',{signal:AbortSignal.timeout(90000)});
 if(!r.ok)throw Error('Snapshot not deployed');
 const bytes=await r.arrayBuffer(),v=new Uint8Array(bytes);
 let fc;
 if(v[0]===31&&v[1]===139){if(typeof DecompressionStream!=='function')throw Error('Gzip unavailable');fc=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();}
 else fc=JSON.parse(new TextDecoder().decode(bytes));
 return validateTransport(fc,point);
}
function mountTransport({map,d,div,cb,li,state}){
 const tr=a=>a[li];let loaded=false,busy=false;
 const sw=document.createElement('span');sw.className='transport-swatch';sw.style.background=d.color;div.querySelector('label').append(sw);
 const msg=document.createElement('p');msg.className='layer-hint';msg.setAttribute('role','status');msg.textContent=tr(['勾選後讀取本站圖資','Check to load snapshot','選択して読込']);div.append(msg);
 const link=document.createElement('a');link.href='https://data.gov.tw/dataset/'+d.dataset;link.textContent=tr(['國土測繪中心資料來源','NLSC dataset','国土測繪中心データ']);div.append(link);
 function show(on){cb.checked=on;if(on)state.overlays.add(d.id);else state.overlays.delete(d.id);map.setLayoutProperty(d.id,'visibility',on?'visible':'none');if(map.getLayer(d.id+'-casing'))map.setLayoutProperty(d.id+'-casing','visibility',on?'visible':'none');}
 cb.onchange=async()=>{if(busy)return;if(!cb.checked){show(false);return;}if(loaded){show(true);return;}busy=true;cb.disabled=true;msg.textContent=tr(['載入中…','Loading…','読込中…']);try{const fc=await transportSnapshot(d.id,d.point);map.getSource(d.id).setData(fc);loaded=true;show(true);msg.textContent=tr(['圖資已載入：','Loaded: ','読込済：'])+fc.features.length;}catch(e){show(false);msg.textContent=tr(['本站圖資未就緒或載入失敗，可重新勾選。','Snapshot unavailable or load failed; check again to retry.','データ未配備または読込失敗。再選択で再試行。']);}finally{cb.disabled=false;busy=false;}};
 // Click a visible feature; properties are rendered as text, never HTML.
 map.on('click',d.id,e=>{const p=e.features?.[0]?.properties||{};const keys=['ROADNUM','ROADNAME','HSNAME','MARKNAME1','MRTSYS','MRTCODE','NAME','name','ROADCLASS1','ROADCLASS2'];const el=document.createElement('div');const h=document.createElement('strong');h.textContent=d.names[li];el.append(h);for(const key of keys){const value=p[key]??p[key.toLowerCase()];if(value===undefined||value===null||value==='')continue;const line=document.createElement('div');line.textContent=key+': '+String(value).slice(0,200);el.append(line);}const a=document.createElement('a');a.href=link.href;a.textContent=link.textContent;el.append(a);new maplibregl.Popup().setLngLat(e.lngLat).setDOMContent(el).addTo(map);});
}
