(() => {
 const body=document.body,sidebar=document.querySelector('#layer-sidebar'),scroll=sidebar.querySelector('.sidebar-scroll'),toggle=document.querySelector('#layer-toggle'),close=document.querySelector('#layer-close');
 const mobile=matchMedia('(max-width:720px)');
 const labels={'zh-Hant':['展開圖層','收合圖層','圖層清單（可垂直捲動）'],'en':['Show layers','Hide layers','Layer list (scrollable)'],'ja':['レイヤーを開く','レイヤーを閉じる','レイヤー一覧（スクロール可）']}[language];
 toggle.setAttribute('aria-label',labels[0]);close.setAttribute('aria-label',labels[1]);close.title=labels[1];scroll.setAttribute('aria-label',labels[2]);scroll.setAttribute('role','region');
 let desktopOpen=true;
 function setOpen(open,focus=false){
   if(!mobile.matches)desktopOpen=open;
   body.classList.toggle('sidebar-hidden',!open);
   toggle.setAttribute('aria-expanded',String(open));
   if(focus)(open?close:toggle).focus();
   window.dispatchEvent(new Event('p152:workspace-resize'));
 }
 toggle.addEventListener('click',()=>setOpen(true,true));close.addEventListener('click',()=>setOpen(false,true));
 sidebar.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();setOpen(false,true)}});
 mobile.addEventListener('change',()=>setOpen(mobile.matches?false:desktopOpen));
 let timer;scroll.addEventListener('scroll',()=>{scroll.classList.add('is-scrolling');clearTimeout(timer);timer=setTimeout(()=>scroll.classList.remove('is-scrolling'),800)},{passive:true});
 setOpen(!mobile.matches);
})();