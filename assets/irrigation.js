// Qualitative irrigation teaching diagram, not a hydraulic simulation or mapped canal system.
function mountIrrigationModel(parent,li){
 const tr=a=>a[li],ns='http://www.w3.org/2000/svg',root=document.createElement('section');root.className='evolution-model';parent.append(root);
 const node=(tag,text,where=root)=>{const e=document.createElement(tag);e.textContent=text;where.append(e);return e};
 node('h3',tr(['埤塘與灌溉調配概念模型','Conceptual pond irrigation network','ため池灌漑の概念モデル']));
 let linked=false,wet=true;
 const controls=node('div','');controls.className='irrigation-controls';
 function toggle(label,change){const b=node('button',tr(label),controls);b.type='button';b.onclick=()=>{change();draw()};return b;}
 const modes=[toggle(['分散埤塘','Isolated ponds','分散ため池'],()=>linked=false),toggle(['連通水網','Connected network','連結水網'],()=>linked=true),toggle(['豐水情境','Wet conditions','豊水'],()=>wet=true),toggle(['枯水情境','Dry conditions','渇水'],()=>wet=false)];
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 320 190');svg.setAttribute('role','img');root.append(svg);
 const desc=node('p','');desc.setAttribute('role','status');
 const note=node('p',tr(['僅示意蓄水及調配機制。水位、流向與設施位置非實測；連通水網不保證無缺水。','Qualitative storage and coordination only. Levels, flows and facility locations are not measured; connections do not guarantee adequate supply.','貯水・調整の概念図。水位・流向・施設位置は実測ではなく、連結しても不足はあり得る。']));note.className='lesson-note';
 function el(tag,attrs,txt){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt)e.textContent=txt;svg.append(e);return e}
 function draw(){svg.replaceChildren();svg.setAttribute('aria-label',tr(['埤塘、水圳與農田的概念配置','Conceptual arrangement of ponds, canals and fields','ため池・水路・農地の概念配置']));el('rect',{width:320,height:190,rx:6,fill:'#f1f1e8'});
 for(let i=0;i<3;i++){const x=12+i*103,y=92+i*9;el('rect',{x,y,width:88,height:53,rx:3,fill:'#b7ce93',stroke:'#6c8755'});for(let j=1;j<4;j++)el('path',{d:'M'+(x+j*22)+' '+y+'v53',stroke:'#8fa76d'});el('text',{x:x+44,y:y+34,'text-anchor':'middle','font-size':11,fill:'#3e5834'},tr(['農田','Fields','農地']));}
 if(linked){el('path',{d:'M20 24H300 M56 24V60 M159 24V60 M262 24V60',stroke:'#3487b1','stroke-width':4,fill:'none','stroke-dasharray':wet?'':'6 4'});el('text',{x:160,y:17,'text-anchor':'middle','font-size':11,fill:'#225e7d'},tr(['水源與連絡水圳','Source and canals','水源・連絡水路']));}
 for(let i=0;i<3;i++){const x=56+i*103,y=61,level=wet?[1,.85,.9][i]:linked?[.48,.48,.48][i]:[.12,.5,.22][i];el('rect',{x:x-28,y:y-14,width:56,height:28,rx:8,fill:'#e4dcc4',stroke:'#597c84','stroke-width':1.5});el('rect',{x:x-25,y:y+11-22*level,width:50,height:22*level,rx:3,fill:'#5ca9ce'});el('path',{d:'M'+x+' 75V'+(90+i*9),stroke:'#3487b1','stroke-width':level>.25?3:1.5,'stroke-dasharray':level>.25?'':'3 4'});}
 if(wet)for(let i=0;i<9;i++){const x=30+i*33;el('path',{d:'M'+x+' 32l-4 8',stroke:'#5ca9ce','stroke-width':2})}
 el('text',{x:160,y:180,'text-anchor':'middle','font-size':10,fill:'#53654a'},tr(['概念配置・非實際灌區','Schematic, not an actual district','概念配置・実際の灌区ではない']));
 const texts=linked?(wet?['連通水路有助蓄水與調配。','Connections support storage and coordination.','連絡水路が貯水と調整を助ける。']:['枯水時可增加調配機會，但總供水仍有限。','Connections enable redistribution, but total supply remains limited.','渇水時に調整できるが総供給量には限界がある。']):(wet?['分散埤塘可各自蓄存雨水。','Isolated ponds store rain locally.','個別ため池は雨水を貯める。']:['缺乏連絡水路時，蓄水差異可能難以互相調濟。','Unequal storage may be difficult to redistribute.','連絡水路がないと貯水の偏りを調整しにくい。']);desc.textContent=tr(texts);
 modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(linked?1:0)||i===(wet?2:3))));
 }
 draw();
}
