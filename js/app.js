(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const AR=n=>Number(n).toLocaleString('ar-EG');
const LESSONS=window.LESSONS, Q=window.QUESTIONS, SUMS=window.SUMMARIES;
const byId=Object.fromEntries(LESSONS.map(l=>[l.id,l]));
const UNIT_NAMES={1:'الوحدة الأولى: الذكاء الاصطناعي وحماية بياناتنا الرقمية',2:'الوحدة التانية: تصميم وإنشاء مواقع الويب'};
const LNUM=['','الأول','التاني','التالت','الرابع'];
const KIND={tf:'صح ولا غلط',mcq:'اختار',fill:'أكمل (اختار)',essay:'كان مقالي ← اختار'};
const LETTERS=['أ','ب','ج','د'];
/* ---------- state ---------- */
const KEY='ict2_state_v1';
const S=Object.assign({done:{},prog:{},best:{},wrong:[],ans:0,cor:0,set:{theme:'auto',fs:17,lite:null,hap:true}},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}})());
S.set=Object.assign({theme:'auto',fs:17,lite:null,hap:true},S.set||{});
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},150)};
/* ---------- icons ---------- */
const I={
chev:'<svg class="chev" viewBox="0 0 8 14"><path d="M1 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
back:'<svg viewBox="0 0 13 21"><path d="M2 2l8.5 8.5L2 19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
book:'<svg viewBox="0 0 28 28" fill="currentColor"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11c1.3 0 2.3.6 3 1.4.7-.8 1.7-1.4 3-1.4h5.5c.8 0 1.5.7 1.5 1.5v15c0 .8-.7 1.5-1.5 1.5H17c-1.1 0-2 .6-2.4 1.5h-1.2C13 22.6 12.1 22 11 22H5.5C4.7 22 4 21.3 4 20.5v-15zm9 1.8C12.6 6.5 11.9 6 11 6H6v14h5c.7 0 1.4.2 2 .5V7.3zm2 13.2c.6-.3 1.3-.5 2-.5h5V6h-5c-.9 0-1.6.5-2 1.3v13.2z"/></svg>',
doc:'<svg viewBox="0 0 28 28" fill="currentColor"><path d="M8 3h8.6c.5 0 1 .2 1.4.6l5.4 5.4c.4.4.6.9.6 1.4V23c0 1.1-.9 2-2 2H8c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2zm0 2v18h14V11h-4.5c-1.1 0-2-.9-2-2V5H8zm9.5.8V9H21l-3.5-3.2zM10 14h10v1.8H10V14zm0 4h10v1.8H10V18zm0-8h4v1.8h-4V10z"/></svg>',
quiz:'<svg viewBox="0 0 28 28" fill="currentColor"><path d="M14 3a11 11 0 110 22 11 11 0 010-22zm0 2a9 9 0 100 18 9 9 0 000-18zm0 12.6a1.3 1.3 0 110 2.6 1.3 1.3 0 010-2.6zM14 7.5c2.3 0 4 1.5 4 3.5 0 1.6-.9 2.5-2 3.2-.9.5-1.1.8-1.1 1.5v.4h-1.9v-.5c0-1.3.6-2 1.6-2.6.9-.6 1.4-1 1.4-1.9 0-1-.8-1.8-2-1.8s-2 .8-2.1 2H10c.1-2.3 1.8-3.8 4-3.8z"/></svg>',
gear:'<svg viewBox="0 0 28 28" fill="currentColor"><path d="M12.4 3h3.2l.6 2.9c.7.2 1.4.5 2 .9l2.5-1.6 2.3 2.3-1.6 2.5c.4.6.7 1.3.9 2l2.9.6v3.2l-2.9.6c-.2.7-.5 1.4-.9 2l1.6 2.5-2.3 2.3-2.5-1.6c-.6.4-1.3.7-2 .9l-.6 2.9h-3.2l-.6-2.9c-.7-.2-1.4-.5-2-.9l-2.5 1.6-2.3-2.3 1.6-2.5c-.4-.6-.7-1.3-.9-2L3 15.6v-3.2l2.9-.6c.2-.7.5-1.4.9-2L5.2 7.3l2.3-2.3 2.5 1.6c.6-.4 1.3-.7 2-.9l.4-2.7zM14 10a4 4 0 100 8 4 4 0 000-8zm0 2a2 2 0 110 4 2 2 0 010-4z"/></svg>',
search:'<svg viewBox="0 0 16 16"><circle cx="6.8" cy="6.8" r="5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.5 10.5L15 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'};
/* ---------- theme / settings ---------- */
const root=document.documentElement;
function applySettings(){
  const dark=S.set.theme==='dark'||(S.set.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.theme=dark?'dark':'light';
  $('meta[name=theme-color]').setAttribute('content',dark?'#000000':'#F2F2F7');
  root.style.setProperty('--fs',S.set.fs+'px');
  root.classList.toggle('lite',!!S.set.lite);
  try{window.Android&&window.Android.setDark&&window.Android.setDark(dark)}catch(e){}
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applySettings);
const vib=ms=>{if(S.set.hap&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1900)}
function alertBox(title,msg,acts){return new Promise(res=>{const o=document.createElement('div');o.className='overlay';o.innerHTML=`<div class="alert" role="alertdialog" aria-modal="true"><h4>${esc(title)}</h4><p>${esc(msg)}</p><div class="acts">${acts.map((a,i)=>`<button type="button" data-i="${i}" class="${a.cls||''}">${esc(a.t)}</button>`).join('')}</div></div>`;o.addEventListener('click',e=>{const b=e.target.closest('button');if(b){o.remove();res(+b.dataset.i)}});document.body.appendChild(o);o.querySelector('button').focus()})}
/* ---------- navigation ---------- */
const TABS=['lessons','sums','quiz','settings'];
const stacks={lessons:[],sums:[],quiz:[],settings:[]};
let cur='lessons', busy=false, histDepth=0, skipPop=0;
const histTabs=[];
function tabEl(t){return $(`.tab[data-tab="${t}"]`)}
function makePage({title,back,large,action,body,cls}){
  const p=document.createElement('div');p.className='page '+(cls||'');
  p.innerHTML=`<header class="navbar${large?'':' always'}">${back?`<button type="button" class="back" aria-label="رجوع">${I.back}<span>${esc(back)}</span></button>`:''}<div class="nav-title">${esc(title||'')}</div>${action?`<button type="button" class="nav-act">${esc(action)}</button>`:''}<i class="prog-line"></i></header><div class="scroller"><div class="wrap">${large?`<h1 class="large">${esc(title)}</h1>`:''}<div class="body"></div></div></div>`;
  const nb=$('.navbar',p), sc=$('.scroller',p);
  let tk=false;
  sc.addEventListener('scroll',()=>{if(tk)return;tk=true;requestAnimationFrame(()=>{tk=false;nb.classList.toggle('solid',sc.scrollTop>(large?44:4));p._onScroll&&p._onScroll(sc)})},{passive:true});
  if(back)$('.back',p).addEventListener('click',()=>goBack());
  const b=$('.body',p); if(typeof body==='string')b.innerHTML=body; else if(body)b.appendChild(body);
  return p;
}
function setRoot(tab,page){const t=tabEl(tab);t.innerHTML='';page.classList.add('top');t.appendChild(page);stacks[tab]=[page]}
function push(page,tab=cur){
  if(busy)return;ensureRoot(tab); const st=stacks[tab], prev=st[st.length-1], t=tabEl(tab);
  page.classList.add('enter','top');t.appendChild(page);st.push(page);
  histTabs.push(tab);histDepth++;const hd=histDepth;setTimeout(()=>history.pushState({d:hd},''),0);
  updateTabbar();
  if(tab!==cur){page.classList.remove('enter');prev.classList.add('behind','hidden');prev.classList.remove('top');return}
  busy=true;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{page.classList.add('anim');prev.classList.add('anim');page.classList.remove('enter');prev.classList.add('behind');prev.classList.remove('top');
    done(page,()=>{page.classList.remove('anim');prev.classList.remove('anim');prev.classList.add('hidden');busy=false;page._onShow&&page._onShow()})}));
}
function done(el,cb){let f=false;const fin=()=>{if(f)return;f=true;el.removeEventListener('transitionend',h);cb()};const h=e=>{if(e.target===el&&e.propertyName==='transform')fin()};el.addEventListener('transitionend',h);setTimeout(fin,600)}
function popTab(tab,animate=true,fromX){
  const st=stacks[tab];if(st.length<2)return;const top=st.pop(),prev=st[st.length-1];
  prev.classList.remove('hidden');prev.classList.add('top');
  updateTabbar();
  if(!animate||tab!==cur){top.remove();prev.classList.remove('behind');prev._onShow&&prev._onShow();return}
  busy=true;
  requestAnimationFrame(()=>{top.classList.add('anim');prev.classList.add('anim');top.style.transform='';prev.style.transform='';top.classList.add('enter');prev.classList.remove('behind');
    done(top,()=>{top.remove();prev.classList.remove('anim');busy=false;prev._onShow&&prev._onShow()})});
}
function goBack(){if(busy)return;if(stacks[cur].length>1)history.back()}
window.addEventListener('popstate',e=>{
  if(skipPop>0){skipPop--;return}
  const target=(e.state&&e.state.d)||0;
  while(histDepth>target&&histTabs.length){
    histDepth--;const tab=histTabs.pop();const last=histDepth===target;
    const top=stacks[tab][stacks[tab].length-1];if(top&&top._beforeLeave)top._beforeLeave();
    if(last&&tab!==cur)switchTab(tab,true);
    busy=false;popTab(tab,last);
  }
  histDepth=target;
});
const ROOTS={lessons:()=>lessonsRoot(),sums:()=>sumsRoot(),quiz:()=>quizRoot(),settings:()=>settingsRoot()};
function ensureRoot(t){if(!stacks[t].length)setRoot(t,ROOTS[t]())}
function switchTab(t,silent){ensureRoot(t);
  if(t===cur&&!silent){const st=stacks[t];if(st.length>1){const n=st.length-1;if(histTabs.slice(-n).every(x=>x===t))history.go(-n)}else{const sc=$('.scroller',st[0]);sc&&sc.scrollTo({top:0,behavior:'smooth'})}return}
  $(`.tab[data-tab="${cur}"]`).classList.remove('on');cur=t;tabEl(t).classList.add('on');
  $$('.tabbar button').forEach(b=>{b.classList.toggle('on',b.dataset.t===t);b.setAttribute('aria-selected',b.dataset.t===t)});
  updateTabbar();const top=stacks[t][stacks[t].length-1];top&&top._onShow&&top._onShow();
}
function updateTabbar(){const st=stacks[cur];const top=st&&st[st.length-1];$('.tabbar').classList.toggle('hide',!!(top&&top.classList.contains('no-tabbar')))}
/* edge swipe back (RTL: from right edge toward left) */
(function(){let sx=0,sy=0,act=false,page=null,prev=null,w=0,lastX=0,lastT=0,v=0,dec=false;
document.addEventListener('touchstart',e=>{if(busy)return;const t=e.touches[0];w=innerWidth;if(t.clientX<w-28)return;const st=stacks[cur];if(st.length<2)return;page=st[st.length-1];prev=st[st.length-2];sx=t.clientX;sy=t.clientY;act=true;dec=false;lastX=sx;lastT=e.timeStamp;v=0},{passive:true});
document.addEventListener('touchmove',e=>{if(!act)return;const t=e.touches[0];const dx=sx-t.clientX,dy=Math.abs(t.clientY-sy);
 if(!dec){if(Math.abs(dx)<8&&dy<8)return;dec=true;if(dy>Math.abs(dx)||dx<0){act=false;return}prev.classList.remove('hidden')}
 const d=Math.max(0,dx);v=(lastX-t.clientX)/Math.max(1,e.timeStamp-lastT);lastX=t.clientX;lastT=e.timeStamp;
 page.style.transform=`translate3d(${-d}px,0,0)`;prev.style.transform=`translate3d(${28*(1-d/w)}%,0,0)`},{passive:true});
document.addEventListener('touchend',e=>{if(!act)return;act=false;if(!dec){return}if(e.timeStamp-lastT>90)v=0;
 const m=new DOMMatrix(getComputedStyle(page).transform);const d=-m.m41;
 if(d>w*.33||v>.45){page._beforeLeave&&page._beforeLeave();const st=stacks[cur];st.pop();prev.classList.add('top');busy=true;histTabs.pop();histDepth--;skipPop++;history.back();
   page.classList.add('anim');prev.classList.add('anim');requestAnimationFrame(()=>{page.style.transform='translate3d(-100%,0,0)';prev.style.transform='translate3d(0,0,0)'});
   done(page,()=>{page.remove();prev.classList.remove('anim','behind');prev.style.transform='';busy=false;updateTabbar();prev._onShow&&prev._onShow()})}
 else{page.classList.add('anim');prev.classList.add('anim');requestAnimationFrame(()=>{page.style.transform='';prev.style.transform=''});done(page,()=>{page.classList.remove('anim');prev.classList.remove('anim');prev.classList.add('hidden')})}
});})();
/* press feedback for rows */
document.addEventListener('pointerdown',e=>{const r=e.target.closest('.row');if(r){r.classList.add('pressed');const up=()=>{r.classList.remove('pressed');removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up);setTimeout(up,600)}},{passive:true});
/* ---------- segmented ---------- */
function seg(items,val,onChange){const d=document.createElement('div');d.className='seg';d.setAttribute('role','tablist');
 d.innerHTML=`<i class="thumb"></i>`+items.map(([v,t])=>`<button type="button" role="tab" data-v="${v}">${esc(t)}</button>`).join('');
 const th=$('.thumb',d);const set=(v,fire)=>{const bs=$$('button',d);const i=Math.max(0,bs.findIndex(b=>b.dataset.v==v));bs.forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-selected',j===i)});th.style.width=`calc((100% - 4px)/${bs.length})`;th.style.transform=`translateX(${-100*i}%)`;if(fire)onChange(bs[i].dataset.v)};
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(b){vib(5);set(b.dataset.v,true)}});set(val);d._set=set;return d}
function toggle(on,onChange){const b=document.createElement('button');b.type='button';b.className='sw-t'+(on?' on':'');b.setAttribute('role','switch');b.setAttribute('aria-checked',on);b.addEventListener('click',()=>{on=!on;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);vib(5);onChange(on)});return b}
/* ---------- LESSONS TAB ---------- */
function lessonRow(l){const p=S.prog[l.id]||0;return `<button type="button" class="row" data-open="${l.id}"><span class="ic lg" style="background:${l.color}22">${l.icon}</span><span class="tx"><span class="t1">${esc(l.title)}</span><span class="t2">الدرس ${LNUM[l.num]} • ص ${l.pages}</span>${p>0&&!S.done[l.id]?`<span class="mini-prog"><i style="width:${p}%"></i></span>`:''}</span>${S.done[l.id]?'<span class="check">✓</span>':''}${I.chev}</button>`}
function lessonsRoot(){
  const nDone=LESSONS.filter(l=>S.done[l.id]).length;const pct=Math.round(nDone/LESSONS.length*100);
  const p=makePage({title:'الدروس',large:true,body:`
  <label class="search"><span>${I.search}</span><input type="search" placeholder="دوّر في الشرح…" aria-label="بحث في الدروس" enterkeyhint="search"><button type="button" class="clr" aria-label="مسح">✕</button></label>
  <div class="results"></div><div class="main">
  <div class="card hero" style="margin-top:8px"><div class="ring" style="--p:${pct};--c:var(--green)"><b>${AR(nDone)}/${AR(LESSONS.length)}</b></div><div><h3>${nDone===LESSONS.length?'خلّصت المنهج كله! 🏆':nDone?'كمّل يا بطل، إنت ماشي صح 💪':'يلا نبدأ المذاكرة 📚'}</h3><p>الشرح كله بالمصري ومقسّم على ${AR(LESSONS.length)} دروس في وحدتين</p></div></div>
  ${[1,2].map(u=>`<div class="section-h">${UNIT_NAMES[u]}</div><div class="group">${LESSONS.filter(l=>l.unit===u).map(lessonRow).join('')}</div>`).join('')}
  <div class="section-f">كتاب الكمبيوتر وتكنولوجيا المعلومات والاتصالات – تانية إعدادي – الترم الأول</div></div>`});
  const inp=$('input',p),lab=$('.search',p),res=$('.results',p),main=$('.main',p);
  let st;inp.addEventListener('input',()=>{clearTimeout(st);st=setTimeout(()=>{const q=inp.value.trim();lab.classList.toggle('has',!!q);if(q.length<2){res.innerHTML='';main.style.display='';return}main.style.display='none';res.innerHTML=searchHTML(q)},140)});
  $('.clr',p).addEventListener('click',()=>{inp.value='';inp.dispatchEvent(new Event('input'));inp.focus()});
  p.addEventListener('click',e=>{const r=e.target.closest('[data-open]');if(r){vib(4);openLesson(r.dataset.open,r.dataset.sec)}});
  p._refresh=()=>{const np=lessonsRoot();setRoot('lessons',np);};
  return p;
}
let plainIdx=null;
function searchHTML(q){
  if(!plainIdx){const d=document.createElement('div');plainIdx=[];LESSONS.forEach(l=>l.sections.forEach((s,i)=>{d.innerHTML=s.h;plainIdx.push({l,i,t:s.t,x:(d.textContent||'').replace(/\s+/g,' ')})}))}
  const ql=q.toLowerCase();const hits=plainIdx.filter(o=>o.t.toLowerCase().includes(ql)||o.x.toLowerCase().includes(ql)).slice(0,40);
  if(!hits.length)return `<div class="empty">مفيش نتايج لـ "${esc(q)}" 🤷‍♂️<br>جرّب كلمة تانية</div>`;
  return `<div class="section-h">${AR(hits.length)} نتيجة</div><div class="group">${hits.map(o=>{const k=o.x.toLowerCase().indexOf(ql);const snip=k>=0?o.x.slice(Math.max(0,k-40),k+80):o.x.slice(0,100);const hl=esc(snip).replace(new RegExp(esc(q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),m=>`<mark class="hl">${m}</mark>`);return `<button type="button" class="row" data-open="${o.l.id}" data-sec="${o.i}"><span class="ic" style="background:${o.l.color}">${o.l.icon}</span><span class="tx"><span class="t1">${esc(o.t)}</span><span class="t2">…${hl}…</span></span>${I.chev}</button>`}).join('')}</div>`;
}
function openLesson(id,sec){
  const l=byId[id];const qn=Q.filter(q=>q.l===id).length;
  const p=makePage({title:l.title.length>26?l.title.slice(0,24)+'…':l.title,back:'الدروس',body:`
  <div class="lesson-head"><div class="big-ic" style="background:${l.color}22">${l.icon}</div><div><div class="kicker" style="color:${l.color}">الوحدة ${l.unit===1?'الأولى':'التانية'} • الدرس ${LNUM[l.num]} • ص ${l.pages}</div><h1>${esc(l.title)}</h1><div class="en">${esc(l.en)}</div></div></div>
  <div class="card"><div class="kicker" style="margin-bottom:4px">في آخر الدرس هتكون قادر:</div><ul class="goals">${l.goals.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></div>
  <div class="section-h">فهرس الدرس</div><div class="group toc">${l.sections.map((s,i)=>`<button type="button" class="row" data-go="${i}"><span class="num">${AR(i+1)}</span><span class="tx"><span class="t1">${esc(s.t)}</span></span>${I.chev}</button>`).join('')}</div>
  <div class="secs"></div>
  <div class="lesson-foot"><button type="button" class="btn-filled" data-quiz style="background:${l.color}">✍️ حل أسئلة الدرس (${AR(qn)} سؤال)</button><button type="button" class="btn-filled done-btn${S.done[id]?' on':''}" data-done>${S.done[id]?'✓ خلّصت الدرس ده':'علّم إنك خلّصت الدرس'}</button></div>`});
  const sc=$('.scroller',p),pl=$('.prog-line',p);pl.style.background=l.color;
  p._onScroll=s=>{const max=s.scrollHeight-s.clientHeight;const r=max>0?Math.min(100,Math.round(s.scrollTop/max*100)):0;pl.style.transform='scaleX('+(r/100)+')';if(r>(S.prog[id]||0)){S.prog[id]=r;save()}};
  p.addEventListener('click',e=>{
    const g=e.target.closest('[data-go]');if(g){const el=$('#s-'+id+'-'+g.dataset.go,p);el&&sc.scrollTo({top:el.offsetTop-56,behavior:'smooth'});return}
    if(e.target.closest('[data-quiz]')){vib(6);openSetup(id,true);return}
    const d=e.target.closest('[data-done]');if(d){S.done[id]=!S.done[id];save();d.classList.toggle('on',S.done[id]);d.textContent=S.done[id]?'✓ خلّصت الدرس ده':'علّم إنك خلّصت الدرس';vib(S.done[id]?[8,40,8]:5);if(S.done[id])toast('عاش! خلّصت الدرس 🎉');refreshRoots()}
  });
  const secs=$('.secs',p);const mk=i=>{const s=l.sections[i];const d=document.createElement('section');d.className='sec card';d.id='s-'+id+'-'+i;d.style.setProperty('--c',l.color);d.innerHTML=`<h2><span class="n">${AR(i+1)}</span>${esc(s.t)}</h2><div class="prose">${s.h}</div>`;secs.appendChild(d)};
  let rendered=0;const renderAll=()=>{while(rendered<l.sections.length)mk(rendered++)};
  const want=sec!=null?+sec+1:0;while(rendered<Math.min(want,l.sections.length))mk(rendered++);
  const idle=window.requestIdleCallback||(f=>setTimeout(()=>f({timeRemaining:()=>8}),60));
  const chunk=()=>{if(!p.isConnected)return;if(rendered<l.sections.length){mk(rendered++);idle(chunk)}};
  p._onShow=()=>{p._onShow=null;idle(chunk);if(sec!=null){const el=$('#s-'+id+'-'+sec,p);el&&sc.scrollTo({top:el.offsetTop-56})}};
  p.addEventListener('click',e=>{if(e.target.closest('[data-go]'))renderAll()},true);
  push(p,'lessons');
}
/* content helpers (copy / live demo / playground) */
document.addEventListener('click',e=>{
  const c=e.target.closest('.copy-btn');if(c){const t=c.closest('.code-wrap').querySelector('code').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('اتنسخ ✓')).catch(()=>{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('اتنسخ ✓')}catch(_){}ta.remove()});return}
  const lb=e.target.closest('.live-btn');if(lb){const box=lb.parentElement;let f=box.querySelector('iframe');if(f){f.remove();lb.textContent='▶︎ شوف النتيجة';return}f=document.createElement('iframe');f.className='live';f.setAttribute('sandbox','');f.setAttribute('title','معاينة');f.srcdoc=lb.dataset.html;box.appendChild(f);lb.textContent='✕ اقفل المعاينة';return}
  const pr=e.target.closest('.pg-run');if(pr){const pg=pr.closest('.playground');const out=$('.pg-out',pg);const html=pg.dataset.base.replace('/*CSS*/',$('.pg-css',pg).value.replace(/<\/?style/gi,''));out.innerHTML='';const f=document.createElement('iframe');f.className='live';f.setAttribute('sandbox','');f.setAttribute('title','نتيجة الكود');f.srcdoc=html;out.appendChild(f);vib(6);return}
});
/* ---------- SUMMARIES TAB ---------- */
function sumsRoot(){
  const p=makePage({title:'الملخصات',large:true,body:''});const b=$('.body',p);
  const wc=h=>{const d=document.createElement('div');d.innerHTML=h;return (d.textContent||'').split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)).length};
  const box=document.createElement('div');
  const show=u=>{const s=SUMS.find(x=>x.unit==u);const n=wc(s.html);box.innerHTML=`<div class="card sum" style="margin-top:12px"><div class="qchips"><span class="chip b">📝 ${AR(n)} كلمة</span><span class="chip">⏱️ حوالي ${AR(Math.max(1,Math.round(n/180)))} دقايق قراية</span></div><h2 style="margin:4px 0 0;font-size:22px">${esc(s.title)}</h2><div class="muted" style="margin-bottom:6px">${esc(s.sub)}</div><div class="prose">${s.html}</div></div><div class="section-f">الملخص متعمل في أقل من ١٠٠٠ كلمة، وللتفاصيل ارجع لتبويب الدروس.</div>`;$('.scroller',p).scrollTop=0};
  b.appendChild(seg([['1','الوحدة الأولى'],['2','الوحدة التانية']],'1',show));b.appendChild(box);show(1);return p;
}
/* ---------- QUIZ TAB ---------- */
function stat(ids){const qs=Q.filter(ids);return qs.length}
function quizRoot(){
  const acc=S.ans?Math.round(S.cor/S.ans*100):0;
  const p=makePage({title:'بنك الأسئلة',large:true,body:`
  <div class="card hero"><div class="ring" style="--p:${acc};--c:var(--blue)"><b>${AR(acc)}٪</b></div><div><h3>${AR(Q.length)} سؤال تفاعلي</h3><p>من الكتاب + تقييمات الـ ١٥ أسبوع. جاوبت ${AR(S.ans)} مرة، منهم ${AR(S.cor)} صح</p></div></div>
  <div class="tiles">
   <button type="button" class="tile" data-quick="rand"><span class="ti" style="background:var(--orange)">⚡</span><b>اختبار سريع</b><span>١٠ أسئلة عشوائية</span></button>
   <button type="button" class="tile" data-quick="u1"><span class="ti" style="background:var(--green)">١</span><b>الوحدة الأولى</b><span>${AR(Q.filter(q=>q.l.startsWith('u1')).length)} سؤال</span></button>
   <button type="button" class="tile" data-quick="u2"><span class="ti" style="background:var(--indigo)">٢</span><b>الوحدة التانية</b><span>${AR(Q.filter(q=>q.l.startsWith('u2')).length)} سؤال</span></button>
   <button type="button" class="tile" data-quick="wrong"><span class="ti" style="background:var(--red)">↺</span><b>اللي غلطت فيه</b><span>${AR(S.wrong.length)} سؤال</span></button>
  </div>
  ${[1,2].map(u=>`<div class="section-h">${UNIT_NAMES[u]}</div><div class="group">${LESSONS.filter(l=>l.unit===u).map(l=>{const n=Q.filter(q=>q.l===l.id).length;const b=S.best[l.id];return `<button type="button" class="row" data-setup="${l.id}"><span class="ic" style="background:${l.color}">${l.icon}</span><span class="tx"><span class="t1">${esc(l.title)}</span><span class="t2">${AR(n)} سؤال${b!=null?` • أحسن نتيجة ${AR(b)}٪`:''}</span></span>${I.chev}</button>`}).join('')}</div>`).join('')}
  <div class="section-f">الأسئلة المقالية اتحوّلت لـ "اختار الإجابة الصح"، والاختيارات بتترتب عشوائي كل مرة.</div>`});
  p.addEventListener('click',e=>{const s=e.target.closest('[data-setup]');if(s){vib(4);openSetup(s.dataset.setup);return}
    const t=e.target.closest('[data-quick]');if(!t)return;vib(5);const k=t.dataset.quick;
    if(k==='rand')startQuiz(shuffle(Q.slice()).slice(0,10),'اختبار سريع','rand');
    else if(k==='wrong'){const w=Q.filter(q=>S.wrong.includes(q.id));if(!w.length){toast('مفيش أسئلة غلط، عاش 👏');return}startQuiz(shuffle(w),'اللي غلطت فيه','wrong')}
    else openSetup(k);
  });
  return p;
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function openSetup(id,fromLesson){
  const isUnit=id==='u1'||id==='u2';const l=byId[id];const title=isUnit?(id==='u1'?'الوحدة الأولى':'الوحدة التانية'):l.title;
  const pool=Q.filter(q=>isUnit?q.l.startsWith(id):q.l===id);
  const opt={kind:'all',src:'all',n:'20',shuf:true};
  const p=makePage({title:'إعداد الاختبار',back:fromLesson?'الدرس':'بنك الأسئلة',body:''});const b=$('.body',p);
  const cnt=()=>pool.filter(q=>(opt.kind==='all'||q.k===opt.kind)&&(opt.src==='all'||(opt.src==='book'?q.s==='الكتاب':q.s!=='الكتاب'))).length;
  b.innerHTML=`<div class="lesson-head" style="margin-top:8px"><div class="big-ic" style="background:${isUnit?'var(--fill)':l.color+'22'}">${isUnit?'📚':l.icon}</div><div><div class="kicker">بنك الأسئلة</div><h1 style="font-size:22px">${esc(title)}</h1></div></div>
  <div class="section-h">نوع الأسئلة</div><div class="s-kind"></div><div class="section-h">مصدر الأسئلة</div><div class="s-src"></div><div class="section-h">عدد الأسئلة</div><div class="s-n"></div>
  <div class="section-h"></div><div class="group"><div class="row noicon"><span class="tx"><span class="t1">ترتيب عشوائي</span></span><span class="sh"></span></div></div>
  <div class="section-f avail"></div><div style="margin-top:18px"><button type="button" class="btn-filled go">يلا نبدأ 🚀</button></div>`;
  const upd=()=>{const c=cnt();$('.avail',b).textContent=`متاح ${AR(c)} سؤال بالاختيارات دي`;$('.go',b).disabled=!c};
  $('.s-kind',b).appendChild(seg([['all','الكل'],['mcq','اختار'],['tf','صح وغلط'],['fill','أكمل'],['essay','مقالي']],'all',v=>{opt.kind=v;upd()}));
  $('.s-src',b).appendChild(seg([['all','الكل'],['book','الكتاب'],['week','التقييمات']],'all',v=>{opt.src=v;upd()}));
  $('.s-n',b).appendChild(seg([['10','١٠'],['20','٢٠'],['40','٤٠'],['all','الكل']],'20',v=>{opt.n=v}));
  $('.sh',b).appendChild(toggle(true,v=>opt.shuf=v));upd();
  $('.go',b).addEventListener('click',()=>{let qs=pool.filter(q=>(opt.kind==='all'||q.k===opt.kind)&&(opt.src==='all'||(opt.src==='book'?q.s==='الكتاب':q.s!=='الكتاب')));if(opt.shuf)shuffle(qs);if(opt.n!=='all')qs=qs.slice(0,+opt.n);vib(8);startQuiz(qs,title,id)});
  if(fromLesson){switchTab('quiz');setTimeout(()=>push(p,'quiz'),30)}else push(p,'quiz');
}
function startQuiz(qs,title,key){
  let i=0,score=0;const log=[];
  const p=makePage({title,back:'رجوع',body:'',cls:'no-tabbar'});const b=$('.body',p);
  p._beforeLeave=()=>{};
  function render(){
    const q=qs[i];let opts;
    if(q.k==='tf')opts=[{t:'صح',c:q.a===1,i:'✓'},{t:'غلط',c:q.a===0,i:'✗'}];
    else opts=shuffle(q.o.map((t,j)=>({t,c:j===0})));
    b.innerHTML=`<div class="qtop"><div class="qbar"><i style="width:${i/qs.length*100}%"></i></div><span class="qcount">${AR(i+1)} / ${AR(qs.length)}</span></div>
    <div class="qcard"><div class="qchips"><span class="chip ${q.s==='الكتاب'?'b':'o'}">${q.s==='الكتاب'?'📘 الكتاب':'🗓️ '+esc(q.s)}</span><span class="chip p">${KIND[q.k]}</span>${byId[q.l]&&key&&(key==='rand'||key==='wrong'||key.length===2)?`<span class="chip">${byId[q.l].icon} الوحدة ${byId[q.l].unit===1?'الأولى':'التانية'} • الدرس ${LNUM[byId[q.l].num]}</span>`:''}</div>
    <p class="qtext">${esc(q.q)}</p>
    <div class="${q.k==='tf'?'tf':'opts'}">${opts.map((o,j)=>`<button type="button" class="opt" data-j="${j}"><span class="lt">${q.k==='tf'?o.i:LETTERS[j]}</span><span>${esc(o.t)}</span></button>`).join('')}</div><div class="exp"></div></div>
    <div class="qfoot"></div>`;
    const card=$('.qcard',b);
    card.addEventListener('click',e=>{const btn=e.target.closest('.opt');if(!btn||card.dataset.locked)return;card.dataset.locked=1;
      const j=+btn.dataset.j,ok=opts[j].c;const all=$$('.opt',card);
      all.forEach((x,k)=>{if(opts[k].c)x.classList.add('right');else if(k===j)x.classList.add('wrong');else x.classList.add('dim')});
      S.ans++;if(ok){S.cor++;score++;S.wrong=S.wrong.filter(x=>x!==q.id);vib(12)}else{if(!S.wrong.includes(q.id))S.wrong.push(q.id);vib([30,50,30])}save();
      log.push({q,ok,your:opts[j].t,right:opts.find(o=>o.c).t});
      const praise=['برافو عليك 👏','صح كده 🔥','عاش يا وحش 💪','إجابة نضيفة ✨','تمام التمام ✅'];
      $('.exp',card).innerHTML=`<div class="explain ${ok?'ok':'no'}"><b>${ok?praise[Math.random()*praise.length|0]:'معلش، المرة الجاية تجيبها 💙'}</b>${ok?'':`الإجابة الصح: <b>${esc(opts.find(o=>o.c).t)}</b><br>`}${q.x?esc(q.x):(ok?'':'')}</div>`;
      $('.qfoot',b).innerHTML=`<button type="button" class="btn-filled nx">${i<qs.length-1?'السؤال اللي بعده ←':'شوف النتيجة 🎯'}</button>`;
      $('.nx',b).addEventListener('click',()=>{i++;if(i<qs.length){render();$('.scroller',p).scrollTop=0}else finish()});
      $('.qbar i',b).style.width=((i+1)/qs.length*100)+'%';
      requestAnimationFrame(()=>{const sc=$('.scroller',p);const f=$('.qfoot',b);if(f&&f.getBoundingClientRect().bottom>innerHeight)sc.scrollBy({top:f.getBoundingClientRect().bottom-innerHeight+30,behavior:'smooth'})});
    });
  }
  function finish(){
    const pct=Math.round(score/qs.length*100);
    if(key&&byId[key]){S.best[key]=Math.max(S.best[key]||0,pct)}save();refreshRoots();
    const msg=pct>=90?['أسطورة! 🏆','إنت جاهز للامتحان فعلًا']:pct>=70?['جامد جدًا 🔥','شوية مراجعة وتبقى فل الفل']:pct>=50?['كويس 👍','راجع الغلطات وجرب تاني']:['ولا يهمك 💙','ارجع للشرح وبعدين جرّب تاني، هتفرق معاك'];
    const wrong=log.filter(x=>!x.ok);
    b.innerHTML=`<div class="result"><div class="ring big" style="--p:0;--c:${pct>=70?'var(--green)':pct>=50?'var(--orange)':'var(--red)'};margin:10px auto 0"><b>${AR(pct)}٪</b></div><h2>${msg[0]}</h2><p>${msg[1]}</p>
    <div class="stats3"><div><b style="color:var(--green)">${AR(score)}</b><span>صح</span></div><div><b style="color:var(--red)">${AR(qs.length-score)}</b><span>غلط</span></div><div><b>${AR(qs.length)}</b><span>إجمالي</span></div></div>
    <div class="btn-row"><button type="button" class="btn-filled again">اختبار تاني ↻</button><button type="button" class="btn-filled done-btn out">خلاص كده</button></div>
    ${wrong.length?`<div class="section-h" style="text-align:start">راجع غلطاتك (${AR(wrong.length)})</div>${wrong.map(w=>`<div class="review-item"><div class="q">${esc(w.q.q)}</div><div class="y">✗ إجابتك: ${esc(w.your)}</div><div class="a">✓ الصح: ${esc(w.right)}</div>${w.q.x?`<div class="muted" style="margin-top:4px">${esc(w.q.x)}</div>`:''}</div>`).join('')}`:''}</div>`;
    const r=$('.ring',b);let k=0;const step=()=>{k=Math.min(pct,k+Math.max(1,pct/30));r.style.setProperty('--p',k);if(k<pct)requestAnimationFrame(step)};requestAnimationFrame(step);
    vib(pct>=70?[10,60,10,60,20]:15);
    $('.again',b).addEventListener('click',()=>{i=0;score=0;log.length=0;shuffle(qs);render();$('.scroller',p).scrollTop=0});
    $('.out',b).addEventListener('click',()=>goBack());$('.scroller',p).scrollTop=0;
  }
  render();push(p,'quiz');
}
/* ---------- SETTINGS TAB ---------- */
let deferredInstall=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
function settingsRoot(){
  const nDone=LESSONS.filter(l=>S.done[l.id]).length;
  const p=makePage({title:'الإعدادات',large:true,body:`
  <div class="card app-id"><img src="icons/icon-192.png" alt="" width="84" height="84"><h3>شرح كمبيوتر تانية إعدادي</h3><p>الترم الأول • شرح بالمصري + ملخصات + ${AR(Q.length)} سؤال</p></div>
  <div class="section-h">الشكل</div><div class="group"><div class="row noicon" style="display:block;padding:10px 16px"><div class="t1" style="margin-bottom:4px">المظهر</div><div class="th"></div></div>
  <div class="row noicon" style="display:block;padding:10px 16px"><div class="t1">حجم الخط في الشرح</div><div class="slider"><span style="font-size:13px">أ</span><input type="range" min="15" max="23" step="1" value="${S.set.fs}" aria-label="حجم الخط"><span style="font-size:22px">أ</span></div></div></div>
  <div class="section-h">الأداء والإحساس</div><div class="group"><div class="row"><span class="ic" style="background:var(--orange)">⚡</span><span class="tx"><span class="t1">وضع توفير الأداء</span><span class="t2">بيشيل التغبيش (Blur) ويسرّع الحركة على الأجهزة الضعيفة</span></span><span class="tg1"></span></div>
  <div class="row"><span class="ic" style="background:var(--indigo)">📳</span><span class="tx"><span class="t1">اهتزاز مع الإجابة</span></span><span class="tg2"></span></div></div>
  <div class="section-h">تقدّمك</div><div class="group">
  <div class="row"><span class="ic" style="background:var(--green)">📖</span><span class="tx"><span class="t1">الدروس اللي خلّصتها</span></span><span class="val">${AR(nDone)} من ${AR(LESSONS.length)}</span></div>
  <div class="row"><span class="ic" style="background:var(--blue)">✍️</span><span class="tx"><span class="t1">إجابات</span></span><span class="val">${AR(S.ans)} (${AR(S.cor)} صح)</span></div>
  <div class="row"><span class="ic" style="background:var(--red)">↺</span><span class="tx"><span class="t1">أسئلة محتاجة مراجعة</span></span><span class="val">${AR(S.wrong.length)}</span></div>
  <button type="button" class="row noicon reset"><span class="tx"><span class="t1 destructive">امسح كل التقدّم</span></span></button></div>
  ${window.Android?`<div class="section-h">التطبيق</div><div class="group"><div class="row"><span class="ic" style="background:#34C759">🤖</span><span class="tx"><span class="t1">نسخة أندرويد</span><span class="t2">شغّال من غير نت</span></span><span class="val">${esc((window.Android.version&&window.Android.version())||'')}</span></div></div>`:`<div class="section-h">التطبيق</div><div class="group"><button type="button" class="row inst"><span class="ic" style="background:#8E8E93">📲</span><span class="tx"><span class="t1">ثبّت التطبيق على التابلت</span><span class="t2">يشتغل من غير نت بعد أول فتحة</span></span>${I.chev}</button></div>`}
  <div class="section-f">المحتوى مبني على كتاب الوزارة وتقييمات الأسابيع ١–١٥ (٢٠٢٦/٢٠٢٧). الشرح والإجابات النموذجية للأسئلة المقالية اجتهاد تعليمي، فلو مدرسك قال حاجة مختلفة امشي على كلامه.</div>`});
  const b=$('.body',p);
  $('.th',b).appendChild(seg([['auto','تلقائي'],['light','فاتح'],['dark','غامق']],S.set.theme,v=>{S.set.theme=v;save();applySettings()}));
  $('input[type=range]',b).addEventListener('input',e=>{S.set.fs=+e.target.value;applySettings();save()});
  $('.tg1',b).appendChild(toggle(!!S.set.lite,v=>{S.set.lite=v;save();applySettings()}));
  $('.tg2',b).appendChild(toggle(S.set.hap,v=>{S.set.hap=v;save()}));
  $('.reset',b).addEventListener('click',async()=>{const r=await alertBox('تمسح التقدّم؟','هيتمسح الدروس اللي علّمتها وكل نتايج الأسئلة. مينفعش ترجع فيها.',[{t:'إلغاء',cls:'bold'},{t:'امسح',cls:'red'}]);if(r===1){Object.assign(S,{done:{},prog:{},best:{},wrong:[],ans:0,cor:0});save();refreshRoots(true);toast('اتمسح ✓')}});
  const ib=$('.inst',b);ib&&ib.addEventListener('click',()=>openInstall());
  return p;
}
function openInstall(){
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  const p=makePage({title:'تثبيت التطبيق',back:'الإعدادات',body:`<div class="card prose" style="margin-top:10px">${standalone?'<p>✅ التطبيق متثبّت بالفعل وشغّال كتطبيق مستقل.</p>':''}
  <h3>على تابلت سامسونج (Galaxy Tab A7) أو أي أندرويد</h3><ol><li>افتح رابط التطبيق في <b>Google Chrome</b>.</li><li>دوس على زرار ⋮ فوق.</li><li>اختار <b>"تثبيت التطبيق"</b> أو <b>"إضافة إلى الشاشة الرئيسية"</b>.</li><li>هتلاقي أيقونة التطبيق على الشاشة، بيفتح Full Screen وبيشتغل من غير نت.</li></ol>
  <p class="muted">لو بتستخدم Samsung Internet: من القايمة ☰ اختار "إضافة صفحة إلى" ← "الشاشة الرئيسية".</p>
  ${deferredInstall?'<button type="button" class="btn-filled ins">📲 ثبّت دلوقتي</button>':''}</div>`});
  const bt=$('.ins',p);bt&&bt.addEventListener('click',async()=>{deferredInstall.prompt();const r=await deferredInstall.userChoice;deferredInstall=null;if(r.outcome==='accepted')toast('اتثبّت ✓');bt.remove()});
  push(p,'settings');
}
/* ---------- roots refresh ---------- */
function refreshRoots(all){
  const rep=(tab,fn)=>{const st=stacks[tab];if(!st.length)return;const np=fn();np.classList.add(st.length>1?'hidden':'top');if(st.length>1)np.classList.add('behind');const old=st[0];const sc=$('.scroller',old);const y=sc?sc.scrollTop:0;old.replaceWith(np);st[0]=np;$('.scroller',np).scrollTop=y};
  rep('lessons',lessonsRoot);rep('quiz',quizRoot);rep('settings',settingsRoot);
}
/* ---------- boot ---------- */
function boot(){
  applySettings();
  const tb=$('.tabbar');tb.innerHTML=[['lessons','الدروس',I.book],['sums','الملخصات',I.doc],['quiz','بنك الأسئلة',I.quiz],['settings','الإعدادات',I.gear]].map(([t,n,ic])=>`<button type="button" role="tab" data-t="${t}" aria-label="${n}">${ic}<span>${n}</span></button>`).join('');
  tb.addEventListener('click',e=>{const b=e.target.closest('button');if(b){vib(4);switchTab(b.dataset.t)}});
  setRoot('lessons',lessonsRoot());
  switchTab('lessons',true);history.replaceState({d:0},'');
  // auto performance probe (first run only)
  if(S.set.lite==null){let n=0,t0=0;const f=t=>{if(!t0)t0=t;if(++n<40)requestAnimationFrame(f);else{const avg=(t-t0)/39;const weak=avg>26||(navigator.hardwareConcurrency||8)<=2||(navigator.deviceMemory||4)<=1;S.set.lite=weak;save();applySettings()}};setTimeout(()=>requestAnimationFrame(f),600)}
  if(!window.Android&&'serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
  window.__APP_READY=true;
}
boot();
})();
