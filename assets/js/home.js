/* Lumera Creative: homepage behaviour (header line, wall of work, project explorer, search demo, inquiry email). No inline scripts: the site's policy blocks them. */
document.documentElement.classList.add('js');
// sticky header line
const head=document.getElementById('head');addEventListener('scroll',()=>head.classList.toggle('s',scrollY>10),{passive:true});

// hero: the wall of work drifts only while it is on screen
const hwall=document.querySelector('.hwall');
if(hwall&&'IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>hwall.classList.toggle('paused',!e.isIntersecting))).observe(hwall);

// email inquiry -> mailto
document.getElementById('ef').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);
  const body=`Name: ${f.get('n')}\nEmail: ${f.get('e')}\nWebsite: ${f.get('w')}\n\n${f.get('m')}`;
  location.href='mailto:contact@lumeracreative.agency?subject='+encodeURIComponent('Inquiry from '+f.get('n'))+'&body='+encodeURIComponent(body);});

// work grid: every project at once; the floating category pills narrow it down, and a tile's recordings play only while it is on screen
const tiles=[...document.querySelectorAll('.wgrid .pcard')], cats=[...document.querySelectorAll('.wcat')], wlive=document.getElementById('wlive');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PHONE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></svg>';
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

// project explorer: built from the work cards (which stay as the no-JS fallback). Pick a project on the left, see it on a laptop
// and a phone. The stage keeps the same elements and swaps their sources under a short fade, so nothing jumps.
const xp=document.getElementById('xp');
if(xp&&tiles.length){
  const P=tiles.map((t,i)=>{const q=s=>t.querySelector(s),vs=[...t.querySelectorAll('.devs video')],go=q('.pgo');
    return{i,el:t,name:q('h3').textContent,meta:q('.pmeta').firstChild.textContent.trim(),tag:q('.ptag')?.textContent||'',line:q('.pline').textContent,
      built:[...t.querySelectorAll('.pbuilt span')].map(x=>x.textContent),bgc:t.style.getPropertyValue('--bgc'),fg:t.style.getPropertyValue('--fg'),
      url:q('.fbar span')?.textContent||'',vids:vs.map(v=>({src:v.querySelector('source').getAttribute('src'),poster:v.getAttribute('poster')})),
      imgs:[...t.querySelectorAll('.trio img')].map(m=>({src:m.getAttribute('src'),alt:m.alt})),
      go:go?{href:go.getAttribute('href')||'',text:go.textContent,soon:go.classList.contains('soon')}:null}});
  const esc=x=>x.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  xp.innerHTML=`<div class="xp-rail" role="tablist" aria-label="Projects">${P.map(p=>`<button type="button" class="xp-tab" role="tab" id="xpt${p.i}" aria-controls="xps" aria-selected="false" tabindex="-1" data-i="${p.i}"><img src="${p.vids[0]?.poster||p.imgs[0]?.src}" alt="" loading="lazy"><span><b>${esc(p.name)}</b><small>${esc(p.tag)} · ${esc(p.meta)}</small></span></button>`).join('')}</div>
  <div class="xp-stage" id="xps" role="tabpanel" data-v="both"><span class="xp-hint" aria-hidden="true">Live preview</span><button type="button" class="xp-auto" aria-pressed="true"><span class="xp-ai" aria-hidden="true"></span><span class="xp-at">Auto tour</span></button><span class="xp-prog" aria-hidden="true"><i></i></span>
    <div class="xp-view">
      <div class="xp-devs"><div class="xp-desk"><div class="fbar"><i></i><i></i><i></i><span></span></div><video muted loop playsinline preload="none"></video></div><div class="xp-phone"><video muted loop playsinline preload="none"></video></div></div>
      <div class="xp-gal"><img class="main" alt=""><div class="xp-thumbs"></div></div>
    </div>
    <div class="xp-info"><div class="xp-txt"><p class="xp-n"></p><h3></h3><p class="xp-meta"><span class="xp-m"></span><span class="ptag"></span></p><p class="xp-meta xp-l"></p><ul class="xp-built"></ul></div>
      <div class="xp-act"><div class="xp-seg" role="group" aria-label="Preview size"><button type="button" data-v="both" aria-pressed="true">Both</button><button type="button" data-v="desk" aria-pressed="false">Laptop</button><button type="button" data-v="phone" aria-pressed="false">Phone</button></div>
        <a class="xp-go" target="_blank" rel="noopener"></a><button type="button" class="xp-nav" data-d="-1" aria-label="Previous project">←</button><button type="button" class="xp-nav" data-d="1" aria-label="Next project">→</button></div></div>
  </div>`;
  const $=s=>xp.querySelector(s),tabs=[...xp.querySelectorAll('.xp-tab')],stage=$('.xp-stage'),view=$('.xp-view'),info=$('.xp-info');
  const dv=$('.xp-desk video'),pv=$('.xp-phone video'),seg=$('.xp-seg'),segB=[...seg.querySelectorAll('button')],go=$('.xp-go'),gmain=$('.xp-gal .main'),thumbs=$('.xp-thumbs');
  let cur=-1,v='both',stageOn=false,swapT;
  const vis=()=>tabs.filter(t=>!t.hidden).map(t=>+t.dataset.i);
  const playStage=()=>[dv,pv].forEach(x=>{if(stageOn&&!still&&x.getAttribute('src')&&stage.dataset.v!=='gal')x.play().catch(()=>{});else x.pause()});
  const setVid=(el,m)=>{if(!m){el.removeAttribute('src');el.removeAttribute('poster');el.load();return}el.poster=m.poster;el.src=m.src;el.preload='auto'};
  function fill(p){const list=vis(),k=list.indexOf(p.i);
    stage.style.setProperty('--bgc',p.bgc);stage.style.setProperty('--fg',p.fg);stage.setAttribute('aria-labelledby','xpt'+p.i);
    if(p.vids.length){stage.dataset.v=p.vids[1]?v:'desk';$('.fbar span').textContent=p.url;setVid(dv,p.vids[0]);setVid(pv,p.vids[1]);
      dv.setAttribute('aria-label',p.name+' website on a laptop');pv.setAttribute('aria-label',p.name+' website on a phone')}
    else{stage.dataset.v='gal';setVid(dv,null);setVid(pv,null);gmain.src=p.imgs[0].src;gmain.alt=p.imgs[0].alt;
      thumbs.innerHTML=p.imgs.map((m,j)=>`<button type="button" aria-pressed="${j===0}" aria-label="Show ${esc(m.alt)}" data-j="${j}"><img src="${m.src}" alt=""></button>`).join('')}
    seg.hidden=p.vids.length<2;
    $('.xp-n').textContent=`${String(k+1).padStart(2,'0')} / ${String(list.length).padStart(2,'0')}`;$('.xp-info h3').textContent=p.name;
    $('.xp-m').textContent=p.meta;$('.xp-info .ptag').textContent=p.tag;$('.xp-l').textContent=p.line;$('.xp-built').innerHTML=p.built.map(b=>`<li>${esc(b)}</li>`).join('');
    go.hidden=!p.go;if(p.go){go.textContent=p.go.text;go.classList.toggle('soon',p.go.soon);if(p.go.soon){go.removeAttribute('href');go.setAttribute('aria-disabled','true')}else{go.href=p.go.href;go.removeAttribute('aria-disabled')}}
    playStage();}
  function pick(i,focus){if(i===cur&&!focus)return;const first=cur<0;cur=i;
    tabs.forEach(t=>{const on=+t.dataset.i===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;if(on&&focus)t.focus()});
    const rail=$('.xp-rail'),t=tabs[i];if(rail.scrollWidth>rail.clientWidth)rail.scrollTo({left:t.offsetLeft-rail.offsetLeft-16,behavior:still?'auto':'smooth'});
    clearTimeout(swapT);
    if(first||still){fill(P[i]);return}
    view.classList.add('out');info.classList.add('out');
    swapT=setTimeout(()=>{fill(P[i]);requestAnimationFrame(()=>{view.classList.remove('out');info.classList.remove('out')})},220);}
  const step=d=>{const l=vis(),k=l.indexOf(cur);pick(l[(k+d+l.length)%l.length])};
  tabs.forEach(t=>{t.addEventListener('click',()=>pick(+t.dataset.i));
    t.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const l=vis(),k=l.indexOf(+t.dataset.i);pick(l[(k+d+l.length)%l.length],true)})});
  segB.forEach(b=>b.addEventListener('click',()=>{v=b.dataset.v;stage.dataset.v=v;segB.forEach(x=>x.setAttribute('aria-pressed',x===b));playStage()}));
  xp.querySelectorAll('.xp-nav').forEach(b=>b.addEventListener('click',()=>step(+b.dataset.d)));
  thumbs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const m=P[cur].imgs[+b.dataset.j];gmain.style.opacity=0;
    setTimeout(()=>{gmain.src=m.src;gmain.alt=m.alt;gmain.style.opacity=1},150);thumbs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  // swipe the stage on touch screens to move between projects
  let sx=null;view.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  view.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50)step(dx<0?1:-1)},{passive:true});
  // the category pills narrow the list; if the open project is filtered out, open the first one left
  cats.forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.f;tabs.forEach(t=>t.hidden=!(f==='all'||P[+t.dataset.i].el.dataset.cat.split(' ').includes(f)));
    const l=vis();if(l.includes(cur)){$('.xp-n').textContent=`${String(l.indexOf(cur)+1).padStart(2,'0')} / ${String(l.length).padStart(2,'0')}`}else pick(l[0])}));
  // auto tour: moves to the next project every few seconds while the stage is on screen, until the visitor takes over
  // (any click, tap or key inside the explorer, or a category). The button pauses and restarts it.
  const autoB=$('.xp-auto'),prog=$('.xp-prog i'),DWELL=7000;let auto=!still,autoT;
  const arm=()=>{clearTimeout(autoT);prog.style.animation='none';stage.classList.toggle('touring',auto);
    if(!auto||!stageOn)return;void prog.offsetWidth;prog.style.animation=`xpprog ${DWELL}ms linear forwards`;autoT=setTimeout(()=>{step(1);arm()},DWELL)};
  const setAuto=on=>{auto=on;autoB.setAttribute('aria-pressed',on);$('.xp-at').textContent=on?'Auto tour':'Play tour';arm()};
  autoB.addEventListener('click',()=>setAuto(!auto));
  xp.addEventListener('pointerdown',e=>{if(auto&&!e.target.closest('.xp-auto'))setAuto(false)},true);
  xp.addEventListener('keydown',e=>{if(auto&&!e.target.closest('.xp-auto')&&e.key!=='Tab')setAuto(false)},true);
  cats.forEach(b=>b.addEventListener('click',()=>{if(auto)setAuto(false)}));
  if(still)setAuto(false);
  if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>{stageOn=e.isIntersecting;playStage();arm()}),{threshold:.25}).observe(stage);
  // warm the next posters so switching never shows an empty frame
  addEventListener('load',()=>P.forEach(p=>p.vids.forEach(m=>{const im=new Image();im.src=m.poster})),{once:true});
  xp.hidden=false;pick(0);
  window.lumeraPick=name=>{const p=P.find(x=>x.name===name);if(!p)return;cats[0]?.click();pick(p.i);document.getElementById('work').scrollIntoView({behavior:still?'auto':'smooth'})};
}

// "the folders": every project is a colored folder, built from the work cards above (the no-JS fallback). On a computer the
// folders are tabs over one big panel, and the tour moves to the next one every few seconds until the visitor takes over.
// On a phone they are a file drawer: tap a folder to pull it open. Recordings play only in the open folder, while it is on screen.
const fold=document.getElementById('fold');
if(fold&&tiles.length){
  const esc=x=>x.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const honest={Client:'A real client of ours.',Concept:'A concept we designed to show what’s possible.',Demo:'A working demo you can try.'};
  const P=tiles.map(t=>{const q=s=>t.querySelector(s),vs=[...t.querySelectorAll('.devs video')],go=q('.pgo');
    return{biz:t.dataset.biz,m:t.dataset.m,name:q('h3').textContent,meta:q('.pmeta').firstChild.textContent.trim(),tag:q('.ptag')?.textContent||'',
      line:q('.pline').textContent,built:[...t.querySelectorAll('.pbuilt span')].map(x=>x.textContent),bg:t.style.getPropertyValue('--bgc'),fg:t.style.getPropertyValue('--fg'),
      bar:q('.fbar span')?.textContent||'',vids:vs.map(v=>({src:v.querySelector('source').getAttribute('src'),poster:v.getAttribute('poster')})),
      imgs:[...t.querySelectorAll('.trio img')].map(m=>({src:m.getAttribute('src'),alt:m.getAttribute('alt')})),
      href:go&&go.tagName==='A'?go.getAttribute('href'):'',go:go?go.textContent.replace('↗','').trim():''}});
  const vt=m=>`<video muted loop playsinline preload="none" poster="${m.poster}" src="${m.src}" aria-hidden="true"></video>`;
  fold.innerHTML=P.map((p,i)=>`<button type="button" class="fd-h" id="fdh${i}" aria-expanded="false" aria-controls="fdb${i}" style="--bg-c:${p.bg};--fg-c:${p.fg};--i:${i}"><span class="t">${esc(p.name)}</span><small>${esc(p.tag)}</small></button>
    <div class="fd-b" id="fdb${i}" role="region" aria-labelledby="fdh${i}" hidden style="--bg-c:${p.bg};--fg-c:${p.fg}"><div class="dk-body"><div class="dk-info"><p class="dk-meta">${esc(p.meta)}</p><h3>${esc(p.name)}</h3><p class="dk-line">${esc(p.line)}</p>
      <ul class="dk-built">${p.built.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>
      <div class="dk-acts"><a class="dk-want" href="#contact" data-m="${esc(p.m||'')}">I want one like this <span aria-hidden="true">→</span></a>${p.href?`<a class="dk-see" href="${p.href}" target="_blank" rel="noopener">${esc(p.go)} <span aria-hidden="true">↗</span></a>`:''}</div>
      <p class="dk-honest">${honest[p.tag]||''}</p></div>
    <div class="dk-media">${p.vids.length?`<div class="dk-desk"><div class="fbar"><i></i><i></i><i></i><span>${esc(p.bar)}</span></div>${vt(p.vids[0])}</div>${p.vids[1]?`<div class="dk-phone">${vt(p.vids[1])}</div>`:''}`
      :`<div class="dk-trio">${p.imgs.map(m=>`<img src="${m.src}" alt="${esc(m.alt)}" loading="lazy">`).join('')}</div>`}</div></div></div>`).join('')+`<span class="fd-prog" aria-hidden="true"><i></i></span>`;
  fold.insertAdjacentHTML('afterend',`<div class="dk-end"><span>Have a project like these?</span><a class="btn gold dk-inq" href="#contact" data-m="">Inquire now <span aria-hidden="true">→</span></a></div>`);
  const heads=[...fold.querySelectorAll('.fd-h')],bodies=[...fold.querySelectorAll('.fd-b')],prog=fold.querySelector('.fd-prog i');
  const wide=matchMedia('(min-width:900px)');
  let cur=-1,near=false;
  const play=()=>bodies.forEach((b,i)=>b.querySelectorAll('video').forEach(v=>{if(i===cur&&near&&!still){v.preload='auto';v.play().catch(()=>{})}else v.pause()}));
  // open one folder (or, on a phone, close the open one). A drawer folder above the tapped one closing would pull the page up,
  // so the tapped folder is held where it was.
  function open(i,keepClosed){const h=heads[i],y=h.getBoundingClientRect().top;
    cur=(cur===i&&!wide.matches&&!keepClosed)?-1:i;
    heads.forEach((x,j)=>{x.setAttribute('aria-expanded',j===cur);bodies[j].hidden=j!==cur});
    fold.classList.toggle('none',cur<0);
    if(!wide.matches){const d=h.getBoundingClientRect().top-y;if(Math.abs(d)>1)scrollBy({top:d,behavior:'instant'})}
    play()}
  document.getElementById('stack').hidden=true;fold.hidden=false;
  // the tour: computers only (on a phone, opening folders by itself would move the page), and it stops for good once the visitor picks
  const DWELL=7000;let tour=!still,tourT;
  const arm=()=>{clearTimeout(tourT);prog.style.animation='none';fold.classList.toggle('touring',tour&&wide.matches);
    if(!tour||!near||!wide.matches)return;void prog.offsetWidth;prog.style.animation=`xpprog ${DWELL}ms linear forwards`;
    tourT=setTimeout(()=>{open((cur+1)%P.length,true);arm()},DWELL)};
  const stop=()=>{if(tour){tour=false;arm()}};
  fold.addEventListener('pointerdown',stop,true);fold.addEventListener('click',stop,true);fold.addEventListener('keydown',e=>{if(e.key!=='Tab')stop()},true);
  heads.forEach((h,i)=>{h.addEventListener('click',()=>open(i));
    h.addEventListener('keydown',e=>{if(!wide.matches)return;const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const j=(i+d+P.length)%P.length;open(j,true);heads[j].focus()})});
  wide.addEventListener('change',()=>{if(wide.matches&&cur<0)open(0,true);arm()});
  open(0,true);
  if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>{near=e.isIntersecting;play();arm()}),{threshold:.2}).observe(fold);
  // "I want one like this" and "Inquire now": the contact form with the message started
  fold.parentNode.addEventListener('click',e=>{const a=e.target.closest('.dk-want,.dk-inq');if(!a)return;e.preventDefault();const f=document.getElementById('contact');if(!f)return;
    const ta=f.querySelector('textarea');if(ta&&a.dataset.m)ta.value=a.dataset.m;
    f.scrollIntoView({behavior:still?'auto':'smooth',block:'start'});
    setTimeout(()=>{f.classList.remove('lit');void f.offsetWidth;f.classList.add('lit');f.querySelector('input')?.focus({preventScroll:true})},still?0:700);
    history.replaceState(null,'','#contact')});
  // "See it in our work" from the mirror: open that folder and bring it into view
  window.lumeraPick=name=>{const i=P.findIndex(p=>p.name===name);if(i<0)return;stop();open(i,true);
    const el=wide.matches?fold:heads[i];scrollTo({top:el.getBoundingClientRect().top+scrollY-90,behavior:still?'auto':'smooth'})};
}

// packages: a 3D carousel built from the package cards (which stay as the no-JS fallback). Arrows, swipe or the dots turn it;
// the card in front flips to show what's included. It turns by itself while on screen until the visitor takes over.
const packs=document.querySelector('.packs');
if(packs){
  const K=[...packs.querySelectorAll('.pack')].map(k=>{const pr=k.querySelector('.price'),sm=pr.querySelector('small');
    return{name:k.querySelector('h3').textContent,hot:k.classList.contains('hot'),quote:pr.classList.contains('quote'),
      price:pr.firstChild.textContent.trim(),small:sm?sm.textContent:'',items:[...k.querySelectorAll('li')].map(l=>l.textContent),
      mail:k.querySelector('a[href^="mailto:"]')?.getAttribute('href')||'',ig:k.querySelector('a[href*="instagram.com"]')?.getAttribute('href')||''}});
  const esc=x=>x.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const n=K.length,step=360/n,rad=Math.round(140/Math.tan(Math.PI/n))+40;
  const wrap=document.createElement('div');wrap.className='pc-wrap';
  wrap.innerHTML=`<div class="pc-stage"><div class="pc">${K.map((k,j)=>`<div class="pc-c${k.hot?' hot':''}" style="transform:rotateY(${j*step}deg) translateZ(${rad}px)" aria-label="${esc(k.name)}"><div class="pc-in">
    <div class="pc-f"><h3>${esc(k.name)}</h3>${k.quote?`<p class="pc-pr q">${esc(k.price)}</p><p class="pc-sub">${esc(k.small)}</p>`:`<p class="pc-pr">${esc(k.price)}<small>${esc(k.small)}</small></p><p class="pc-sub">Setup included</p>`}
      <button type="button" class="pc-flip">See what’s included <span aria-hidden="true">↻</span></button></div>
    <div class="pc-b"><h3>${esc(k.name)}</h3><ul>${k.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
      <div class="pc-acts">${k.hot?`<a class="lv lv-call sm" href="#contact" data-m="Hi, I’d like to get started with the AI Receptionist."><span class="lv-o">${PHONE}</span><span class="lv-t"><small>Incoming call</small>Get started</span></a>`
        :`${k.mail?`<a class="lv lv-id sm" href="${k.mail}"><span class="lv-o">L</span><span class="lv-t"><small>New message</small>Email us</span></a>`:''}${k.ig?`<a class="lv lv-id sm gold" href="${k.ig}" target="_blank" rel="noopener"><span class="lv-o">L</span><span class="lv-t"><small>@lumeracreative.agency</small>Instagram</span></a>`:''}`}</div>
      <button type="button" class="pc-flip back">Back <span aria-hidden="true">↻</span></button></div></div></div>`).join('')}</div></div>
    <div class="pc-ctl"><button type="button" class="pc-nav" data-d="-1" aria-label="Previous package">←</button><div class="pc-dots">${K.map((k,j)=>`<button type="button" aria-label="${esc(k.name)}" data-j="${j}"></button>`).join('')}</div><button type="button" class="pc-nav" data-d="1" aria-label="Next package">→</button></div>
    <p class="pc-name" aria-live="polite"></p>`;
  packs.after(wrap);packs.hidden=true;
  const ring=wrap.querySelector('.pc'),cs=[...ring.children],dots=[...wrap.querySelectorAll('.pc-dots button')],nm=wrap.querySelector('.pc-name');
  let i=0,spin=!still,spinT,on=false;
  const k=()=>((i%n)+n)%n;
  const set=()=>{ring.style.transform=`translateZ(${-rad}px) rotateY(${-i*step}deg)`;const f=k();nm.textContent=`${K[f].name} · ${f+1} of ${n}`;
    cs.forEach((c,j)=>{c.classList.remove('flip');c.classList.toggle('side',j!==f);c.inert=j!==f;c.setAttribute('aria-hidden',j!==f)});
    dots.forEach((d,j)=>d.setAttribute('aria-current',j===f))};
  const arm=()=>{clearInterval(spinT);if(spin&&on)spinT=setInterval(()=>{i++;set()},4500)};
  const stop=()=>{if(spin){spin=false;arm()}};
  ['pointerdown','click','keydown'].forEach(ev=>wrap.addEventListener(ev,stop,true));
  wrap.querySelectorAll('.pc-nav').forEach(b=>b.addEventListener('click',()=>{i+=+b.dataset.d;set()}));
  dots.forEach(d=>d.addEventListener('click',()=>{const j=+d.dataset.j;let dd=j-k();if(dd>n/2)dd-=n;if(dd<-n/2)dd+=n;i+=dd;set()}));
  ring.addEventListener('click',e=>{const a=e.target.closest('a');const c=e.target.closest('.pc-c');if(!c||cs.indexOf(c)!==k())return;
    if(a){if(a.dataset.m!==undefined&&a.getAttribute('href')==='#contact'){e.preventDefault();const f=document.getElementById('contact'),ta=f?.querySelector('textarea');if(ta)ta.value=a.dataset.m;
      f?.scrollIntoView({behavior:still?'auto':'smooth',block:'start'});setTimeout(()=>{f?.classList.remove('lit');void f?.offsetWidth;f?.classList.add('lit');f?.querySelector('input')?.focus({preventScroll:true})},still?0:700)}return}
    c.classList.toggle('flip');const fb=c.querySelector(c.classList.contains('flip')?'.pc-flip.back':'.pc-flip:not(.back)');if(e.target.closest('.pc-flip'))fb?.focus({preventScroll:true})});
  let sx=null,sy=0;const st=wrap.querySelector('.pc-stage');
  st.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  st.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){i+=dx<0?1:-1;set()}},{passive:true});
  set();
  if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>{on=e.isIntersecting;arm()}),{threshold:.4}).observe(st);
}

// "the mirror": type a business name and pick what you do; a concept website, phone, Instagram post and Google result appear
// in that name with colors picked for the type. Each type points to our closest real project (or to all the work, if we have none).
// "Make it real" opens the contact form with the message started. The link (?n=…&t=…#mirror) can be shared.
const mr=document.getElementById('mirror');
if(mr){
  const T={
    'Florist':{nav:['Bouquets','Weddings','About'],cta:'Order a bouquet',head:'Fresh flowers, arranged by hand.',line:'Bouquets for birthdays, weddings and just because.',post:'New this week',q:'florist near me',
      real:['Florals by Italia','Client','/assets/img/home/florals-d.jpg'],looks:[['#F5D3E0','#3D0D27','#B0356B'],['#FFF7EE','#2B2118','#C0603A'],['#E4EEDF','#1E2B1E','#4F7A45']]},
    'Restaurant':{nav:['Menu','Order','Hours'],cta:'See the menu',head:'Come hungry. Leave happy.',line:'Fresh food made to order, for dine-in or takeout.',post:'On the menu today',q:'restaurant near me',
      real:['Feisty Fish Poke','Client','/assets/img/home/feisty-menu.webp'],looks:[['#FDDE59','#12151E','#E2462F'],['#16181D','#F4EEE4','#F2A33A'],['#F3ECE1','#231A14','#2F6B4F']]},
    'Café':{nav:['Menu','Order ahead','Visit'],cta:'Order ahead',head:'Good coffee, close by.',line:'Coffee, matcha and something to eat with it.',post:'Fresh pour',q:'coffee shop near me',
      real:['AGIIT Coffee','Concept','/assets/img/home/agiit-d.jpg'],looks:[['#2A231D','#F4EDE3','#D9A860'],['#F2EBDF','#2A1E15','#8A5A3B'],['#DCE4DA','#14201A','#3E6B4E']]},
    'Bakery':{nav:['Today','Cakes','Visit'],cta:"See today's bakes",head:'Baked fresh every morning.',line:'Bread, pastries and cakes made in small batches.',post:'Out of the oven',q:'bakery near me',
      real:["BB's Bakery",'Concept','/assets/img/home/bbs-d.jpg'],looks:[['#EFE5D3','#1B1712','#B5522E'],['#FBEFF0','#2A1A1D','#C9566E'],['#26211C','#F5ECDD','#E0A458']]},
    'Sweets shop':{nav:['Sweets','Order','Catering'],cta:'Order sweets',head:'Sweets made the way we grew up with.',line:'Traditional sweets, made fresh for every occasion.',post:'Made fresh today',q:'sweet shop near me',
      real:['Maa’s Mishti & Bakes','Client','/assets/img/home/maas-d.jpg'],looks:[['#415F4D','#FFFDF8','#E8B04B'],['#FFF4E4','#3A2314','#C2412D'],['#3B1F2B','#FCEFE6','#E79A6E']]},
    'Jewelry':{nav:['Rings','Necklaces','Bracelets'],cta:'Shop the collection',head:'Pieces made to be kept.',line:'Fine jewelry for everyday and for the big days.',post:'New in',q:'jewelry store near me',
      real:['SMJewelry','Concept','/assets/img/home/smj-yellow.webp'],looks:[['#E9DECD','#1D1712','#9C7A3C'],['#111111','#F1E9DC','#D9A860'],['#F4F1F6','#1E1A26','#6B4FA0']]},
    'Salon':{nav:['Services','Team','Book'],cta:'Book a visit',head:'Look good. Feel better.',line:'Cuts, color and care from people who listen.',post:'Fresh look',q:'hair salon near me',
      looks:[['#F3E6E1','#2B1B18','#B86B5A'],['#1A1A1A','#F2EEE8','#E7B7A3'],['#EAF0EE','#18221F','#2F7A6B']]},
    'Gym':{nav:['Classes','Coaches','Join'],cta:'Book a class',head:'Train with people who care.',line:'Classes and coaching for every level.',post:'Class schedule',q:'gym near me',
      looks:[['#121212','#F4F4F0','#D7FF3A'],['#EDEDE8','#141414','#E2462F'],['#0F1E3A','#F1F3F8','#3D7BFF']]},
    'Other':{nav:['Services','About','Contact'],cta:'Get in touch',head:'Good work, done properly.',line:'Friendly service from people who know their stuff.',post:'Now open',q:'near me',
      looks:[['#F4F1EC','#121110','#3346D3'],['#1C1B19','#F4F1EC','#D9A860'],['#E8EEF6','#13202F','#2F5FB3']]}
  };
  const g=id=>document.getElementById(id);
  const form=g('mr-form'),inp=g('mr-in'),types=g('mr-types'),out=g('mr-out');
  const PH='Your Business';
  let type='Florist',look=0,cur=PH,mine=false,timer=0;
  const btns=Object.keys(T).map(k=>{const b=document.createElement('button');b.type='button';b.textContent=k;b.setAttribute('role','radio');
    b.setAttribute('aria-checked',k===type);b.addEventListener('click',()=>{type=k;look=0;btns.forEach(x=>x.setAttribute('aria-checked',x===b));render(true)});
    types.appendChild(b);return b});
  const slug=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/&/g,'and').replace(/[^a-z0-9]+/g,'')||'yourbusiness';
  const lum=h=>{const n=parseInt(h.slice(1),16);const c=[n>>16&255,n>>8&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
  const set=(f,v)=>out.querySelectorAll('[data-f="'+f+'"]').forEach(e=>{e.textContent=v});
  function render(build){
    const t=T[type],[b,f,a]=t.looks[look%t.looks.length],s=slug(cur),other=type==='Other';
    out.style.setProperty('--b',b);out.style.setProperty('--f',f);out.style.setProperty('--a',a);out.style.setProperty('--ac',lum(a)>.4?'#121110':'#ffffff');
    set('name',cur);set('mono',[...cur.trim()][0].toUpperCase());set('type',other?'Welcome':type);
    set('head',t.head);set('line',t.line);set('cta',t.cta);set('post',t.post);set('url',s+'.com');set('handle','@'+s);
    set('query',other?cur+' near me':t.q);set('gtitle',cur+' · '+(other?'Official site':type));
    const links=out.querySelector('.site-links');links.textContent='';t.nav.forEach(x=>{const sp=document.createElement('span');sp.textContent=x;links.appendChild(sp)});
    const img=g('mr-real-img'),r=t.real;
    if(r){img.hidden=false;img.src=r[2];g('mr-real-tag').textContent='Closest real project · '+r[1];g('mr-real-line').textContent=r[0];g('mr-real-go').textContent='See it in our work →'}
    else{img.hidden=true;g('mr-real-tag').textContent='Our work';g('mr-real-line').textContent='We haven’t shown a '+type.toLowerCase()+' project here yet.';g('mr-real-go').textContent='See all our work →'}
    if(other){g('mr-real-line').textContent='Every business is different.'}
    const done=mine?'Ready: '+cur+', as a concept.':'An example. Type your business name above to make it yours.';
    if(!build){g('mr-status').textContent=done;return}
    out.classList.remove('on');void out.offsetWidth;clearInterval(timer);
    const steps=['Picking colors for a '+type.toLowerCase()+'…','Setting your name…','Building the website…','Making the phone and social versions…',done];
    let i=0;g('mr-status').textContent=steps[0];
    timer=setInterval(()=>{i++;g('mr-status').textContent=steps[i];if(i>=steps.length-1)clearInterval(timer)},still?0:420);
    requestAnimationFrame(()=>out.classList.add('on'));
  }
  function go(scroll){const v=inp.value.trim();if(!v){inp.focus();return}
    cur=v;mine=true;look=0;out.hidden=false;render(true);
    history.replaceState(null,'','?n='+encodeURIComponent(v)+'&t='+encodeURIComponent(type)+'#mirror');
    if(scroll)setTimeout(()=>out.scrollIntoView({behavior:still?'auto':'smooth',block:'start'}),60)}
  form.addEventListener('submit',e=>{e.preventDefault();go(true)});
  // the preview follows the name as it is typed; "Show me" builds it properly and makes the link shareable
  inp.addEventListener('input',()=>{const v=inp.value.trim();cur=v||PH;mine=!!v;render(false)});
  g('mr-look').addEventListener('click',()=>{look++;render(false)});
  g('mr-real').addEventListener('click',e=>{const r=T[type].real;if(r&&window.lumeraPick){e.preventDefault();window.lumeraPick(r[0])}});
  g('mr-make').addEventListener('click',e=>{e.preventDefault();const f=document.getElementById('contact');if(!f)return;
    const ta=f.querySelector('textarea');if(ta)ta.value=mine?'Hi, I run '+cur+' ('+(type==='Other'?'a business':type.toLowerCase())+'). I saw the concept on your site and want to make it real.':'Hi, I saw the concept on your site and would like something like it for my business.';
    f.scrollIntoView({behavior:still?'auto':'smooth',block:'start'});
    setTimeout(()=>{f.classList.remove('lit');void f.offsetWidth;f.classList.add('lit');f.querySelector('input')?.focus({preventScroll:true})},still?0:700);
    history.replaceState(null,'','#contact')});
  // phones: the four mockups become one swipeable board, one big mockup at a time, with tabs to jump between them
  {const grid=out.querySelector('.mr-grid'),mks=[...grid.children],tabs=document.createElement('div');
    tabs.className='mr-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Concept views');
    const tb=mks.map((m,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');
      b.textContent=m.querySelector('figcaption').textContent.replace('On their phone','Phone').replace('Instagram post','Instagram').replace('On Google','Google');
      b.setAttribute('aria-selected',i===0);b.addEventListener('click',()=>grid.scrollTo({left:mks[i].offsetLeft-grid.offsetLeft,behavior:still?'auto':'smooth'}));tabs.appendChild(b);return b});
    grid.before(tabs);let raf=0;
    grid.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const i=Math.round(grid.scrollLeft/grid.clientWidth);tb.forEach((b,j)=>b.setAttribute('aria-selected',j===i))})},{passive:true})}
  const q=new URLSearchParams(location.search),n=(q.get('n')||'').trim();
  if(n){inp.value=n.slice(0,32);if(T[q.get('t')]){type=q.get('t');btns.forEach(x=>x.setAttribute('aria-checked',x.textContent===type))}
    go(false);requestAnimationFrame(()=>mr.scrollIntoView({block:'start'}))}
  // no name yet: show an example straight away, and let it build itself the first time the section comes into view
  else{out.hidden=false;render(false);
    if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();if(!mine)render(true)}},{threshold:.2});io.observe(out)}else out.classList.add('on')}
}
