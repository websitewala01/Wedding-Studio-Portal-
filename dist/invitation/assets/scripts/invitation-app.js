
// QR loaded from assets/scripts/qr.js
const _CFG = window.RWS_INVITATION_CONFIG || {};
const _ASSET_BASE = (_CFG.assetBase || './assets').replace(/\/+$/, '');

const PREMIUM_3D = [
  { folder: '01-botanical-sage-fountain', id: 'botanical-sage-fountain', name: 'Botanical Sage & Royal Fountain', cover: 'assets/opening-thumb.webp', paper: '#eef2ea', ink: '2f4a36', dark: false },
  { folder: '02-burgundy-velvet-swan', id: 'burgundy-velvet-swan', name: 'Burgundy Velvet & Royal Swan', cover: 'assets/opening-thumb.webp', paper: '#4a0d1c', ink: 'f3d7a0', dark: true },
  { folder: '03-royal-lavender-jodhpur', id: 'royal-lavender-jodhpur', name: 'Royal Lavender & Jodhpur Peacock', cover: 'assets/opening-thumb.webp', paper: '#ede7f6', ink: '4a2e63', dark: false },
  { folder: '04-rajasthani-peacock-haveli', id: 'rajasthani-peacock-haveli', name: 'Royal Rajasthani Peacock Haveli', cover: 'assets/opening-thumb.webp', paper: '#5a0e1b', ink: 'f6d796', dark: true },
  { folder: '05-udaipur-potli', id: 'udaipur-potli-lake-pichola', name: 'Royal Udaipur Potli & Lake Pichola', cover: 'assets/opening-thumb.webp', paper: '#631322', ink: 'f7dcb0', dark: true },
  { folder: '06-ruby-ribbon-udaipur', id: 'ruby-ribbon-udaipur', name: 'Royal Ruby Ribbon & Udaipur Parrots', cover: 'assets/opening-thumb.webp', paper: '#6e0f26', ink: 'f5dfba', dark: true },
  { folder: '07-mint-floral-udaipur-swing', id: 'mint-floral-udaipur-swing', name: 'Royal Mint Floral Doors & Udaipur Swing', cover: 'assets/opening-thumb.webp', paper: '#eaf4ef', ink: '1e5446', dark: false }
];
const isPremium3D = i => i >= 20 && i < 20 + PREMIUM_3D.length;
const premiumMeta = i => PREMIUM_3D[i - 20] || null;
const premiumEntryUrl = i => `./templates/${PREMIUM_3D[i - 20].folder}/index.html`;

const art = [...Array.from({length: 20}, (_, i) => `${_ASSET_BASE}/templates/${i}.webp`), ...PREMIUM_3D.map(p => `./templates/${p.folder}/${p.cover}`)];
const thumbs = [...Array.from({length: 20}, (_, i) => `${_ASSET_BASE}/thumbs/${i}.webp`), ...PREMIUM_3D.map(p => `./templates/${p.folder}/${p.cover}`)];
const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog')
const names=[...'Lake Palace|Pichwai Garden|Blush Gulab|Royal Sindoor|Chandni Mahal|Jodhpur Blues|Genda Phool|Jaipur Diaries|Lavender Bagh|Crimson Poppy|Olive Rings|Obsidian Gold|Shubh Vivah|Sakura Vows|Gardenia Sage|Rani Baraat|Rose Mandap|Thar Sunset|Fort Letters|Lotus Serenade'.split('|'), ...PREMIUM_3D.map(p=>p.name)]
const ids=[...'udaipur-maroon pichwai pink-gold-hindu royal-sindoor-hindu chandni blue-city genda jaipur lavender-rose-hindu crimson-poppy-hindu olive-rings-hindu obsidian-deco red-gold-hindu sakura-blossom-hindu sage-shield rani-vivah crimson-mandap thar editorial-gold lotus'.split(' '), ...PREMIUM_3D.map(p=>p.id)]
const categories=['All designs','Royal','Floral','Traditional','Minimal','Destination','Free Premium Templates'],cats='112115352241322335426666666',layouts=[...'tiles suite suite gala gala ledger festive tiles suite suite ledger gala tiles letter suite festive festive letter ledger letter'.split(' '), ...PREMIUM_3D.map(()=>'suite')]
const inks=[...'6e2830 f7d996 84364a f9d994 f8dfb2 203b67 8a300e 762436 533969 83182a 404b2b f5d59b 8c2314 793244 304625 560c2d ffe2a8 642815 5c3925 f7e0ad'.split(' '), ...PREMIUM_3D.map(p=>p.ink)]
const dark=i=>[1,3,4,11,16,19].includes(i)||(isPremium3D(i)&&premiumMeta(i).dark)
const [together,brides,grooms] = ['bee7','260f','2473'].map(k => Array.from({length: 10}, (_, i) => `${_ASSET_BASE}/photos/${k}-${i}.webp`))
const samplePhoto=together[0]
const split=x=>x.layout==='Two portraits'||(x.layout!=='One photo'&&x.i%2===1&&(x.photo==='sample'||x.left!==undefined||x.right!==undefined))
function covers(x){
 const j=x.i>>1
 if(!split(x))return [x.photo==='sample'?together[j]:x.photo]
 return (x.left==='sample'&&x.right==='sample')||(x.left===undefined&&x.right===undefined&&x.photo==='sample')?[brides[j],grooms[j]]:x.left===undefined&&x.right===undefined?[x.photo,'']:[x.left,x.right]
}
function setLayout(v){editing=true;s.layout=v;pane(4);update()}
function resetSide(k){for(let p of ['zoom','px','py'])delete s[p+k]}
function changePhoto(k,restore){
 editing=true;uploading[k]=-1
 if(k==='photo'){s.photo=restore?'sample':'';resetCrop()}
 else if(k==='both'){for(let side of ['left','right']){uploading[side]=-1;delete s[side];resetSide(side)}s.left=s.right='sample'}
 else {if(!k.startsWith('story')&&(s.left==='sample'||s.right==='sample'||(s.left===undefined&&s.right===undefined&&split(s)))){s.left=s.right=''}s[k]='';resetSide(k)}
 pane(4);update()
}

const demo={i:0,bride:'Prerna',groom:'Sumit',date:'2027-02-14',time:'19:30',venue:'Umaid Palace Gardens',city:'Jodhpur, Rajasthan',mantra:'॥ श्री गणेशाय नमः ॥',parents:'Together with our families',note:'We invite you to celebrate our wedding and bless the beginning of our life together.',dress:'Traditional Indian attire',phone:'',map:'',mono:'',photo:'sample',frame:'Automatic',opening:'doors',lang:'English',timer:true,petals:true,rsvp:true,promo:false,events:[['Haldi','13 Feb · 10:30 am','Sunlit Courtyard'],['Mehendi & Sangeet','13 Feb · 5:30 pm','Lotus Lawns'],['Baraat & Pheras','14 Feb · 7:30 pm','Palace Mandap'],['Shahi Bhoj','14 Feb · 9:00 pm','Darbar Lawn']]}
function read(k,v){try{return JSON.parse(localStorage.getItem('rws20'+k))??v}catch{return v}}
function save(k,v){try{localStorage.setItem('rws20'+k,JSON.stringify(v));return true}catch{msg('Browser storage unavailable or full. Export your invite.');return false}}
let cfg=read('cfg',{brand:_CFG.studioName||'Royal Wedding Studio',owner:'',phone:_CFG.whatsappNumber||'',tag:_CFG.brandTag||'Wedding films & photography · Jodhpur',social:_CFG.instagramHandle||'',offer:'',code:'',end:'',disabled:[],packages:_CFG.packages||[['Classic','₹15,000','Candid and traditional photography'],['Signature','₹18,500','Photography and highlight reel'],['Premium','₹21,000','Drone and cinematic film'],['Royal','₹23,000','Full coverage and album']]}),likes=read('likes',[]),drafts=read('drafts',[]),s=structuredClone(demo),previousDraft=read('current',null),editing=false,filter=0,query='',view='Templates',tab=0,tm
function msg(t){$('.notice').textContent=t;clearTimeout(tm);tm=setTimeout(()=>$('.notice').textContent='',3200)}
const e=v=>String(v??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';'),enabled=()=>names.map((_,i)=>i).filter(i=>!cfg.disabled.includes(i))
const icon=(d,fill='none')=>`<svg viewBox="0 0 24 24" stroke="currentColor" fill="${fill}" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="${d}"/></svg>`
const heart=i=>icon('M12 21 3 12C-3 5 6 0 12 6 18 0 27 5 21 12Z',likes.includes(i)?'currentColor':'none')
function header(){homeNav();$('header').innerHTML=`<button class="brand" onclick="go('Templates')"><svg viewBox="0 0 60 50" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M30 43Q8 32 30 4Q52 32 30 43ZM30 43Q7 42 9 14L21 21M30 43Q53 42 51 14L39 21M30 43Q11 48 2 26L12 29M30 43Q49 48 58 26L48 29M17 47Q30 42 43 47"/></svg><span>${e(cfg.brand.replace(/ Studio$/i,''))}<small>Studio</small></span></button><nav><button class="back-site" type="button" onclick="returnToWebsite()" aria-label="Back to main website">← Back to Website</button><button onclick="overview()">Overview</button>${['Templates','My invites','Saved'].map(x=>`<button class="${view===x?'on':''}" onclick="go('${x}')">${x}${x==='Saved'&&likes.length?' ('+likes.length+')':''}</button>`).join('')}</nav><div class="actions"><button class="btn primary" onclick="edit(s.i)">${icon('M12 5V19M5 12H19')} Create invite</button></div>`}
const fonts=Promise.allSettled(['C','I','P','D','H','Bold','Rom','Slant'].map(f=>document.fonts.load('30px '+f,f==='H'?'श्री':'A')))
const _fullImgCache = new Map(), _thumbImgCache = new Map();
function getTplImg(i, useThumb = false) {
  const cache = useThumb ? _thumbImgCache : _fullImgCache;
  if (cache.has(i)) return cache.get(i);
  const im = new Image();
  im.decoding = 'async';
  im.src = useThumb ? thumbs[i] : art[i];
  cache.set(i, im);
  return im;
}
const images = new Proxy([], { get(_, p) { const n = Number(p); return Number.isInteger(n) ? getTplImg(n, false) : undefined; } });
function date(x){return x.date?new Date(x.date+'T12:00').toLocaleDateString(x.lang==='हिंदी'?'hi-IN':'en-GB',{day:'numeric',month:'long',year:'numeric'}):''}
function hour(x){return x.time?new Date('2000-01-01T'+x.time).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):''}
function tr(x,a,b,c){return x.lang==='हिंदी'?b:x.lang==='Hinglish'?c:a}
const demoWA=_CFG.whatsappDemoLabel||'WhatsApp · +91 00000 12345 (Demo)'
function petalDefault(x){if(!x.petalPreference)x.petals=true;return x}
petalDefault(s)
const picture=async src=>{let im=new Image;im.src=src;await im.decode();return im}
function photoPanel(){
 const two=split(s),pics=covers(s),auto=s.layout||'By template'
 const slot=(key,label,src=s[key])=>`<div class="stack"><label class="addPhoto">${src?`<img src="${e(src)}" alt="">Replace`:'＋ Add'} ${label}<input type="file" accept="image/jpeg,image/png,image/webp" onchange="upload(this.files[0],'${key}')"></label>${src?`<button class="editlink" onclick="changePhoto('${key}',false)">Remove ${label}</button>`:''}</div>`
 const sliders=(suffix='')=>[['zoom','Zoom',100,250,100],['px','Horizontal position',0,100,50],['py','Vertical position',0,100,50]].map(([k,l,min,max,v])=>`<label>${l}<input type="range" min="${min}" max="${max}" value="${s[k+suffix]??v}" data-k="${k+suffix}"></label>`).join('')
 return `<h3>Couple photos</h3><label>Cover layout<select onchange="setLayout(this.value)">${['By template','One photo','Two portraits'].map(v=>`<option ${v===auto?'selected':''}>${v}</option>`).join('')}</select></label>
 <p class="fine">${two?'Add separate portraits for the left and right frames. Your first upload replaces both demo portraits.':'Your photo fits the selected frame automatically.'}</p>
 ${two?`<div class="pair">${slot('left','left portrait',pics[0])+slot('right','right portrait',pics[1])}</div><button class="editlink" onclick="changePhoto('both',true)">Restore demo portraits</button>`:slot('photo','cover photo',pics[0])+(s.photo!=='sample'?'<button class="btn" onclick="changePhoto(\'photo\',true)">Restore demo photo</button>':'')}
 ${pics.some(Boolean)?`<canvas id="cropPreview" aria-label="Cover preview"></canvas><label>Frame<select data-k="frame">${['Automatic','Arch','Circle','Landscape','Oval'].map(v=>`<option value="${v}" ${s.frame===v?'selected':''}>${v==='Automatic'?'Automatic · '+frames[s.i]:v}</option>`).join('')}</select></label>
 ${two?['left','right'].map((k,j)=>pics[j]?`<details><summary style="cursor:pointer;padding:10px">Adjust ${k} portrait</summary>${sliders(k)}</details>`:'').join(''):sliders()}<button class="editlink" onclick="resetCrop();resetSide('left');resetSide('right');pane(4);update()">Reset crop</button>`:''}
 <div class="block">Inside the invitation</div><div class="pair">${slot('story1','photo 1')+slot('story2','photo 2')}</div><p class="fine">Photos stay in this browser. JPEG, PNG or WebP up to 15 MB each.</p>`}
function resetCrop(){editing=true;Object.assign(s,{zoom:100,px:50,py:50,frame:'Automatic'})}
let uploading={}
async function upload(file,key){
if(!file)return
let id=uploading[key]=(uploading[key]||0)+1,owner=s
try{if(file.size>15*1024*1024||!/^image\/(png|jpeg|webp)$/i.test(file.type))throw Error()
let src=URL.createObjectURL(file),im
try{im=await picture(src)}finally{URL.revokeObjectURL(src)}
let c=document.createElement('canvas'),scale=Math.min(1,1280/Math.max(im.width,im.height))
c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale))
let g=c.getContext('2d');g.fillStyle='#fffaf0';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height)
if(owner!==s||view!=='Edit'||id!==uploading[key])return
if(key==='left'||key==='right'){
 if(s.left==='sample'||s.right==='sample'){s.left=s.right=''}else if(key==='right'&&s.left===undefined&&s.photo!=='sample'){s.left=s.photo}
 resetSide(key)
}
editing=true;s[key]=c.toDataURL('image/jpeg',.82);if(key==='photo')resetCrop()
if(tab===4)pane(4);update();$('.preview .reader').scrollTop=0
}catch{msg('Choose a JPEG, PNG or WebP photo under 15 MB.')}}
const frames=['Arch','Circle','Oval','Petal','Moon','Polaroid','Sun','Jharokha','Soft arch','Stamp','Rings','Deco','Temple','Cameo','Shield','Scallop','Canopy','Landscape','Postcard','Lotus',...PREMIUM_3D.map(()=>'Arch')]
function portrait(g,x,im,center,ink){
let i=x.i,shape=(!x.frame||x.frame==='Automatic')?frames[i]:x.frame
let w=['Landscape','Postcard','Canopy'].includes(shape)?322:['Oval','Cameo','Temple','Soft arch'].includes(shape)?203:230,h=shape==='Landscape'?178:209
if(['Circle','Moon','Sun','Rings','Scallop'].includes(shape))w=h=211
let l=-w/2,t=-h/2,m=Math.max(w/im.width,h/im.height)*(Math.min(250,Math.max(100,+x.zoom||100))*.01)
g.save();g.translate(300,center-72)
if(shape==='Polaroid')g.rotate(-.07)
if(shape==='Postcard')g.rotate(.04)
g.beginPath()
if(['Arch','Soft arch','Temple'].includes(shape))g.roundRect(l,t,w,h,[w/2,w/2,shape==='Soft arch'?42:4,shape==='Soft arch'?42:4])
else if(shape==='Deco'||shape==='Shield'){
let points=shape==='Shield'?[[0,t],[w/2,t+24],[w/2,h/2-28],[0,h/2],[l,h/2-28],[l,t+24]]:[[l+30,t],[-l-30,t],[-l,t+30],[-l,-t-30],[-l-30,-t],[l+30,-t],[l,-t-30],[l,t+30]]
points.forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b));g.closePath()
}else if(shape==='Jharokha'){g.moveTo(l,-t);g.lineTo(l,t+76);g.quadraticCurveTo(l,t+38,l+38,t+38);g.quadraticCurveTo(l+38,t,0,t);g.quadraticCurveTo(-l-38,t,-l-38,t+38);g.quadraticCurveTo(-l,t+38,-l,t+76);g.lineTo(-l,-t);g.closePath()}
else if(['Sun','Scallop','Lotus'].includes(shape)){let n=shape==='Sun'?28:shape==='Lotus'?8:16;for(let j=0;j<=360;j++){let a=j*Math.PI/180,r=1-.055*(1+Math.cos(a*n));g.lineTo(r*w/2*Math.cos(a),r*h/2*Math.sin(a))}g.closePath()}
else if(['Circle','Oval','Moon','Cameo','Rings'].includes(shape))g.ellipse(0,0,w/2,h/2,0,0,Math.PI*2)
else g.roundRect(l,t,w,h,shape==='Petal'?[82,8,82,8]:shape==='Canopy'?[76,76,22,22]:6)
g.save();if(shape==='Stamp')g.setLineDash([6,6])
g.strokeStyle=ink;g.lineWidth=['Cameo','Rings','Stamp'].includes(shape)?13:7;g.stroke();g.strokeStyle=papers[i];g.lineWidth=shape==='Polaroid'?12:4;g.stroke();g.restore();g.clip()
g.drawImage(im,l+(w-im.width*m)*Math.min(100,Math.max(0,x.px??50))/100,t+(h-im.height*m)*Math.min(100,Math.max(0,x.py??50))/100,im.width*m,im.height*m);g.restore()}


async function draw(c,x,hd=false,print=false,thumb=false){
const i=x.i,useThumb=Boolean(thumb&&!hd&&!print),im=getTplImg(i,useThumb),token=c.token={};await Promise.all([fonts,im.decode()]);if(token!==c.token)return
c.width=hd?1080:print?1200:useThumb?420:720;c.height=hd?1920:print?1800:useThumb?630:1080;let g=c.getContext('2d');g.scale(c.width/600,(hd?1430:c.height)/900);g.drawImage(im,0,0,600,900)
let ink='#'+inks[i],accent=x.accent||(dark(i)?'#efc67f':ink),center=([358,395,437,424,394,373,393,365,410,422,418,433,416,417,385,390,400,360,390,400][i]??400)
if(hd){g.translate(300,center);g.scale(1430/1620,1);g.translate(-300,-center)}
function line(t,y,size,font='C',col=ink,w=402,dx=0,spacing=0){g.fillStyle=col;g.font=size+'px '+font+',H,serif';g.textAlign='center';g.textBaseline='middle';g.letterSpacing=spacing+'px';g.fillText(t,300+dx,center+y,w)}
const A=x.bride,B=x.groom,N=A+' & '+B,D=date(x),M=x.mono||(Array.from(A)[0]||'')+(Array.from(B)[0]||''),T=tr(x,'THE WEDDING OF','शुभ विवाह','SHUBH VIVAH'),day=x.date.slice(-2),month=x.date?new Date(x.date+'T12:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'}):''
const txt=(v,y,size=24,f='C',dx=0,w=400,col=ink,ls=0)=>line(v,y,size,f,col,w,dx,ls)
const cap=(v,y,dx=0,w=350)=>txt(v.toUpperCase(),y,19,'D',dx,w,accent,3)
function path(d,fill=false){let p=new Path2D(d);g.save();g.translate(300,center);g.lineWidth=1.7;g.strokeStyle=accent;g.fillStyle=accent;if(fill)g.fill(p);else g.stroke(p);g.restore()}
function ring(dx,y,r,ry=r){g.beginPath();g.ellipse(300+dx,center+y,r,ry,0,0,Math.PI*2);g.strokeStyle=accent;g.lineWidth=1.5;g.stroke()}
function rule(y,w=150){path('M-'+w+' '+y+'h'+2*w)}
function pair(y,f='C',size=74,dx=0){txt(A,y-62,size,f,-dx,365);txt('&',y,42,'I',0,80,accent);txt(B,y+56,size,f,dx,365)}
const pics=isPremium3D(i)?[]:covers(x),visible=pics.some(Boolean)
if(visible){
 const ims=await Promise.all(pics.map(v=>v?picture(v):null));if(token!==c.token)return
 const dual=ims.filter(Boolean).length===2
 ims.forEach((im,j)=>{
 if(!im)return
 let side=j?'right':'left',dir=j?1:-1
 let opts=split(x)&&pics.length===2?{...x,zoom:x['zoom'+side],px:x['px'+side],py:x['py'+side]}:x
 g.save()
 if(dual){
 let [dx,dy,tilt]=[[93,0,0],[88,14,0],[89,0,.09],[90,-12,0],[91,0,.055],[92,0,0],[88,15,0],[88,-14,.04],[93,0,0],[92,0,.06]][i>>1]
 let factor=Math.min(.79,154/(['Landscape','Postcard','Canopy'].includes(opts.frame==='Automatic'||!opts.frame?frames[i]:opts.frame)?322:230))
 g.translate(300+dir*dx,center-68+dir*dy);g.rotate(dir*tilt);g.scale(factor,factor);g.translate(-300,72-center)
 }
 portrait(g,opts,im,center,x.accent||ink);g.restore()
 })
 txt(N,71,55,['C','P','I','Rom','Slant'][i%5],0,386);cap(D,121)}else switch(i){
case 0:cap(x.mantra,-152);pair(-21,'C',86);rule(92,110);cap(D,119);break
case 1:ring(0,-18,173,186);ring(0,-18,166,178);txt(M,-77,107,'I',0,227);rule(-9,72);txt(N,28,40,'P',0,263);cap(D,83,0,224);break
case 2:txt('Together',-157,39,'I');pair(-30,'I',98,58);txt(D,107,33,'C');break
case 3:cap(x.mantra,-153);txt(A.toUpperCase(),-72,59,'C',0,400,ink,5);path('M-174 0H-45M45 0H174M0 -30L32 0L0 30L-32 0Z');txt('&',0,35,'I');txt(B.toUpperCase(),69,59,'C',0,400,ink,5);cap(D,131);break
case 4:for(let j=0;j<11;j++){let a=Math.PI*j/10;txt('✦',-59-119*Math.sin(a),j===5?31:15,'serif',162*Math.cos(a))}txt('Under the stars',-103,34,'I');txt(N,-21,70,'P');txt(day,61,80,'C');cap(month,116);break
case 5:txt(day,-96,146,'Rom',-113,167);path('M-10 -157V-44');cap(month,-109,98,160);txt(hour(x),-68,26,'D',95,160);rule(-12,194);txt(A,22,64,'C',-38,322);txt('& '+B,87,65,'I',33,318);break
case 6:cap('Haldi to Pheras',-135);txt(A,-68,73,'Rom',-42,320);txt('weds',-4,40,'I');txt(B,47,72,'Rom',42,320);rule(97,164);cap(D,121);break
case 7:path('M-178 131V-52Q-178 -113 -98 -115Q-35 -120 0 -182Q35 -120 98 -115Q178 -113 178 -52V131Z');cap(T,-86,0,244);txt(N,-12,62,'I',0,322);txt(D,51,31,'P');cap(hour(x),94);break
case 8:txt('Save',-115,96,'I',-58);txt('the',-46,35,'P',-127);txt('Date',-42,95,'I',58);rule(10);txt(N,54,50,'C');cap(D,114);break
case 9:path('M-195 -138H195V129H-195ZM-185 -128H185V119H-185Z');cap(T,-93);txt(N,-21,57,'Slant',0,338);rule(31,80);txt(D,73,34,'C');break
case 10:ring(-53,-95,62);ring(53,-95,62);txt(Array.from(A)[0]||'',-94,48,'I',-61,67);txt(Array.from(B)[0]||'',-94,48,'I',61,67);cap(T,-1);txt(N,50,49,'C',0,390,ink,2);cap(D,112);break
case 11:path('M-170 -104L0 -174L170 -104V102L0 170L-170 102ZM-153 -91L0 -155L153 -91V90L0 150L-153 90Z');txt(A.toUpperCase(),-68,50,'C',0,254,ink,4);txt('◆',-18,18,'serif');txt(B.toUpperCase(),25,50,'C',0,254,ink,4);cap(D,82,0,220);break
case 12:txt('ॐ',-153,46,'H');txt(x.mantra,-98,22,'H');txt(N,-27,62,'Rom');rule(28);txt(D,63,33,'C');cap(hour(x)+' IST',106);break
case 13:txt(A,-112,86,'I',-58,317);path('M-158 22L148 -64');txt('&',-59,36,'I',-18);txt(B,44,83,'I',54,323);cap(D,118);break
case 14:cap('Garden wedding',-121);txt(N,-43,51,'P');rule(4);txt(day,54,75,'C',-94,98);path('M-26 19V89');cap(month,50,76,156);txt(hour(x),81,20,'D',74);break
case 15:cap('Join the baraat',-144);txt(A.toUpperCase(),-77,72,'Bold',0,404);txt('×',-19,42,'C');txt(B.toUpperCase(),34,72,'Bold',0,404);cap(D,108);break
case 16:txt('Sacred vows',-133,51,'I');rule(-84,108);txt(N,-8,61,'C');rule(49,108);txt(D,93,32,'I');break
case 17:cap('A desert wedding',-136);txt(A,-65,82,'P',-62,308);txt('&',-5,39,'I',-145);txt(B,0,70,'I',60,258);rule(59,186);txt(D,97,27,'D',-38,299);break
case 18:txt('Wedding Post',-130,54,'Rom');rule(-85,192);rule(-79,192);txt('Dear friends and family,',-40,29,'I',-58,261);txt(N,18,54,'I',-27,332);txt('invite you to celebrate',66,26,'I',-68,244);txt(D,114,28,'C',65,241);break
case 19:for(let j=0;j<3;j++)ring(0,99+j*9,60+j*47,7+j*4);txt(M,-118,68,'I');cap(T,-51);txt(N,0,54,'P');cap(D,57);break
default:g.fillStyle='rgba(0,0,0,0.42)';g.fillRect(0,center-185,600,370);cap(x.mantra,-128,0,420);txt(N,-22,60,'I',0,460,'#fff8ec');rule(36,120);cap(D,78,0,420);break
}
if(hd){g.setTransform(1,0,0,1,0,0);g.fillStyle=papers[i];g.fillRect(0,1430,1080,70);g.fillStyle=ink;g.font='28px D,H';g.letterSpacing='0px';g.fillText([x.venue,x.city,hour(x)].filter(Boolean).join(' · '),540,1467,984)}
else if(visible||![1,11,18].includes(i))cap(x.city.split(',')[0],157)
if(hd)pngCredit(g,x)
}
function go(v){view=v;header();scrollTo(0,0);if(v==='My invites')return historyPage()
filter=0;query='';main.innerHTML=`<section class="hero"><div class="over">Designed in Jodhpur</div><h1>${v==='Saved'?'Saved <em>designs</em>':'Wedding <em>Invitations</em>'}</h1><p>Choose a design, add your details and share your invitation.</p></section><section class="wrap"><div class="tools"><div class="filters"></div><label class="search">${icon('M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6')}<input type="search" placeholder="Search templates" oninput="query=this.value;gallery()"></label></div><div class="grid"></div></section>`;gallery()}
function gallery(){
$('.filters').innerHTML=(subset?'<button class="on" onclick="subset=null;gallery()">Selection ×</button>':'')+categories.map((n,i)=>`<button class="${!subset&&filter===i?'on':''}" onclick="subset=null;filter=${i};gallery()">${n}</button>`).join('')
let list=enabled().filter(i=>(!subset||subset.includes(i))&&(view!=='Saved'||likes.includes(i))&&(!filter||+cats[i]===filter)&&(names[i]+' '+categories[cats[i]]).toLowerCase().includes(query.trim().toLowerCase()))
$('.grid').innerHTML=list.map(i=>`<article class="tile${isPremium3D(i)?' is-3d-premium':''}"><button class="frame" onclick="peek(${i})" aria-label="Preview ${names[i]}">${isPremium3D(i)?`<img class="prem3d-thumb" src="${e(thumbs[i])}" alt="${e(names[i])}" loading="lazy"><span class="prem3d-badge">3D Interactive</span>`:`<canvas id="c${i}" width="420" height="630"></canvas>`}</button><button class="icon" aria-label="Save ${names[i]}" aria-pressed="${likes.includes(i)}" onclick="like(${i})">${heart(i)}</button><div class="row spread"><h3>${names[i]}</h3><button class="editlink" onclick="edit(${i})">Customize</button></div></article>`).join('')||'<div class="empty">No designs here yet. <button class="editlink" onclick="go(\'Templates\')">Browse all designs</button></div>'
// Start all local thumbnail loads even in short preview frames.
for (const i of list) {
 if(isPremium3D(i)) continue;
 const cv=$('#c'+i);
 draw(cv,{...demo,i},false,false,true).catch(()=>{
   if(cv.isConnected)draw(cv,{...demo,i}).catch(()=>{cv.replaceWith(getTplImg(i,true).cloneNode())});
 });
}}
function like(i){let keep=subset;likes=likes.includes(i)?likes.filter(n=>n!==i):[...likes,i];save('likes',likes);header();subset=keep;gallery()}

function phone(v){let n=String(v||'').replace(/\D/g,'');return n.length===10?'91'+n:/^\d{11,15}$/.test(n)?n:''}
function url(v){try{let u=new URL(v);return (u.protocol==='https:'||(u.origin===location.origin&&u.protocol==='http:'))?u.href:''}catch{return ''}}
const papers=['#fff2df','#0d3324','#fdf1eb','#510718','#101e40','#e6eefb','#fff1ba','#ffe1d1','#f0ebfa','#fff7e8','#f6f2e6','#161315','#fff1d9','#fff1f1','#eef1de','#ffdae5','#460b15','#ffe6c5','#f5e3c6','#073a3a',...PREMIUM_3D.map(p=>p.paper)]
const packageData=[['Classic','₹15,000','1 Candid + 1 Traditional · 300+ Edited Photos · Online Gallery'],['Signature','₹18,500','Photo Team + Highlight Reel · Same-Day Teaser · 500+ Photos'],['Premium','₹21,000','Drone Aerials + Cinematic Film · 2 Reels · Raw Backup'],['Royal','₹23,000','Full Coverage · 40-Sheet Luxury Album · Drone + Teaser + Film']]
if(!cfg.edition){
if(cfg.packages[0][2]==='Candid and traditional photography')cfg.packages=packageData
cfg.tag='Luxury Wedding Films, Candid Photography & Royal Albums'
cfg.social=cfg.social||'@royalweddingstudio.jodhpur'
cfg.edition=3;cfg.web=cfg.web||'';cfg.region='Jodhpur, Rajasthan'
}
function credits(i){
const wa=phone(cfg.phone),web=url(cfg.web),ig=(cfg.social||'').replace(/^@/,'')
const code=cfg.offer&&(!cfg.end||Date.parse(cfg.end+'T23:59:59+05:30')>Date.now())?cfg.offer+' '+cfg.code:''
const link=n=>'https://wa.me/'+wa+'?text='+encodeURIComponent('Hello '+cfg.brand+', could you share availability and details for '+n+'?')
return `<aside class="credits" aria-label="Studio services"><div class="byline">Crafted by</div><h3>${e(cfg.brand)}</h3><p>${e(cfg.tag)}</p><div class="plans">${cfg.packages.map(([name,price,desc])=>`<div class="plan"><div class="planhead">${wa?`<a target="_blank" rel="noopener" href="${link(name+' wedding coverage')}">${e(name)}</a>`:e(name)}<b>${e(price)}</b></div><p>${e(desc)}</p></div>`).join('')}</div>
${web?`<a class="studioLink" href="${e(web)}" rel="noopener" target="_blank" rel="noopener noreferrer">Visit our wedding portfolio</a>`:''}
${wa?`<a href="tel:+${wa}">${e(cfg.owner)} +${wa}</a><a class="studioLink" href="${link('your wedding collections')}" target="_blank" rel="noopener">Ask about dates on WhatsApp</a>`:`<span class="studioLink">${demoWA}</span>`}
${/^[a-zA-Z0-9_.]+$/.test(ig)?`<a href="https://www.instagram.com/${ig}/" rel="noopener" target="_blank" rel="noopener noreferrer">@${ig}</a>`:e(cfg.social)}
<p>${e(cfg.region)}</p>${code?`<small>${e(code)}</small>`:''}</aside>`}
function reveal(root){
if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return
let io=new IntersectionObserver(entries=>entries.forEach(r=>{if(!r.isIntersecting)return;io.unobserve(r.target);r.target.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:540,easing:'ease-out'})}),{threshold:0.04})
root.querySelectorAll('.chapter,.event,.credits,.plan').forEach(n=>io.observe(n))}
function pngCredit(g,x){
g.setTransform(1,0,0,1,0,0);g.fillStyle=papers[x.i];g.fillRect(0,1496,1080,424);g.fillStyle='#'+inks[x.i];g.textAlign='center';g.textBaseline='middle';g.letterSpacing='0px'
function p(t,l,y,f,w){g.font=f+',H,serif';g.fillText(t,l,y,w)}
p('CRAFTED BY  ·  '+cfg.brand.toUpperCase(),540,1526,'26px D',970)
cfg.packages.forEach(([n,v,d],j)=>{let l=275+530*(j%2),y=1584+130*Math.floor(j/2);p(n+'  ·  '+v,l,y,'35px C',490);let a=d.split(' · ');p(a.shift(),l,y+37,'20px D',488);p(a.join(' · '),l,y+65,'20px D',488)})
p([cfg.social,phone(cfg.phone)?'WhatsApp +'+phone(cfg.phone):demoWA,cfg.web].filter(Boolean).join('   ·   '),540,1861,'24px D',965)
}

function book(x,cover){
let i=x.i,t=(...a)=>tr(x,...a),host=phone(x.phone),wa=phone(cfg.phone),map=url(x.map)||'https://maps.google.com/?q='+encodeURIComponent(x.venue+' '+x.city)
const parts={
blessing:`<section class="chapter blessing"><div>${e(x.mantra)}</div>${[x.story1,x.story2].filter(Boolean).map(src=>`<img class="memory" src="${e(src)}" alt="Couple photograph">`).join('')}<p>${e(x.parents)}</p><h2>${e(x.bride)} &amp; ${e(x.groom)}</h2><p class="note">${e(x.note)}</p></section>`,
dateblock:`<section class="chapter dateblock"><h3>${date(x)}<br>${hour(x)} IST</h3>${x.timer&&x.date&&x.time?`<div class="timer" data-until="${e(x.date+'T'+x.time+':00+05:30')}"></div>`:''}</section>`,
program:`<section class="chapter program">${x.events.length?`<h2>${t('Celebrations','शुभ कार्यक्रम','Shubh Karyakram')}</h2><div class="schedule">${x.events.map(([a,b,c])=>`<div class="event"><span>${e(b)}</span><div><strong>${e(a)}</strong>${e(c)}</div></div>`).join('')}</div>`:''}</section>`,
venue:`<section class="chapter venue"><h3>${e(x.venue)}</h3><p>${e(x.city)}</p>${x.dress?`<p>${t('Attire','परिधान','Paridhaan')} · ${e(x.dress)}</p>`:''}<div class="row"><a class="btn" target="_blank" rel="noopener" href="${e(map)}">${t('Directions','रास्ता देखें','Raasta dekhein')}</a>${host?`<a href="tel:+${host}" class="btn">${t('Call host','फ़ोन करें','Call karein')}</a>`:''}</div></section>`,
response:`<section class="chapter response">${x.rsvp&&host?`<form class="stack" data-host="${host}"><h2>${t('Kindly reply','आशीर्वाद भेजें','Ashirwad')}</h2><input required name="guest" placeholder="Your name" aria-label="Guest name"><select name="reply" aria-label="Attendance"><option>Joyfully attending</option><option>Unable to attend</option></select><textarea name="wish" placeholder="Your blessings" aria-label="Your blessings"></textarea><button class="btn">RSVP via WhatsApp</button></form>`:''}</section>`
}
const order=['0123','1023','0213','0132','1032','1302','2013','0312','1203','0231','1320','1230','0123','0213','0132','2103','1023','1302','0321','1032'][i]
const seq=[...order,'4'].map(n=>['blessing','dateblock','program','venue','response'][n]).filter(k=>(k!=='program'||x.events.length)&&(k!=='response'||(x.rsvp&&host)))
return `<article class="book k${i} ${layouts[i]}" style="--paper:${papers[i]};--ink:#${inks[i]};--gold:${x.accent||'#bd9459'}">${cover}${x.petals?Array.from({length:9},(_,j)=>`<i class="petal" style="left:${j*11}%;animation-delay:-${j*1.7}s"></i>`).join(''):''}
<div class="leaf">${seq.map(k=>parts[k]).join('')}</div>
<div class="signoff">${t('With love,','सप्रेम,','Pyaar ke saath,')}<strong>${e(x.bride)} &amp; ${e(x.groom)}</strong></div>${credits(i)}</article>`}
function tick(){document.querySelectorAll('[data-until]').forEach(el=>{let n=Math.floor((Date.parse(el.dataset.until)-Date.now())/1000);el.textContent=n>0?[Math.floor(n/86400)+'d',Math.floor(n/3600)%24+'h',Math.floor(n/60)%60+'m',n%60+'s'].join('  ·  '):''})}
function reply(ev){if(!ev.target.dataset.host)return;ev.preventDefault();let f=new FormData(ev.target);window.open('https://wa.me/'+ev.target.dataset.host+'?text='+encodeURIComponent(ev.target.closest('.book').querySelector('.signoff strong').textContent+' — '+[...f.values()].join(' · ')),'_blank','noopener')}
document.addEventListener('submit',reply);setInterval(tick,1000)
function veil(x){return x.opening==='none'?'':`<button class="veil ${x.opening}" onclick="unseal(this)"><b>${e(x.mono||((x.bride[0]||'')+'&'+(x.groom[0]||'')))}</b><span>${tr(x,'Open invitation','निमंत्रण खोलें','Nimantran kholen')}</span></button>`}
function unseal(b){b.classList.add('open');b.parentNode.querySelector('.book').inert=false;setTimeout(()=>b.remove(),matchMedia('(prefers-reduced-motion:reduce)').matches?0:970)}

function sync3DFrame(frame, x){
  if(!frame || !frame.contentWindow) return;
  try{
    frame.contentWindow.postMessage({ type:'rws:update-invite', state:{ ...x, _studioCfg: cfg } }, location.origin === 'null' ? '*' : location.origin);
  }catch(_){}
}
window.addEventListener('message', ev => {
  if(ev.data && ev.data.type === 'rws:template-ready'){
    document.querySelectorAll('iframe.prem3d-frame').forEach(fr => sync3DFrame(fr, s));
  }
});
function render(el,x,open=false){
  if(isPremium3D(x.i)){
    const existing = el.querySelector('iframe.prem3d-frame');
    const wantIdx = String(x.i);
    if(existing && existing.dataset.tplIndex === wantIdx && !open){
      sync3DFrame(existing, x);
      return;
    }
    el.innerHTML = '';
    const fr = document.createElement('iframe');
    fr.className = 'prem3d-frame';
    fr.dataset.tplIndex = wantIdx;
    fr.title = names[x.i] + ' 3D Interactive Invitation';
    fr.setAttribute('allow', 'autoplay; fullscreen');
    if (window.__RWS_PREMIUM_SRCDOC__ && window.__RWS_PREMIUM_SRCDOC__[x.i]) {
      fr.srcdoc = window.__RWS_PREMIUM_SRCDOC__[x.i];
    } else {
      fr.src = premiumEntryUrl(x.i);
    }
    fr.onload = () => sync3DFrame(fr, x);
    el.appendChild(fr);
    return;
  }
  el.innerHTML=book(x,'<canvas style="aspect-ratio:2/3"></canvas>')+(open?veil(x):'');el.querySelector('.book').inert=!!el.querySelector('.veil');draw(el.querySelector('canvas'),x);tick();if(open)el.scrollTop=0;reveal(el)
}

function choose(i){return {...s,...(i===s.i?{}:{frame:'Automatic',zoom:100,px:50,py:50}),i,accent:i===s.i?s.accent:'',opening:i===s.i?s.opening:['doors','envelope','scroll'][i%3]}}
function peek(i,live=false){
modal.innerHTML=`<div class="row spread"><h3>${names[i]}</h3><button class="icon" aria-label="Close" onclick="modal.close()">✕</button></div><div class="reader" style="max-height:68svh"></div><button class="btn primary" style="width:100%" onclick="modal.close();${live?'':'edit('+i+')'}">${live?'Back to editor':'Use this design'}</button>`;modal.showModal();render(modal.querySelector('.reader'),choose(i),live)}
modal.onclose=()=>modal.innerHTML=''
function field(k,l,v,type='text',key='data-k'){return `<label>${l}${type==='area'?`<textarea rows="3" ${key}="${k}">${e(v)}</textarea>`:`<input type="${type}" ${key}="${k}" value="${e(v)}">`}</label>`}
const f=(k,l,t)=>field(k,l,s[k],t)
function select(k,label,list,val=s[k]){return `<label>${label}<select data-k="${k}">${list.map(([v,n])=>`<option value="${v}" ${val==v?'selected':''}>${n}</option>`).join('')}</select></label>`}
function edit(i,t=0){s=choose(enabled().includes(i)?i:enabled()[0]);view='Edit';header();scrollTo(0,0);main.innerHTML=`<section class="wrap editor"><section class="panel"><div class="row spread"><h2>Customize</h2><button class="btn" onclick="peek(s.i,true)">Guest preview</button></div><div class="tabs"></div><div id="form" class="stack"></div><div class="row block" style="margin-top:18px"><button class="btn" onclick="snapshot()">Save &amp; create link</button><button class="btn primary" onclick="pane(3)">Share & export</button></div></section><section class="preview"><div class="row"><h3 id="title"></h3><button class="btn" onclick="update(true)">Replay opening</button><button class="btn" onclick="jumpStudio()">Studio credits</button></div><div class="reader"></div></section></section>`;pane(t);update()}
function update(open=false){if(editing)save('working5',s);$('#title').textContent=names[s.i];render(main.querySelector('.reader'),s,open)}
function jumpStudio(){let el=main.querySelector('.reader');let fr=el.querySelector('iframe.prem3d-frame');if(fr&&fr.contentWindow){fr.contentWindow.postMessage({type:'rws:jump-studio'}, location.origin === 'null' ? '*' : location.origin);return}if(el.querySelector('.veil'))update();el.querySelector('.credits')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
function pane(n){for(let id of ['#openPdf','#openPng']){let a=$(id);if(a?.href)URL.revokeObjectURL(a.href)}tab=n;$('.tabs').innerHTML=['Details','Photos','Design','Events','Share'].map((v,k)=>{let j=[0,4,1,2,3][k];return `<button class="${n===j?'on':''}" onclick="pane(${j})">${v}</button>`}).join('')
let form=$('#form')
if(n===4){form.innerHTML=photoPanel();if($('#cropPreview'))draw($('#cropPreview'),s)}
if(!n)form.innerHTML=`<button class="btn addPhoto" onclick="pane(4)">${(s.left&&s.left!=='sample'||s.right&&s.right!=='sample'||s.photo&&s.photo!=='sample')?'Edit couple photos':'＋ Add couple photos'}</button><div class="pair">${f('bride','Bride')+f('groom','Groom')+f('date','Wedding date','date')+f('time','Muhurat (IST)','time')}</div>${f('venue','Venue')+f('city','City')+f('mantra','Mantra')+f('parents','Family invitation')+f('note','Message','area')+f('dress','Dress code')+f('phone','Host WhatsApp number for RSVP','tel')+f('map','Map link (HTTPS)')}`
if(n===1)form.innerHTML=select('i','Template',enabled().map(i=>[i,names[i]]))+select('opening','Opening',[['doors','Palace doors'],['envelope','Sealed envelope'],['scroll','Royal scroll'],['none','No opening']])+f('mono','Seal initials (auto if blank)')+select('lang','Invitation headings',['English','हिंदी','Hinglish'].map(v=>[v,v]))+field('accent','Ornament colour',s.accent||'#'+inks[s.i],'color')+'<button class="btn" onclick="editing=true;s.accent=\'\';pane(1);update()">Restore colour</button>'+Object.entries({petals:'Falling petals',timer:'Countdown',rsvp:'WhatsApp RSVP (requires host number)'}).map(([k,l])=>`<label class="row spread">${l}<input type="checkbox" data-k="${k}" ${s[k]?'checked':''}></label>`).join('')
if(n===2)form.innerHTML=s.events.map((a,i)=>`<div class="stack block"><div class="row spread"><strong>Ceremony ${i+1}</strong><button onclick="editing=true;s.events.splice(${i},1);pane(2);update()">Remove</button></div>${a.map((v,j)=>field(i+','+j,['Name','Date and time','Location'][j],v,'text','data-ev')).join('')}</div>`).join('')+'<button class="btn" onclick="editing=true;s.events.push([\'Reception\',\'\',\'\']);pane(2);update()">Add ceremony</button>'
if(n===3){s.published=buildPublishedUrl(s);save('working5',s);setTimeout(()=>makeQR(),30);}if(n===3)form.innerHTML=`<button class="btn primary" onclick="download(this)">Download invitation PNG · 1080 × 1920</button><button class="btn" onclick="savePDF(this)">Download full invite PDF</button><a id="openPng" hidden class="editlink" target="_blank" rel="noopener">Open PNG to save</a><a id="openPdf" hidden class="editlink" target="_blank" rel="noopener">Open PDF to print or save</a><p class="fine">PNG includes your cover and studio packages. PDF includes all photos and ceremonies. On iPad, open the PDF and use Share to print or save to Files.</p>${s.rsvp&&!phone(s.phone)?'<p class="fine">RSVP is hidden. Enter a host number in Details to enable it.</p>':''}<label>Published invitation URL<input type="url" id="link" readonly value="${e(s.published||'')}" placeholder="https://…" oninput="s.published=this.value;editing=true;save('working5',s);makeQR()"></label><p class="fine">Anyone with the link can see the event details and RSVP number. Personal photos stay on this device. Use PDF to share them.</p><div id="qr"></div><button class="btn" onclick="copyLink()">Copy published link</button><button class="btn" onclick="whatsapp()">Share details via WhatsApp</button>`
if(n===3)makeQR();form.oninput=ev=>{let a=ev.target,k=a.dataset.k;if(k||a.dataset.ev)editing=true;if(a.dataset.ev){let [i,j]=a.dataset.ev.split(',');s.events[i][j]=a.value}else if(k==='i'){s=choose(+a.value);pane(1)}else if(k){if(k==='petals')s.petalPreference=true;s[k]=a.type==='checkbox'?a.checked:a.value}else return;update(k==='opening');if($('#cropPreview'))draw($('#cropPreview'),s)}}
function snapshot(){s.published=buildPublishedUrl(s);let a=[structuredClone(s),...drafts];if(save('drafts',a)){drafts=a;pane(3);msg('Saved · Your invitation link is ready')}}
function historyPage(){let working=read('working5',null);main.innerHTML=`<section class="wrap stack"><h2>My invites</h2><p class="fine">Your edits stay in this browser. Save &amp; create link before switching drafts.</p><div class="row"><button class="btn" onclick="editing=false;s=structuredClone(demo);edit(0)">Start from sample</button>${working&&!editing?`<button class="btn" onclick="s=read('working5',structuredClone(demo));editing=true;edit(s.i)">Resume last edit</button>`:''}${previousDraft?`<button class="btn" onclick="s=structuredClone(previousDraft);editing=false;edit(s.i)">Open earlier draft</button>`:''}</div><div class="grid">${[s,...drafts].map((x,j)=>`<article class="tile stack"><button class="frame" onclick="restore(${j})"><canvas id="d${j}"></canvas></button><h3>${e(x.bride)} &amp; ${e(x.groom)}</h3><div class="row spread"><button class="editlink" onclick="restore(${j})">${j?'Edit copy':'Continue draft'}</button>${j?`<button onclick="erase(${j-1})">Delete</button>`:''}</div></article>`).join('')}</div></section>`;[s,...drafts].forEach((x,j)=>draw($('#d'+j),x))}
function restore(j){if(j){editing=false;s=petalDefault(structuredClone(drafts[j-1]))}edit(s.i)}
function erase(i){if(confirm('Delete this saved copy?')){drafts.splice(i,1);save('drafts',drafts);historyPage()}}

function buildPublishedUrl(stateObj){
  try{
    const slim={parents:stateObj.parents,events:stateObj.events,dress:stateObj.dress,opening:stateObj.opening,lang:stateObj.lang,mono:stateObj.mono,timer:stateObj.timer,petals:stateObj.petals,accent:stateObj.accent,i:stateObj.i,bride:stateObj.bride,groom:stateObj.groom,date:stateObj.date,time:stateObj.time,venue:stateObj.venue,city:stateObj.city,mantra:stateObj.mantra,note:stateObj.note,phone:stateObj.phone,map:stateObj.map,rsvp:stateObj.rsvp};
    const json=JSON.stringify(slim);
    const bytes=new TextEncoder().encode(json);
    let bin='';bytes.forEach(b=>bin+=String.fromCharCode(b));
    const tok=btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const base=window.RWS_PUBLIC_ORIGIN+'/invitation/';
    return base+'#invite='+tok;
  }catch{return 'https://wedding-studio-portal.web.app/invitation/';}
}

function makeQR(){let u=url($('#link').value),out=$('#qr');out.innerHTML='';if(!u){out.textContent=$('#link').value?'Enter a valid HTTPS link.':'';return}try{let q=new QR(-1,1);q.addData(u);q.make();let n=q.getModuleCount(),d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+='M'+c+' '+r+'h1v1h-1Z';out.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 ${n+8} ${n+8}" shape-rendering="crispEdges"><rect x="-4" y="-4" width="100%" height="100%" fill="white"/><path d="${d}"/></svg><button class="btn" style="margin:auto" onclick="fileOut('invite-qr.svg',$('#qr svg').outerHTML,'image/svg+xml')">Save QR</button>`}catch{out.textContent='Use a shorter published URL.'}}
async function copyLink(){let u=url($('#link').value);if(!u)return msg('Add a published HTTPS link first');try{await navigator.clipboard.writeText(u);msg('Link copied')}catch{$('#link').select();msg('Select Copy on your device')}}
function whatsapp(){window.open('https://wa.me/?text='+encodeURIComponent([s.mantra,s.note,s.bride+' & '+s.groom,date(s)+' · '+hour(s)+' IST',s.venue+', '+s.city,url(s.map),url($('#link').value)].join('\n')),'_blank','noopener')}
function fileOut(name,body,type){let a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([body],{type}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function download(button){
if(button){button.disabled=true;button.textContent='Preparing PNG…'}
try{
let x=structuredClone(s),c=document.createElement('canvas')
await draw(c,x,true)
const png=await new Promise(resolve=>c.toBlob(resolve,'image/png'))
if(!png)throw Error()
let a=$('#openPng')
if(a&&(!button||button.isConnected)){if(a.href)URL.revokeObjectURL(a.href);a.href=URL.createObjectURL(png);a.hidden=false}
fileOut(ids[x.i]+'.png',png,'image/png')
}catch{msg('Unable to export PNG. Check your photo.')}
finally{if(button){button.disabled=false;button.textContent='Download invitation PNG · 1080 × 1920'}}}
function pdfBytes(pages){
let chunks=[],offsets=[0],length=0
function put(v){let b=typeof v==='string'?new TextEncoder().encode(v):v;length+=b.length;chunks.push(b)}
function obj(id,body,data){offsets[id]=length;put(id+' 0 obj\n'+body+'\n');if(data){put('stream\n');put(data);put('\nendstream\n')}put('endobj\n')}
put('%PDF-1.4\n')
obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>')
pages.forEach((jpg,j)=>{
let id=3+j*3,cmd='q 480 0 0 720 0 0 cm /Art Do Q'
obj(id,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 480 720] /Resources << /XObject << /Art ${id+1} 0 R >> >> /Contents ${id+2} 0 R >>`)
obj(id+1,`<< /Type /XObject /Subtype /Image /Width 1200 /Height 1800 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>`,jpg)
obj(id+2,'<< /Length '+cmd.length+' >>',cmd)
})
let start=length
put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
offsets.slice(1).forEach(n=>put(String(n).padStart(10,'0')+' 00000 n \n'))
put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n')
return new Blob(chunks,{type:'application/pdf'})}
async function makePDF(x){
let c=document.createElement('canvas'),g=c.getContext('2d'),pages=[],i=x.i,ink='#'+inks[i],bg=papers[i],y=0
function capture(){let raw=atob(c.toDataURL('image/jpeg',.925).split(',')[1]);pages.push(Uint8Array.from(raw,v=>v.charCodeAt(0)))}
let cover=document.createElement('canvas');await draw(cover,x,false,true);c.width=1200;c.height=1800;g.drawImage(cover,0,0,1200,1800);capture()
function fresh(){g.fillStyle=bg;g.fillRect(0,0,1200,1800);g.strokeStyle=ink;g.lineWidth=2;g.strokeRect(44,44,1112,1712);g.strokeRect(54,54,1092,1692);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';y=116}
function room(n){if(y+n>1690){capture();fresh()}}
function textLine(v,size=37,font='D',gap=22){
if(!v)return
let lines=[],l=''
g.font=size+'px '+font+',H,serif'
for(let part of String(v).split(/\s+/)){let t=l?l+' '+part:part;if(l&&g.measureText(t).width>945){lines.push(l);l=part}else l=t}
lines.push(l)
for(let str of lines){room(size*1.45);g.fillText(str,600,y+size*.7,950);y+=size*1.45}y+=gap}
function rule(){room(62);g.fillRect(440,y+20,320,2);y+=58}
fresh();textLine(x.mantra,39,'H');textLine(x.parents);textLine(x.bride+' & '+x.groom,78,'I');textLine(x.note,47,'C')
let pics=[x.story1,x.story2].filter(Boolean)
if(pics.length){room(445);for(let j=0;j<pics.length;j++){let im=await picture(pics[j]),sc=Math.min((pics.length===1?940:461)/im.width,400/im.height),w=im.width*sc,h=im.height*sc;g.drawImage(im,(pics.length===1?600:355+490*j)-w/2,y+(400-h)/2,w,h)}y+=440}
rule();textLine([date(x),hour(x)?hour(x)+' IST':''].filter(Boolean).join('  ·  '),48,'P');textLine(x.venue,55,'C',5);textLine(x.city);textLine(x.dress?'Attire · '+x.dress:'',34);if(x.rsvp&&phone(x.phone))textLine('RSVP · +'+phone(x.phone),35)
if(x.events.length){capture();fresh();textLine(tr(x,'Celebrations','शुभ कार्यक्रम','Shubh Karyakram'),76,'I')
for(let [a,b,d] of x.events){room(280);rule();textLine(a,53,'P',10);textLine(b,38,'D',10);textLine(d,39,'C',12)}}
room(200);rule();textLine('With love, '+x.bride+' & '+x.groom,50,'I');capture()
fresh();textLine('C R A F T E D   B Y',28);textLine(cfg.brand,65,'P');textLine(cfg.tag,39,'C')
for(let [a,b,d] of cfg.packages){room(255);rule();textLine(a+'   ·   '+b,52,'C',12);textLine(d,34,'D',15)}
rule();textLine(phone(cfg.phone)?'WhatsApp · +'+phone(cfg.phone):demoWA,36);textLine([cfg.owner,cfg.social,cfg.region].filter(Boolean).join('  ·  '),32);textLine(url(cfg.web),30);if(cfg.offer&&(!cfg.end||Date.parse(cfg.end+'T23:59:59+05:30')>Date.now()))textLine(cfg.offer+' '+cfg.code,30)
capture();return pdfBytes(pages)}
async function savePDF(b){b.disabled=true;b.textContent='Preparing PDF…'
try{let x=structuredClone(s),pdf=await makePDF(x),a=$('#openPdf')
if(!a||!b.isConnected)return
if(a.href)URL.revokeObjectURL(a.href)
a.href=URL.createObjectURL(pdf);a.hidden=false;fileOut(ids[x.i]+'-full.pdf',pdf,'application/pdf')}
catch{msg('Unable to create PDF. Check the photos and try again.')}
finally{b.disabled=false;b.textContent='Download full invite PDF'}}

function inDashboard(){try{return window.frameElement?.dataset.studioSettings==='true'}catch{return false}}
function settings(){if(!inDashboard())return;view='Settings';header();scrollTo(0,0);let a=structuredClone(cfg);main.innerHTML=`<section class="wrap settings stack"><h2>Studio settings</h2><p class="fine">Changes apply only in this browser. All invitations include these packages. Add your booking number and portfolio URL to enable contact links.</p>${Object.entries({brand:'Studio name',owner:'Contact person',phone:'Booking WhatsApp · replaces demo number',tag:'Tagline',social:'Instagram',web:'Portfolio URL (HTTPS)',region:'Studio location',offer:'Offer text',code:'Promo code',end:'Offer expires'}).map(([k,l])=>field(k,l,cfg[k],k==='end'?'date':'text')).join('')}<h3>Photography packages</h3>${a.packages.map((p,i)=>`<div class="stack block">${p.map((v,j)=>field(i+','+j,['Package','Price','Description'][j],v,'text','data-p')).join('')}</div>`).join('')}<h3>Visible templates</h3><div class="pair">${names.map((n,i)=>`<label class="row"><input type="checkbox" value="${i}" ${enabled().includes(i)?'checked':''}>${n}</label>`).join('')}</div><button class="btn primary" id="saveCfg">Save settings</button><button class="btn" onclick="fileOut('studio.json',JSON.stringify(cfg,null,2),'application/json')">Export saved settings</button></section>`
$('.settings').oninput=ev=>{let b=ev.target;if(b.dataset.k)a[b.dataset.k]=b.value;if(b.dataset.p){let [i,j]=b.dataset.p.split(',');a.packages[i][j]=b.value}}
$('#saveCfg').onclick=()=>{a.disabled=[...main.querySelectorAll('input[type=checkbox]:not(:checked)')].map(b=>+b.value);if(a.disabled.length===names.length||!a.brand.trim())return msg('Keep a studio name and one visible design');if(save('cfg',a)){cfg=a;go('Templates');msg('Settings saved on this device')}}}
let lang=0,idx=0
function overview(){
view='Overview';scrollTo(0,0);idx=0;document.body.classList.add('overview')
let count=enabled().length
$('header').innerHTML=`<button class="mark" onclick="overview()">${icon('M16 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M22 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0')} ${e(cfg.brand)}™</button><nav><button class="current" onclick="overview()">Overview</button><button onclick="go('Templates')">${count} Unique Templates</button><button onclick="edit(s.i)">Customize & Share</button></nav><div class="row"><button class="back-site" type="button" onclick="returnToWebsite()" aria-label="Back to main website">← Back to Website</button><button class="red" onclick="go('Templates')">${count} TEMPLATES</button><button aria-label="Close and return to website" onclick="closeStudio()">✕</button></div>`
let end=cfg.end||'2026-12-31',offer=cfg.offer||'LIMITED SEASON OFFER • BOOK BEFORE 31 DEC & GET FREE DIGITAL INVITE + PRE-WEDDING TEASER • SAVE ₹3,000',chunk=`<span>${e(offer)}</span><span>• CODE: ${e(cfg.code||'ROYAL3000')}</span><span data-offer="${e(end)}"></span><span>• ${e(cfg.brand)}</span>`
main.innerHTML=`<div class="ticker"><div>${chunk+chunk+chunk+chunk}</div></div>
<section class="intro"><div class="copy"><h1>${['Your wedding','आपकी शादी','Aapki shaadi'][lang]}<br><span>♥</span> <i>${['one link','एक लिंक','ek link'][lang]}</i></h1>
<p>Now with <strong>${count} illustrated Hindu wedding invitations</strong> — including Royal Palace Arches, Floral Stationery Suites, Pichwai Gardens, Festive Baraats, Destination Weddings &amp; Art Deco Galas.</p>
<div class="row"><button class="try" onclick="go('Templates')">✨ Try Free · Explore All ${count} Templates</button><button class="custom" onclick="edit(s.i)">Customize Now</button></div>
</div>
<div class="stage"><div class="device"><div id="glass"></div><div class="ribbon"></div><button title="Replay opening" onclick="phoneCard(true)">📜</button><button title="Next invitation" onclick="idx=(idx+1)%enabled().length;phoneCard()">✦</button><button title="Customize" onclick="edit(featured())">T</button><button title="Share" onclick="edit(featured(),3)">↗</button></div></div></section>
<section class="decks"><h2>Explore the collection</h2><div>${enabled().slice(0,6).map(i=>`<button aria-label="Preview ${names[i]}" onclick="peek(${i})"><canvas id="p${i}"></canvas></button>`).join('')}</div><button class="try" onclick="go('Templates')">Try Free</button></section>`
enabled().slice(0,6).forEach(i=>draw($('#p'+i),{...demo,i}));phoneCard();offerTick()}
function featured(){return [12,...enabled().filter(i=>i!==12)].filter(i=>enabled().includes(i))[idx]}
function offerTick(){document.querySelectorAll('[data-offer]').forEach(el=>{let n=Math.floor((Date.parse(el.dataset.offer+'T23:59:59+05:30')-Date.now())/1000);if(n<=0){el.closest('.ticker').hidden=true;return}el.textContent='• ENDS IN '+Math.floor(n/86400)+'D '+[Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(':')})}
setInterval(offerTick,1000)
function returnToWebsite(){
  if (parent !== window) {
    try { parent.postMessage('rws:close', location.origin === 'null' ? '*' : location.origin); } catch (_) {}
    return;
  }
  const target = location.protocol === 'file:' ? '../index.html' : (_CFG.mainSiteUrl || '../');
  try {
    if (document.referrer && new URL(document.referrer).origin === location.origin && !/\/invitation\b/i.test(new URL(document.referrer).pathname)) {
      history.back();
      return;
    }
  } catch (_) {}
  window.location.href = target;
}
function closeStudio(){ returnToWebsite(); }
function phoneCard(play=false){
let x={...demo,i:featured(),opening:['doors','envelope','scroll'][idx%3]},el=$('#glass');$('.ribbon').textContent=names[x.i];render(el,x,play)}
let subset=null
function homeNav(){document.body.classList.remove('overview');subset=null}
window.openStudio=v=>v==='editor'?edit(s.i):v==='admin'?settings():v==='gallery'?go('Templates'):overview()

const inviteToken=new URLSearchParams(location.hash.slice(1)).get('invite')||new URLSearchParams(location.search).get('invite');
if(inviteToken){
 $('header').hidden=true;
 try{
  const bytes=Uint8Array.from(atob(inviteToken.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const info=JSON.parse(new TextDecoder().decode(bytes));
  if(!Number.isInteger(info.i)||!names[info.i])throw Error();
  const x=structuredClone(demo);x.i=info.i;
  for(const field of ['bride','groom','date','time','venue','city','note','mantra','phone','map','parents','dress','mono'])
    if(typeof info[field]==='string')x[field]=info[field].slice(0,2000);
  for(const k of ['timer','petals','rsvp'])if(typeof info[k]==='boolean')x[k]=info[k];
  if(['doors','scroll','envelope','none'].includes(info.opening))x.opening=info.opening;
  if(['Hindi','English','Hinglish'].includes(info.lang))x.lang=info.lang;
  if(/^#[0-9a-f]{6}$/i.test(info.accent))x.accent=info.accent;
  if(Array.isArray(info.events)&&info.events.every(a=>Array.isArray(a)&&a.length===3&&a.every(b=>typeof b==='string')))x.events=info.events.slice(0,30);
  s=x;
  main.innerHTML='<div class="reader" style="position:relative;width:min(100%,530px);height:100svh;overflow:auto;margin:auto"></div>';
  render(main.firstChild,x,true);
 }catch{main.textContent='This invitation link is incomplete. Ask the host for a new link.'}
}else if(inDashboard())settings();
else location.hash==='#templates'?go('Templates'):overview();
