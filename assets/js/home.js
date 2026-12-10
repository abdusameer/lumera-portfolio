/* Lumera Creative: homepage behaviour (header line, hero story, stacking cards, inquiry email). No inline scripts: the site's policy blocks them. */
document.documentElement.classList.add('js');
// sticky header line
const head=document.getElementById('head');addEventListener('scroll',()=>head.classList.toggle('s',scrollY>10),{passive:true});

// hero story: website (cursor taps) -> phone rings, AI answers -> order lands. Word + chips follow along.
const bs=[...document.querySelectorAll('.rot b')],chips=[...document.querySelectorAll('#chips3 > li')],scene=document.getElementById('scene');
const cur=document.getElementById('cur'),rip=document.getElementById('rip'),bbs=[...document.querySelectorAll('#talk .bb')];
let wi=0,T=[];
function word(n){if(n===wi)return;const o=bs[wi];o.classList.remove('on');o.classList.add('out');setTimeout(()=>o.classList.remove('out'),650);wi=n;bs[wi].classList.add('on');chips.forEach((c,i)=>c.classList.toggle('on',i===n))}
const at=(ms,f)=>T.push(setTimeout(f,ms));
function loop(){T.forEach(clearTimeout);T=[];
  scene.dataset.p='0';scene.classList.remove('answered','aim');at(250,()=>scene.classList.add('aim'));bbs.forEach(b=>b.classList.remove('in'));word(0);
  at(1300,()=>{cur.classList.add('tap');rip.classList.remove('go');void rip.offsetWidth;rip.classList.add('go')});
  at(1500,()=>cur.classList.remove('tap'));
  at(2300,()=>{scene.dataset.p='1';word(1)});
  at(3900,()=>scene.classList.add('answered'));
  bbs.forEach((b,i)=>at(4300+i*900,()=>b.classList.add('in')));
  at(8000,()=>{scene.dataset.p='2';word(2)});
  at(9800,()=>scene.dataset.p='3');
  at(13000,loop);
}
if(matchMedia('(prefers-reduced-motion: reduce)').matches){scene.dataset.p='3';scene.classList.add('answered');bbs.forEach(b=>b.classList.add('in'))}
else{loop();
  // gentle depth on mouse move (desktop only)
  if(matchMedia('(pointer:fine)').matches){const L=[['.sc-web',-6],['.sc-phone',12],['.sc-note',9]].map(([q,k])=>[scene.querySelector(q),k]);
    scene.addEventListener('pointermove',e=>{const r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      L.forEach(([el,k])=>el.style.translate=`${x*k}px ${y*k}px`)});
    scene.addEventListener('pointerleave',()=>L.forEach(([el])=>el.style.translate=''));}
}

// stacking cards: a card shrinks and dims a little as the next one slides over it
const pcs=[...document.querySelectorAll('.pcard')];
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  let tk=false;const upd=()=>{tk=false;pcs.forEach((c,i)=>{const n=pcs[i+1];if(!n){return}
    const r=n.getBoundingClientRect(),top=parseFloat(getComputedStyle(n).top),h=c.offsetHeight;
    const k=Math.min(1,Math.max(0,1-(r.top-top)/h));c.style.transform=`scale(${1-k*.06})`;c.style.filter=`brightness(${1-k*.25})`;})};
  addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});upd();
}

// email inquiry -> mailto
document.getElementById('ef').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);
  const body=`Name: ${f.get('n')}\nEmail: ${f.get('e')}\nWebsite: ${f.get('w')}\n\n${f.get('m')}`;
  location.href='mailto:contact@lumeracreative.agency?subject='+encodeURIComponent('Inquiry from '+f.get('n'))+'&body='+encodeURIComponent(body);});

// work cards: a site's recordings play only while its card is the one showing (not off screen, not covered by the next card)
const vcards=[...document.querySelectorAll('.pcard')];
if(document.querySelector('.devs video')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  let vt=false;
  const syncVids=()=>{vt=false;vcards.forEach((c,i)=>{const vs=c.querySelectorAll('video');if(!vs.length)return;
    const r=c.getBoundingClientRect(),n=vcards[i+1];
    const inView=r.top<innerHeight*.75&&r.bottom>innerHeight*.25;
    const covered=n&&n.getBoundingClientRect().top<r.top+r.height*.45;
    vs.forEach(v=>{if(inView&&!covered){if(v.paused){v.preload='auto';v.play().catch(()=>{})}}else if(!v.paused)v.pause()})})};
  addEventListener('scroll',()=>{if(!vt){vt=true;requestAnimationFrame(syncVids)}},{passive:true});
  addEventListener('resize',syncVids);syncVids();
}

// footer: copy the email address
document.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',async()=>{
  const status=btn.parentElement.querySelector('.copy-status'),label=btn.dataset.label||(btn.dataset.label=btn.textContent);
  let ok=false;
  try{await navigator.clipboard.writeText(btn.dataset.copy);ok=true}catch(e){
    const ta=document.createElement('textarea');ta.value=btn.dataset.copy;ta.setAttribute('readonly','');ta.className='visually-hidden';
    document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch(e2){}ta.remove()}
  btn.textContent=ok?'Copied':label;if(status)status.textContent=ok?'Email address copied.':'Copy didn’t work. Select the address instead.';
  setTimeout(()=>{btn.textContent=label;if(status)status.textContent=''},2200);
}));
