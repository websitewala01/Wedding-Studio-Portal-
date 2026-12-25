import * as T from './vendor/three.module.min.js';

const {chapters, ui} = window.WeddingEdition;
const config = window.heroSettings.read();
chapters.forEach((chapter,i)=>{
  if(!config.photos[i])return;
  chapter.photo=chapter.thumb=config.photos[i];chapter.author='';
});
const $ = s => document.querySelector(s);
const root = $('.hero'), dialog = $('dialog');
let canvas = $('.scene'), renderer, software, lang = 'en', disposed = false;
const camera = new T.PerspectiveCamera(45,1,.1,1000), world = new T.Scene();
const rig = new T.Group(), wheel = new T.Group();world.add(rig);rig.add(wheel);
const ray = new T.Raycaster(), cursor = new T.Vector2(0,-.5), v = new T.Vector3();
const bank = new T.Quaternion(), aim = new T.Matrix4(), axisY=new T.Vector3(0,1,0);
const lookFlip=new T.Quaternion().setFromAxisAngle(axisY,Math.PI);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const portable = innerWidth<=580 || matchMedia('(pointer:coarse)').matches || /Android|iPad|iPhone|iPod|Mobile|Silk/i.test(navigator.userAgent);
const compact = innerWidth <= 600 || (navigator.deviceMemory || 8) <= 2;
const lifetime = new AbortController();
function listen(target,type,callback,options={}){target.addEventListener(type,callback,{...options,signal:lifetime.signal});}
const rad = T.MathUtils.degToRad, mix=T.MathUtils.lerp;
const clamp = T.MathUtils.clamp, tau=2*Math.PI;
const ease = t => (t=clamp(t,0,1))<.5 ? 8*t**4 : 1-8*(1-t)**4;
const approach = (a,b,f,dt)=>mix(a,b,1-(1-f)**(60*dt));
const baseY=portable?0:-15, baseZ=portable?120:100;
rig.rotation.set(rad(portable?22:25),rad(portable?0:70),rad(portable?0:15));
camera.position.set(0,baseY,baseZ);camera.lookAt(0,baseY,0);
try {renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:false});renderer.setClearColor(0xffffff,0);}
catch {const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;software=canvas.getContext('2d');}


const photoImages=[], prints=[], cards=[];
let width=1,height=1, phase=0, rotation=0, scroll=0, velocity=0, frame=0, previous=0, onScreen=true, loaded=false;
let targetX=.5,targetY=.5, hovered=-1, drag=null, pointerKnown=false;
let modalStart=null;
function imageOf(src) {
  if(!src)return Promise.resolve(null);
  return new Promise((resolve,reject)=>{const img=new Image();img.decoding='async';img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Image unavailable'));img.src=src;});
}
function makeCanvas(w,h) {const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function photoCrop(ctx,img,focus,x,y,w,h) {
  const zoom=Math.max(w/img.width,h/img.height), sw=w/zoom,sh=h/zoom;
  ctx.drawImage(img,(img.width-sw)*focus[0],(img.height-sh)*focus[1],sw,sh,x,y,w,h);
}
function buildPrint(s,i) {
  const c=makeCanvas(compact?480:768,compact?640:1024),p=c.getContext('2d');p.scale(c.width/1000,c.height/1330);
  p.fillStyle=s.paper;p.fillRect(0,0,1000,1330);
  photoCrop(p,photoImages[i],s.focus,36,36,928,1250);
  return c;
}
function mapOf(image) {const t=new T.CanvasTexture(image);t.colorSpace=T.NoColorSpace;t.anisotropy=renderer?Math.min(4,renderer.capabilities.getMaxAnisotropy()):1;return t;}
const vert='varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const frag='uniform sampler2D art;varying vec2 coord;void main(){vec3 ink=texture2D(art,coord).rgb;gl_FragColor=vec4(gl_FrontFacing?ink:mix(vec3(0.95),ink,0.01),1.0);}';
function createCards(){
  const hitShape=new T.CylinderGeometry(16,16,32,20);
  const hitMaterial=new T.MeshBasicMaterial({visible:false});
  for(let i=0;i<8;i++){
    const ch=i%4, t=(i+1)*Math.PI/4;
    const geometry=new T.PlaneGeometry(24,32,renderer?40:9,renderer?40:7);
    const material=new T.ShaderMaterial({uniforms:{art:{value:mapOf(prints[ch])}},vertexShader:vert,fragmentShader:frag,side:T.DoubleSide});
    const mesh=new T.Mesh(geometry,material);mesh.rotation.y=-Math.PI/2-t;wheel.add(mesh);
    mesh.frustumCulled=false;mesh.userData.card=i;mesh.updateMatrix();
    geometry.boundingSphere=new T.Sphere(new T.Vector3(),42);
    const proxy=new T.Mesh(hitShape,hitMaterial);mesh.add(proxy);proxy.userData.card=i;
    const original=geometry.attributes.position.array.slice();
    const weights=new Float32Array(original.length);
    for(let k=0;k<original.length;k+=3){
      const u=original[k]/12,v=original[k+1]/16;
      weights[k]=u*u*(.78+.22*v);
      weights[k+1]=u*v;
      weights[k+2]=v*v*(.56-.44*u);
    }
    geometry.attributes.position.setUsage(T.DynamicDrawUsage);
    cards.push({index:i,chapter:ch,azimuth:t,mesh,geometry,material,proxy,
      rest:mesh.quaternion.clone(),original,weights,base:new Float32Array(original.length),recoil:0,speed:0,lift:0,flat:0,xOffset:new T.Vector3(),lastBend:NaN,lastFlat:NaN,lastRadius:NaN});
  }
}

// The orbit sets the broad cylindrical bend. Three independent deformations
// lift the side edges, twist opposite corners and bow the free end of the print.
function bend(card,radius,tilt,flat,airtime,turnRate,dt){
  const p=card.geometry.attributes.position, a=p.array, o=card.original, b=card.base;
  if(!(Math.abs(tilt-card.lastBend)<.00007 && Math.abs(radius-card.lastRadius)<.001 && Math.abs(flat-card.lastFlat)<.0001)){
    const cos=Math.cos(tilt),sin=Math.sin(tilt);
    for(let k=0;k<a.length;k+=3){
      const x=o[k],y=o[k+1],arc=(x*cos-y*sin)/radius;
      b[k]=mix(-radius*Math.sin(arc),-x,flat);
      b[k+1]=mix(x*sin+y*cos,y,flat);
      b[k+2]=(1-flat)*radius*(1-Math.cos(arc));
    }
    card.lastBend=tilt;card.lastRadius=radius;card.lastFlat=flat;
  }
  if(reduced.matches){
    a.set(b);
  }else{
    const t=airtime, q=card.azimuth, weights=card.weights;
    // A damped spring makes the sheet trail the orbit, then rebound on release.
    const target=clamp(turnRate,-2.4,2.4)*1.2;
    card.speed+=((target-card.recoil)*40-card.speed*7.5)*dt;
    card.recoil+=card.speed*dt;
    const bow=2.25*Math.sin(1.22*t+q)+.70*Math.sin(2.16*t-1.7*q);
    const twist=1.8*Math.sin(1.58*t-1.3*q)+card.recoil;
    const tip=2.05*Math.sin(1.76*t+1.9*q)+.55*Math.sin(2.85*t+q)-.45*card.recoil;
    for(let k=0;k<a.length;k+=3){
      const side=weights[k]*bow, diagonal=weights[k+1]*twist, end=weights[k+2]*tip;
      a[k]=b[k]-.14*diagonal;
      a[k+1]=b[k+1]-.10*end+.07*side;
      a[k+2]=b[k+2]+side+diagonal+end;
    }
  }
  p.needsUpdate=true;
}
function hit(point, precise=false){
  if(!loaded)return -1;
  ray.setFromCamera(point,camera);
  const hits=ray.intersectObjects(cards.map(c=>precise?c.mesh:c.proxy),false);
  const nearest=(precise&&hits.find(h=>h.object.userData.card===hovered))||hits[0];
  return nearest?nearest.object.userData.card:-1;
}
function dimensions(){
  width=root.clientWidth;height=root.clientHeight;if(!width||!height)return;
  const ratio=Math.min(devicePixelRatio||1,compact?1.25:renderer?2:1.25);
  if(renderer){renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);}
  else {canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);}
  camera.aspect=width/height;camera.zoom=portable?clamp(camera.aspect/.92,.57,1):clamp(camera.aspect/1.9,.86,1.06);camera.updateProjectionMatrix();wake();
}
function drawSoft(){
  // The same projected meshes are drawn with affine texture triangles when GPU
  // rendering is unavailable. Render far triangles first and the lifted sheet last.
  const p=software,w=canvas.width,h=canvas.height,items=[];
  p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,w,h);
  function submit(mesh,img,layer){
    const geo=mesh.geometry, pos=geo.attributes.position,uv=geo.attributes.uv,ind=geo.index.array,points=[];
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).project(camera);
      points.push([(v.x+1)*w/2,(1-v.y)*h/2,v.z,uv.getX(i)*img.width,(1-uv.getY(i))*img.height]);
    }
    for(let n=0;n<ind.length;n+=3){
      const a=points[ind[n]],b=points[ind[n+1]],c=points[ind[n+2]];
      const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      items.push({a,b,c,img,back:det>0,z:(a[2]+b[2]+c[2])/3,layer});
    }
  }
  for(const c of cards)submit(c.mesh,prints[c.chapter],c.mesh.renderOrder);
  items.sort((a,b)=>a.layer-b.layer||b.z-a.z);
  for(const {a,b,c,img,back} of items){
    p.save();p.beginPath();
    const cx=(a[0]+b[0]+c[0])/3,cy=(a[1]+b[1]+c[1])/3;
    for(const [j,pt] of [a,b,c].entries()){const x=pt[0]-cx,y=pt[1]-cy,d=Math.hypot(x,y)||1;const xx=pt[0]+.82*x/d,yy=pt[1]+.82*y/d;if(j)p.lineTo(xx,yy);else p.moveTo(xx,yy);}
    p.closePath();
    if(back){p.fillStyle='#f1f1f1';p.fill();p.restore();continue;}
    p.clip();
    const u1=b[3]-a[3],v1=b[4]-a[4],u2=c[3]-a[3],v2=c[4]-a[4],den=u1*v2-u2*v1;
    const x1=b[0]-a[0],y1=b[1]-a[1],x2=c[0]-a[0],y2=c[1]-a[1];
    const A=(x1*v2-x2*v1)/den,B=(y1*v2-y2*v1)/den,C=(u1*x2-u2*x1)/den,D=(u1*y2-u2*y1)/den;
    p.setTransform(A,B,C,D,a[0]-A*a[3]-C*a[4],a[1]-B*a[3]-D*a[4]);
    p.drawImage(img,0,0);p.restore();
  }
}
function render(now){
  frame=0;if(disposed||!loaded||!onScreen||document.hidden||dialog.open){previous=0;return;}
  if(previous && !reduced.matches && now-previous<(software?1000/25:1000/60)-1){
    frame=requestAnimationFrame(render);return;
  }
  const wallStep=previous?(now-previous)/1000:1/60,dt=Math.min(wallStep,.06);previous=now;
  phase+=wallStep;
  const entering=phase<6, u=ease(phase/6);
  let mx=mix(-10,.5,u),my=mx;
  if(!reduced.matches && !entering && pointerKnown){mx=targetX;my=targetY;}
  if(!drag && Math.abs(velocity)>.002){scroll+=velocity*dt;velocity*=Math.exp(-8*dt);}
  else if(!drag) velocity=0;
  const priorRotation=rotation;
  const targetRotation=4*Math.PI*u+scroll;
  rotation=reduced.matches||drag?.rotating?targetRotation:approach(rotation,targetRotation,.06,dt);
  wheel.rotation.y=rotation;
  let dx=portable?0:mx*12.6,dy=portable?0:-my*12.6;
  camera.position.x=reduced.matches?dx:approach(camera.position.x,dx,1/18,dt);
  camera.position.y=reduced.matches?baseY+dy:approach(camera.position.y,baseY+dy,1/18,dt);
  camera.position.z=baseZ;camera.lookAt(0,baseY,0);camera.updateMatrixWorld();
  world.updateMatrixWorld(true);
  const currentHover=pointerKnown && phase>1 && !reduced.matches && !drag ? hit(cursor) : -1;
  hovered=currentHover;
  const angle=rad(mx*10-10);
  for(const c of cards){
    const open=hovered===c.index;
    const radius=mix(portable?40:75,40,ease((phase-3-.2*c.index)/1.5))+c.index*.1;
    c.hoverAge=open?(c.hoverAge||0)+dt:0;
    c.lift=approach(c.lift,open?7:0,.10,dt);
    c.flat=approach(c.flat,open?(portable?1.1:2):0,.065,dt);
    c.mesh.position.set(radius*Math.cos(c.azimuth),c.lift,radius*Math.sin(c.azimuth));
    if(open && !portable) {
      ray.setFromCamera(new T.Vector2(cursor.x,cursor.y-.5),camera);
      bank.copy(wheel.getWorldQuaternion(new T.Quaternion())).invert();
      const offset=ray.ray.direction.clone().applyQuaternion(bank).multiplyScalar(-20.9);offset.y-=5;
      const follow=clamp(.001+.009*c.flat,.001,.02);
      c.xOffset.x=offset.x*follow;c.xOffset.z=offset.z*follow;
      const target=c.hoverAge<.5?0:offset.y-7;
      c.xOffset.y=approach(c.xOffset.y,target,follow,dt);
    }else c.xOffset.multiplyScalar(.86**(dt*60));
    c.mesh.position.add(c.xOffset);
    if(open){
      const here=c.mesh.getWorldPosition(new T.Vector3());aim.lookAt(camera.position,here,T.Object3D.DEFAULT_UP);
      const facing=wheel.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromRotationMatrix(aim)).multiply(lookFlip);
      c.mesh.quaternion.slerp(facing,1-(1-clamp(.01+.09*c.flat,.01,.22))**(60*dt));
    }else c.mesh.quaternion.slerp(c.rest,1-.96**(60*dt));
    bend(c,radius,angle,c.flat,phase,(rotation-priorRotation)/dt,dt);
    c.mesh.renderOrder=open?2:0;c.material.depthTest=!open;
  }
  world.updateMatrixWorld(true);
  if(renderer)renderer.render(world,camera);else drawSoft();
  canvas.style.cursor=drag?.rotating?'grabbing':hovered>=0?'pointer':'grab';
  if(!reduced.matches)frame=requestAnimationFrame(render);else previous=0;
}
function wake(){if(!disposed && !frame && loaded && onScreen && !document.hidden && !dialog.open)frame=requestAnimationFrame(render);}
function restart(){
  phase=reduced.matches?7:0;scroll=0;rotation=reduced.matches?4*Math.PI:0;velocity=0;previous=0;
  pointerKnown=false;cursor.set(0,-.5);hovered=-1;targetX=targetY=.5;
  for(const c of cards){c.recoil=c.speed=c.flat=c.lift=0;c.xOffset.set(0,0,0);c.mesh.quaternion.copy(c.rest);}
  camera.position.set(0,baseY,baseZ);wake();
}
const title = $('#headline');
function setLine(row,line){
  const words=line.trim().split(/\s+/);
  const nodes=[...row.querySelectorAll('.bud')].map(bud=>bud.nextSibling);
  let start=0;
  nodes.forEach((node,i)=>{
    const end=Math.round((i+1)*words.length/nodes.length);
    node.textContent=words.slice(start,end).join(' ')+(end>start && end<words.length ? ' ' : '');
    start=end;
  });
}
function labels(){
  const l=ui[lang];document.documentElement.lang=lang==='mix'?'hi-Latn':lang;
  title.lang="en";
  [...title.children].forEach((row,i)=>setLine(row,config.lines.en[i]));
  for(const key of ['work','book'])$('#'+key).textContent=ui.en[key];
  $('#brand').textContent=config.center;$('#close').setAttribute('aria-label',l.close);
  root.setAttribute('aria-label',l.turn);
}
function add(tag,text,el=$('#info')){const node=document.createElement(tag);node.textContent=text||'';el.append(node);return node;}
function show(mode,i=0){
  if(!dialog.open){modalStart=document.activeElement;dialog.showModal();}
  previous=0;
  const info=$('#info'),l=ui[lang];info.replaceChildren();
  if(mode==='photo'){
    const c=chapters[i];add('h2',c[lang][0]);const img=add('img');img.className='full';img.src=c.photo;img.alt=c[lang][0];
    add('p',c[lang][1]);if(c.author)add('p',c.author+' · Unsplash').className='attribution';
  }else if(mode==='collection'){
    add('h2',l.collection);const grid=add('div');grid.className='grid';
    chapters.forEach((c,j)=>{const b=add('button','',grid),img=add('img','',b);img.loading='lazy';img.src=c.thumb;img.alt='';add('span',c[lang][0],b);b.onclick=()=>show('photo',j);});
  }else{
    add('h2',l.book);add('p',l.explain);
    const form=add('form');
    const fields=[['name','text'],['date','date'],['city','text']];
    for(const [key,type] of fields){
      const lab=add('label',l[key],form),input=add('input','',lab);input.type=type;input.name=key;input.required=true;input.maxLength=100;
      if(key==='name')input.autocomplete='name';
    }
    const submit=add('button',l.draft,form);submit.className='button';
    const status=add('p','',form);status.className='status';status.setAttribute('role','status');
    form.onsubmit=event=>{
      event.preventDefault();const data=new FormData(form);
      const text=fields.map(([key])=>l[key]+' — '+data.get(key)).join('\r\n');
      const body='Subject: Wedding photography enquiry\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\nX-Unsent: 1\r\n\r\n'+text+'\r\n';
      const url=URL.createObjectURL(new Blob([body],{type:'message/rfc822'})),a=document.createElement('a');
      a.href=url;a.download='Wedding-Enquiry.eml';form.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);status.textContent=l.saved;
    };
  }
  dialog.setAttribute('aria-label',info.querySelector('h2').textContent);$('#close').focus();
}
for(const key of ['work','book'])$('#'+key).onclick=()=>{
  if (parent!==window && params.get('embedded')==='1'){
    parent.postMessage({type:'wedding-hero:navigate',action:key},location.origin);
    return;
  }
  const url=window.WeddingEdition.links[key];
  if(url){window.open(url,'_blank','noopener');return;}
  show(key==='work'?'collection':'booking');
};
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close();};dialog.onclose=()=>{modalStart?.focus();wake();};
function language(value){
  if(!Object.hasOwn(ui,value))return;lang=value;$('#language').value=lang;labels();
  if(dialog.open)dialog.close();wake();
}
$('#language').onchange=e=>language(e.target.value);
const params=new URLSearchParams(location.search);
if(params.get('embedded')==='1')$('#language').hidden=true;
if(params.has('lang'))language(params.get('lang'));
listen(window,'message',e=>{
  if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='wedding-hero:language')return;
  language(e.data.lang);
});
function point(e){const b=canvas.getBoundingClientRect();return new T.Vector2(2*(e.clientX-b.left)/width-1,1-2*(e.clientY-b.top)/height);}
listen(canvas,'pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||!loaded||drag)return;
  const photo=hit(point(e),true);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:performance.now(),photo,rotating:false};
  velocity=0;
  canvas.setPointerCapture(e.pointerId);
});
listen(canvas,'pointermove',e=>{
  const pos=point(e);
  if(drag?.id===e.pointerId){
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.rotating){
      if(Math.hypot(x,y)<7)return;
      // The canvas allows vertical pan and pinch zoom. Only claim horizontal touch drags.
      if(e.pointerType==='touch'&&Math.abs(y)>Math.abs(x)){drag=null;return;}
      drag.rotating=true;
      // Stop the entrance spin at the current angle so the orbit follows the pointer.
      scroll=rotation-4*Math.PI;
      phase=Math.max(phase,7);
    }
    const delta=x*Math.PI/Math.max(240,width*.65);
    const now=performance.now(),elapsed=clamp((now-drag.last)/1000,.008,.12);
    scroll+=delta;
    velocity=clamp(delta/elapsed,-5,5);
    drag.x=e.clientX;drag.y=e.clientY;drag.last=now;
    wake();
  }else if(e.pointerType==='mouse'){
    cursor.copy(pos);pointerKnown=true;targetX=pos.x;targetY=-pos.y;wake();
  }
});
function release(e){
  if(drag?.id!==e.pointerId)return;
  const {photo,rotating,last,x,y}=drag;
  drag=null;
  const completed=e.type==='pointerup';
  if(!completed||reduced.matches||performance.now()-last>90)velocity=0;
  if(completed&&!rotating&&photo>=0&&Math.hypot(e.clientX-x,e.clientY-y)<7)show('photo',cards[photo].chapter);
  wake();
}
listen(canvas,'pointerup',release);listen(canvas,'pointercancel',release);
listen(canvas,'lostpointercapture',release);
listen(canvas,'pointerleave',()=>{if(!drag){pointerKnown=false;cursor.set(4,4);wake();}});
listen(document,'keydown',e=>{
  if(dialog.open||e.target.tagName==='SELECT'||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();scroll+=e.key==='ArrowRight'?Math.PI/4:-Math.PI/4;if(reduced.matches)rotation=4*Math.PI+scroll;cursor.set(4,4);wake();}
});
const resize=new ResizeObserver(dimensions);resize.observe(root);
const visibility=new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;if(onScreen)wake();else previous=0;});visibility.observe(root);
listen(document,'visibilitychange',()=>{previous=0;wake();});
listen(reduced,'change',restart);
listen(window,'pagehide',e=>{
  if(e.persisted){previous=0;return;}
  disposed=true;cancelAnimationFrame(frame);resize.disconnect();visibility.disconnect();lifetime.abort();
  const resources=new Set();
  world.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map);if(o.material.uniforms?.art)resources.add(o.material.uniforms.art.value);}});
  resources.forEach(item=>item.dispose());renderer?.dispose();
});
listen(window,'pageshow',()=>{previous=0;wake();});
async function start(){
  labels();dimensions();
  await Promise.all(chapters.map(async(c,i)=>{photoImages[i]=await imageOf(compact?c.thumb:c.photo);}));
  if(disposed)return;
  chapters.forEach((c,i)=>{prints[i]=buildPrint(c,i);});
  createCards();loaded=true;root.classList.add('ready');restart();
}
start().catch(error=>{console.error(error);$('.fallback').style.display='grid';});
