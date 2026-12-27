(()=>{
 const defaults=window.__RWS_VIDEO_BUNDLE__?.[3];
 const names={wedding:'Wedding',vehicle:'Vehicle',property:'Property',events:'Birthday',engagement:'Engagement'};
 const faq=[{"q": "How far in advance should we book our wedding dates?", "a": "Peak wedding season dates (October to March) typically fill 3 to 6 months in advance. Send us your date and we\u2019ll confirm availability with your booking request."}, {"q": "Do you travel outside Rajasthan for destination weddings?", "a": "Yes. While we are rooted in Rajasthan, our photography and cinematography crew travels across India and internationally for destination weddings, pre-wedding shoots, and multi-day family celebrations."}, {"q": "What is included across Classic, Signature, Premium, and Royal packages?", "a": "Our four transparent wedding tiers range from \u20b915,000 (Classic) and \u20b917,000 (Signature) to \u20b919,000 (Premium) and \u20b923,000 (Royal), scaling across candid & traditional coverage, edited photo collections, cinematic wedding films, and handcrafted albums. You can also customize add-ons in the Bespoke Estimate Builder."}, {"q": "How long does it take to receive edited photos, albums, and wedding films?", "a": "Selected preview highlights are shared shortly after your celebration, followed by your complete colour-graded gallery, handcrafted wedding album layout for approval, and final cinematic films within the timeline confirmed in your booking plan."}, {"q": "How does the Private Client Gallery and Album Photo Selection work?", "a": "Every couple receives a private, invitation-only gallery link to browse high-resolution moments, shortlist favourite frames for printing, and submit their final album selection directly to our studio editors."}, {"q": "Can we book Royal Wedding Studio for Vehicle Delivery, Property, or Birthday reels?", "a": "Yes \u2014 beyond weddings, we shoot cinematic short-form reels for luxury car and bike deliveries, new home or property handovers, engagements, and milestone birthdays."}];
 const reels={};
 for(const k of Object.keys(names)){
  const seed=k==='wedding'?[...(defaults?.weddingExamples||[]),...['DV6ACnZAPKf','DY4Av1YBRCd','DaIGIFuSQ-W','DG7ElC2yP32'].map((mediaId,i)=>({mediaId,title:'Wedding Reel '+(i+1)}))]:defaults?.freelanceExamples['freelance-'+k]||[];
  reels[k]=seed.map(({mediaId,title})=>({mediaId,title}));
 }
 const builtIns=new Set(Object.values(reels).flat().map(r=>r.mediaId));let data={faq,reels};
 const check=v=>Array.isArray(v?.faq)&&v.faq.every(f=>typeof f.q==='string'&&typeof f.a==='string')&&Object.keys(names).every(k=>Array.isArray(v.reels?.[k])&&v.reels[k].every(r=>/^[\w-]{5,30}$/.test(r.mediaId)&&typeof r.title==='string'));
 function apply(v){
  if(!check(v))return;
  if(Array.isArray(v?.reels?.wedding)){v={...v,reels:{...v.reels,wedding:v.reels.wedding.filter(r=>r?.mediaId!=='DeyuUF0Ky_x')}};}data=v;
  window.RWSFaqAdmin?.render(data.faq);
  const old=[...document.querySelectorAll('main details')];
  if(old.length&&/\/faq\//.test(location.pathname)){
    for(const f of data.faq){
      const d=document.createElement('details'),q=document.createElement('summary'),a=document.createElement('p');
      q.textContent=f.q;a.textContent=f.a;d.append(q,a);old[0].before(d);
    }
    old.forEach(d=>d.remove());
  }
  dispatchEvent(new Event('studio-catalog'));
 }
 window.StudioList={names,get:()=>structuredClone(data),apply,items(key,pub,seed){
   const list=data.reels[key].map(r=>({...r,provider:'instagram',id:'studio-'+r.mediaId,url:'https://www.instagram.com/reel/'+r.mediaId+'/'}));
   const seen=new Set(list.map(r=>r.mediaId));
   return list.concat(pub.filter(r=>!seen.has(r.mediaId)&&!builtIns.has(r.mediaId)&&r.mediaId!=='DUNlHCAAKYM'&&r.mediaId!=='DeyuUF0Ky_x'&&!seed.some(s=>s.mediaId===r.mediaId)));
 }};
 document.addEventListener('DOMContentLoaded',async()=>{
   if(location.protocol==='file:')return;
   try{
    const res=await fetch('https://firestore.googleapis.com/v1/projects/wedding-studio-portal/databases/(default)/documents/siteSettings/siteContent?mask.fieldPaths=films.editorial25');
    if(res.ok){const raw=(await res.json()).fields?.films?.mapValue?.fields?.editorial25?.stringValue;if(raw)apply(JSON.parse(raw))}
   }catch{}
 });
})();
