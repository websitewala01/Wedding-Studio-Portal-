(() => {
  const base = (document.currentScript && document.currentScript.src) ? new URL('.', document.currentScript.src) : null;
  let active;
  window.playRoyalPhotographer = function({photo, onFinish} = {}) {
    if (active) return active;
    const host = document.createElement('div'), c=document.createElement('canvas'),
      g=c.getContext('2d',{alpha:false}), p=new Image(), s=new Image(), btn=document.createElement('button');
    let backdrop,portrait;
    let raf, timer, done=false, start, previous;
    function finish() {
      if (done) return;
      done=true;
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize',size);
      document.removeEventListener('keydown',key);
      document.removeEventListener('visibilitychange',visibility);
      host.remove();backdrop=portrait=null;c.width=c.height=1;
      document.documentElement.classList.remove('rws-intro-live');
      window.removeEventListener('pagehide',finish);
      window.removeEventListener('hashchange',finish);
      if(previous?.isConnected) previous.focus({preventScroll:true});
      active=null;
      onFinish?.();
    }
    active=finish;
    function visibility(){if(document.hidden)finish()}
    function key(e){if(e.key==='Escape')finish();else if(e.key==='Tab'){e.preventDefault();btn.focus()}}
    if (!g || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();return finish;
    }
    host.style.cssText='position:fixed;inset:0;z-index:2147483646;background:#FDFFF3;touch-action:none;overflow:hidden';
    c.style.cssText='display:block;width:100%;height:100%';
    c.setAttribute('aria-hidden','true');
    btn.type='button';btn.textContent='Skip intro →';
    btn.style.cssText='position:absolute;right:5%;bottom:6%;border:1px solid #63332b55;background:#fff8ea;color:#631828;padding:15px 22px;border-radius:40px;font:600 11px Arial;letter-spacing:2px;cursor:pointer;text-transform:uppercase';
    btn.onclick=finish;host.append(c,btn);
    function size(){
      const k=Math.min(devicePixelRatio||1,1.6,1600/Math.max(innerWidth,innerHeight),Math.sqrt(1500000/(innerWidth*innerHeight)));
      if(c.width===Math.floor(innerWidth*k)&&c.height===Math.floor(innerHeight*k))return;
      backdrop=portrait=null;
      c.width=innerWidth*k;c.height=innerHeight*k;
    }
    function tick(now){
      if(done)return;
      try {
        const t=Math.max(0,(now-start)/1000);
        if(t>=4.32)return finish();
        draw(Math.min(t,4.05));
        if(t>=4.02)host.style.opacity=String(1-sm((t-4.02)/.30));
        raf=requestAnimationFrame(tick);
      } catch {finish()}
    }
    timer=setTimeout(finish,1200);
    s.src=window.__RWS_INTRO_SPRITE__ || (base ? new URL('sprite.webp',base) : 'intro/sprite.webp');
    p.src=photo || window.__RWS_INTRO_PHOTO__ || (base ? new URL('photo.webp',base) : 'intro/photo.webp');
    Promise.all([p.decode(),s.decode()]).then(()=>{
      if(done||document.hidden||window.scrollY>0||location.hash||!document.documentElement.classList.contains('rws-intro-wait'))return finish();
      clearTimeout(timer);timer=setTimeout(finish,5100);
      size();draw(0);previous=document.activeElement;
      host.id='rws-photographer';
      document.body.append(host);
      document.documentElement.classList.replace('rws-intro-wait','rws-intro-live');
      window.addEventListener('pagehide',finish);
      window.addEventListener('hashchange',finish);
      btn.focus({preventScroll:true});
      window.addEventListener('resize',size);
      document.addEventListener('keydown',key);
      document.addEventListener('visibilitychange',visibility);
      start=performance.now();tick(start);
    }).catch(finish);
const L=(a,b,u)=>a+(b-a)*u,cl=x=>Math.max(0,Math.min(1,x)),sm=x=>(x=cl(x),x*x*(3-2*x)),gradient=ctx=>(x,y,X,Y,...colors)=>{let a=ctx.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a};
const grad=gradient(g);
function draw(t){
let W=c.width,H=c.height,m=W/H<.84,U=Math.min(W,H),z=sm((t-3.18)/.86),q=sm((t-1.67)/.45),f=sm((t-2.43)/.15),b=sm((t-2.96)/.25);
let w=Math.min(W*(m?.54:.44),H*.88),h=w*(m?1.43:.76),a=Math.min(h*.78,W*(m?.258:.206)),floor=H*.51+h*.5;
let R=W*.5+w*.5-a*.37;
let r=L(W+w*.83,R+.39*a,1-(1-cl(t/1.16))**1.65)+a*(.012*Math.sin(t*45)*(t>1.18&&t<1.67)-.47*q+.08*sm((t-2.12)/.23));
let angle=(.054*sm((t-1.85)/.28)*(1-f)-.012*Math.sin(Math.PI*cl((t-2.58)/.16)));
// Rasterize the static set once per viewport.
if(!backdrop){
  backdrop=document.createElement('canvas');backdrop.width=W;backdrop.height=H;
  const g=backdrop.getContext('2d',{alpha:false}),grad=gradient(g);
g.fillStyle=grad(0,H,W,0,'#c69e78','#fff1d9','#f9e4c9','#d6b18f');g.fillRect(0,0,W,H);
for(let i of [.18,.43,.49,.97]){g.fillStyle=grad(W*i-H*.14,0,W*i+H*.14,H*.14,'#fff9df00','#fff9df88','#fff9df00');g.fillRect(0,0,W,H)}
g.fillStyle=grad(0,floor-h*.19,0,H,'#b5825100','#f2dabc','#ffefda','#fdf6e8');g.fillRect(0,floor-h*.19,W,H-floor+h*.19);
}
g.drawImage(backdrop,0,0);
function shadow(x,y,rx,ry){g.save();g.translate(x,y);g.scale(rx,ry);let v=g.createRadialGradient(0,0,0,0,0,1);v.addColorStop(0,'#47200899');v.addColorStop(1,'#632f0c00');g.fillStyle=v;g.fillRect(-1,-1,2,2);g.restore()}
shadow(r-w*.55,floor,w*.8,h*.065);
let i=t<1.14?[0,1,2,1][Math.floor(t*10)%4]:t<1.68?3:t<1.95?4:t<2.29?5:t<2.68?6:t>2.84&&t<3.04?8:7;
let [sx,sy,ex,ey]=[[64,0,386,414],[460,0,729,416],[875,0,1201,416],[46,425,420,812],[424,417,817,800],[829,417,1212,813],[44,815,345,1251],[492,814,737,1252],[909,814,1151,1252]][i];
let dx=r-a*.015+a*(.22*Math.sin(Math.PI*cl((t-1.95)/.47))+.012*sm((t-2.29)/.09)*(1-f)-.067*sm((t-2.61)/.18)-.59*b);
let A=a*(1+(i<3?.018*Math.cos(t*31):i==3?.012*Math.sin(t*45):i==5?.05*Math.sin((t-1.95)*9):i>=7?.025*Math.sin((t-2.68)*8):0));
function actor(){shadow(dx+a*.41,floor,a*.55,a*.051);g.drawImage(s,sx,sy,ex-sx,ey-sy,dx,floor-A,a*(ex-sx)/(ey-sy),A)}
if(i>6&&z<.3)actor();
g.save();g.translate(L(r-w/2,W/2,z),L(floor-h/2,H/2,z));g.rotate(angle);
let d=w*.036,X=L(w,W+2*d+4,z),Y=L(h,H+2*d+4,z);
// Reuse the framed photograph until the final zoom changes its aspect ratio.
function paintFrame(g,X,Y){
const grad=gradient(g);
if(!z){g.shadowColor='#502b1777';g.shadowBlur=d;g.shadowOffsetY=d*.42;}
g.fillStyle=grad(-X/2,0,X/2,0,'#815525','#ffdc8a','#9c6123','#ffebad','#aa7031');g.fillRect(-X/2,-Y/2,X,Y);g.shadowColor='transparent';
for(let [v,col] of [[.04,'#724116'],[.14,'#fff1b8'],[.27,'#9b5f1b'],[.53,'#845228'],[.65,'#ffe8ac'],[.88,'#743f16']]){g.lineWidth=d*.085;g.strokeStyle=col;g.strokeRect(-X/2+d*v,-Y/2+d*v,X-2*d*v,Y-2*d*v)}
g.setLineDash([d*.09,d*.17]);g.lineWidth=d*.13;g.strokeStyle='#ffe6ab';g.strokeRect(-X/2+d*.4,-Y/2+d*.4,X-d*.8,Y-d*.8);g.setLineDash([]);
X-=2*d;Y-=2*d;g.beginPath();g.rect(-X/2,-Y/2,X,Y);g.clip();
let S=Math.max(X/p.width,Y/p.height);g.drawImage(p,-X/2+(X-p.width*S)*.745,-Y/2+(Y-p.height*S)*.34,p.width*S,p.height*S);
}
if(!z){
 if(!portrait){
  portrait=document.createElement('canvas');portrait.width=Math.ceil(X+6*d);portrait.height=Math.ceil(Y+6*d);
  const layer=portrait.getContext('2d');layer.translate(portrait.width/2,portrait.height/2);paintFrame(layer,X,Y);
 }
 g.drawImage(portrait,-portrait.width/2,-portrait.height/2);
}else paintFrame(g,X,Y);
g.restore();
if(i<=6)actor();
if(t<3.49)return;
g.globalAlpha=sm((t-3.49)/.55);
g.fillStyle=m?grad(0,H*.46,0,H,'#fff6e500','#fff2dfe8','#fff5e6'):grad(0,0,W*.64,0,'#fff7e9','#fff3dfdd','#fff4e100');g.fillRect(0,0,W,H);
let F=m?Math.min(W*.115,H*.078):Math.min(W*.054,H*.128),x=m?W/2:W*.075,y=(m?H*.73:H*.5)+(1-g.globalAlpha)*F*.4;
g.fillStyle='#62192c';g.textAlign=m?'center':'left';g.font='italic '+F*.41+'px Georgia,serif';g.fillText('Welcome to',x,y-F*.89);
g.font=F+'px Georgia,serif';g.fillText('Royal Wedding',x,y+F*.09);g.font='italic '+F+'px Georgia,serif';g.fillText('Studio',x,y+F*1.02);g.globalAlpha=1;
}
  };
})();
