const li=['zh-Hant','en','ja'].indexOf(language);
const status=document.querySelector('#status'), panel=document.querySelector('#layers');
const initial={center:[121.12,24.93],zoom:9.1,bearing:0,pitch:0};
const preset=lessonPresets[new URLSearchParams(location.search).get('lesson')]||defaultPreset;
const baseIds=layerCatalog.filter(d=>d.group==='base').map(d=>d.id);
const state={base:preset.base,overlays:new Set(preset.overlays)};
const blankNames=['空白底圖','Blank basemap','白地図'];
try{
const sources={},layers=[];
sources.dem=demSource;
registerSlopeProtocol();
for(const d of layerCatalog){
 if(d.kind==='landform'||d.kind==='route-shields'||d.kind==='interchange')continue;
 if(d.kind==='boundary'){
 sources[d.id]={type:'geojson',data:{type:'FeatureCollection',features:[]}};
 layers.push({id:d.id,type:'fill',source:d.id,layout:{visibility:'none'},paint:{'fill-color':['match',['get','unit'],'fugang','#ac805c','yangmei','#d6a76c','dalun','#e5c57c','zhongli','#a7c48b','taoyuan-surface','#80b9be','#b8a1ce'],'fill-opacity':d.opacity}});
 layers.push({id:d.id+'-outline',type:'line',source:d.id,layout:{visibility:'none'},paint:{'line-color':'#735d42','line-dasharray':[3,2],'line-width':2}});continue;
 }
 if(d.kind==='terrain-raster'){
 sources[d.id]=terrainRasterSource(d.id);
 layers.push({id:d.id,type:'raster',source:d.id,layout:{visibility:'none'},paint:{'raster-opacity':d.opacity,'raster-resampling':'nearest'}});
 continue;
 }
 if(d.kind==='transport'){
 sources[d.id]={type:'geojson',data:{type:'FeatureCollection',features:[]},attribution:'NLSC / 內政部國土測繪中心'};
 const road=['national','express','provincial'].includes(d.id);
 const w=d.id==='national'?1.6:d.id==='express'?1.3:0.9;
 if(road)layers.push({id:d.id+'-casing',type:'line',source:d.id,layout:{visibility:'none','line-join':'round','line-cap':'round'},paint:{'line-color':'#ffffff','line-opacity':d.opacity,'line-width':['interpolate',['linear'],['zoom'],6,w+1.5,12,w*2.5+2,17,w*4+2]}});
 layers.push({id:d.id,type:d.point?'circle':'line',source:d.id,layout:{visibility:'none',...(!d.point?{'line-join':'round','line-cap':'round'}:{})},paint:d.point?{'circle-color':d.color,'circle-opacity':d.opacity,'circle-radius':['interpolate',['linear'],['zoom'],7,2,14,5],'circle-stroke-color':'#ffffff','circle-stroke-width':1}:{'line-color':d.color,'line-opacity':d.opacity,'line-width':['interpolate',['linear'],['zoom'],6,w,12,w*2.5,17,w*4]}});
 continue;
 }
 if(d.kind==='hydro'){sources[d.id]={type:'geojson',data:{type:'FeatureCollection',features:[]},attribution:'WRA / 經濟部水利署 (official dataset or local import; see layer status)'};const isBasin=d.id==='basin';const isArea=d.id!=='tributary';layers.push({id:d.id,type:isArea?'fill':'line',source:d.id,layout:{visibility:'none'},paint:isArea?{'fill-color':isBasin?'#62b6b5':'#1679c2','fill-opacity':d.opacity,'fill-outline-color':isBasin?'#247c83':'#1679c2'}:{'line-color':'#1679c2','line-opacity':d.opacity,'line-width':['interpolate',['linear'],['zoom'],6,1,12,2.5,17,4]}});continue;}
 if(d.kind){
 const paint=d.kind==='color-relief'?{'color-relief-opacity':d.opacity,'color-relief-color':['interpolate',['linear'],['elevation'],...elevationStops.flat()]}:{'hillshade-exaggeration':d.opacity,'hillshade-illumination-direction':315,'hillshade-illumination-anchor':'map'};
 layers.push({id:d.id,type:d.kind,source:'dem',layout:{visibility:state.overlays.has(d.id)?'visible':'none'},paint});continue;
 }
 sources[d.id]={type:'raster',tiles:['https://wmts.nlsc.gov.tw/wmts/'+d.id+'/default/GoogleMapsCompatible/{z}/{y}/{x}'],tileSize:256,maxzoom:d.max,attribution:'© NLSC / 國土測繪中心'};
 layers.push({id:d.id,type:'raster',source:d.id,layout:{visibility:(d.group==='base'?state.base===d.id:state.overlays.has(d.id))?'visible':'none'},paint:{'raster-opacity':1}});
}
const map=new maplibregl.Map({container:'map',style:{version:8,sources,layers:[{id:'bg',type:'background',paint:{'background-color':'#f4f4ef'}},...layers]},...initial,minZoom:5,maxZoom:17});
// Resize the existing map, preserving camera and layer state.
const resizeMap=()=>requestAnimationFrame(()=>map.resize());
window.addEventListener('p152:workspace-resize',resizeMap);
if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(resizeMap);observer.observe(document.querySelector('#map'));}
map.addControl(new maplibregl.NavigationControl());map.addControl(new maplibregl.ScaleControl({unit:'metric'}));
map.on('error',()=>{status.textContent=t(29)});
map.on('load',()=>{
 function applyBase(id){state.base=id;for(const b of baseIds)map.setLayoutProperty(b,'visibility',b===id?'visible':'none');}
 for(const g of layerGroups){
 const details=document.createElement('details');details.className='layer-group';details.open=g.open;
 const summary=document.createElement('summary');summary.textContent=g.names[li];details.append(summary);
 const hint=document.createElement('p');hint.className='layer-hint';hint.textContent=g.help[li];details.append(hint);
 const field=document.createElement('fieldset');field.setAttribute('aria-label',g.names[li]);details.append(field);
 const entries=layerCatalog.filter(d=>d.group===g.id);
 if(g.id==='base')entries.unshift({id:'blank',names:blankNames});
 for(const d of entries){
 const div=document.createElement('div');div.className='layer';const label=document.createElement('label'),cb=document.createElement('input');
 cb.type=g.id==='base'?'radio':'checkbox';cb.name=g.id==='base'?'basemap':d.id;cb.value=d.id;cb.checked=g.id==='base'?state.base===d.id:state.overlays.has(d.id);
 label.append(cb,document.createTextNode(' '+d.names[li]));div.append(label);
 if(g.id==='base'){cb.onchange=()=>{if(cb.checked)applyBase(d.id)};}
 else if(d.kind==='interchange'){mountInterchanges({map,d,div,cb,li,state});}
 else if(d.kind==='route-shields'){mountNationalShields({map,d,div,cb,li,state});}
 else if(d.kind==='landform'){mountLandforms({map,d,div,cb,li,state});}
 else if(d.kind==='boundary'){mountBoundaries({map,d,div,cb,li,state});}
 else{cb.onchange=()=>{if(cb.checked)state.overlays.add(d.id);else state.overlays.delete(d.id);map.setLayoutProperty(d.id,'visibility',cb.checked?'visible':'none')};
 if(d.kind==='terrain-raster')mountTerrainInfo({map,d,div,cb,li});
 if(d.kind==='hydro'){mountHydroImport({map,d,div,cb,li,state});}
 if(d.kind==='transport'){mountTransport({map,d,div,cb,li,state});}
 const range=document.createElement('input');range.type='range';range.min=0;range.max=100;range.value=Math.round((d.opacity??1)*100);range.setAttribute('aria-label',d.names[li]+' '+(d.kind==='hillshade'?['陰影強度','Shading intensity','陰影の強さ'][li]:t(18)));range.oninput=()=>{map.setPaintProperty(d.id,d.kind==='hillshade'?'hillshade-exaggeration':d.kind==='color-relief'?'color-relief-opacity':d.kind==='hydro'?(d.id!=='tributary'?'fill-opacity':'line-opacity'):d.kind==='transport'?(d.point?'circle-opacity':'line-opacity'):'raster-opacity',Number(range.value)/100);if(map.getLayer(d.id+'-casing'))map.setPaintProperty(d.id+'-casing','line-opacity',Number(range.value)/100);};div.append(range);}
 field.append(div);
  }if(g.id==='physical'){
 const legend=document.createElement('div');legend.className='elevation-legend';
 const heading=document.createElement('strong');heading.textContent=['高程圖例（公尺）','Elevation legend (m)','標高凡例（m）'][li];legend.append(heading);
 const ramp=document.createElement('div');ramp.className='elevation-ramp';ramp.style.background='linear-gradient(to right,'+elevationStops.map(s=>s[1]).join(',')+')';legend.append(ramp);
 const keys=document.createElement('div');keys.className='elevation-keys';for(const [m,c] of elevationStops){const k=document.createElement('span');const sw=document.createElement('i');sw.style.background=c;k.append(sw,document.createTextNode(m+' m'));keys.append(k)}legend.append(keys);
 const note=document.createElement('p');note.className='layer-hint';note.textContent=['色彩代表高程，不代表地形類型；海面與零高程可能同色。陰影滑桿調整強度。圖磚最高 z12，原始資料年份待確認。','Colors represent elevation, not landform types. Sea and zero elevation may share colors. Hillshade slider adjusts intensity. Tiles max z12; DEM vintage unverified.','色は標高を表し、地形分類ではありません。海面と標高0mは同色の場合があります。陰影は強度調整。最大z12、原資料の年次は未確認。'][li];legend.append(note);
 const source=document.createElement('a');source.href='https://github.com/OsmHackTW/terrain-rgb';source.textContent='MOI 20m / OsmHackTW Terrain-RGB';legend.append(source);details.append(legend);
 }panel.append(details);
 }
 const profile=mountTerrainProfile({map,li,panel});
 document.querySelector('#reset').onclick=()=>map.easeTo(initial);
 const lessonId=new URLSearchParams(location.search).get('lesson');if(lessonId)mountLesson({map,li,panel,layerCatalog,lessonId,profile});
});
}catch(e){status.textContent=t(29);}
