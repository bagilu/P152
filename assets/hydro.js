// Local import: no upload, no persistent storage, no invented geometry.
const hydroMeta={river:{page:'https://data.gov.tw/dataset/25781'},basin:{page:'https://data.gov.tw/dataset/9823',download:'https://gic.wra.gov.tw/gis/gic/API/Google/DownLoad.aspx?fname=BASIN&filetype=SHP'}};
function mountHydroImport({map,d,div,cb,li,state}){
 const tr=(a)=>a[li], meta=hydroMeta[d.id];
 cb.disabled=true;
 const msg=document.createElement('p');msg.className='layer-hint';msg.setAttribute('role','status');msg.textContent=tr(['尚無圖資，請先匯入','No data loaded; import first','データ未読込。先にインポートしてください']);
 const link=document.createElement('a');link.href=meta.page;link.textContent=tr(['水利署官方資料集','WRA official dataset','水利署公式データ']);div.append(msg,link);
 if(meta.download){const dl=document.createElement('a');dl.href=meta.download;dl.textContent=tr(['下載官方 SHP','Download official SHP','公式SHPを取得']);dl.className='hydro-download';div.append(dl);}
 const label=document.createElement('label');label.className='hydro-file';label.textContent=tr(['匯入 GeoJSON／KML／SHP ZIP','Import GeoJSON / KML / SHP ZIP','GeoJSON／KML／SHP ZIPを読込']);
 const input=document.createElement('input');input.type='file';input.accept='.geojson,.json,.kml,.zip';label.append(input);div.append(label);
 input.onchange=async()=>{const file=input.files[0];if(!file)return;input.disabled=true;try{
 if(file.size>50*1024*1024)throw Error('50 MB limit');
 let data;if(/\.zip$/i.test(file.name)){const mod=await import('https://cdn.jsdelivr.net/npm/shpjs@6.1.0/+esm');data=await mod.default(await file.arrayBuffer());}else if(/\.kml$/i.test(file.name)){const xml=new DOMParser().parseFromString(await file.text(),'application/xml');if(xml.querySelector('parsererror'))throw Error('Invalid KML');const mod=await import('https://cdn.jsdelivr.net/npm/@tmcw/togeojson@6.0.1/+esm');data=mod.kml(xml);}else{data=JSON.parse(await file.text());}
 const types=d.id==='basin'?['Polygon','MultiPolygon']:['LineString','MultiLineString'];
 const features=(Array.isArray(data)?data:[data]).flatMap(x=>x.type==='FeatureCollection'?x.features:x.type==='Feature'?[x]:[]).filter(x=>types.includes(x.geometry?.type));
 if(!features.length)throw Error('No matching geometry');
 function validCoords(c){return Array.isArray(c)&&c.length>0&&(typeof c[0]==='number'?c.length>=2&&Number.isFinite(c[0])&&Number.isFinite(c[1])&&Math.abs(c[0])<=180&&Math.abs(c[1])<=90:c.every(validCoords));}
 if(!features.every(x=>validCoords(x.geometry.coordinates)))throw Error('Invalid WGS84 coordinates');
 map.getSource(d.id).setData({type:'FeatureCollection',features});cb.disabled=false;cb.checked=true;state.overlays.add(d.id);map.setLayoutProperty(d.id,'visibility','visible');
 msg.textContent=tr(['本機匯入（來源由使用者確認）：','Local import (source supplied by user): ','ローカル読込（出典は利用者が確認）：'])+file.name+' · '+features.length;
 }catch(e){msg.textContent=tr(['匯入失敗：請確認格式、幾何類型與座標。','Import failed: check format, geometry and coordinates.','読込失敗：形式・形状・座標を確認してください。'])+' '+e.message;}finally{input.disabled=false;input.value='';}};
 const clear=document.createElement('button');clear.type='button';clear.className='hydro-clear';clear.textContent=tr(['清除匯入資料','Clear imported data','読込データを消去']);clear.onclick=()=>{map.getSource(d.id).setData({type:'FeatureCollection',features:[]});map.setLayoutProperty(d.id,'visibility','none');state.overlays.delete(d.id);cb.checked=false;cb.disabled=true;msg.textContent=tr(['尚無圖資，請先匯入','No data loaded; import first','データ未読込。先にインポートしてください']);};div.append(clear);
}
