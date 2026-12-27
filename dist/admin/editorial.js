export async function mount(root){
 if(root.dataset.ready)return;
 root.dataset.ready='1';
 root.innerHTML='<p>Loading studio content…</p>';
 try{
  const saved=await window.studioEditorial.read();
  if(saved)StudioList.apply(JSON.parse(saved));
 }catch{
   root.textContent='Could not load the studio settings. Reopen this tab to retry.';
   delete root.dataset.ready;return
 }
 const draft=StudioList.get();
 root.innerHTML=`<div style="display:grid;gap:16px;max-width:780px"><h2>Questions &amp; Clarity and reels</h2>
 <select aria-label="Content group"><option value="faq">Questions &amp; Clarity</option></select>
 <div class="entries"></div><button type="button" class="add">＋ Add entry</button>
 <button type="button" class="publish">Save changes to website</button><p role="status"></p>
 <h2>Invitation templates</h2><button type="button" class="settings">Studio settings on this browser</button></div>`;
 const one=s=>root.querySelector(s),menu=one('select'),entries=one('.entries'),status=one('[role=status]');
 for(const [key,label] of Object.entries(StudioList.names))menu.add(new Option(label+' reels',key));
 const rows=()=>menu.value==='faq'?draft.faq:draft.reels[menu.value];
 function display(){
  entries.replaceChildren();
  for(const [idx,row] of rows().entries()){
   const el=document.createElement('div');el.style='display:grid;gap:9px;border-bottom:1px solid #99887755;padding:16px 0';
   for(const key of menu.value==='faq'?['q','a']:['title','mediaId']){
    const field=document.createElement(key==='a'?'textarea':'input');
    field.placeholder={q:'Question',a:'Answer',title:'Title',mediaId:'Instagram reel URL'}[key];
    field.setAttribute('aria-label',field.placeholder);field.maxLength=key==='a'?2000:300;
    field.style='border:1px solid #99887777;border-radius:10px;padding:12px;color:#351520;background:white;width:100%';
    field.value=key==='mediaId'&&row[key]?'https://www.instagram.com/reel/'+row[key]+'/':row[key];
    field.oninput=()=>{row[key]=key==='mediaId'?field.value.trim().match(/^https:\/\/(?:www\.)?instagram\.com\/reels?\/([\w-]{5,30})(?:[/?#]|$)/i)?.[1]||'':field.value.trim();status.textContent='Unsaved changes'};
    el.append(field);
   }
   const del=document.createElement('button');del.type='button';del.textContent='Remove';
   del.onclick=()=>{rows().splice(idx,1);display();status.textContent='Removed from draft. Save to publish.'};el.append(del);entries.append(el);
  }
 }
 menu.onchange=display;display();
 one('.add').onclick=()=>{rows().push(menu.value==='faq'?{q:'',a:''}:{title:'',mediaId:''});display();entries.lastChild.firstChild.focus()};
 one('.publish').onclick=async e=>{
  if(draft.faq.some(f=>!f.q||!f.a)||Object.values(draft.reels).flat().some(r=>!r.title||!r.mediaId)){status.textContent='Complete all questions, answers, titles and Instagram reel URLs first.';return}
  const payload=structuredClone(draft);const btn=e.currentTarget;btn.disabled=true;status.textContent='Saving…';
  try{await window.studioEditorial.save(payload);StudioList.apply(payload);status.textContent='Published.'}catch{status.textContent='Save failed. Check your connection and admin permissions.'}finally{btn.disabled=false}
 };
 one('.settings').onclick=e=>{const f=document.createElement('iframe');f.title='Invitation settings';f.style='width:100%;height:72vh';f.dataset.studioSettings='true';f.src='./invitation/?admin=1';e.currentTarget.replaceWith(f)};
}
