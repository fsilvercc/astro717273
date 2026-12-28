'use strict';
(function(){
const D=window.ASTRO,KEY='astro-self-study-v1',L=['A','B','C','D'];
const $=s=>document.querySelector(s),app=$('#app'),bar=$('#bar'),dlg=$('#dlg');
const U=Object.fromEntries(D.units.map(u=>[u.id,u]));
let S={};                                   // 學習紀錄：'7-1/q3' → {f:首次答對, c:信心, x:已複習過關}
try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
if(typeof S!=='object'||Array.isArray(S))S={};
let warned=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){warned=true}}
const rec=(u,q)=>S[u+'/'+q];
const need=r=>!!r&&!r.x&&(!r.f||r.c==='guess'||r.c==='no');   // 需要再練
const ids=u=>u.st.flatMap(s=>s.q);
const rocket='<svg viewBox="0 0 60 60" aria-hidden="true"><g transform="translate(27 30) rotate(90) scale(.27)"><path d="M-22 62q22 70 44 0z" fill="#FF7A66"/><path d="M-34 60q-10-90 34-140 44 50 34 140z" fill="#FFF6E0" stroke="#17163B" stroke-width="6"/><path d="M-34 24l-30 46 30-8zM34 24l30 46-30-8z" fill="#FF7A66"/><circle cy="-14" r="17" fill="#4FA8E8"/></g></svg>';
function review(){const a=[];D.units.forEach(u=>ids(u).forEach(q=>{if(need(rec(u.id,q)))a.push([u.id,q])}));return a}
function stat(u,list){let d=0,f=0,n=0;list.forEach(q=>{const r=rec(u,q);if(r){d++;if(r.f)f++;if(need(r))n++}});return{d,f,n,t:list.length}}
function head(t,back){bar.innerHTML=`<div class="bar">${back?`<a class="btn" href="${back}">← 返回</a>`:''}<span class="ttl">${t}</span></div>`;document.title=t.replace(/<[^>]+>/g,'')+'｜星際自學站'}
function show(h){app.innerHTML=h;window.scrollTo(0,0);app.focus({preventScroll:true})}
const go=h=>{if(location.hash===h)route();else location.hash=h};

/* 首頁 */
function home(){
 head('星際自學站');const n=review().length;
 show(`<section class="hero"><div><h1>星際自學站</h1><p>先看觀念，再挑戰歷屆會考與基測試題。答錯別急，會先給你提示，再試一次！</p></div>${D.hero}</section>
 <section class="units">${D.units.map(u=>{const s=stat(u.id,ids(u));return`<article class="unit"><div class="hd">${u.i}<div><small>${u.id}</small><h2>${u.t}</h2></div></div>
 <p class="sub">${u.s}，${u.st.length} 個太空站，${s.t} 題</p><div class="meter" role="img" aria-label="完成 ${s.d} 題，共 ${s.t} 題"><i style="width:${s.d/s.t*100}%"></i></div>
 <p class="sub">完成 ${s.d}／${s.t} 題${s.d?`，第一次就答對 ${Math.round(s.f/s.d*100)}%`:''}</p><a class="btn y" href="#u-${u.id}">${s.d?'繼續闖關':'出發'}</a></article>`}).join('')}</section>
 <section class="tools"><div class="row"><a class="btn ${n?'y':''}" href="#review">錯題再練（${n} 題）</a><button class="btn" id="rs">全部重置</button></div>
 <p class="sub" style="margin-top:12px">作答紀錄只存在這台裝置的瀏覽器裡，換手機或清除瀏覽資料就會消失。</p></section>`);
 $('#rs').onclick=()=>ask('要清除全部作答紀錄嗎？','三個單元的進度和錯題都會歸零，無法復原。','清除紀錄',()=>{S={};save();home()});
}
function ask(t,p,yes,fn){dlg.innerHTML=`<h2>${t}</h2><p>${p}</p><div class="x"><button class="btn" data-n>取消</button><button class="btn y" data-y>${yes}</button></div>`;dlg.showModal();dlg.querySelector('[data-n]').onclick=()=>dlg.close();dlg.querySelector('[data-y]').onclick=()=>{dlg.close();fn()}}

/* 單元 */
const short=q=>q[0]==='q'?q.slice(1):'組';
function unit(u){
 head(`${u.id} ${u.t}`,'#home');
 show(`<h1 style="font-size:2rem;margin-top:12px">${u.s}</h1><p class="sub">${u.t}，選一個太空站開始</p>
 <ol class="stations">${u.st.map((s,i)=>{const t=stat(u.id,s.q),nx=s.q.findIndex(q=>!rec(u.id,q));
 return`<li class="sta" style="--st:${s.c}"><div class="ic">${s.i}</div><div><h3>第 ${i+1} 站　${s.n}</h3><p class="sub">${s.t}　${t.d}／${t.t} 題${t.n?`，${t.n} 題要再練`:''}</p></div>
 <div class="row"><a class="btn" href="#c-${u.id}-${i}">看觀念</a><a class="btn y" href="${t.d===t.t?`#d-${u.id}-${i}`:t.d?`#q-${u.id}-${i}-${nx}`:`#c-${u.id}-${i}`}">${t.d===t.t?'看成績':t.d?'繼續':'開始'}</a></div>
 <div class="dots">${s.q.map((q,j)=>{const r=rec(u.id,q);return`<a class="dot ${r?need(r)?'re':'ok':''}" style="text-decoration:none" href="#q-${u.id}-${i}-${j}" aria-label="${u.q[q].b}${r?need(r)?'，要再練':'，已完成':'，未作答'}">${short(q)}</a>`}).join('')}</div></li>`}).join('')}</ol>
 <p class="sub" style="margin-top:14px">綠色是學會了，紅色是要再練，白色是還沒做。數字是學習單原題號。</p>`);
}

/* 觀念 */
function conHTML(s,i){return`<section class="con" style="--st:${s.c}"><span class="pill">第 ${i+1} 站　${s.n}</span><h2>${s.t}</h2><p class="sub">${s.l}</p>
 ${s.d?`<div class="g"><div class="dia">${s.d}</div><ul class="pts">${s.p.map(p=>`<li><b>${p[0]}</b>${p[1]}</li>`).join('')}</ul></div>`:`<div class="cards" style="margin-top:18px">${s.k.map(k=>`<div>${k[0]}<h3>${k[1]}</h3><p>${k[2]}</p></div>`).join('')}</div>`}
 ${s.tip?`<p class="tip">${s.tip}</p>`:''}</section>`}
function concept(u,i){const s=u.st[i];head(`${u.id} 觀念補給`,`#u-${u.id}`);const nx=Math.max(0,s.q.findIndex(q=>!rec(u.id,q)));
 show(conHTML(s,i)+`<div class="row" style="margin-top:18px"><a class="btn y" href="#q-${u.id}-${i}-${nx}">我看完了，開始答題</a></div>`)}

/* 題目 */
function table(t){return`<div class="tb"><table><tr>${t[0].map(c=>`<th scope="col">${c}</th>`).join('')}</tr>${t.slice(1).map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`}
function quiz(u,i,qid,o){ // o:{pos,total,next,back,review}
 const s=u.st[i],q=u.q[qid],old=o.review?null:rec(u.id,qid);let wrong=[],done=!!old,first=old?old.f:null;
 head(o.review?'錯題再練':`${u.id} 第 ${i+1} 站　${s.n}`,o.back);
 const side=(q.f?`<button class="fig" id="zm"><img src="${q.f}" alt="${q.alt}"><span>點圖放大</span></button>`:'')+(q.t?table(q.t):'')+(q.v?`<div class="sc">${q.v}</div>`:'');
 const pc=o.pos/o.total*100;
 show(`<div class="fly"><span>第 ${o.pos}／${o.total} 題</span><div class="tr" aria-hidden="true"><i style="width:${pc}%"></i><span style="position:absolute;left:${pc}%;top:50%">${rocket}</span></div></div>
 <article class="quiz" style="--st:${s.c}"><div class="qhead"><span class="no">${q.b}</span><span class="yr">${q.s}</span></div>
 <div class="paper ${side&&!q.oi?'two':''}"><div>${q.n?`<div class="intro">${q.n}</div>`:''}<h2 class="stem" style="font-family:var(--text)">${q.q}</h2>${q.m?`<p class="memo">${q.m}</p>`:''}
 ${q.oi&&side?`<div style="margin-top:16px;max-width:640px">${side}</div>`:''}</div>${side&&!q.oi?`<div class="side">${side}</div>`:''}<div class="an"><div class="opts ${q.oi?'im':''}" id="op"></div><div id="fb" aria-live="polite"></div></div></div></article>`);
 const z=$('#zm');if(z)z.onclick=()=>{dlg.innerHTML=`<img src="${q.f}" alt="${q.alt}"><div class="x"><button class="btn">關閉</button></div>`;dlg.showModal();dlg.querySelector('button').onclick=()=>dlg.close()};
 const op=$('#op'),fb=$('#fb');
 function paint(){op.innerHTML=L.map((k,j)=>{const no=wrong.includes(k),yes=done&&k===q.a;
  return`<button class="op ${k} ${no?'no':''} ${yes?'yes':''}" data-k="${k}" ${done||no?'disabled':''}><b>${k}</b>${q.oi?`<img src="${q.oi[j]}" alt="選項 ${k} 的圖">`:`<span>${q.o[j]}</span>`}${no?'<span class="mk">✗ 不是這個</span>':yes?'<span class="mk">✓ 正確答案</span>':''}</button>`}).join('');
  op.querySelectorAll('.op').forEach(b=>b.onclick=()=>pick(b.dataset.k))}
 function pick(k){if(done)return;
  if(k===q.a){if(first===null)first=true;finish(wrong.length?'再試一次就答對了！':'答對了！')}
  else{first=false;wrong.push(k);if(wrong.length>=2)finish('這題比較難，一起看解析');else{paint();
   fb.innerHTML=`<div class="fb hint"><h3>先想一想</h3><p>${q.h[k]}</p><div class="row"><button class="btn" id="cc">回去看觀念</button></div><p class="ask">再選一次看看，還有一次機會。</p></div>`;cbtn();look()}}}
 function cbtn(){const c=$('#cc');if(c)c.onclick=()=>{dlg.innerHTML=conHTML(s,i)+'<div class="x"><button class="btn y">回到題目</button></div>';dlg.showModal();dlg.scrollTop=0;dlg.querySelector('.x button').onclick=()=>dlg.close()}}
 function look(){const f=fb.firstElementChild;if(f)f.scrollIntoView({block:'nearest'})}
 function finish(t){done=true;
  if(o.review){S[u.id+'/'+qid].t=first}else{S[u.id+'/'+qid]={f:first}}
  if(!o.review)save();paint();panel(t);look()}
 function panel(t){const r=rec(u.id,qid)||{};
  fb.innerHTML=`<div class="fb done"><h3>${t}</h3><p><strong>答案 ${q.a}</strong>　${q.w}</p><p class="ask">你覺得這題自己會了嗎？</p>
  <div class="row" id="cf">${[['ok','我會了'],['guess','用猜的'],['no','還不懂']].map(c=>`<button class="btn" data-c="${c[0]}" aria-pressed="false">${c[1]}</button>`).join('')}</div>
  <div class="row" style="margin-top:16px"><button class="btn" id="cc">回去看觀念</button>${old?'<button class="btn" id="ag">再做一次</button>':''}<button class="btn y" id="nx">${o.last?'看結果':'下一題'} →</button></div><p class="sub" id="msg" style="color:#2B4A1C"></p></div>`;
  cbtn();const set=c=>fb.querySelectorAll('[data-c]').forEach(b=>{const on=b.dataset.c===c;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  if(!o.review&&r.c)set(r.c);
  fb.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=b.dataset.c;set(c);
   if(o.review){if(first&&c==='ok'){r.x=1;$('#msg').textContent='過關！這題已從錯題本移除。'}else{delete r.x;$('#msg').textContent='先留在錯題本，下次再挑戰。'}}
   else{r.c=c;delete r.x;$('#msg').textContent=need(r)?'已放進錯題本，之後可以再練。':''}save()});
  $('#nx').onclick=()=>{if(o.review){delete r.t;save()}o.next()};
  const a=$('#ag');if(a)a.onclick=()=>{delete S[u.id+'/'+qid];save();quiz(u,i,qid,o)}}
 paint();if(done)panel(old.f?'這題你答對過':'這題之前答錯過');
}
function station(u,i,j){const s=u.st[i],n=s.q.length;quiz(u,i,s.q[j],{pos:j+1,total:n,last:j===n-1,back:`#u-${u.id}`,next:()=>go(j<n-1?`#q-${u.id}-${i}-${j+1}`:`#d-${u.id}-${i}`)})}

/* 站別成績 */
function result(u,i){const s=u.st[i],t=stat(u.id,s.q),p=t.d?Math.round(t.f/t.d*100):0;head(`${u.id} 第 ${i+1} 站成績`,`#u-${u.id}`);
 const left=t.t-t.d,nx=s.q.findIndex(q=>!rec(u.id,q));
 show(`<section class="res"><div class="ic">${s.i}</div><h2>${left?`還有 ${left} 題沒做`:p===100?'完美通關！':p>=60?'順利通關！':'完成了，再練一下更穩'}</h2><p class="big">${t.f}／${t.t}</p><p>第一次就答對的題數${t.d?`（${p}%）`:''}</p>
 <p class="sub">${t.n?`有 ${t.n} 題要再練`:left?'':'這一站沒有需要再練的題目'}</p>
 <div class="row">${left?`<a class="btn y" href="#q-${u.id}-${i}-${nx}">繼續作答</a>`:''}${t.n?`<a class="btn ${left?'':'y'}" href="#review">錯題再練</a>`:''}${!left&&i<u.st.length-1?`<a class="btn ${t.n?'':'y'}" href="#c-${u.id}-${i+1}">前往第 ${i+2} 站</a>`:''}<a class="btn" href="#u-${u.id}">回航線圖</a></div></section>`)}

/* 錯題再練 */
let RV=null;
function reviewStart(){const a=review();RV=a;if(!a.length){head('錯題再練','#home');show(`<section class="res"><h2>目前沒有錯題</h2><p class="sub">答錯、用猜的或還不懂的題目會自動放到這裡。</p><div class="row"><a class="btn y" href="#home">回首頁</a></div></section>`);return}
 let k=0;const run=()=>{if(k>=a.length){const n=review().length;head('錯題再練','#home');show(`<section class="res"><h2>這一輪練完了</h2><p class="big">${a.length-n}／${a.length}</p><p>這次過關的題數</p><div class="row">${n?'<button class="btn y" id="more">再練剩下的 '+n+' 題</button>':''}<a class="btn" href="#home">回首頁</a></div></section>`);const m=$('#more');if(m)m.onclick=reviewStart;return}
  const[x,q]=a[k],u=U[x],i=u.st.findIndex(s=>s.q.includes(q));quiz(u,i,q,{pos:k+1,total:a.length,last:k===a.length-1,back:'#home',review:true,next:()=>{k++;run()}})};run()}

function route(){if(dlg.open)dlg.close();const h=location.hash.slice(1),m=/^([ucdq])-(\d-\d)(?:-(\d+))?(?:-(\d+))?$/.exec(h)||[],p=[m[1]],u=U[m[2]],i=+m[3],j=+m[4];
 if(h==='review')return reviewStart();
 if(u&&p[0]==='u')return unit(u);
 if(u&&u.st[i]){if(p[0]==='c')return concept(u,i);if(p[0]==='d')return result(u,i);if(p[0]==='q'&&u.st[i].q[j])return station(u,i,j)}
 home()}
document.addEventListener('keydown',e=>{if(dlg.open||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toUpperCase();if(L.includes(k)){const b=document.querySelector(`.op[data-k="${k}"]:not([disabled])`);if(b)b.click()}});
window.addEventListener('hashchange',route);route();
})();
