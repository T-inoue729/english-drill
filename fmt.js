// 韓国語・台湾版と同じ構成（発音→フレーズ→会話→復習）。後ろに指さし一覧などを付ける
add('学校交流',['あなたの学校はどうですか','What is your school like?','ワッリズユアスクールライク'],['好きな教科は何ですか','What is your favorite subject?','ワッリズユアフェイヴァリットサブジェクト'],['部活はテニスです','I’m in the tennis club.','アイムインザテニスクラブ'],['一緒に食べませんか','Would you like to eat together?','ウッジュライクトゥイートトゥゲザー'],['連絡を取り合いましょう','Let’s keep in touch.','レッツキーピンタッチ']);
add('観光',['入場料はいくらですか','How much is the ticket?','ハウマッチイズザティケット'],['何時に閉まりますか','What time do you close?','ワッタイムドゥユークロウズ'],['パンフレットはありますか','Do you have a brochure?','ドゥユーハヴアブロウシュア'],['とてもきれいです','It’s so beautiful.','イッツソウビューティフル'],['コアラはどこですか','Where are the koalas?','ウェアラーザコアラズ']);
add('数字・時間',['2つください','Two, please.','トゥープリーズ'],['全部で10ドルです','It’s ten dollars in total.','イッツテンダラーズイントウタル'],['3時半に会いましょう','Let’s meet at half past three.','レッツミートアットハーフパストスリー'],['私は16歳です','I’m sixteen years old.','アイムスィックスティーンイヤーズオウルド'],['今何時ですか','What time is it now?','ワッタイムイズイットナウ']);
// 発音：似た音の聞き分け
const PAIRS=[['right','light'],['rice','lice'],['think','sink'],['very','berry'],['ship','sheep'],['walk','work'],['thirteen','thirty'],['fifteen','fifty'],['can','can’t'],['bus','bath']];
// 会話：[場面, [相手の英語, 日本語の指示, あなたの英語], …]
const TALKS=[['学校で自己紹介',['Hi! What’s your name?','名前を言う','My name is Hana.'],['Where are you from?','日本から来たと言う','I’m from Japan.'],['Welcome to our school!','お礼を言う','Thank you very much.']],
['お店で買い物',['Hi, can I help you?','見ているだけと言う','I’m just looking.'],['Let me know if you need anything.','試着を頼む','Can I try this on?'],['It looks great on you.','これを買うと言う','I’ll have this one, please.']],
['食事を注文',['Are you ready to order?','これを頼む','I’ll have this one, please.'],['Anything to drink?','水を頼む','Can I have some water, please?'],['Having here or takeaway?','持ち帰りと言う','Takeaway, please.']],
['道をたずねる',['Are you all right there?','駅を聞く','Where is the station?'],['Go straight and turn left.','もう一度頼む','Could you say that again?'],['It’s about five minutes.','お礼を言う','Thank you very much.']],
['ホームステイ',['Make yourself at home.','お礼を言う','Thank you very much.'],['Do you need anything?','Wi-Fiを聞く','What is the Wi-Fi password?'],['Dinner is at seven.','手伝いを申し出る','Can I help you?']],
['体調を伝える',['You look pale. Are you OK?','気分が悪いと言う','I feel sick.'],['Do you have a fever?','熱があると言う','I have a fever.'],['Do you have any medicine?','薬があると言う','I have my own medicine.']]];
const KEY='english-drill-rec';let st={};try{st=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const DAY=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
// 復習間隔 1→3→7→14→30日。間違えた文は「苦手」に入る
function mark(en,ok){const r=st[en]||{box:0};r.box=ok?Math.min(r.box+1,5):0;r.weak=!ok;r.due=DAY()+[1,1,3,7,14,30][r.box];st[en]=r;try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
const startQuiz=rows=>quiz(sh(rows).slice(0,8),0,0);
function stage(title,rows){screen(title,`<button id="qz">📝 クイズ（8問まで）</button>`+rows.map((r,i)=>card(i,r[0],r[1])).join(''));$('#qz').onclick=()=>startQuiz(rows);on(i=>detail(rows[i],()=>stage(title,rows)))}
function pairs(i=0,ok=0){if(i>=8){screen('結果',`<p class="box">8問中 ${ok}問 正解</p>`);return}
 const p=sh(PAIRS)[0],a=p[Math.random()*2|0];screen(`聞き分け ${i+1}/8`,`<button id="s1">▶ 聞く</button>${p.map((w,j)=>card(j,w)).join('')}<div id="fb" aria-live="polite"></div>`);
 $('#s1').onclick=()=>say(a,.8);let done=false;on(j=>{if(done)return;done=true;const h=p[j]===a;$('#fb').innerHTML=`<p class="box">${h?'正解！':'正解は '+a}</p><button id="nx">次へ</button>`;$('#nx').onclick=()=>pairs(i+1,ok+h)})}
function price(i=0,ok=0){if(i>=8){screen('結果',`<p class="box">8問中 ${ok}問 正解</p>`);return}
 const n=()=>(1+Math.random()*19|0)+(Math.random()<.5?.5:0),set=new Set();while(set.size<3)set.add(n());const o=[...set],a=o[Math.random()*3|0],d=x=>'$'+x.toFixed(2);
 screen(`値段 ${i+1}/8`,`<button id="s1">▶ 聞く</button>${o.map((x,j)=>card(j,d(x))).join('')}<div id="fb" aria-live="polite"></div>`);
 $('#s1').onclick=()=>say(`That’s ${a|0} dollars${a%1?' fifty':''}.`,.85);let done=false;on(j=>{if(done)return;done=true;const h=o[j]===a;$('#fb').innerHTML=`<p class="box">${h?'正解！':'正解は '+d(a)}</p><button id="nx">次へ</button>`;$('#nx').onclick=()=>price(i+1,ok+h)})}
function talk(t,i=0){const back=i?()=>talk(t,i-1):home;if(i>=t.length-1){screen('会話おわり',`<p class="box">${t[0]}の会話ができました。</p>`);return}
 const [them,cue,me]=t[i+1];screen(`${t[0]} ${i+1}/${t.length-1}`,`<p class="box" lang="en">相手：${them}</p><button id="s0">▶ 相手の声を聞く</button><p><b>${cue}</b></p><button id="show">答えを見る・練習する</button><button id="nx">次へ</button>`,back);
 $('#s0').onclick=()=>say(them);$('#nx').onclick=()=>talk(t,i+1);const r=[...all(),...EM].find(x=>x[1]===me)||[cue,me,''];$('#show').onclick=()=>detail(r,()=>talk(t,i))}
function home(){const sc=Object.keys(SCENES),len=['1〜3語','4語','5語','6語','7語以上'].map((n,i)=>[n,all().filter(r=>Math.min(Math.max(words(r[1]).length,3),7)===i+3)]),weak=all().filter(r=>st[r[1]]&&st[r[1]].weak);
 const today=()=>{const d=DAY(),due=all().filter(r=>st[r[1]]&&st[r[1]].due<=d),fresh=all().filter(r=>!st[r[1]]);return [...sh(due),...sh(fresh)].slice(0,5)};
 screen('英語をゼロから<small>オーストラリア・シンガポールへの修学旅行のために</small>',
 `<div class="row">${Object.entries(COUNTRY).map(([k,c])=>`<button data-c="${k}" class="${k===cc?'sel':''}" aria-pressed="${k===cc}">${c.name}</button>`).join('')}</div>`
 +card('today','📅 今日の5問','忘れるころに復習')
 +'<h2>🔤 発音</h2>'+card('pairs','聞き分けクイズ','right と light など')
 +'<h2>📖 フレーズ</h2>'+sc.map((n,i)=>card('s'+i,`ステージ${i+1}　${n}`,SCENES[n].length+'文')).join('')
 +'<h3>長さ別</h3>'+len.map((l,i)=>card('l'+i,l[0],l[1].length+'文')).join('')+card('price','💲 値段の聞き取り','8問')
 +'<h2>💬 会話</h2>'+TALKS.map((t,i)=>card('t'+i,t[0],'ロールプレイ')).join('')
 +'<h2>🔁 復習</h2>'+card('weak','苦手の文',weak.length+'文')
 +'<h2>🧳 旅先で使う</h2>'+card('board','👉 指さし一覧','絵を選んで相手に見せる')+card('local',COUNTRY[cc].name+'の言い方',LOCAL[cc].length+'文')+card('em','🆘 緊急フレーズ','通信なしで表示'),null);
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{cc=b.dataset.c;try{localStorage.setItem('english-drill-cc',cc)}catch(e){}home()});
 on(k=>{const n=+k.slice(1);if(k==='today')startQuiz(today());else if(k==='pairs')pairs();else if(k==='price')price();else if(k==='weak')weak.length?stage('苦手の文',weak):screen('苦手の文','<p class="box">まだありません。クイズや発音練習で間違えた文がここに入ります。</p>');
  else if(k==='board')board('体調');else if(k==='local')list(COUNTRY[cc].name+'の言い方',LOCAL[cc]);else if(k==='em')list('緊急フレーズ',EM,true);else if(k[0]==='s')stage(sc[n],SCENES[sc[n]]);else if(k[0]==='l')stage(len[n][0],len[n][1]);else talk(TALKS[n])})}
home();
