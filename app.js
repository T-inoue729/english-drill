const $=s=>document.querySelector(s),app=$('#app');
let cc='au',run=0,rec=null;try{cc=localStorage.getItem('english-drill-cc')||'au'}catch(e){}
if(!COUNTRY[cc])cc='au';
const all=()=>[...Object.values(SCENES).flat(),...LOCAL[cc]],sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
function stop(){run++;window.speechSynthesis&&speechSynthesis.cancel();if(rec&&rec.state==='recording')rec.stop()}
function say(t,rate=.95){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices(),f=l=>v.find(x=>x.lang.replace('_','-')===l);
 u.voice=f(COUNTRY[cc].lang)||f('en-GB')||f('en-US')||null;u.lang=u.voice?u.voice.lang:COUNTRY[cc].lang;u.rate=rate;speechSynthesis.speak(u)}
function screen(title,html,back=home){stop();app.innerHTML=(back?`<p><a href="#" id="bk">← 戻る</a></p>`:'')+`<h1>${title}</h1>${html}`;if(back)$('#bk').onclick=e=>{e.preventDefault();back()};scrollTo(0,0)}
const card=(k,a,b='')=>`<button class="card" data-k="${k}"><b>${a}</b><span>${b}</span></button>`;
const on=f=>document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>f(b.dataset.k));
function home(){screen('英語ドリル<small>オーストラリア・シンガポール</small>',
 `<div class="row">${Object.entries(COUNTRY).map(([k,c])=>`<button data-c="${k}" class="${k===cc?'sel':''}" aria-pressed="${k===cc}">${c.name}</button>`).join('')}</div>`
 +Object.keys(SCENES).map(n=>card(n,n,SCENES[n].length+'文')).join('')+card('local',COUNTRY[cc].name+'の言い方',LOCAL[cc].length+'文')+card('board','👉 指さし一覧','絵を選んで相手に見せる')+card('quiz','📝 クイズ','聞いて意味を選ぶ')+card('em','🆘 緊急フレーズ','通信なしで表示'),null);
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{cc=b.dataset.c;try{localStorage.setItem('english-drill-cc',cc)}catch(e){}home()});
 on(k=>k==='board'?board('体調'):k==='quiz'?quiz(sh(all()).slice(0,8),0,0):k==='em'?list('緊急フレーズ',EM,true):list(k==='local'?COUNTRY[cc].name+'の言い方':k,k==='local'?LOCAL[cc]:SCENES[k]))}
function list(title,rows,em){const tel=em?`<p>${COUNTRY[cc].tel.map(t=>`<a class="tel" href="tel:${t[1]}">📞 ${t[0]} ${t[1]}</a>`).join('')}</p>`:'';
 screen(title,tel+rows.map((r,i)=>card(i,r[0],r[1])).join(''));on(i=>detail(rows[i],()=>list(title,rows,em)))}
function big(html){const d=document.createElement('button');d.className='big';d.lang='en';d.innerHTML=html;d.onclick=()=>d.remove();app.appendChild(d)}
function board(g){screen('指さし一覧',`<div class="tabs">${Object.keys(BOARD).map(k=>`<button data-g="${k}" class="${k===g?'sel':''}" aria-pressed="${k===g}">${k}</button>`).join('')}</div><div class="grid">${BOARD[g].map((r,i)=>`<button class="card" data-k="${i}"><i>${r[0]}</i><b>${r[1]}</b><span lang="en">${r[2]}</span></button>`).join('')}</div><p>押すと大きく表示します。もう一度押すと戻ります。</p>`);
 document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>board(b.dataset.g));
 on(i=>{const r=BOARD[g][i];big(`<i>${r[0]}</i><br>${r[2]}`)})}
const words=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]/g,' ').split(' ').filter(Boolean);
function score(a,b){a=words(a);b=words(b);let p=b.map((_,i)=>i+1);p.unshift(0);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return Math.round(100*(1-p[b.length]/Math.max(a.length,b.length,1)))}
function detail([ja,en,ka,memo],back){screen(ja,`<div class="en" lang="en">${en}</div><div class="ka">${ka}</div>${memo?`<p>${memo}</p>`:''}
<button id="big">📱 相手に大きく見せる</button><button id="s1">▶ 聞く</button><button id="s2">▶ ゆっくり</button><button id="sp">🎤 声に出す</button><button id="rc">🎙 録音して聞き比べ</button><div id="fb" aria-live="polite"></div>`,back);
 const my=run,fb=t=>{if(my===run)$('#fb').innerHTML=`<p class="box">${t}</p>`};
 $('#s1').onclick=()=>say(en);$('#s2').onclick=()=>say(en,.6);
 $('#big').onclick=()=>{const d=document.createElement('button');d.className='big';d.lang='en';d.textContent=en;d.onclick=()=>d.remove();app.appendChild(d)};
 $('#sp').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return fb('この端末は音声認識に対応していません。録音の聞き比べを使ってください。');
  const r=new SR();r.lang=COUNTRY[cc].lang;let got=false;fb('声に出してください…');
  r.onresult=e=>{got=true;const t=e.results[0][0].transcript,n=score(t,en),s=document.createElement('span');s.textContent=t;window.mark&&mark(en,n>=70);fb(`認識結果：${s.innerHTML}<br>認識の一致度 ${n}点　${n>=70?'通じました！':'もう一度まねしてみましょう。'}`)};
  r.onerror=e=>{got=true;fb(e.error==='not-allowed'?'マイクを許可してください。':e.error==='network'?'音声認識には通信が必要です。録音の聞き比べを使ってください。':'聞き取れませんでした。')};
  r.onend=()=>{if(!got)fb('聞き取れませんでした。')};try{r.start()}catch(e){fb('音声認識を始められませんでした。')}};
 $('#rc').onclick=async()=>{if(rec&&rec.state==='recording')return rec.stop();
  try{const s=await navigator.mediaDevices.getUserMedia({audio:true});if(my!==run)return s.getTracks().forEach(t=>t.stop());const c=[];rec=new MediaRecorder(s);rec.ondataavailable=e=>c.push(e.data);
   rec.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(my!==run)return;$('#rc').textContent='🎙 録音して聞き比べ';fb(`あなたの声<br><audio controls src="${URL.createObjectURL(new Blob(c,{type:rec.mimeType}))}"></audio>`)};
   rec.start();$('#rc').textContent='■ 止める';fb('録音中です（8秒で止まります）');const m=rec;setTimeout(()=>m.state==='recording'&&m.stop(),8000)}catch(e){fb('録音できません。マイクの許可を確認してください。')}}}
function quiz(q,i,ok){if(i>=q.length){screen('結果',`<p class="box">${q.length}問中 ${ok}問 正解</p>`);return}
 const a=q[i],opts=sh([a,...sh(all().filter(x=>x!==a)).slice(0,2)]);
 screen(`クイズ ${i+1}/${q.length}`,`<button id="s1">▶ 聞く</button>${opts.map((o,j)=>card(j,o[0])).join('')}<div id="fb" aria-live="polite"></div>`);
 $('#s1').onclick=()=>say(a[1]);let done=false;
 on(j=>{if(done)return;done=true;const hit=opts[j]===a;window.mark&&mark(a[1],hit);$('#fb').innerHTML=`<p class="box">${hit?'正解！':'正解は「'+a[0]+'」'}<br>${a[1]}</p><button id="nx">次へ</button>`;$('#nx').onclick=()=>quiz(q,i+1,ok+hit)})}
home();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js');
