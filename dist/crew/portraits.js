(async()=>{
 const base=document.currentScript&&document.currentScript.src?new URL('.',document.currentScript.src):null;
 const CREW_MAP={'1':'crew/1.webp','2':'crew/2.webp','3':'crew/3.webp','4':'crew/4.webp','5':'crew/5.webp','6':'crew/6.webp'};
 const file=i=>base?new URL(i+'.webp',base).href:(CREW_MAP[String(i)]||('crew/'+i+'.webp'));
 let shared={};
 function refresh(){
 const local=window.RWSSiteCMS?.load()?.aboutFooter||{};
 let samples=false;
 document.querySelectorAll('[data-person]').forEach(card=>{
  const i=card.dataset.person, image=card.querySelector('img');
  const url=local['photo'+i]||shared['photo'+i]||'';
  const name=local['name'+i]||shared['name'+i]||'';
  const valid=/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(url);
  samples ||= !valid;
  image.onerror=()=>{image.onerror=null;image.src=file(i)};
  image.src=valid?url:file(i);
  const title=card.querySelector('h3'),label=card.querySelector('small');
  title.textContent=name||card.dataset.role;
  label.textContent=name?card.dataset.role:'Crew / 0'+i;
  image.alt=valid?(name||card.dataset.role):'Illustrative portrait';
 });
 document.querySelectorAll('[data-samples]').forEach(el=>el.hidden=!samples);
 }
 if(!location.pathname.includes("/about/") && document.querySelector("#about-page.hidden"))return;
 refresh();
 window.addEventListener('storage',refresh);
 try{const r=await fetch(new URL('team.json',base));if(r.ok){shared=await r.json();refresh()}}catch{}
})();
