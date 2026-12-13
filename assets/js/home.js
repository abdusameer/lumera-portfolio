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

// project explorer: built from the work cards (which stay as the no-JS fallback). Pick a project on the left, see it on a laptop and a phone.
const xp=document.getElementById('xp');
if(xp&&tiles.length){
  const P=tiles.map((t,i)=>{const q=s=>t.querySelector(s),vs=[...t.querySelectorAll('.devs video')],go=q('.pgo');
    return{i,el:t,name:q('h3').textContent,meta:q('.pmeta').firstChild.textContent.trim(),tag:q('.ptag')?.textContent||'',line:q('.pline').textContent,
      built:[...t.querySelectorAll('.pbuilt span')].map(x=>x.textContent),bgc:t.style.getPropertyValue('--bgc'),fg:t.style.getPropertyValue('--fg'),
      url:q('.fbar span')?.textContent||'',vids:vs.map(v=>({src:v.querySelector('source').src,poster:v.poster})),
      imgs:[...t.querySelectorAll('.trio img')].map(m=>({src:m.src,alt:m.alt})),
      go:go?{href:go.getAttribute('href')||'',text:go.textContent,soon:go.classList.contains('soon')}:null}});
  const thumb=p=>p.vids[0]?.poster||p.imgs[0]?.src;
  xp.innerHTML=`<div class="xp-rail" role="tablist" aria-label="Projects">${P.map(p=>`<button type="button" class="xp-tab" role="tab" id="xpt${p.i}" aria-controls="xps" aria-selected="false" tabindex="-1" data-i="${p.i}"><img src="${thumb(p)}" alt="" loading="lazy"><span><b>${p.name}</b><small>${p.tag} · ${p.meta}</small></span></button>`).join('')}</div>
  <div class="xp-stage" id="xps" role="tabpanel" data-v="both"><span class="xp-hint" aria-hidden="true">Live preview</span><div class="xp-view"></div><div class="xp-info"></div></div>`;
  const tabs=[...xp.querySelectorAll('.xp-tab')],stage=xp.querySelector('.xp-stage'),view=xp.querySelector('.xp-view'),info=xp.querySelector('.xp-info');
  let cur=-1,v='both';
  const vis=()=>tabs.filter(t=>!t.hidden).map(t=>+t.dataset.i);
  const playStage=()=>{const on=stageOn&&!still;view.querySelectorAll('video').forEach(x=>on?x.play().catch(()=>{}):x.pause())};
  function pick(i,focus){cur=i;const p=P[i];
    tabs.forEach(t=>{const on=+t.dataset.i===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;if(on&&focus)t.focus()});
    stage.setAttribute('aria-labelledby','xpt'+i);stage.style.setProperty('--bgc',p.bgc);stage.style.setProperty('--fg',p.fg);
    if(p.vids.length){stage.dataset.v=v;
      view.innerHTML=`<div class="xp-desk xp-in"><div class="fbar"><i></i><i></i><i></i><span>${p.url}</span></div><video muted loop playsinline poster="${p.vids[0].poster}" src="${p.vids[0].src}" aria-label="${p.name} website on a laptop"></video></div>`+
        (p.vids[1]?`<div class="xp-phone xp-in"><video muted loop playsinline poster="${p.vids[1].poster}" src="${p.vids[1].src}" aria-label="${p.name} website on a phone"></video></div>`:'');}
    else{stage.dataset.v='gal';
      view.innerHTML=`<div class="xp-gal xp-in"><img class="main" src="${p.imgs[0].src}" alt="${p.imgs[0].alt}"><div class="xp-thumbs">${p.imgs.map((m,j)=>`<button type="button" aria-pressed="${j===0}" aria-label="Show ${m.alt}" data-j="${j}"><img src="${m.src}" alt=""></button>`).join('')}</div></div>`;
      view.querySelectorAll('.xp-thumbs button').forEach(b=>b.addEventListener('click',()=>{const m=p.imgs[+b.dataset.j],main=view.querySelector('.main');main.src=m.src;main.alt=m.alt;
        view.querySelectorAll('.xp-thumbs button').forEach(x=>x.setAttribute('aria-pressed',x===b))}));}
    const list=vis(),k=list.indexOf(i);
    info.innerHTML=`<div class="xp-in"><p class="xp-n">${String(k+1).padStart(2,'0')} / ${String(list.length).padStart(2,'0')}</p><h3>${p.name}</h3><p class="xp-meta">${p.meta}<span class="ptag">${p.tag}</span></p><p class="xp-meta">${p.line}</p><ul class="xp-built">${p.built.map(b=>`<li>${b}</li>`).join('')}</ul></div>
      <div class="xp-act">${p.vids.length>1?`<div class="xp-seg" role="group" aria-label="Preview size"><button type="button" data-v="both" aria-pressed="${v==='both'}">Both</button><button type="button" data-v="desk" aria-pressed="${v==='desk'}">Laptop</button><button type="button" data-v="phone" aria-pressed="${v==='phone'}">Phone</button></div>`:''}
      ${p.go?(p.go.soon?`<span class="xp-go soon">${p.go.text}</span>`:`<a class="xp-go" href="${p.go.href}" target="_blank" rel="noopener">${p.go.text}</a>`):''}
      <button type="button" class="xp-nav" data-d="-1" aria-label="Previous project">←</button><button type="button" class="xp-nav" data-d="1" aria-label="Next project">→</button></div>`;
    info.querySelectorAll('.xp-seg button').forEach(b=>b.addEventListener('click',()=>{v=b.dataset.v;stage.dataset.v=v;info.querySelectorAll('.xp-seg button').forEach(x=>x.setAttribute('aria-pressed',x===b))}));
    info.querySelectorAll('.xp-nav').forEach(b=>b.addEventListener('click',()=>step(+b.dataset.d)));
    tabs[i].scrollIntoView({block:'nearest',inline:'nearest'});playStage();}
  const step=d=>{const l=vis(),k=l.indexOf(cur);pick(l[(k+d+l.length)%l.length])};
  tabs.forEach(t=>{t.addEventListener('click',()=>pick(+t.dataset.i));
    t.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const l=vis(),k=l.indexOf(+t.dataset.i);pick(l[(k+d+l.length)%l.length],true)})});
  // the category pills narrow the list; if the open project is filtered out, open the first one left
  cats.forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.f;tabs.forEach(t=>t.hidden=!(f==='all'||P[+t.dataset.i].el.dataset.cat.split(' ').includes(f)));
    const l=vis();pick(l.includes(cur)?cur:l[0])}));
  let stageOn=false;
  if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>{stageOn=e.isIntersecting;playStage()}),{threshold:.3}).observe(stage);
  xp.hidden=false;pick(0);
  window.lumeraPick=name=>{const p=P.find(x=>x.name===name);if(!p)return;cats[0]?.click();pick(p.i);document.getElementById('work').scrollIntoView({behavior:still?'auto':'smooth'})};
}

// "be the answer": a search types itself and one of our projects comes up. An illustration of what marketing does, not real rankings.
const ans=document.getElementById('answer');
if(ans){const Q=JSON.parse(ans.dataset.q),ty=ans.querySelector('.ba-typed'),res=ans.querySelector('.ba-res'),qs=[...ans.querySelectorAll('.ba-q')];
  let qi=0,tt=[],run=false;
  const clear=()=>{tt.forEach(clearTimeout);tt=[]};
  function show(i,instant){clear();qi=i;const q=Q[i];qs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));res.classList.remove('in');
    const fill=()=>{res.querySelector('b').textContent=q.name;res.querySelector('.ba-line').textContent=q.line;const im=res.querySelector('img');im.src=q.img;im.alt=q.name+' website';
      res.querySelector('.ba-see').onclick=()=>window.lumeraPick&&window.lumeraPick(q.name);res.classList.add('in');
      if(run)tt.push(setTimeout(()=>show((qi+1)%Q.length),4600))};
    if(instant||still){ty.textContent=q.q;fill();return}
    ty.textContent='';[...q.q].forEach((c,k)=>tt.push(setTimeout(()=>{ty.textContent=q.q.slice(0,k+1)},60*k)));tt.push(setTimeout(fill,60*q.q.length+400))}
  qs.forEach((b,j)=>b.addEventListener('click',()=>{run=false;show(j,true)}));
  show(0,true);
  if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!run&&!ans.dataset.touched){run=true;ans.dataset.touched=1;show(0)}else if(!e.isIntersecting){run=false;clear()}}),{threshold:.4}).observe(ans);
  qs.forEach(b=>b.addEventListener('click',()=>ans.dataset.touched=1));
}
