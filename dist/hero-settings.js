window.heroSettings = (() => {
  const key = 'atelier.hero.preview.v1';
  const defaults = {
    center:'Wedding Stories',
    lines:{en:['Where Your Forever','Begins in Frames'],hi:['आपकी प्रेम कहानी','तस्वीरों में हमेशा के लिए'],mix:['Aapki prem kahani','Tasveeron mein hamesha ke liye']},
    photos:['','','','']
  };
  function read() {
    let saved;
    try { saved=JSON.parse(localStorage.getItem(key)); } catch {}
    const config=JSON.parse(JSON.stringify(defaults));
    if(typeof saved?.center==='string' && saved.center.trim()) config.center=saved.center;
    for(const lang of Object.keys(config.lines)) {
      config.lines[lang]=config.lines[lang].map((line,i)=>{
        const value=saved?.lines?.[lang]?.[i];
        return typeof value==='string' && value.trim() ? value : line;
      });
    }
    config.photos=config.photos.map((_,i)=>{
      const value=saved?.photos?.[i];
      return typeof value==='string' && value.startsWith('data:image/jpeg;base64,') ? value : '';
    });
    return config;
  }
  function save(config) {
    localStorage.setItem(key, JSON.stringify(config));
    if (window.studioFirebase?.heroSettings?.save) {
      Promise.resolve(window.studioFirebase.heroSettings.save(config)).catch(() => {});
    }
  }
  return {defaults,read,save};
})();
