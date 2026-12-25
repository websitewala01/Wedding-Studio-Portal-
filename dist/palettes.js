(()=>{
 const themes=[
   ['royal','Royal Romance','#ebe1d3','#521b2b','#302522','#c5a46d'],
   ['botanical','Botanical Elegance','#c8ceba','#394536','#292d27','#b69a68'],
   ['heritage','Old Money','#e9ded0','#896b59','#352723','#ba9b72'],
   ['blush','Blush Romance','#f3e5df','#652c3c','#392a28','#c99c9a'],
   ['palace','Midnight Palace','#e6e5df','#172738','#202327','#c4a263']
 ];
 const storage='royal-flow.palette.v2',root=document.documentElement;
 const rgb=hex=>hex.slice(1).match(/../g).map(s=>parseInt(s,16)).join(' ');
 function read(){try{return localStorage.getItem(storage)}catch{return null}}
 function apply(doc,key){
   const el=doc.documentElement;
   const [id,name,surface,accent,ink,metal]=themes.find(t=>t[0]===key)||themes[0];
   el.dataset.palette=id;
   for(const [prop,value] of Object.entries({sandstone:surface,wine:accent,ink,metal,
     'rgb-champagne':rgb(id==='heritage'?ink:accent),'rgb-porcelain':rgb(ink),
     'rgb-carbon':rgb(surface),'rgb-bronze':rgb(ink),'rgb-graphite':rgb(surface)}))
      el.style.setProperty('--'+prop,value);
   return name;
 }
 apply(document,read());
 addEventListener('DOMContentLoaded',()=>{
   const $=id=>document.getElementById(id),panel=$('palette-panel');
   if(!panel)return;
   const hero=$('wedding-hero'),menu=$('mobile-drawer'),toggle=$('theme-toggle');
   function syncHero(){if(hero&&hero.contentDocument)apply(hero.contentDocument,root.dataset.palette)}
   if(hero)hero.addEventListener('load',syncHero);
   function select(id,save){
     const name=apply(document,id);
     syncHero();
     $('theme-name').textContent=name;
     $('palette-open').title='Colour themes · '+name;
     for(const b of $('palette-options').children)b.setAttribute('aria-pressed',String(b.dataset.key===id));
     if(save){
       try{localStorage.setItem(storage,id);$('palette-state').textContent='Saved on this device.'}
       catch{$('palette-state').textContent='Applied for this visit.'}
     }
   }
   for(const [id,name,...colours] of themes){
     const b=document.createElement('button');
     b.type='button'; b.dataset.key=id;
     const swatches=document.createElement('span');
     swatches.setAttribute('aria-hidden','true');
     for(const colour of ['#fdfff3',...colours]){
       const dot=document.createElement('i');dot.style.background=colour;swatches.append(dot);
     }
     b.append(swatches,document.createTextNode(name));
     b.onclick=()=>select(id,true);
     $('palette-options').append(b);
   }
   select(root.dataset.palette,false);
   function open(){
     if(menu.open)menu.close();
     panel.showModal();
     panel.querySelector('[aria-pressed=true]').focus({preventScroll:true});
   }
   toggle.onclick=$('palette-open').onclick=open;
   $('palette-close').onclick=$('palette-done').onclick=()=>panel.close();
   panel.addEventListener('click',e=>{
     const r=panel.getBoundingClientRect();
     if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close();
   });
   panel.onclose=()=>$('palette-open').focus({preventScroll:true});
 });
})();
