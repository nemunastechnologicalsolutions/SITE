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
 name:'Northfield Heating & Air', owner:'Sam', day:'Tuesday',
 invoices:[
  {id:'maple',who:'Maple Street Apartments',amt:2480,late:34,job:'boiler repair',msg:'Hi, this is Northfield Heating & Air. Your $2,480 invoice for the boiler repair is now 34 days past due. Please pay with the link below by Friday, or call us today so we can set up a plan.'},
  {id:'rivera',who:'Luis Rivera',amt:640,late:12,job:'furnace repair',pays:true,msg:'Hi Luis, hope the furnace is running well. Your $640 invoice was due 12 days ago. Here’s a link to pay from your phone. Thank you!'},
  {id:'cafe',who:'Oak & Ember Cafe',amt:1150,late:8,job:'walk-in cooler service',msg:'Hi, a quick reminder that your $1,150 invoice for the walk-in cooler service was due last week. You can pay with the link below. Thanks for your business!'},
  {id:'dental',who:'Hillside Dental',amt:1920,due:9,job:'ductwork'},
  {id:'chen',who:'Amy Chen',amt:385,due:5,job:'thermostat'}],
 jobs:[
  {t:'8:00 AM',who:'Hillside Dental',what:'Maintenance visit',crew:'Jo',amt:320},
  {t:'10:30 AM',who:'Ray Thompson',what:'Furnace tune-up',crew:'Marcus',amt:180,sick:{moved:'Wednesday 9:00 AM',why:'Not urgent, so it moves to tomorrow'}},
  {t:'1:30 PM',who:'Priya Shah',what:'No heat',crew:'Marcus',amt:145,byBoss:true,sick:{crew:'Jo',why:'No heat can’t wait, and Jo is free'}},
  {t:'3:00 PM',who:'Cedar Court Condos',what:'Thermostat replacement',crew:'Jo',amt:410}],
 out:'Marcus', cover:'Jo',
 night:[
  {t:'9:12 PM',what:'Answered Priya Shah’s call. No heat, so I booked her for 1:30 PM today.'},
  {t:'10:40 PM',what:'Answered Lakeview Storage’s call. They want a price on two rooftop units.'},
  {t:'11:05 PM',what:'Recorded a $890 payment from Hargrove Dentistry.'},
  {t:'2:00 AM',what:'Sorted 14 bank transactions into the books. One needs you.'},
  {t:'5:30 AM',what:'Checked the parts shelf. Filters and blower motors are low.'}],
 stock:[{what:'Furnace filters',have:4,need:24},{what:'Blower motors',have:0,need:2},{what:'Thermostats',have:9,need:6},{what:'Flame sensors',have:11,need:8}],
 order:{lines:[['24 furnace filters',7.5*24],['2 blower motors',94*2]],from:'Allied Parts',when:'Arrives Wednesday',usual:{from:'Metro Supply',amt:412,when:'Arrives Thursday'}},
 quote:{who:'Lakeview Storage',what:'two rooftop units',lines:[['Two rooftop units',7200],['Labor, two days',3000],['Permit and haul-away',1200]],cost:7980},
 books:{in:48320,out:[['Payroll',17200],['Parts',7450],['Rent and utilities',2900],['Trucks and fuel',2180],['Insurance',1420]],prev:[['October',14900],['November',15330]],month:'December'},
 ask:{amt:86,where:'the hardware store'},
 van:780
};
/* ============================================ */

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const usd=n=>'$'+Math.round(n).toLocaleString('en-US'),sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const w=n=>['No','One','Two','Three','Four','Five'][n]||n,lw=n=>String(w(n)).toLowerCase(),low1=s=>s[0].toLowerCase()+s.slice(1);
const list=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const orderAmt=sum(BIZ.order.lines,l=>l[1]),quoteAmt=sum(BIZ.quote.lines,l=>l[1]),first=n=>n.split(' ')[0],keep=Math.round((1-BIZ.quote.cost/quoteAmt)*100);
const still=matchMedia('(prefers-reduced-motion:reduce)');
let S,run=0,tab='today',busy=false,pending=null,uid=0;
const fresh=()=>({st:{},step:{},pick:{},msg:{},paid:{},log:BIZ.night.map(n=>({...n})),clock:7*60+2});

/* ---------- the business, worked out from BIZ and what's been approved ---------- */
const open=()=>BIZ.invoices.filter(i=>!S.paid[i.id]),late=()=>open().filter(i=>i.late),total=a=>sum(a,i=>i.amt);
const chosen=()=>late().filter(i=>S.pick[i.id]!==false),moving=()=>BIZ.jobs.filter(j=>j.sick);
const jobs=()=>BIZ.jobs.map(j=>S.st.sick==='done'&&j.sick?{...j,crew:j.sick.crew||j.crew,moved:j.sick.moved}:j);
const books=()=>{const out=BIZ.books.out.map(([n,a])=>[n,a+(n==='Parts'?(S.st.order==='done'?orderAmt:0)+(S.st.ask==='biz'?BIZ.ask.amt:0):0)]),i=BIZ.books.in+total(BIZ.invoices.filter(i=>S.paid[i.id])),o=sum(out,x=>x[1]);return{in:i,out,o,left:i-o}};
const isDone=k=>['done','doing'].includes(S.st[k]);
const needs=()=>['remind','order','quote'].filter(k=>!isDone(k)&&(k!=='remind'||late().length));
const NEED={
 remind:()=>['Remind late customers',`${late().length} ${late().length===1?'text':'texts'}, ${usd(total(late()))} owed`,'Who owes me money?'],
 order:()=>['Order parts',`${usd(orderAmt)} from ${BIZ.order.from}`,'What parts do we need?'],
 quote:()=>[`Send the ${first(BIZ.quote.who)} quote`,`${usd(quoteAmt)} for ${BIZ.quote.what}`,`Show me the ${first(BIZ.quote.who)} quote`]};
const time=()=>{const h=Math.floor(S.clock/60),m=S.clock%60;return(h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' AM':' PM')};
const note=(what,yes='You said yes')=>{S.clock+=2;S.log.push({t:time(),what,yes})};

/* ---------- cards ---------- */
const chev='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const row=(a,b,c)=>`<div class="row"><span>${a}${b?`<span class="sm">${b}</span>`:''}</span><span class="num">${c}</span></div>`;
const PLAN={
 remind:()=>S.sent.map(i=>`Text ${i.who}`).concat('Check back on Friday'),
 order:()=>[`Order from ${BIZ.order.from}`,'Add it to the books','Tell the crew'],
 quote:()=>['Write up the quote',`Email it to ${BIZ.quote.who}`,'Follow up on Friday'],
 sick:()=>moving().map(j=>`Text ${j.who}`).concat(`Update ${BIZ.cover}’s day`)};
const steps=k=>`<ul class="steps">${PLAN[k]().slice(0,(S.step[k]||0)+1).map((x,i)=>`<li class="${i<S.step[k]?'did':''}">${esc(x)}</li>`).join('')}</ul>`;
const needRows=()=>needs().map(k=>{const[a,b,q]=NEED[k]();return`<button class="row" data-q="${esc(q)}"><span>${esc(a)}<span class="sm">${esc(b)}</span></span>${chev}</button>`}).join('');
const CARD={
 brief:()=>needRows()||'<div class="row"><span>You’re caught up.</span></div>',
 remind:()=>late().concat(S.st.remind?[]:[]).map(i=>{const on=S.pick[i.id]!==false,id='p'+(++uid);return`<div class="pick"><input type="checkbox" id="${id}" data-pick="${i.id}" ${on?'checked':''}><label for="${id}">${esc(i.who)}<span class="sm">${i.late} days late</span></label><span class="num">${usd(i.amt)}</span>${S.read&&on?`<textarea aria-label="Text to ${esc(i.who)}" data-msg="${i.id}">${esc(S.msg[i.id]??i.msg)}</textarea>`:''}</div>`}).join(''),
 order:()=>row(`<span class="best">${esc(BIZ.order.from)}</span>`,BIZ.order.when,`<span class="total">${usd(orderAmt)}</span>`)+row(esc(BIZ.order.usual.from),BIZ.order.usual.when+'. Your usual.',`<span class="total muted">${usd(BIZ.order.usual.amt)}</span>`)+(S.more?BIZ.order.lines.map(l=>row(l[0],'',usd(l[1]))).join(''):''),
 quote:()=>BIZ.quote.lines.map(l=>row(l[0],'',usd(l[1]))).join('')+row('Total','',`<span class="total">${usd(quoteAmt)}</span>`),
 sick:()=>moving().map(j=>row(esc(j.who)+', '+j.t,j.sick.why,j.sick.moved?`<span style="white-space:normal">${j.sick.moved.replace(' ',',<br>')}</span>`:j.sick.crew+' takes it')).join(''),
 ask:()=>S.st.ask?`<div class="row"><span>Filed ${S.st.ask==='biz'?'under Parts':'as personal'}</span><span class="num">${usd(BIZ.ask.amt)}</span></div>`:'',
 month:()=>{const b=books();return row('Money in','',usd(b.in))+row('Money out','',usd(b.o))+row('Left over','',`<span class="total">${usd(b.left)}</span>`)}
};
const YES={remind:()=>{const n=chosen().length;return n>2?`Yes, send all ${n}`:n===2?'Yes, send both':n?'Yes, send it':'Pick someone first'},order:()=>'Yes, order',quote:()=>'Yes, send it',sick:()=>'Yes, move them'};
const EXTRA={remind:()=>`<button class="link" data-flip="read">${S.read?'Hide the texts':'Read the texts'}</button>`,order:()=>`<button class="link" data-flip="more">${S.more?'Hide the list':'What’s in it?'}</button>`};
const SEE={today:'See the whole day',money:'See everyone who owes you',parts:'See the parts shelf',books:'See the books',log:'See every step'};
/* One block: the card, then the buttons under it. */
const block=(k,see)=>{const st=S.st[k];if(PLAN[k]){if(st==='doing'||st==='done')return`<div class="card">${steps(k)}</div>`;
  return`<div class="card">${CARD[k]()}</div><div class="acts"><button class="go" data-yes="${k}" ${k==='remind'&&!chosen().length?'disabled':''}>${YES[k]()}</button><button data-no="${k}">Not now</button>${EXTRA[k]?.()||''}</div>`}
 if(k==='ask'&&!st)return'<div class="acts"><button class="go" data-ask="biz">For the business</button><button data-ask="own">Personal</button></div>';
 return(k?`<div class="card">${CARD[k]()}</div>`:'')+(see?`<div class="acts"><button class="link" style="margin-left:-12px" data-see="${see}">${SEE[see]}</button></div>`:'')};

/* ---------- details sheet ---------- */
const jobRow=j=>`<div class="row t"><span class="num">${j.moved?'Moved':j.t}</span><span>${esc(j.who)}<span class="sm">${j.what}${j.moved?', now '+j.moved:' with '+j.crew}</span>${j.byBoss?'<span class="tag">Booked by BOSS</span>':''}</span><span class="num">${usd(j.amt)}</span></div>`;
const logRow=l=>`<div class="row t"><span class="num">${l.t}</span><span>${esc(l.what)}${l.yes?`<span class="sm">${l.yes}</span>`:''}</span></div>`;
const bar=(a,b,pct,l='',r='',dim)=>`<div class="bar ${dim?'dim':''}"><div><span>${esc(a)}</span><span class="num">${b}</span></div><i style="width:${pct}%"></i>${l?`<div class="sm" style="display:flex"><span>${l}</span><span>${r}</span></div>`:''}`;
const VIEW={
 today:['Today',()=>{const j=jobs().filter(j=>!j.moved),n=needs().length;return`<h2>${w(j.length)} jobs today</h2><p>Worth ${usd(sum(j,x=>x.amt))} in all.</p><div class="rows top">${jobs().map(jobRow).join('')}</div>${n?`<h3>Needs your yes</h3><div class="rows">${needRows()}</div>`:''}`}],
 money:['Owed',()=>{const l=late(),mx=Math.max(...BIZ.invoices.map(i=>i.amt)),p=BIZ.invoices.filter(i=>S.paid[i.id]);
  const r=i=>bar(i.who,usd(i.amt),i.amt/mx*100,i.job[0].toUpperCase()+i.job.slice(1),i.late?i.late+' days late':'Due in '+i.due+' days',!i.late)+(S.sent?.includes(i)&&S.st.remind==='done'?'<span class="tag">Reminder sent</span>':'')+'</div>';
  return`<h2>${usd(total(l))} is late</h2><p>${usd(total(open()))} is owed to you in all, from ${lw(open().length)} customers.</p><h3>Late</h3><div class="rows">${l.map(r).join('')}</div><h3>Not due yet</h3><div class="rows">${open().filter(i=>!i.late).map(r).join('')}</div>${p.length?`<h3>Paid today</h3><div class="rows">${p.map(i=>row(esc(i.who),'',usd(i.amt))).join('')}</div>`:''}`}],
 parts:['Parts',()=>{const o=S.st.order==='done',lo=BIZ.stock.filter(s=>s.have<s.need);return`<h2>${o?'Parts are on the way':`${w(lo.length)} parts are running low`}</h2><p>${o?`${usd(orderAmt)} from ${BIZ.order.from}. ${BIZ.order.when}.`:'BOSS checks the shelf every morning against the jobs coming up.'}</p><div class="rows top">${BIZ.stock.map(s=>{const low=s.have<s.need;return row(s.what,`You use about ${s.need} in two weeks`,`${s.have} left${low?`<span class="sm ${o?'':'best'}">${o?'More arriving':'Low'}</span>`:''}`)}).join('')}</div>`}],
 books:['Books',()=>{const b=books(),mx=Math.max(...b.out.map(x=>x[1]));return`<h2>${usd(b.left)} left over in ${BIZ.books.month}</h2><p>${BIZ.books.prev.map(p=>`${p[0]} was ${usd(p[1])}`).join('. ')}.</p><div class="rows top">${row('Money in','',usd(b.in))+row('Money out','',usd(b.o))}</div><h3>Where it went</h3><div class="rows">${b.out.map(x=>bar(x[0],usd(x[1]),x[1]/mx*100)+'</div>').join('')}</div>${S.st.ask?'':`<h3>One question</h3><div class="rows"><button class="row" data-q="What’s the hardware receipt?"><span>${usd(BIZ.ask.amt)} at ${BIZ.ask.where}<span class="sm">I couldn’t tell what this was for</span></span>${chev}</button></div>`}`}],
 log:['History',()=>{const n=BIZ.night.length;return`<h2>Every step, written down</h2><p>Anything that spends money or texts a customer waits for your yes. Answering calls and booking visits follow rules you set.</p>${S.log.length>n?`<h3>This morning</h3><div class="rows">${S.log.slice(n).reverse().map(logRow).join('')}</div>`:''}<h3>Overnight</h3><div class="rows">${S.log.slice(0,n).map(logRow).join('')}</div>`}]
};
const chips=()=>{const n=needs(),a=[];if(n.includes('remind')&&S.asked?.owe!==1)a.push('Who owes me money?');if(!S.st.sick)a.push(`${BIZ.out} called in sick`);a.push('How are we doing this month?','Can I afford another van?');if(n.includes('order'))a.push('What parts do we need?');a.push('What did you do overnight?');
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
const payLater=async()=>{const r=run,p=S.sent.find(i=>i.pays);if(!p)return;await wait(9000);while(r===run&&(busy||hearing))await wait(400);if(r!==run)return;S.paid[p.id]=true;S.clock+=6;S.log.push({t:time(),what:`Recorded a ${usd(p.amt)} payment from ${p.who}.`,yes:'Paid from the reminder'});draw();banner(`${p.who} just paid ${usd(p.amt)}`,'It’s already in the books.','money');if(!talking)speak(`Good news. ${p.who} just paid ${usd(p.amt)}.`)};
const go=async(k,silent)=>{if(isDone(k))return;if(k==='remind'){S.sent=chosen();if(!S.sent.length)return}
 const r=run;S.st[k]='doing';S.step[k]=0;pending=null;busy=true;mood();hush();draw();const n=PLAN[k]().length;
 for(let i=0;i<n;i++){await wait(650);if(r!==run)return;S.step[k]=i+1;draw()}
 await wait(500);if(r!==run)return;S.st[k]='done';busy=false;mood();
 if(k==='remind'){note(`Texted ${list(S.sent.map(i=>i.who))} about ${usd(total(S.sent))}.`);payLater()}
 if(k==='order')note(`Ordered parts from ${BIZ.order.from} for ${usd(orderAmt)}.`);
 if(k==='quote')note(`Sent ${BIZ.quote.who} a quote for ${usd(quoteAmt)}.`);
 if(k==='sick')note(`Covered ${BIZ.out}’s jobs and texted ${list(moving().map(j=>j.who))}.`);
 draw();if(silent)return;
 if(k==='remind')return after(S.sent.length===1?'Sent.':'All sent.','I’ll check back on Friday.');
 if(k==='order')return after('Ordered.',`Your parts arrive Wednesday, and you saved ${usd(BIZ.order.usual.amt-orderAmt)}.`);
 if(k==='quote')return after('The quote is on its way.','If I don’t hear back by Friday, I’ll follow up.');
 return tell('You’re covered.',{quick:true,sub:`Both customers know, and ${BIZ.cover} has the new schedule. ${BIZ.out} can rest up.`,link:'today'})};
const later=async()=>{pending=null;hush();await after('No problem.','Nothing went out. I’ll keep it here for you.')};
const file=async a=>{if(S.st.ask)return;S.st.ask=a;note(`Filed ${usd(BIZ.ask.amt)} at ${BIZ.ask.where} as ${a==='biz'?'a business cost':'personal'}.`,'You told BOSS');draw();await tell('Got it.',{quick:true,sub:a==='biz'?'I filed it under Parts, and I’ll do the same next time.':'I kept it out of the business books.',link:'books'})};

const SAY={
 brief(){const n=needs();if(S.greeted)return n.length?tell(`${w(n.length)} ${n.length===1?'thing still needs':'things still need'} your yes.`,{card:'brief'}):tell('You’re caught up.',{sub:'I’ll let you know when something needs you.'});
  S.greeted=1;return tell(`Morning, ${BIZ.owner}. ${w(n.length)} things need your yes.`,{sub:'I answered two calls overnight. Priya Shah has no heat, so I booked her for 1:30 today.',card:'brief'})},
 owe(){const l=late(),b=[...l].sort((a,b)=>b.amt-a.amt)[0];S.asked={owe:1};if(isDone('remind'))return tell(`${usd(total(l))} is still late.`,{sub:`That’s ${lw(l.length)} ${l.length===1?'customer':'customers'}. Reminders went out this morning, and I’ll check back on Friday.`,link:'money'});
  pending='remind';return tell(`${w(l.length)} customers owe you ${usd(total(l))}.`,{sub:`${b.who} is the big one, at ${b.late} days late. I wrote each of them a text. Want me to send them?`,card:'remind',say:`${w(l.length)} customers owe you ${usd(total(l))}. ${b.who} is the big one, at ${b.late} days late. I wrote each of them a text. Want me to send them?`})},
 order(){if(isDone('order'))return tell('Your parts are on the way.',{sub:`They arrive Wednesday from ${BIZ.order.from}.`,link:'parts'});pending='order';return tell('You’re low on filters and out of blower motors.',{sub:`${BIZ.order.from} has both a day sooner, for ${usd(BIZ.order.usual.amt-orderAmt)} less than your usual supplier. Should I order them?`,card:'order'})},
 quote(){if(isDone('quote'))return tell(`${BIZ.quote.who} has the quote.`,{sub:'I’ll follow up on Friday.'});pending='quote';return tell(`${BIZ.quote.who} wants ${BIZ.quote.what}.`,{sub:`I priced it at ${usd(quoteAmt)}. You’d keep about ${keep}% after costs, and the customer won’t see that part. Want me to send it?`,card:'quote'})},
 sick(){if(isDone('sick'))return tell(`${BIZ.out}’s jobs are already covered.`,{link:'today'});pending='sick';return tell(`${BIZ.cover} can cover for ${BIZ.out}.`,{sub:'The no-heat call stays at 1:30, and the tune-up can wait until tomorrow. Should I move them and let both customers know?',card:'sick'})},
 month(){const b=books(),p=BIZ.books.prev.at(-1);return tell(`You’ve kept ${usd(b.left)} so far this month.`,{sub:`That’s already ahead of ${p[0]}, when you kept ${usd(p[1])}. Payroll is your biggest cost.`,card:'month',link:'books'})},
 van(){const m=[...BIZ.books.prev.map(p=>p[1]),books().left],av=Math.round(sum(m,x=>x)/m.length/100)*100;return tell('Yes, with room to spare.',{sub:`A van runs about ${usd(BIZ.van)} a month, and you’ve kept about ${usd(av)} a month since October.${S.st.remind==='done'?'':` I’d collect the late invoices first. They’d cover ${lw(Math.floor(total(late())/BIZ.van))} payments.`}`,link:'books'})},
 ask(){return S.st.ask?tell('That one is already filed.',{card:'ask'}):tell(`Was the ${usd(BIZ.ask.amt)} at ${BIZ.ask.where} for the business?`,{sub:'I couldn’t tell from the bank record.',card:'ask'})},
 today(){const j=jobs().filter(x=>!x.moved);return tell(`${w(j.length)} jobs today, worth ${usd(sum(j,x=>x.amt))}.`,{sub:`First up is ${j[0].who} at ${j[0].t.replace(':00','')}. The one to watch is Priya Shah at 1:30, because she has no heat.`,link:'today'})},
 night(){return tell('I kept things moving.',{sub:'I answered two calls, recorded a payment, sorted 14 transactions into the books and checked the parts shelf.',link:'log'})},
 thanks(){return tell('Anytime.',{quick:true})},
 lost(){return tell('I can’t answer that in this demo yet.',{quick:true,sub:'Try one of the questions below.'})}
};
const RULES=[['sick',/\bsick\b|call(ed|ing)? (in|out)|can.?t (come|make)|no.?show/],['van',/\bvans?\b|\btrucks?\b|afford|\bhir(e|ing)\b/],['quote',/quote|lakeview|estimate|\bbid\b/],['owe',/\bow(e|es|ed|ing)\b|\blate\b|overdue|unpaid|invoice|collect|remind|chase|hasn.?t paid|who.*pa(y|id)/],['ask',/hardware|receipt/],['night',/overnight|last night|did you do|you.*done|missed|\bcalls?\b/],['order',/\border|\bparts?\b|filter|stock|suppl|motor|\blow\b|\bbuy\b/],['month',/\bbooks?\b|profit|\bma(k|d)e?\b|making|money|month|doing|expens|spen[dt]|\btax|\bcash/],['brief',/morning|brief|\bhello\b|^hi\b|^hey\b|what.?s (new|up|going)|needs?\b|\byes\b|start|status/],['today',/schedul|today|\bjobs?\b|crew|marcus|\bjo\b|calendar|priya/],['thanks',/thank|great|nice|perfect/]];
const ask=async q=>{q=q.trim();if(!q||busy)return;if($('#sheet').open)$('#sheet').close();hush();next(q);const s=q.toLowerCase().replace(/’/g,"'"),r=run;
 if(/(approve|yes to|do|handle|send).*\b(all|everything)\b/.test(s)&&!pending){const n=needs();if(!n.length)return SAY.brief();for(const k of n){if(turn.querySelector('[data-block]'))next();const b=document.createElement('div');b.dataset.block=k;turn.append(b);await go(k,true);if(r!==run)return}next();return tell('All done.',{quick:true,sub:`The reminders and the quote are out, and the parts arrive Wednesday.`.replace(/^.*$/,m=>n.length===3?m:'Everything that needed your yes is taken care of.'),link:'log'})}
 if(/^(yes|yeah|yea|yep|yup|sure|ok|okay|approve|go ahead|do it|please do|send|order (it|them)|sounds good|move them)\b/.test(s)){if(pending){const b=document.createElement('div');b.dataset.block=pending;turn.append(b);return go(pending)}const n=needs();return n.length?SAY[{remind:'owe',order:'order',quote:'quote'}[n[0]]]():SAY.brief()}
 if(/^(no|nope|nah|not (now|yet)|wait|hold|later|don't)\b/.test(s))return pending?later():tell('Okay.',{quick:true,sub:'Nothing goes out until you say so.'});
 pending=null;const hit=RULES.find(r=>r[1].test(s));return SAY[hit?hit[0]:'lost']()};

/* ---------- events ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===$('#sheet')){$('#sheet').close();return}if(!b)return;const d=b.dataset;
 if(d.q)ask(d.q);else if(d.yes)go(d.yes);else if(d.no){if(!busy)later()}else if(d.ask)file(d.ask);else if(d.tab)see(d.tab);else if(d.see){$('#note').classList.add('off');see(d.see)}
 else if(d.flip){S[d.flip]=!S[d.flip];const p=b.closest('[data-block]');draw();p?.querySelector(`[data-flip]`)?.focus()}});
document.addEventListener('change',e=>{const k=e.target.dataset?.pick;if(k){S.pick[k]=e.target.checked;const c=e.target.closest('[data-block]');draw();c?.querySelector(`[data-pick="${k}"]`)?.focus()}});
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
