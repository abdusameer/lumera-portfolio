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

// "the stack": every project is a big card in its own color, built from the work cards above (the no-JS fallback). Scrolling
// brings the next card up over the last; the covered ones sink back a little. Recordings play only on the card in front.
const deck=document.getElementById('deck');
if(deck&&tiles.length){
  const esc=x=>x.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const honest={Client:'A real client of ours.',Concept:'A concept we designed to show what’s possible.',Demo:'A working demo you can try.'};
  const P=tiles.map(t=>{const q=s=>t.querySelector(s),vs=[...t.querySelectorAll('.devs video')],go=q('.pgo');
    return{biz:t.dataset.biz,m:t.dataset.m,name:q('h3').textContent,meta:q('.pmeta').firstChild.textContent.trim(),tag:q('.ptag')?.textContent||'',
      line:q('.pline').textContent,built:[...t.querySelectorAll('.pbuilt span')].map(x=>x.textContent),bg:t.style.getPropertyValue('--bgc'),fg:t.style.getPropertyValue('--fg'),
      bar:q('.fbar span')?.textContent||'',vids:vs.map(v=>({src:v.querySelector('source').getAttribute('src'),poster:v.getAttribute('poster')})),
      imgs:[...t.querySelectorAll('.trio img')].map(m=>({src:m.getAttribute('src'),alt:m.getAttribute('alt')})),
      href:go&&go.tagName==='A'?go.getAttribute('href'):'',go:go?go.textContent.replace('↗','').trim():''}});
  const vt=m=>`<video muted loop playsinline preload="none" poster="${m.poster}" src="${m.src}" aria-hidden="true"></video>`;
  deck.innerHTML=P.map((p,i)=>`<li class="dk" style="--i:${i}"><article class="dk-card" style="--bg-c:${p.bg};--fg-c:${p.fg}" aria-labelledby="dk${i}">
    <header class="dk-tab"><span class="n">${String(i+1).padStart(2,'0')}</span><span class="t">${esc(p.name)}</span><span class="g">${esc(p.tag)}${p.biz?' · '+esc(p.biz):''}</span></header>
    <div class="dk-body"><div class="dk-info"><p class="dk-meta">${esc(p.meta)}</p><h3 id="dk${i}">${esc(p.name)}</h3><p class="dk-line">${esc(p.line)}</p>
      <ul class="dk-built">${p.built.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>
      <div class="dk-acts"><a class="dk-want" href="#contact" data-m="${esc(p.m||'')}">I want one like this <span aria-hidden="true">→</span></a>${p.href?`<a class="dk-see" href="${p.href}" target="_blank" rel="noopener">${esc(p.go)} <span aria-hidden="true">↗</span></a>`:''}</div>
      <p class="dk-honest">${honest[p.tag]||''}</p></div>
    <div class="dk-media">${p.vids.length?`<div class="dk-desk"><div class="fbar"><i></i><i></i><i></i><span>${esc(p.bar)}</span></div>${vt(p.vids[0])}</div>${p.vids[1]?`<div class="dk-phone">${vt(p.vids[1])}</div>`:''}`
      :`<div class="dk-trio">${p.imgs.map(m=>`<img src="${m.src}" alt="${esc(m.alt)}" loading="lazy">`).join('')}</div>`}</div></div>
  </article></li>`).join('')+`<li class="dk-end"><span>Have a project like these?</span><a class="btn gold dk-inq" href="#contact" data-m="">Inquire now <span aria-hidden="true">→</span></a></li>`;
  const cards=[...deck.querySelectorAll('.dk')];
  document.getElementById('stack').hidden=true;deck.hidden=false;
  // how far each card is covered by the next one (0 to 1): it sinks back that much. The front card plays its recordings.
  let raf=0,front=-1,near=false;
  const tick=()=>{raf=0;const H=innerHeight;let f=0;
    cards.forEach((c,i)=>{const r=c.getBoundingClientRect();if(r.top<H*.55)f=i;
      const n=cards[i+1];let t=0;if(n&&!still&&!c.classList.contains('flat')&&!n.classList.contains('flat')){const nr=n.getBoundingClientRect(),h=r.height||1;t=Math.min(1,Math.max(0,(r.top+h-nr.top)/h))}
      c.firstElementChild.style.setProperty('--t',t.toFixed(3))});
    if(f!==front||!near){front=f;cards.forEach((c,i)=>c.querySelectorAll('video').forEach(v=>{if(i===front&&near&&!still){v.preload='auto';v.play().catch(()=>{})}else v.pause()}))}};
  const ask=()=>{if(!raf)raf=requestAnimationFrame(tick)};
  // a card taller than the screen would hide its own buttons under the next one: those cards scroll normally instead
  const fitCheck=()=>{cards.forEach(c=>{c.classList.remove('flat');const top=parseFloat(getComputedStyle(c).top)||0;
    if(c.firstElementChild.offsetHeight>innerHeight-top-12)c.classList.add('flat')});ask()};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',fitCheck);fitCheck();
  if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>{near=e.isIntersecting;front=-2;ask()}),{threshold:0}).observe(deck);
  // "I want one like this" and "Inquire now": the contact form with the message started
  deck.addEventListener('click',e=>{const a=e.target.closest('.dk-want,.dk-inq');if(!a)return;e.preventDefault();const f=document.getElementById('contact');if(!f)return;
    const ta=f.querySelector('textarea');if(ta&&a.dataset.m)ta.value=a.dataset.m;
    f.scrollIntoView({behavior:still?'auto':'smooth',block:'start'});
    setTimeout(()=>{f.classList.remove('lit');void f.offsetWidth;f.classList.add('lit');f.querySelector('input')?.focus({preventScroll:true})},still?0:700);
    history.replaceState(null,'','#contact')});
  window.lumeraPick=name=>{const i=P.findIndex(p=>p.name===name);if(i<0)return;const c=cards[i];
    scrollTo({top:deck.getBoundingClientRect().top+scrollY+(c.offsetTop-deck.offsetTop)-90,behavior:still?'auto':'smooth'})};
}

// "be the answer": the search types itself, the results load, and one of our client projects pops up at the top. Then it moves
// on to the next search, on its own, for as long as the section is on screen. Clicking a search types that one out the same way.
// An illustration of what marketing does, not real rankings: the card says "Example result".
const ans=document.getElementById('answer');
if(ans){const Q=JSON.parse(ans.dataset.q),ty=ans.querySelector('.ba-typed'),res=ans.querySelector('.ba-res'),qs=[...ans.querySelectorAll('.ba-q')],st=ans.querySelector('.ba-st');
  let qi=0,tt=[],onScreen=false;
  const clear=()=>{tt.forEach(clearTimeout);tt=[]};
  const later=(f,ms)=>tt.push(setTimeout(f,ms));
  const fill=q=>{res.querySelector('b').textContent=q.name;res.querySelector('.ba-line').textContent=q.line;
    res.querySelector('.ba-fav').textContent=q.name.charAt(0);const d=res.querySelector('.ba-site');d.hidden=!q.site;res.querySelector('.ba-dom').textContent=q.site||'';
    const im=res.querySelector('.ba-prev img');im.src=q.img;im.alt=q.name+' website';
    res.querySelector('.ba-see').onclick=()=>window.lumeraPick&&window.lumeraPick(q.name)};
  const show=q=>{fill(q);res.classList.remove('search');res.classList.add('in')};
  function run(i,hold){clear();qi=i;const q=Q[i];qs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
    if(still){ty.textContent=q.q;show(q);return}
    res.classList.remove('in','search');
    // erase what is there, type the new search, "search", pop the result, wait, go on to the next
    const old=ty.textContent;let t=0;
    for(let k=old.length;k>=0;k--)later(()=>{ty.textContent=old.slice(0,k)},t+=22);
    t+=180;[...q.q].forEach((c,k)=>later(()=>{ty.textContent=q.q.slice(0,k+1)},t+=65));
    later(()=>{st.textContent=`Searching “${q.q}”…`;res.classList.add('search')},t+=250);
    later(()=>show(q),t+=900);
    later(()=>{if(onScreen)run((qi+1)%Q.length)},t+(hold||4600));}
  qs.forEach((b,j)=>b.addEventListener('click',()=>run(j,7000)));
  run(0);
  if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>{const was=onScreen;onScreen=e.isIntersecting;
    if(onScreen&&!was)run(qi);else if(!onScreen)clear()}),{threshold:.3}).observe(ans);
  // "Push your business": the contact form, with the message started
  ans.addEventListener('click',e=>{if(!e.target.closest('.ba-inq'))return;e.preventDefault();const f=document.getElementById('contact');if(!f)return;
    const ta=f.querySelector('textarea');if(ta)ta.value='I want to push my business: more customers finding me on Google, Instagram and AI search. Can you help?';
    f.scrollIntoView({behavior:still?'auto':'smooth',block:'start'});
    setTimeout(()=>{f.classList.remove('lit');void f.offsetWidth;f.classList.add('lit');f.querySelector('input')?.focus({preventScroll:true})},still?0:700);
    history.replaceState(null,'','#contact')});
}

