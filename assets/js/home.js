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
  // 0 found (ad / Google listing / AI answer) -> 1 website -> 2 receptionist answers -> 3 order lands in the CRM
  scene.dataset.p='f';scene.classList.remove('answered');scene.classList.add('aim');bbs.forEach(b=>b.classList.remove('in'));word(0);
  const tap=ms=>{at(ms,()=>{cur.classList.add('tap');rip.classList.remove('go');void rip.offsetWidth;rip.classList.add('go')});at(ms+200,()=>cur.classList.remove('tap'))};
  tap(1800);
  at(2600,()=>{scene.dataset.p='0';word(1)});
  tap(3900);
  at(4900,()=>{scene.dataset.p='1';word(2)});
  at(6500,()=>scene.classList.add('answered'));
  bbs.forEach((b,i)=>at(6900+i*900,()=>b.classList.add('in')));
  at(10600,()=>{scene.dataset.p='2';word(3)});
  at(12400,()=>scene.dataset.p='3');
  at(15600,loop);
}
if(matchMedia('(prefers-reduced-motion: reduce)').matches){scene.dataset.p='3';scene.classList.add('answered');bbs.forEach(b=>b.classList.add('in'))}
else{
  // start the story once the black opening has wiped away (and the hero has faded in), so the first step isn't missed
  let started=false;const go=d=>{if(started)return;started=true;setTimeout(loop,d)};
  if(document.documentElement.classList.contains('opening')){document.addEventListener('lumera:opened',()=>go(900),{once:true});setTimeout(()=>go(0),5000)}else go(0);
  // gentle depth on mouse move (desktop only)
  if(matchMedia('(pointer:fine)').matches){const L=[['.sc-web',-6],['.sc-phone',12],['.sc-note',9],['.sc-find',7]].map(([q,k])=>[scene.querySelector(q),k]);
    scene.addEventListener('pointermove',e=>{const r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      L.forEach(([el,k])=>el.style.translate=`${x*k}px ${y*k}px`)});
    scene.addEventListener('pointerleave',()=>L.forEach(([el])=>el.style.translate=''));}
}

// email inquiry -> mailto
document.getElementById('ef').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);
  const body=`Name: ${f.get('n')}\nEmail: ${f.get('e')}\nWebsite: ${f.get('w')}\n\n${f.get('m')}`;
  location.href='mailto:contact@lumeracreative.agency?subject='+encodeURIComponent('Inquiry from '+f.get('n'))+'&body='+encodeURIComponent(body);});

// work grid: every project at once; the floating category pills narrow it down, and a tile's recordings play only while it is on screen
const tiles=[...document.querySelectorAll('.wgrid .pcard')], cats=[...document.querySelectorAll('.wcat')], wlive=document.getElementById('wlive');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
cats.forEach(b=>{const f=b.dataset.f,n=f==='all'?tiles.length:tiles.filter(t=>t.dataset.cat.split(' ').includes(f)).length;
  b.querySelector('.wn').textContent=n;if(!n)b.hidden=true;});
cats.forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.f;
  cats.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  let o=0;tiles.forEach(t=>{const show=f==='all'||t.dataset.cat.split(' ').includes(f);t.hidden=!show;t.classList.remove('win');
    if(show&&!still){void t.offsetWidth;t.style.setProperty('--o',o++);t.classList.add('win');}});
  const n=tiles.filter(t=>!t.hidden).length;if(wlive)wlive.textContent=`Showing ${n} project${n===1?'':'s'}: ${b.firstChild.textContent.trim()}.`;
  syncVids();}));
const onScreen=new Set();
const syncVids=()=>{if(still)return;tiles.forEach(t=>{const on=onScreen.has(t)&&!t.hidden;t.querySelectorAll('video').forEach(v=>{
  if(on){if(v.paused){v.preload='auto';v.play().catch(()=>{})}}else if(!v.paused)v.pause();});});};
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?onScreen.add(e.target):onScreen.delete(e.target));syncVids();},{threshold:.35});
  tiles.forEach(t=>io.observe(t));}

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
