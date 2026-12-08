// Click to load: first-party snapshot first, then official download; local import remains optional.
const hydroMeta={
 basin:{id:'BASIN',page:'https://data.gov.tw/dataset/9823'},
 river:{id:'RIVERPOLY',page:'https://data.gov.tw/dataset/25781'},
 tributary:{id:'RIVERLIN',page:'https://data.gov.tw/dataset/25780'}
};
function hydroDownload(m){return 'https://gic.wra.gov.tw/gis/gic/API/Google/DownLoad.aspx?fname='+m.id+'&filetype=SHP'}
function normalizeHydro(data,id){
 const types=id==='tributary'?['LineString','MultiLineString']:['Polygon','MultiPolygon'];
 const features=(Array.isArray(data)?data:[data]).flatMap(x=>x.type==='FeatureCollection'?x.features:x.type==='Feature'?[x]:[]).filter(x=>types.includes(x.geometry?.type));
 function valid(c){return Array.isArray(c)&&c.length>0&&(typeof c[0]==='number'?c.length>=2&&Number.isFinite(c[0])&&Number.isFinite(c[1])&&c[0]>=116&&c[0]<=124&&c[1]>=19&&c[1]<=28:c.every(valid));}
 if(!features.length||!features.every(x=>valid(x.geometry.coordinates)))throw Error('No valid Taiwan WGS84 geometry');
 return {type:'FeatureCollection',features};
}
const hydroCounts={river:13262,tributary:2015,basin:143};
async function loadHydroSnapshot(id){
 const url='data/hydro/'+id+'.geojson.gz';
 const r=await fetch(url,{signal:AbortSignal.timeout(120000)});
 if(!r.ok)throw Error('snapshot unavailable');
 // GitHub Pages serves .gz as a file; tolerate servers that decompress it.
 const bytes=await r.arrayBuffer(), view=new Uint8Array(bytes);
 let raw;
 if(view[0]===31&&view[1]===139){
 if(typeof DecompressionStream!=='function')throw Error('Gzip decoding is not supported');
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 raw=await new Response(stream).json();
 }else{raw=JSON.parse(new TextDecoder().decode(bytes));}
 const fc=normalizeHydro(raw,id);
 if(fc.features.length!==hydroCounts[id])throw Error('Snapshot feature count mismatch');
 return fc;
}
async function parseHydroZip(bytes){const mod=await import('https://cdn.jsdelivr.net/npm/shpjs@6.1.0/+esm');return mod.default(bytes)}
function mountHydroImport({map,d,div,cb,li,state}){
 const tr=a=>a[li],meta=hydroMeta[d.id];let loaded=false,busy=false;
 const msg=document.createElement('p');msg.className='layer-hint';msg.setAttribute('role','status');const idle=tr(['勾選後自動載入圖資','Check to load data automatically','選択すると自動読込']);msg.textContent=idle;div.append(msg);
 const advanced=document.createElement('details');advanced.className='hydro-advanced';const summary=document.createElement('summary');summary.textContent=tr(['來源與進階匯入','Sources and advanced import','出典・詳細インポート']);advanced.append(summary);div.append(advanced);
 const link=document.createElement('a');link.href=meta.page;link.textContent=tr(['水利署官方資料集','WRA official dataset','水利署公式データ']);advanced.append(link);
 const dl=document.createElement('a');dl.href=hydroDownload(meta);dl.className='hydro-download';dl.textContent=tr(['下載官方 SHP','Download official SHP','公式SHPを取得']);advanced.append(dl);
 const label=document.createElement('label');label.className='hydro-file';label.textContent=tr(['匯入 GeoJSON／KML／SHP ZIP','Import GeoJSON / KML / SHP ZIP','GeoJSON／KML／SHP ZIPを読込']);
 const input=document.createElement('input');input.type='file';input.accept='.geojson,.json,.kml,.zip';label.append(input);advanced.append(label);
 function visible(on){cb.checked=on;if(on)state.overlays.add(d.id);else state.overlays.delete(d.id);map.setLayoutProperty(d.id,'visibility',on?'visible':'none')}
 function install(data,source){const fc=normalizeHydro(data,d.id);map.getSource(d.id).setData(fc);loaded=true;visible(true);msg.textContent=source+' · '+fc.features.length;}
 function start(){busy=true;cb.disabled=true;input.disabled=true;clear.disabled=true;}
 function finish(){busy=false;cb.disabled=false;input.disabled=false;clear.disabled=false;}
 cb.onchange=async()=>{if(busy)return;if(!cb.checked){visible(false);return;}if(loaded){visible(true);return;}start();msg.textContent=tr(['正在取得圖資…','Loading data…','データ取得中…']);try{
 let data,source;
 try{data=await loadHydroSnapshot(d.id);source=tr(['水利署資料快照','WRA data snapshot','水利署データスナップショット']);}
 catch{const r=await fetch(hydroDownload(meta),{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('WRA HTTP '+r.status);const bytes=await r.arrayBuffer();if(bytes.byteLength>80*1024*1024)throw Error('80 MB limit');data=await parseHydroZip(bytes);source=tr(['水利署即時下載','WRA direct download','水利署直接取得']);}
 install(data,source);
 }catch(e){visible(false);msg.textContent=tr(['圖資暫時無法取得；可重新勾選重試。','Data unavailable; check again to retry.','取得できません。再選択して再試行。']);}finally{finish();}};
 input.onchange=async()=>{const file=input.files[0];if(!file||busy)return;start();try{if(file.size>80*1024*1024)throw Error('80 MB limit');let data;if(/\.zip$/i.test(file.name))data=await parseHydroZip(await file.arrayBuffer());else if(/\.kml$/i.test(file.name)){const xml=new DOMParser().parseFromString(await file.text(),'application/xml');if(xml.querySelector('parsererror'))throw Error('Invalid KML');const mod=await import('https://cdn.jsdelivr.net/npm/@tmcw/togeojson@6.0.1/+esm');data=mod.kml(xml);}else data=JSON.parse(await file.text());install(data,tr(['本機匯入（來源自行確認）：','Local import (unverified source): ','ローカル読込（出典未確認）：'])+file.name);}catch(e){msg.textContent=tr(['匯入失敗：','Import failed: ','読込失敗：'])+e.message;}finally{input.value='';finish();}};
 const clear=document.createElement('button');clear.type='button';clear.className='hydro-clear';clear.textContent=tr(['清除資料','Clear data','データ消去']);clear.onclick=()=>{if(busy)return;map.getSource(d.id).setData({type:'FeatureCollection',features:[]});loaded=false;visible(false);msg.textContent=idle;};advanced.append(clear);
}
