Element.prototype.scrollIntoView=function({behavior="auto",inline}={}){
 const box=this.closest(inline?"nav":"#log");if(!box)return;
 const a=this.getBoundingClientRect(),b=box.getBoundingClientRect();
 box.scrollTo(inline?{left:box.scrollLeft+a.left-b.left-(b.width-a.width)/2,behavior}:{top:box.scrollTop+a.top-b.top,behavior});
};
const focus=HTMLElement.prototype.focus;HTMLElement.prototype.focus=function(o){focus.call(this,{...o,preventScroll:true})};
{
/* ============ THE SAMPLE BUSINESS ============
   To show a different kind of business, change only this block.
   Totals on every screen are worked out from these numbers. */
const BIZ={
 name:'Tansy Lane Gifts', owner:'Sam', hours:'10 AM to 6 PM', limit:300,
 sales:{day:'Monday',amt:2184},
 invoices:[
  {id:'hotel',who:'Maple Street Hotel',amt:1240,late:34,job:'welcome baskets',stuck:true,msg:'Hi, this is Tansy Lane Gifts. Your $1,240 invoice for the welcome baskets is now 34 days past due, and we haven’t heard back from you. Please pay with the link below by Friday, or call us today so we can sort it out.'},
  {id:'cafe',who:'Oak & Ember Cafe',amt:575,late:8,job:'custom mugs'},
  {id:'rivera',who:'Luis Rivera',amt:320,late:12,job:'wedding favors',pays:true},
  {id:'dental',who:'Hillside Dental',amt:460,due:9,job:'staff gift boxes'},
  {id:'chen',who:'Amy Chen',amt:185,due:5,job:'party favors'}],
 shifts:[
  {t:'9:30 AM',who:'Marcus',what:'Opens the shop',out:'6:12 AM'},
  {t:'12:00 PM',who:'Priya',what:'On the floor'},
  {t:'2:00 PM',who:'Theo',what:'Closes the shop'}],
 cover:'Jo', coverWhy:'Off today, 24 hours so far this week',
 night:[
  {t:'6:20 PM',what:'Closed out Monday. Sales came to $2,184, and the books are up to date.'},
  {t:'6:22 PM',what:'Noticed the cash drawer was $40 short. Saved it for you.'},
  {t:'7:05 PM',what:'Reminded Luis Rivera and Oak & Ember Cafe about their invoices.',yes:'Within the limits you set'},
  {t:'8:40 PM',what:'Answered three customers. Two asked about gift wrap, and one asked about returns.',yes:'Within the limits you set'},
  {t:'9:00 PM',what:'Ordered 24 candles from Harbor Goods for $156.',yes:'Under your $300 limit'},
  {t:'6:12 AM',what:'Marcus called out for the opening shift. Found that Jo is free.'}],
 stock:[{what:'Mugs',have:5,need:24},{what:'Tote bags',have:3,need:20},{what:'Candles',have:6,need:22,coming:true},{what:'Greeting cards',have:140,need:60},{what:'Picture frames',have:31,need:12}],
 auto:{what:'24 candles',amt:156},
 order:{lines:[['48 mugs',9.5*48],['40 tote bags',10.1*40]],from:'Harbor Goods',day:'Thursday',usual:{from:'Metro Supply',amt:912,when:'Arrives Friday'}},
 books:{in:40460,out:[['Stock',14200],['Payroll',9800],['Rent and utilities',4300],['Card fees',1050],['Insurance',620]],prev:[['October',6240],['November',8900]],month:'December'},
 drawer:{amt:40,t:'4:50 PM'},
 hire:{hours:15,amt:1150}
};
/* ============================================ */

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const usd=n=>'$'+Math.round(n).toLocaleString('en-US'),sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const w=n=>['No','One','Two','Three','Four','Five'][n]||n,lw=n=>String(w(n)).toLowerCase(),low1=s=>s[0].toLowerCase()+s.slice(1);
const list=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const orderAmt=sum(BIZ.order.lines,l=>l[1]),out=BIZ.shifts.find(s=>s.out);
const still=matchMedia('(prefers-reduced-motion:reduce)');
let S,run=0,tab='today',busy=false,pending=null,uid=0;
const fresh=()=>({st:{},step:{},pick:{},msg:{},paid:{},log:BIZ.night.map(n=>({...n})),clock:8*60+4});

/* ---------- the business, worked out from BIZ and what's been approved ---------- */
const open=()=>BIZ.invoices.filter(i=>!S.paid[i.id]),late=()=>open().filter(i=>i.late),total=a=>sum(a,i=>i.amt);
const stuck=()=>open().find(i=>i.stuck),nudged=()=>late().filter(i=>!i.stuck);
const books=()=>{const out=BIZ.books.out.map(([n,a])=>[n,a+(n==='Stock'&&S.st.order==='done'?orderAmt:0)]),i=BIZ.books.in+total(BIZ.invoices.filter(i=>S.paid[i.id])),o=sum(out,x=>x[1]);return{in:i,out,o,left:i-o}};
const isDone=k=>['done','doing'].includes(S.st[k]);
const needs=()=>['sick','order','remind'].filter(k=>!isDone(k));
const NEED={
 sick:()=>['Cover the opening shift',`${out.who} called out at ${out.out}`,'Who called out?'],
 order:()=>['Order mugs and tote bags',`${usd(orderAmt)}, over your ${usd(BIZ.limit)} limit`,'What are we low on?'],
 remind:()=>[`Chase ${stuck().who}`,`${usd(stuck().amt)}, ${stuck().late} days late`,'Who owes me money?']};
const time=()=>{const h=Math.floor(S.clock/60),m=S.clock%60;return(h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' AM':' PM')};
const note=(what,yes='You said yes')=>{S.clock+=2;S.log.push({t:time(),what,yes})};

/* ---------- cards ---------- */
const chev='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const row=(a,b,c)=>`<div class="row"><span>${a}${b?`<span class="sm">${b}</span>`:''}</span><span class="num">${c}</span></div>`;
const PLAN={
 sick:()=>[`Text ${BIZ.cover}`,`${BIZ.cover} said yes`,'Update the schedule',`Tell ${out.who} it’s covered`],
 order:()=>[`Order from ${BIZ.order.from}`,'Add it to the books','Watch for the delivery'],
 remind:()=>[`Text ${stuck().who}`,'Add it to their file','Check back on Friday']};
const steps=k=>`<ul class="steps">${PLAN[k]().slice(0,(S.step[k]||0)+1).map((x,i)=>`<li class="${i<S.step[k]?'did':''}">${esc(x)}</li>`).join('')}</ul>`;
const needRows=()=>needs().map(k=>{const[a,b,q]=NEED[k]();return`<button class="row" data-q="${esc(q)}"><span>${esc(a)}<span class="sm">${esc(b)}</span></span>${chev}</button>`}).join('');
const drawerRow=()=>S.st.ask?'':`<button class="row" data-q="Why is the drawer short?"><span>Cash drawer was ${usd(BIZ.drawer.amt)} short<span class="sm">Worth a look</span></span>${chev}</button>`;
const CARD={
 night:()=>`<div class="tiles">${[[usd(BIZ.sales.amt),`${BIZ.sales.day}’s sales, closed out`],[usd(BIZ.auto.amt),`${BIZ.auto.what} reordered`],[nudgedN,'late customers reminded'],[3,'customer messages answered']].map(([a,b])=>`<div><b class="num">${a}</b><span class="sm">${b}</span></div>`).join('')}</div>`,
 brief:()=>`<p class="cap">Needs you</p>`+(needRows()+drawerRow()||'<div class="row"><span>You’re caught up.</span></div>'),
 morning:()=>`<p class="cap">While you were closed</p>${CARD.night()}</div><div class="card">${CARD.brief()}`,
 remind:()=>late().filter(i=>!S.read||i.stuck).map(i=>row(esc(i.who),`${i.late} days late. ${i.stuck?'Two reminders, no answer':'Reminded last night'}`,usd(i.amt))).join('')+(S.read?`<div class="pick"><textarea style="grid-column:1/-1" aria-label="Text to ${esc(stuck().who)}" data-msg="hotel">${esc(S.msg.hotel??stuck().msg)}</textarea></div>`:''),
 order:()=>row(`<span class="best">${esc(BIZ.order.from)}</span>`,'Arrives '+BIZ.order.day,`<span class="total">${usd(orderAmt)}</span>`)+(S.more?BIZ.order.lines.map(l=>row(l[0],'',usd(l[1]))).join(''):row(esc(BIZ.order.usual.from),BIZ.order.usual.when+'. Your usual.',`<span class="total muted">${usd(BIZ.order.usual.amt)}</span>`)),
 sick:()=>row(out.who,`${out.what} at ${out.t}`,'Out today')+row(`<span class="best">${BIZ.cover}</span>`,BIZ.coverWhy,'Can open'),
 ask:()=>S.st.ask?row(S.st.ask==='fix'?'Refund recorded':'Left open for you',`Cash refund, ${BIZ.sales.day} at ${BIZ.drawer.t}`,usd(BIZ.drawer.amt)):'',
 month:()=>{const b=books();return row('Money in','',usd(b.in))+row('Money out','',usd(b.o))+row('Left over','',`<span class="total">${usd(b.left)}</span>`)},
 limits:()=>LIMITS().slice(0,4).map(l=>row(l[0],'',l[1])).join('')
};
const nudgedN=BIZ.invoices.filter(i=>i.late&&!i.stuck).length;
const LIMITS=()=>[['Order stock',`Up to ${usd(BIZ.limit)}`],['Remind late customers','Two times'],['Answer customers','Yes'],['Give refunds','Asks you'],['Change prices','Asks you'],['Change the schedule','Asks you'],['Tell you when something looks wrong','Always']];
const YES={remind:()=>'Yes, send it',order:()=>'Yes, order',sick:()=>`Yes, text ${BIZ.cover}`};
const EXTRA={remind:()=>`<button class="link" data-flip="read">${S.read?'Hide the text':'Read the text'}</button>`,order:()=>`<button class="link" data-flip="more">${S.more?'Hide the list':'What’s in it?'}</button>`};
const SEE={today:'See the schedule',money:'See everyone who owes you',parts:'See your stock',books:'See the books',limits:'See every limit',log:'See every step'};
/* One block: the card, then the buttons under it. */
const block=(k,see)=>{const st=S.st[k];if(PLAN[k]){if(st==='doing'||st==='done')return`<div class="card">${steps(k)}</div>`;
  return`<div class="card">${CARD[k]()}</div><div class="acts"><button class="go" data-yes="${k}">${YES[k]()}</button><button data-no="${k}">Not now</button>${EXTRA[k]?.()||''}</div>`}
 if(k==='ask'&&!st)return'<div class="acts"><button class="go" data-ask="fix">Yes, record it</button><button data-ask="own">I’ll check first</button></div>';
 return(k?`<div class="card">${CARD[k]()}</div>`:'')+(see?`<div class="acts"><button class="link" style="margin-left:-12px" data-see="${see}">${SEE[see]}</button></div>`:'')};

/* ---------- details sheet ---------- */
const shiftRow=j=>{const c=j.out&&S.st.sick==='done';return`<div class="row t"><span class="num">${j.t}</span><span>${c?BIZ.cover:j.who}<span class="sm">${j.what}</span>${j.out?`<span class="tag">${c?`Covering for ${j.who}`:'Called out, not covered yet'}</span>`:''}</span></div>`};
const logRow=l=>`<div class="row t"><span class="num">${l.t}</span><span>${esc(l.what)}${l.yes?`<span class="sm">${l.yes}</span>`:''}</span></div>`;
const bar=(a,b,pct,l='',r='',dim)=>`<div class="bar ${dim?'dim':''}"><div><span>${esc(a)}</span><span class="num">${b}</span></div><i style="width:${pct}%"></i>${l?`<div class="sm" style="display:flex"><span>${l}</span><span>${r}</span></div>`:''}`;
const VIEW={
 today:['Today',()=>{const n=needs().length;return`<h2>Open ${BIZ.hours}</h2><p>${S.st.sick==='done'?'Every shift is covered.':'The opening shift needs someone.'}</p><div class="rows top">${BIZ.shifts.map(shiftRow).join('')}</div>${n?`<h3>Needs your yes</h3><div class="rows">${needRows()}</div>`:''}`}],
 money:['Owed',()=>{const l=late(),mx=Math.max(...BIZ.invoices.map(i=>i.amt)),p=BIZ.invoices.filter(i=>S.paid[i.id]);
  const r=i=>bar(i.who,usd(i.amt),i.amt/mx*100,i.job[0].toUpperCase()+i.job.slice(1),i.late?i.late+' days late':'Due in '+i.due+' days',!i.late)+(i.late?`<span class="tag">${i.stuck?(S.st.remind==='done'?'Firmer reminder sent':'Two reminders, no answer'):'Reminded last night'}</span>`:'')+'</div>';
  return`<h2>${usd(total(l))} is late</h2><p>${usd(total(open()))} is owed to you in all, from ${lw(open().length)} customers.</p><h3>Late</h3><div class="rows">${l.map(r).join('')}</div><h3>Not due yet</h3><div class="rows">${open().filter(i=>!i.late).map(r).join('')}</div>${p.length?`<h3>Paid today</h3><div class="rows">${p.map(i=>row(esc(i.who),'',usd(i.amt))).join('')}</div>`:''}`}],
 parts:['Stock',()=>{const o=S.st.order==='done',lo=BIZ.stock.filter(s=>s.have<s.need&&!s.coming);return`<h2>${o?'More stock is on the way':`${w(lo.length)} things need restocking`}</h2><p>BOSS reorders on its own up to ${usd(BIZ.limit)}. Anything bigger waits for you.</p><div class="rows top">${BIZ.stock.map(s=>{const low=s.have<s.need,c=s.coming||o;return row(s.what,`You sell about ${s.need} in two weeks`,`${s.have} left${low?`<span class="sm ${c?'':'best'}">${c?'More arriving':'Low'}</span>`:''}`)}).join('')}</div>`}],
 books:['Books',()=>{const b=books(),mx=Math.max(...b.out.map(x=>x[1]));return`<h2>${usd(b.left)} left over in ${BIZ.books.month}</h2><p>${BIZ.books.prev.map(p=>`${p[0]} was ${usd(p[1])}`).join('. ')}.</p><div class="rows top">${row('Money in','',usd(b.in))+row('Money out','',usd(b.o))}</div><h3>Where it went</h3><div class="rows">${b.out.map(x=>bar(x[0],usd(x[1]),x[1]/mx*100)+'</div>').join('')}</div>${S.st.ask?'':`<h3>One question</h3><div class="rows">${drawerRow()}</div>`}`}],
 limits:['Limits',()=>`<h2>What BOSS can do on its own</h2><p>You set these when you start, and you can change them any time.</p><div class="rows top">${LIMITS().map(l=>row(l[0],'',l[1])).join('')}</div>`],
 log:['History',()=>{const n=BIZ.night.length;return`<h2>Every step, written down</h2><p>BOSS works inside the limits you set. Anything past them waits for your yes.</p>${S.log.length>n?`<h3>This morning</h3><div class="rows">${S.log.slice(n).reverse().map(logRow).join('')}</div>`:''}<h3>While you were closed</h3><div class="rows">${S.log.slice(0,n).map(logRow).join('')}</div>`}]
};
const chips=()=>{const n=needs(),a=[];if(n.includes('sick'))a.push('Who called out?');if(n.includes('order'))a.push('What are we low on?');if(n.includes('remind'))a.push('Who owes me money?');a.push('How are we doing this month?','Can I afford another part-timer?','What can you do on your own?','What did you do overnight?');
 let L=0;$('#chips').innerHTML=a.filter((q,i)=>innerWidth<=600?i<5:(L+=q.length+5)<82).map(q=>`<button data-q="${esc(q)}">${esc(q)}</button>`).join('')};
const draw=()=>{$('#nav').innerHTML=Object.entries(VIEW).map(([k,v])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${v[0]}</button>`).join('');$('#screen').innerHTML=VIEW[tab][1]();$$('[data-block]').forEach(b=>{b.innerHTML=block(b.dataset.block,b.dataset.link)});chips()};
const see=t=>{tab=t;draw();$('#screen').scrollTop=0;if(!$('#sheet').open)$('#sheet').showModal();$('#nav [aria-pressed=true]').scrollIntoView({inline:'center',block:'nearest'})};

/* ---------- voice ---------- */
let D=null,voice=true,talking=false,hearing=false,sayId=0;
const mood=()=>{$('#mood').textContent=hearing?'Listening':busy?'Working on it':'';$('#say').placeholder=hearing?'Listening':'Tell BOSS what you need'};
/* Recorded voice. Each sentence BOSS can say is one clip, matched by its text. One audio element is unlocked by the first click, which iPhones need. */
const CLIPS=BOSS_CLIPS,A=new Audio(),mp3=b=>'data:audio/mpeg;base64,'+b;
document.addEventListener('click',()=>{A.src=mp3('//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV');A.play().catch(()=>{})},{once:true,capture:true});
addEventListener("message",e=>{if(e.source===parent&&e.data==="boss-quiet")hush()});
const hush=()=>{sayId++;try{A.pause()}catch{}talking=false};
const speak=async t=>{if(!voice||hearing)return;const id=++sayId,end=()=>{if(id===sayId)talking=false};
 A.pause();talking=true;
 for(const x of t.split(/(?<=[.?!])\s+/)){if(!CLIPS[x])continue;
  const ok=await new Promise(r=>{A.onended=()=>r(1);A.onerror=()=>r(0);A.src=mp3(CLIPS[x]);A.play().catch(()=>r(0))});
  if(id!==sayId)return;if(!ok)break;await wait(90);if(id!==sayId)return}
 end()};
const use=n=>{try{return self.claude?.use?self.claude.use(n).catch(()=>null):Promise.resolve(null)}catch{return Promise.resolve(null)}};
use('dictation').then(d=>{if(!d)return;D=d;$('#mic').hidden=false;let heard='',tm;
 const send=()=>{clearTimeout(tm);const h=heard.trim();heard='';if(h){$('#say').value='';ask(h)}};
 d.onPartial(({text})=>{clearTimeout(tm);$('#say').value=(heard+' '+text).trim()});
 d.onFinal(({text})=>{heard=(heard+' '+text).trim();$('#say').value=heard;clearTimeout(tm);tm=setTimeout(()=>d.stop().catch(()=>{}),900)});
 d.onState(({state})=>{hearing=state==='listening';$('#mic').classList.toggle('on',hearing);$('#mic').setAttribute('aria-label',hearing?'Stop listening':'Speak to BOSS');mood();if(!hearing)send()});
 $('#mic').onclick=()=>{if(hearing){d.stop().catch(()=>{});return}hush();heard='';d.start().catch(e=>{if(e?.code==='not_granted')$('#mic').hidden=true})}});

/* ---------- conversation: one turn fills the screen ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let turn=null;
const next=q=>{turn=document.createElement('section');turn.className='turn';if(q){const p=document.createElement('p');p.className='me';p.textContent=q;turn.append(p)}$('#log').append(turn);turn.scrollIntoView({behavior:still.matches||$('#log').childElementCount<2?'auto':'smooth',block:'start'});return turn};
const tell=async(head,{sub,card,say,link,quick}={})=>{const r=run;if(turn?.querySelector('.a')||!turn)next();const t=turn;busy=true;mood();await wait(quick?300:800);if(r!==run)return;busy=false;mood();if(link)tab=link;
 const d=document.createElement('div');d.className='a';d.innerHTML=`<h2>${esc(head)}</h2>${sub?`<p>${esc(sub)}</p>`:''}`;t.append(d);
 if(card||link){const b=document.createElement('div');b.dataset.block=card||'';b.dataset.link=link||'';t.append(b)}draw();t.scrollIntoView({block:'start',behavior:still.matches?'auto':'smooth'});speak(say||[head,sub].filter(Boolean).join(' '))};
const after=(head,sub,opt)=>{const n=needs();return tell(head,{quick:true,sub:sub+(n.length?` ${n.length===1?'One more thing needs':w(n.length)+' more things need'} your yes.`:' That’s everything for now.'),card:n.length?'brief':'',...opt})};
let noteT;
const banner=(a,b,t)=>{const n=$('#note');n.innerHTML=`${esc(a)}<span class="sm">${esc(b)}</span>`;n.dataset.see=t;n.classList.remove('off');clearTimeout(noteT);noteT=setTimeout(()=>n.classList.add('off'),7000)};
const payLater=async()=>{const r=run,p=open().find(i=>i.pays);if(!p||S.payq)return;S.payq=1;await wait(9000);while(r===run&&(busy||hearing))await wait(400);if(r!==run)return;S.paid[p.id]=true;S.clock+=6;S.log.push({t:time(),what:`Recorded a ${usd(p.amt)} payment from ${p.who}.`,yes:'Paid from last night’s reminder'});draw();banner(`${p.who} just paid ${usd(p.amt)}`,'It’s already in the books.','money');if(!talking)speak(`Good news. ${p.who} just paid ${usd(p.amt)}.`)};
const go=async(k,silent)=>{if(isDone(k))return;
 const r=run;S.st[k]='doing';S.step[k]=0;pending=null;busy=true;mood();hush();draw();const n=PLAN[k]().length;
 for(let i=0;i<n;i++){await wait(650);if(r!==run)return;S.step[k]=i+1;draw()}
 await wait(500);if(r!==run)return;S.st[k]='done';busy=false;mood();
 if(k==='remind')note(`Sent ${stuck().who} a firmer reminder about ${usd(stuck().amt)}.`);
 if(k==='order')note(`Ordered mugs and tote bags from ${BIZ.order.from} for ${usd(orderAmt)}.`);
 if(k==='sick')note(`${BIZ.cover} is covering the opening shift for ${out.who}.`);
 payLater();draw();if(silent)return;
 if(k==='remind')return after('Sent.','If the hotel hasn’t paid by Friday, I’ll tell you.');
 if(k==='order')return after('Ordered.',`It arrives ${BIZ.order.day}, and you saved ${usd(BIZ.order.usual.amt-orderAmt)}.`);
 return after('You’re covered.',`${BIZ.cover} is opening at 9:30, and ${out.who} knows it’s handled.`)};
const later=async()=>{pending=null;hush();await after('No problem.','I’ll keep it here for you.')};
const file=async a=>{if(S.st.ask)return;S.st.ask=a;note(a==='fix'?`Recorded the ${usd(BIZ.drawer.amt)} cash refund.`:`Left the ${usd(BIZ.drawer.amt)} drawer difference open.`,a==='fix'?'You said yes':'You wanted to check first');draw();await tell(a==='fix'?'Recorded.':'Okay.',{quick:true,sub:a==='fix'?`The drawer matches now, and it’s in ${BIZ.sales.day}’s close.`:'I’ll leave it open until you tell me.',link:'log'})};

const SAY={
 brief(){const n=needs();if(S.greeted)return n.length?tell(`${w(n.length)} ${n.length===1?'thing still needs':'things still need'} your yes.`,{card:'brief'}):tell('You’re caught up.',{sub:'I’ll let you know when something needs you.'});
  S.greeted=1;return tell(`Morning, ${BIZ.owner}. ${BIZ.sales.day} is closed out.`,{sub:`Sales came to ${usd(BIZ.sales.amt)}, and the books are up to date. ${w(n.length)} things need your yes, and one thing looks off.`,card:'morning'})},
 owe(){const l=late(),b=stuck(),n=nudged(),head=`${w(l.length)} customers owe you ${usd(total(l))}.`;if(isDone('remind'))return tell(`${usd(total(l))} is still late.`,{sub:`That’s ${lw(l.length)} customers. ${l.length===2?'Both have':'They’ve all'} had a reminder, and I’ll check back on Friday.`,link:'money'});
  pending='remind';return tell(head,{sub:`I reminded ${n.length===1?n[0].who:'two of them'} last night. ${b.who} hasn’t answered two reminders, so I wrote a firmer one. Want me to send it?`,card:'remind'})},
 order(){if(isDone('order'))return tell('More stock is on the way.',{sub:`The mugs and tote bags arrive ${BIZ.order.day} from ${BIZ.order.from}.`,link:'parts'});pending='order';return tell('You’re low on mugs and tote bags.',{sub:`${BIZ.order.from} has both a day sooner, for ${usd(BIZ.order.usual.amt-orderAmt)} less than your usual supplier. It’s over your ${usd(BIZ.limit)} limit, so I need your yes. Should I order them?`,card:'order'})},
 sick(){if(isDone('sick'))return tell('The opening shift is covered.',{sub:`${BIZ.cover} is opening at 9:30.`,link:'today'});pending='sick';return tell(`${out.who} called out this morning.`,{sub:`Nobody is opening yet. ${BIZ.cover} is off today and has the hours to spare. Should I text ${BIZ.cover}?`,card:'sick'})},
 month(){const b=books(),p=BIZ.books.prev.at(-1);return tell(`You’ve kept ${usd(b.left)} so far this month.`,{sub:`That’s already ahead of ${p[0]}, when you kept ${usd(p[1])}. Stock is your biggest cost.`,card:'month',link:'books'})},
 hire(){const m=[...BIZ.books.prev.map(p=>p[1]),books().left],av=Math.round(sum(m,x=>x)/m.length/100)*100;return tell('Yes, but I’d wait a month.',{sub:`${BIZ.hire.hours} hours a week runs about ${usd(BIZ.hire.amt)} a month, and you’ve kept about ${usd(av)} a month since October. December is your busiest month, so I’d see how January goes first.`,link:'books'})},
 ask(){return S.st.ask?tell('You’ve already answered that one.',{card:'ask'}):tell(`The cash drawer was ${usd(BIZ.drawer.amt)} short.`,{sub:`There was a ${usd(BIZ.drawer.amt)} return at ${BIZ.drawer.t.replace(' PM','')} that wasn’t recorded as a cash refund. That looks like the reason. Should I record it?`,card:'ask'})},
 today(){return S.st.sick==='done'?tell('You’re covered all day.',{sub:`${BIZ.cover} opens at 9:30, Priya starts at noon, and Theo closes.`,link:'today'}):tell('The opening shift isn’t covered yet.',{sub:`${out.who} called out this morning. Priya starts at noon, and Theo closes.`,link:'today'})},
 limits(){return tell('I work inside the limits you set.',{sub:`I can order stock up to ${usd(BIZ.limit)}, answer customers and send two reminders. Anything bigger comes to you.`,card:'limits',link:'limits'})},
 night(){return tell('I kept the shop in order.',{sub:'I closed out Monday, reordered candles, reminded two late customers and answered three messages.',card:'night',link:'log'})},
 thanks(){return tell('Anytime.',{quick:true})},
 lost(){return tell('I can’t answer that in this demo yet.',{quick:true,sub:'Try one of the questions below.'})}
};
const RULES=[['limits',/limit|on your own|by yourself|allowed|permission|authori|\brules?\b/],['hire',/\bhir(e|ing)\b|part.?time|afford|another (person|employee)/],['sick',/\bsick\b|call(ed|ing)? (in|out)|can.?t (come|make)|no.?show|\bcover/],['owe',/\bow(e|es|ed|ing)\b|\blate\b|overdue|unpaid|invoice|collect|remind|chase|hotel|hasn.?t paid|who.*pa(y|id)/],['ask',/drawer|\bshort\b|register|refund|missing|\boff\b/],['night',/overnight|last night|did you do|you.*done|closed|missed|messages?\b/],['order',/\border|stock|\bmugs?\b|\btotes?\b|candle|suppl|\blow\b|\bbuy\b|running out/],['month',/\bbooks?\b|profit|\bma(k|d)e?\b|making|money|month|doing|did we do|yesterday|sales|expens|spen[dt]|\btax|\bcash/],['brief',/morning|brief|\bhello\b|^hi\b|^hey\b|what.?s (new|up|going)|needs?\b|\byes\b|start|status/],['today',/schedul|today|shift|staff|who.?s (on|in|work)|open(ing)?\b|marcus|\bjo\b|priya|theo/],['thanks',/thank|great|nice|perfect/]];
const ask=async q=>{q=q.trim();if(!q||busy)return;if($('#sheet').open)$('#sheet').close();hush();next(q);const s=q.toLowerCase().replace(/’/g,"'"),r=run;
 if(/(approve|yes to|do|handle|send).*\b(all|everything)\b/.test(s)&&!pending){const n=needs();if(!n.length)return SAY.brief();for(const k of n){if(turn.querySelector('[data-block]'))next();const b=document.createElement('div');b.dataset.block=k;turn.append(b);await go(k,true);if(r!==run)return}next();return tell('All done.',{quick:true,sub:`${BIZ.cover} is opening, the order arrives ${BIZ.order.day}, and the hotel has a firmer reminder.`.replace(/^.*$/,m=>n.length===3?m:'Everything that needed your yes is taken care of.'),link:'log'})}
 if(/^(yes|yeah|yea|yep|yup|sure|ok|okay|approve|go ahead|do it|please do|send|text (jo|them)|order (it|them)|sounds good)\b/.test(s)){if(pending){const b=document.createElement('div');b.dataset.block=pending;turn.append(b);return go(pending)}const n=needs();return n.length?SAY[{remind:'owe',order:'order',sick:'sick'}[n[0]]]():SAY.brief()}
 if(/^(no|nope|nah|not (now|yet)|wait|hold|later|don't)\b/.test(s))return pending?later():tell('Okay.',{quick:true,sub:'Nothing past your limits happens until you say so.'});
 pending=null;const hit=RULES.find(r=>r[1].test(s));return SAY[hit?hit[0]:'lost']()};

/* ---------- events ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===$('#sheet')){$('#sheet').close();return}if(!b)return;const d=b.dataset;
 if(d.q)ask(d.q);else if(d.yes)go(d.yes);else if(d.no){if(!busy)later()}else if(d.ask)file(d.ask);else if(d.tab)see(d.tab);else if(d.see){$('#note').classList.add('off');see(d.see)}
 else if(d.flip){S[d.flip]=!S[d.flip];const p=b.closest('[data-block]');draw();p?.querySelector(`[data-flip]`)?.focus()}});
document.addEventListener('input',e=>{const k=e.target.dataset?.msg;if(k)S.msg[k]=e.target.value});
$('#ask').onsubmit=e=>{e.preventDefault();if(busy)return;const v=$('#say').value;$('#say').value='';ask(v)};
$('#details').onclick=()=>see(tab);$('#close').onclick=()=>$('#sheet').close();
const vIcon=()=>{$('#voice').innerHTML=`<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${voice?'<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;$('#voice').setAttribute('aria-pressed',voice)};
$('#voice').onclick=()=>{voice=!voice;if(!voice)hush();vIcon()};
const boot=()=>{run++;S=fresh();busy=false;pending=null;turn=null;tab='today';hush();mood();clearTimeout(noteT);$('#note').classList.add('off');$('#log').innerHTML='';draw()};
$('#reset').onclick=()=>{boot();$('#cover').classList.remove('out');$('#app').inert=true;playMark()};
$('#start').onclick=()=>{$('#cover').classList.add('out');$('#app').inert=false;if(innerWidth>860)$('#say').focus();ask('Morning, BOSS.')};
new ResizeObserver(()=>{chips();if(turn)turn.scrollIntoView({block:'start'})}).observe($('#log'));
$('#biz').textContent=`${BIZ.name} (sample business)`;
$('#fine').textContent=`A product demo by NTS. ${BIZ.name} is made up, and so are its customers and numbers. Nothing here sends a real message or spends real money.`;
vIcon();boot();

/* The logo: BusinessOS drops its extra letters and slides together into BOSS. Measured in ems, so it works at any size. */
const Mark=(()=>{const g=$('#mark'),box=g.parentNode,[wa,wz]=box.querySelectorAll('.ms'),C=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),L=(a,b,p)=>a+(b-a)*p,io=p=>p<.5?8*p**4:1-(2-2*p)**4/2,out=p=>1-(1-p)**4,sn=p=>.5-Math.cos(p*Math.PI)/2,order=[0,0,3,1,4,2,5];
 let A,Z,W,H,F,base,dy,els;
 const xs=e=>{const n=e.firstChild,b=e.getBoundingClientRect(),o=b.left,k=b.width/e.offsetWidth,q=e.offsetWidth+F*.03;return[[...n.data].map((_,i)=>{const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+1);return((r.getBoundingClientRect().left-o)/k-q/2)/F}),q/F]};
 const mk=(ch,blue)=>{const e=document.createElement('span');e.textContent=ch;if(blue)e.className='os';g.append(e);return e};
 const put=(e,x,y,s,o,b)=>{e.style.transform=`translate(${x}em,${y-base+.3636}em) scale(${s})`;e.style.transformOrigin=`0 ${base}em`;e.style.opacity=o;e.style.filter=b>.002?`blur(${b}em)`:'none'};
 const size=()=>{F=parseFloat(getComputedStyle(box).fontSize);[A,W]=xs(wa);[Z,H]=xs(wz);const c=document.createElement('canvas').getContext('2d');c.font='700 100px Inter, system-ui, sans-serif';const m=c.measureText('B');base=.5+(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/200;const r=box.getBoundingClientRect();dy=innerHeight/2-(r.top+r.height/2)};
 const draw=t=>{const m=io(C(t,1.75,2.75)),u=io(C(t,3.05,3.95)),k=Math.min(innerWidth*.64,620)/F/H,grow=L(1/1.5,1,io(C(t,1.85,2.95)))*L(.97,1,out(C(t,.1,1))),inn=out(C(t,.1,.8));
  g.style.transform=`translateY(${dy*(1-u)}px) scale(${L(k*grow,1,u)})`;
  els.forEach((e,i)=>{if(!i||i>7){const j=i?i-7:0;return put(e,L(A[i],Z[j],m),0,1,inn,0)}
   if(i===7){const p=sn(C(t,1.55,2.75)),x=L(A[7],Z[3]+.05*Math.sin(Math.PI*p),sn(C(t,1.55,2.5))),y=-Math.sin(Math.PI*p),q=C(p,.44,.58);put(e,x,y,L(1,1.33,p),inn*(1-C(q,.5,1)),0);return put(els[10],x,y,L(.75,1,p),inn*C(q,0,.5),0)}
   const q=C(t,1.35+order[i]*.07,1.7+order[i]*.07);put(e,L(A[i],A[i]*.8,m),q*q*.22,1,inn*(1-q),q*q*.04)})};
 return{size,draw,init(){g.textContent='';els=[...'BusinessOS'].map((c,i)=>mk(c,i>7));els.push(mk('S'));size()}}})();
let markRun=0,skipMark=()=>{};
const playMark=async()=>{const id=++markRun,c=$('#cover');if(!still.matches)c.classList.add('intro');$('#mark').style.opacity=0;
 await Promise.race([document.fonts.load('700 40px Inter').catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);if(id!==markRun)return;Mark.init();
 let t0=performance.now(),shown=false;const show=()=>{if(shown)return;shown=true;c.classList.remove('intro');if(document.hasFocus()&&c.contains(document.activeElement)||document.hasFocus()&&document.activeElement===document.body)$('#start').focus({preventScroll:true})};
 skipMark=()=>{t0=-1e6};if(still.matches)skipMark();
 const step=()=>{if(id!==markRun)return;const t=(performance.now()-t0)/1000;Mark.draw(t);$('#mark').style.opacity=1;if(t>3.7)show();if(t<4)requestAnimationFrame(step)};step()};
playMark();
$('#cover').addEventListener('pointerdown',()=>{if($('#cover').classList.contains('intro'))skipMark()});
addEventListener('resize',()=>{if(!$('#cover').classList.contains('intro')&&$('#mark').childElementCount){Mark.size();Mark.draw(9)}});
/* Four dots, one for each letter. They move when BOSS talks, listens or works. */
const D4=[...$('.dots').children];let lastT=0;
const tick=t=>{requestAnimationFrame(tick);if(still.matches||document.hidden||t-lastT<60)return;lastT=t;
 D4.forEach((i,k)=>{const h=talking?1+2.2*Math.abs(Math.sin(t*.008+k*1.9)*Math.sin(t*.0031+k)):hearing?1.5+.6*Math.sin(t*.006+k*.8):busy?(Math.floor(t/140)%4===k?2.2:1):1;i.style.height=h.toFixed(2)+'em'})};requestAnimationFrame(tick);
}
