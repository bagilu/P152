// Derived slopes are scale-dependent estimates, not official slope classifications.
const slopeColors=[[0,[248,248,235]],[2,[214,231,174]],[5,[166,204,122]],[10,[242,209,112]],[20,[232,151,74]],[30,[196,84,48]],[45,[112,48,64]]];
const terrainBounds=[118.1036,20.72799,122.9312,26.60305];
function terrainRasterSource(id){
 if(id==='slope')return {type:'raster',tiles:['p152slope://{z}/{x}/{y}'],tileSize:256,minzoom:6,maxzoom:12,bounds:terrainBounds,attribution:'P152 slope estimate / MOI 20m / OsmHackTW Terrain-RGB'};
 return {type:'raster',tiles:['https://gis.ardswc.gov.tw/api/swcb/tiles/Taiwan_CSMap_20m/{z}/{x}/{y}.png'],scheme:'tms',tileSize:256,maxzoom:14,bounds:terrainBounds,attribution:'<a href="https://data.gov.tw/dataset/137360">農業部農村發展及水土保持署 CS 20m</a>'};
}
const slopeCache=new Map();
async function readDem(z,x,y,signal){
 const n=2**z;if(y<0||y>=n||x<0||x>=n)return null;
 const key=[z,x,y].join('/');
 if(slopeCache.has(key))return slopeCache.get(key);
 const response=await fetch('https://osmhacktw.github.io/terrain-rgb/tiles/'+key+'.png',{signal});
 if(!response.ok){if(response.status===404)return null;throw Error('DEM HTTP '+response.status);}
 const bmp=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
 try{
 if(bmp.width!==256||bmp.height!==256)throw Error('Unexpected DEM tile size');
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bmp,0,0);
 const rgba=ctx.getImageData(0,0,256,256).data, h=new Float32Array(65536);
 for(let i=0;i<h.length;i++){const j=i*4;h[i]=rgba[j+3]===255?-10000+(rgba[j]*65536+rgba[j+1]*256+rgba[j+2])*.1:NaN;}
 slopeCache.set(key,h);if(slopeCache.size>48)slopeCache.delete(slopeCache.keys().next().value);
 return h;
 }finally{bmp.close();}
}
function slopeDegree(w,e,n,s,spacing){return Math.atan(Math.hypot((e-w)/(2*spacing),(s-n)/(2*spacing)))*180/Math.PI;}
function registerSlopeProtocol(){
 maplibregl.addProtocol('p152slope',async(params,controller)=>{
 const m=/^p152slope:\/\/(\d+)\/(\d+)\/(\d+)$/.exec(params.url);if(!m)throw Error('Bad slope tile');
 const [z,x,y]=m.slice(1).map(Number),signal=controller.signal;
 const tiles=await Promise.all([[0,0],[-1,0],[1,0],[0,-1],[0,1]].map(([dx,dy])=>readDem(z,x+dx,y+dy,signal)));
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d'),img=ctx.createImageData(256,256);
 function h(px,py){
 let t=0;if(px<0){t=1;px+=256;}else if(px>=256){t=2;px-=256;}else if(py<0){t=3;py+=256;}else if(py>=256){t=4;py-=256;}
 return tiles[t]?.[py*256+px]??NaN;
 }
 if(tiles[0])for(let py=0;py<256;py++){
 const lat=Math.atan(Math.sinh(Math.PI*(1-2*(y+(py+.5)/256)/2**z)));
 const spacing=40075016.68557849*Math.cos(lat)/(256*2**z);
 for(let px=0;px<256;px++){
 const a=[h(px,py),h(px-1,py),h(px+1,py),h(px,py-1),h(px,py+1)];
 if(a.some(v=>!Number.isFinite(v)||v<=-10000)||a.every(v=>v===0))continue;
 const deg=slopeDegree(a[1],a[2],a[3],a[4],spacing);
 let c=slopeColors[0][1];for(const [threshold,color] of slopeColors)if(deg>=threshold)c=color;
 const j=(py*256+px)*4;img.data.set([...c,255],j);
 }}
 if(signal.aborted)throw new DOMException('Aborted','AbortError');
 ctx.putImageData(img,0,0);const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG encoding failed')),'image/png'));
 return {data:await blob.arrayBuffer()};
 });
}
function mountTerrainInfo({map,d,div,cb,li}){
 const tr=a=>a[li],p=document.createElement('p');p.className='layer-hint';
 if(d.id==='slope'){
 p.textContent=tr(['單位：度（°），以DEM中央差分估算；隨圖磚尺度改變，最高 z12 約35公尺取樣間距。非官方坡度分級；零高程平坦區可能透明。','Degrees; central differences from DEM. Scale-dependent; z12 sample spacing about 35 m in Taiwan. Not official slope classes; flat zero-elevation areas may be transparent.','単位：度。DEM中心差分による推定。縮尺依存、z12で約35m間隔。公式区分ではなく、標高0の平坦部は透明になる場合あり。']);
 const legend=document.createElement('div');legend.className='elevation-keys';slopeColors.forEach(([n,c],i)=>{const k=document.createElement('span'),sw=document.createElement('i');sw.style.background='rgb('+c.join(',')+')';k.append(sw,document.createTextNode(n+(i+1<slopeColors.length?'–'+slopeColors[i+1][0]:'+')+'°'));legend.append(k)});div.append(p,legend);
 }else{p.textContent=tr(['官方20m CS成果；TMS介接格式與實際圖磚仍待驗證。色彩同時反映曲率、坡度與高程，不等於單一坡度值。','Official 20m CS product; TMS path and live tiles still pending verification. Colors combine curvature, slope and elevation.','公式20m CS成果。TMS形式・実画像は検証待ち。色は曲率・傾斜・標高を複合表示。']);div.append(p);}
 const a=document.createElement('a');a.href=d.id==='slope'?'https://github.com/OsmHackTW/terrain-rgb':'https://data.gov.tw/dataset/137360';a.textContent=tr(['資料來源','Data source','出典']);div.append(a);
}
