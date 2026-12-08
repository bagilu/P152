const li=['zh-Hant','en','ja'].indexOf(language);
const status=document.querySelector('#status'), panel=document.querySelector('#layers');
const initial={center:[121.12,24.93],zoom:9.1,bearing:0,pitch:0};
const preset=lessonPresets[new URLSearchParams(location.search).get('lesson')]||defaultPreset;
const baseIds=layerCatalog.filter(d=>d.group==='base').map(d=>d.id);
const state={base:preset.base,overlays:new Set(preset.overlays)};
const blankNames=['空白底圖','Blank basemap','白地図'];
try{
const sources={},layers=[];
for(const d of layerCatalog){
 sources[d.id]={type:'raster',tiles:['https://wmts.nlsc.gov.tw/wmts/'+d.id+'/default/GoogleMapsCompatible/{z}/{y}/{x}'],tileSize:256,maxzoom:d.max,attribution:'© NLSC / 國土測繪中心'};
 layers.push({id:d.id,type:'raster',source:d.id,layout:{visibility:(d.group==='base'?state.base===d.id:state.overlays.has(d.id))?'visible':'none'},paint:{'raster-opacity':1}});
}
const map=new maplibregl.Map({container:'map',style:{version:8,sources,layers:[{id:'bg',type:'background',paint:{'background-color':'#f4f4ef'}},...layers]},...initial,minZoom:5,maxZoom:17});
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
 else{cb.onchange=()=>{if(cb.checked)state.overlays.add(d.id);else state.overlays.delete(d.id);map.setLayoutProperty(d.id,'visibility',cb.checked?'visible':'none')};
 const range=document.createElement('input');range.type='range';range.min=0;range.max=100;range.value=100;range.setAttribute('aria-label',d.names[li]+' '+t(18));range.oninput=()=>map.setPaintProperty(d.id,'raster-opacity',Number(range.value)/100);div.append(range);}
 field.append(div);
 }panel.append(details);
 }
 document.querySelector('#reset').onclick=()=>map.easeTo(initial);
});
}catch(e){status.textContent=t(29);}
