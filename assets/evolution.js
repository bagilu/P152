// Self-contained, schematic model, not a paleogeographic reconstruction.
// Discrete frames rather than a physical simulation; no dates or surveyed coordinates.
function mountEvolutionModel(parent,li,initial){
 const tr=a=>a[li],ns='http://www.w3.org/2000/svg';
 const root=document.createElement('section');root.className='evolution-model';parent.append(root);
 const title=document.createElement('h3');title.textContent=tr(['地形演育概念模型','Conceptual terrain evolution','地形発達の概念モデル']);root.append(title);
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 320 210');svg.setAttribute('role','img');root.append(svg);
 const stages=[
 {title:['沖積扇堆積','Fan deposition','扇状地の堆積'],desc:['河流搬運砂礫，在山地出口外逐漸堆積。','Sediment accumulates beyond the mountain outlet.','山地出口の外側に土砂が堆積する。'],top:'M15 82 Q100 78 165 57 T305 38',surface:'M15 82 Q100 78 165 57 T305 38 L305 135 H15Z',river:'M15 82 Q100 78 165 57 T305 38'},
 {title:['河道遷移','Channel migration','流路移動'],desc:['活動河道移向其他位置，部分舊地表不再是活動河床。','Channels shift, leaving some former surfaces inactive.','流路が移動し、一部の旧地表が現河床ではなくなる。'],top:'M15 80 H98 L120 92 H180 L205 60 Q260 46 305 38',surface:'M15 80 H98 L120 92 H180 L205 60 Q260 46 305 38 V135 H15Z',river:'M120 92 H180'},
 {title:['侵蝕下切','River incision','河川の下刻'],desc:['河流侵蝕較低河床，舊地表可能留在兩側。','Incision lowers the active bed and may leave former surfaces.','下刻で現河床が低くなり、旧地表が残ることがある。'],top:'M15 80 H88 L112 105 H155 L178 79 H205 L226 57 Q270 45 305 38',surface:'M15 80 H88 L112 105 H155 L178 79 H205 L226 57 Q270 45 305 38 V135 H15Z',river:'M112 105 H155'},
 {title:['多階面地形','Multiple surfaces','複数の地形面'],desc:['不同時期的堆積與下切，及可能的構造作用，形成複雜地貌。','Deposition, incision and possible deformation shape complex terrain.','堆積・下刻・構造変形の可能性が複雑な地形を作る。'],top:'M15 88 H64 L82 109 H116 L136 89 H171 L188 70 H224 L241 52 H275 L291 38 H305',surface:'M15 88 H64 L82 109 H116 L136 89 H171 L188 70 H224 L241 52 H275 L291 38 H305 V135 H15Z',river:'M82 109 H116'}];
 const controls=document.createElement('div');controls.className='evolution-controls';root.append(controls);
 let index=Math.max(0,Math.min(3,initial));const label=document.createElement('p');label.className='evolution-stage';root.append(label);const description=document.createElement('p');root.append(description);
 const note=document.createElement('p');note.className='lesson-note';note.textContent=tr(['概念剖面，非實際位置、比例、年代或模擬結果。各作用可重疊並反覆發生。','Schematic section, not real positions, scales, dates or simulation results. Processes may overlap and recur.','概念断面。実際の位置・縮尺・年代・計算結果ではない。作用は重複・反復し得る。']);root.append(note);
 function el(tag,attrs,txt){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt)e.textContent=txt;svg.append(e);return e;}
 const buttons=stages.map((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String(i+1);b.setAttribute('aria-label',tr(s.title));b.onclick=()=>{index=i;draw()};controls.append(b);return b});
 const slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=3;slider.step=1;slider.setAttribute('aria-label',tr(['模型階段','Model stage','モデル段階']));slider.oninput=()=>{index=Number(slider.value);draw()};root.append(slider);
 function draw(){const s=stages[index];svg.replaceChildren();svg.setAttribute('aria-label',tr(s.title)+' — '+tr(s.desc));el('rect',{width:320,height:210,rx:6,fill:'#f3f3e9'});el('path',{d:s.surface,fill:'#d1b889',stroke:'#795f38','stroke-width':1.5});el('path',{d:s.top,fill:'none',stroke:'#6b774a','stroke-width':3});el('path',{d:s.river,fill:'none',stroke:'#3386b0','stroke-width':4});el('path',{d:'M15 138H305',stroke:'#b6a684','stroke-width':1});el('text',{x:16,y:153,fill:'#665434','font-size':11},tr(['砂礫堆積層（示意）','Sediment (schematic)','砂礫層（概念）']));el('text',{x:16,y:178,fill:'#3386b0','font-size':11},tr(['藍色：活動河床示意','Blue: active bed (schematic)','青：現河床（概念）']));label.textContent=(index+1)+'/4 · '+tr(s.title);description.textContent=tr(s.desc);slider.value=index;slider.setAttribute('aria-valuetext',tr(s.title));buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));}
 draw();
}
