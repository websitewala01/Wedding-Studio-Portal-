(() => {
  const copy = window.studioCopy;
  const picker = document.getElementById('studio-language');
  const codes = { en:'en', hi:'hi', mix:'hi-Latn' };
  const cache = new WeakMap();
  const fields = ['aria-label','placeholder','title','alt'];
  const skip = 'script,style,svg,textarea,input[type=password],[data-ui-language],#studio-brand-name,[data-studio-brand],#cms-bookings-list strong';
  let locale = 'en';
  try { const last=localStorage.getItem('studio-language'); if(Object.hasOwn(codes,last))locale=last; } catch {}
  function phrase(key) {
    if(locale==='en')return key;
    const hi=locale==='hi', found=copy[key];
    if(found)return found[hi?0:1];
    const patterns=[
      [/^(\d+) Curated Photos$/, n=>hi?n+' चुनी हुई तस्वीरें':n+' chuni hui photos'],
      [/^(\d+) Edited Album Photos$/,n=>hi?n+' संपादित एल्बम तस्वीरें':n+' edited album photos'],
      [/^Pages (\d+ – \d+)$/,n=>hi?'पन्ने '+n:'Panne '+n],
      [/^Wedding album page (\d+)$/,n=>hi?'एल्बम का पन्ना '+n:'Album ka panna '+n],
      [/^Crew Photo (\d+)$/,n=>hi?'टीम की तस्वीर '+n:'Team ki photo '+n],
      [/^(\d+) inquiries$/,n=>hi?n+' बुकिंग अनुरोध':n+' booking requests'],
      [/^(\d+) photos? selected in this demo\.$/,n=>hi?'डेमो में चुनी गई तस्वीरें: '+n:'Demo mein chuni gayi photos: '+n],
      [/^(Classic|Signature|Premium|Royal) Wedding — (₹[\d,]+)$/, (name,price)=>phrase(name)+(hi?' शादी पैकेज — ':' shaadi package — ')+price],
      [/^(Classic|Signature|Premium|Royal) — (₹[\d,]+) selected in booking form\.$/, (name,price)=>phrase(name)+' — '+price+(hi?' बुकिंग फ़ॉर्म में चुना गया।':' booking form mein chuna gaya.')],
      [/^Thank you (.+)! Your booking inquiry has been received\.$/, name=>hi?'धन्यवाद, '+name+'! आपका बुकिंग अनुरोध मिल गया है।':'Shukriya, '+name+'! Aapki booking request mil gayi hai.']
    ];
    for(const [pattern, render] of patterns){const m=key.match(pattern);if(m)return render(...m.slice(1))}
    return key;
  }
  function translate(node, field='text') {
    const isText=field==='text';
    const raw=isText?node.data:node.getAttribute(field);
    if(!raw||!raw.trim() || !isText || !node.parentElement?.closest('p, figcaption, small, [data-caption]'))return;
    const state=cache.get(node)||{};
    const prev=state[field];
    const source=prev&&raw===prev.out?prev.source:raw;
    const key=source.trim().replace(/\s+/g,' ');
    const local=phrase(key);
    const out=local===key?source:source.replace(source.trim(),local);
    state[field]={source,out};cache.set(node,state);
    if(raw===out)return;
    if(isText)node.data=out;else node.setAttribute(field,out);
  }
  function visit(node){
    if(node.nodeType===Node.TEXT_NODE){if(!node.parentElement?.closest(skip))translate(node);return}
    if(node.nodeType!==Node.ELEMENT_NODE||node.closest(skip))return;
    for(const f of fields)if(node.hasAttribute(f))translate(node,f);
    for(const child of node.childNodes)visit(child);
  }
  const observe={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:fields};
  const watcher=new MutationObserver(records=>{
    watcher.disconnect();
    for(const r of records){
      if(r.type==='childList'){for(const n of r.addedNodes)visit(n)}
      else if(r.type==='characterData')visit(r.target);
      else if(!r.target.closest(skip))translate(r.target,r.attributeName);
    }
    watcher.observe(document.body,observe);
  });
  const hero = document.getElementById('wedding-hero');
  function syncHero(){
    if(hero)hero.contentWindow?.postMessage({type:'wedding-hero:language',lang:locale},location.origin);
    window.dispatchEvent(new CustomEvent('style-b:language',{detail:{lang:locale}}));
  }
  if(hero)hero.addEventListener('load',syncHero);
  function setLanguage(code){
    locale=code;picker.value=code;document.documentElement.lang=codes[code];
    syncHero();
    picker.setAttribute('aria-label',phrase('Language'));
    document.title=code==='hi'?'Royal Wedding Studio — शादी की तस्वीरें और फ़िल्में':code==='mix'?'Royal Wedding Studio — Shaadi ki photos aur films':'Royal Wedding Studio — Wedding Photography & Films';
    watcher.disconnect();visit(document.body);watcher.observe(document.body,observe);
  }
  picker.addEventListener('change',()=>{
    try{localStorage.setItem('studio-language',picker.value)}catch{}
    setLanguage(picker.value);
  });
  setLanguage(locale);
})();
