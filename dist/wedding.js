(() => {
  const $=id => document.getElementById(id);

  const music=$('ambience'), musicButton=$('music-toggle'), fxButton=$('fx-toggle');
  let effects=true, ctx, wantsMusic=false;
  musicButton.onclick=()=>document.getElementById('rws-music-toggle').click();
  fxButton.onclick=()=>{effects=!effects;fxButton.setAttribute('aria-pressed',String(effects));fxButton.querySelector('span').textContent='Effects '+(effects?'on':'off')};
  document.addEventListener('click',e=>{
    if(!effects || !e.target.closest('button,a,input[type=submit],[data-open-dome],[data-photo-id],.wa-stage,[data-cursor=PLAY]'))return;
    const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
    ctx=ctx||new Audio();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
    o.frequency.setValueAtTime(880,t);o.frequency.exponentialRampToValueAtTime(660,t+.07);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.035,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.12);
    o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.13);
  });
})();
(() => {
  const track=document.querySelector('.story-track'), stage=track.querySelector('.story-stage');
  const scene=document.getElementById('hero');
  const gallery=track.querySelector('.story-gallery'),cards=Array.from(gallery.querySelectorAll('.ritual-card'));
  const cue=track.querySelector('.story-cue'),nav=document.getElementById('main-pill-nav');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const limit=n=>Math.min(1,Math.max(0,n));
  const segment=(p,a,b)=>limit((p-a)/(b-a));
  const smooth=x=>x*x*(3-2*x);
  const hero = document.getElementById('wedding-hero');
  let width=0, travel=1, cardWidth=1, p=0, frame=0;
  window.addEventListener('message', event => {
    if (!hero || event.source !== hero.contentWindow || event.origin !== location.origin) return;
    const message = event.data;
    if (message?.type === 'wedding-hero:navigate') {
      const target = {work:'portfolio', book:'book'}[message.action];
      if (target) document.getElementById(target).scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
    }
  });
  function update(){
    const rect=track.getBoundingClientRect();p=limit(-rect.top/travel);
    const rest=reduced.matches, fan=smooth(segment(p,.03,.92));
    const enter=smooth(limit(1-rect.top/Math.max(1,stage.clientHeight)));
    scene.style.setProperty('--hero-shade',String(rest ? 0 : .88*enter));
    scene.style.setProperty('--edge-shade',String(rest ? 0 : smooth(limit(enter*4))));
    gallery.style.opacity=String(rest ? 1 : 1);
    gallery.style.transform=rest || enter===1 ? 'none' : 'translateY('+((1-enter)*30)+'px)';
    gallery.inert=false;
    const travelFactor=cards.length===6?.96:(width<760?.74:.91);
    const rotations=cards.length===6?[-15,-9,-3,3,9,15]:[-14,-6,0,11];
    if (!gallery.querySelector('.chapters-journey-stage, .chapters-line-stage')) {
      cards.forEach((card,i)=>{
        const k=rest?1:.91+.09*fan;
        const dx=(i-(cards.length-1)/2)*cardWidth*travelFactor*k;
        const rise=(cards.length===6?[11,5,1,1,5,11]:[8,3,0,4])[i]*k;
        card.style.transform=`translate3d(calc(-50% + ${dx.toFixed(2)}px),${rise.toFixed(2)}%,0) rotate(${(rotations[i]*k).toFixed(2)}deg)`;
        card.inert=false;
      });
    }
    const albums=p>.71;cue.href=albums?'#albums':'#portfolio';cue.setAttribute('aria-label',albums?'See the wedding album':'Explore photo collections');
    nav.classList.toggle('scrolled',window.scrollY>28);
    document.body.classList.toggle('on-paper',(rest ? rect.top>nav.offsetHeight : enter<.60) && scene.offsetHeight>0);

  }
  function invalidate(){
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;update()});
  }
  function resize(){
    width=stage.clientWidth;const height=stage.clientHeight;
    if(!width||!height)return;
    travel=Math.max(1,track.offsetHeight-height);cardWidth=cards[0].offsetWidth;
    invalidate();
  }
  new ResizeObserver(resize).observe(stage);
  addEventListener('scroll',invalidate,{passive:true});document.addEventListener('visibilitychange',invalidate);
  reduced.addEventListener('change',invalidate);resize();
})();
