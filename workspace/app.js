const $=s=>document.querySelector(s),root=$('#root');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let user,biz,page='Overview',days=30,assistantThreadId=null;
const money=n=>new Intl.NumberFormat(undefined,{style:'currency',currency:biz.currency_code}).format(n);
const gate=h=>root.innerHTML=`<main class="gate">${h}<p id="msg" role="alert"></p></main>`;
const submit=(el,fn)=>el.onsubmit=async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{await fn(Object.fromEntries(new FormData(el)),new FormData(el),b)}catch(x){el.querySelector('.err')?.replaceChildren(x.message);if($('#msg'))$('#msg').textContent=x.message}b.disabled=false};
const DN=new Intl.DisplayNames(['en'],{type:'region'});
const COUNTRIES='DZDZD AOAOA BJXOF BWBWP BFXOF BIBIF CVCVE CMXAF CFXAF TDXAF KMKMF CGXAF CDCDF CIXOF DJDJF EGEGP GQXAF ERERN SZSZL ETETB GAXAF GMGMD GHGHS GNGNF GWXOF KEKES LSLSL LRLRD LYLYD MGMGA MWMWK MLXOF MRMRU MUMUR MAMAD MZMZN NANAD NEXOF NGNGN RWRWF STSTN SNXOF SCSCR SLSLE SOSOS ZAZAR SSSSP SDSDG TZTZS TGXOF TNTND UGUGX ZMZMW ZWZWG AFAFN AMAMD AZAZN BHBHD BDBDT BTBTN BNBND KHKHR CNCNY CYEUR GEGEL ININR IDIDR IRIRR IQIQD ILILS JPJPY JOJOD KZKZT KWKWD KGKGS LALAK LBLBP MYMYR MVMVR MNMNT MMMMK NPNPR KPKPW OMOMR PKPKR PSILS PHPHP QAQAR SASAR SGSGD KRKRW LKLKR SYSYP TWTWD TJTJS THTHB TLUSD TRTRY TMTMT AEAED UZUZS VNVND YEYER ALALL ADEUR ATEUR BYBYN BEEUR BABAM BGEUR HREUR CZCZK DKDKK EEEUR FIEUR FREUR DEEUR GREUR HUHUF ISISK IEEUR ITEUR XKEUR LVEUR LICHF LTEUR LUEUR MTEUR MDMDL MCEUR MEEUR NLEUR MKMKD NONOK PLPLN PTEUR RORON RURUB SMEUR RSRSD SKEUR SIEUR ESEUR SESEK CHCHF UAUAH GBGBP VAEUR AGXCD ARARS BSBSD BBBBD BZBZD BOBOB BRBRL CACAD CLCLP COCOP CRCRC CUCUP DMXCD DODOP ECUSD SVUSD GDXCD GTGTQ GYGYD HTHTG HNHNL JMJMD MXMXN NINIO PAPAB PYPYG PEPEN KNXCD LCXCD VCXCD SRSRD TTTTD USUSD UYUYU VEVES AUAUD FJFJD KIAUD MHUSD FMUSD NRAUD NZNZD PWUSD PGPGK WSWST SBSBD TOTOP TVAUD VUVUV'.split(' ').map(x=>[x.slice(0,2),DN.of(x.slice(0,2)),x.slice(2)]).sort((a,b)=>a[1].localeCompare(b[1]));
const IND={Fashion:'fashion_beauty',Beauty:'fashion_beauty','Food and hospitality':'food_beverage',Retail:'retail',Electronics:'retail'};
const opts=a=>a.map(x=>`<option>${x}</option>`).join('');

function auth(){gate(`<h1>Your business, in one place.</h1><form><input name="name" placeholder="Your name (new accounts)" autocomplete="name"><input name="email" type="email" required placeholder="Email"><input name="password" type="password" required minlength="8" placeholder="Password"><button value="in">Sign in</button><button value="up">Create account</button></form>`);
submit($('form'),async(d,_,b)=>{const c={email:d.email,password:d.password};const r=ok(await(b.value==='up'?db.auth.signUp({...c,options:{data:{full_name:d.name},emailRedirectTo:location.origin+location.pathname}}):db.auth.signInWithPassword(c)));if(!r.session){$('#msg').textContent='Check your email to confirm your account.';return}await boot()})}

function welcome(){gate(`<h1>Welcome to MERIDIAN${user.user_metadata.full_name?', '+esc(user.user_metadata.full_name):''}.</h1><p>Your business has a new operating system. Let’s get everything ready.</p><button id="go">Begin</button>`);$('#go').onclick=profile}
function profile(){gate(`<h1>Tell us about your business.</h1><form><input name="name" required placeholder="Business name"><select name="industry">${opts(['Retail','Fashion','Electronics','Food and hospitality','Logistics','Beauty','Professional services','Manufacturing','Agriculture','Other'])}</select><select name="country">${COUNTRIES.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('')}</select><input name="currency" required pattern="[A-Z]{3}" value="${COUNTRIES[0][2]}" aria-label="Currency code"><select name="size">${opts(['Just me','2 to 10','11 to 50','Over 50'])}</select><select name="mode">${opts(['Online','Physical','Both'])}</select><button>Continue</button></form>`);
$('[name=country]').onchange=e=>$('[name=currency]').value=COUNTRIES[e.target.selectedIndex][2];submit($('form'),async d=>priorities(d))}
function priorities(d){gate(`<h1>What should MERIDIAN help with?</h1><form>${['Customers','Sales','Inventory','Orders','Finances','Marketing','Automation','Employees','Growth'].map(p=>`<label><input type="checkbox" name="p" value="${p}" style="width:auto"> ${p}</label>`).join('')}<button>Create my workspace</button></form>`);
submit($('form'),async(_,f)=>{const step=t=>$('#steps').insertAdjacentHTML('beforeend',`<p>✓ ${t}</p>`);const p=f.getAll('p');gate('<h1>Preparing your business.</h1><div id="steps"></div>');
try{const id=ok(await db.rpc('create_business',{business_name:d.name,business_industry:IND[d.industry]||'other'}));ok(await db.from('businesses').update({currency_code:d.currency,country_code:d.country}).eq('id',id));ok(await db.auth.updateUser({data:{meridian:{industry:d.industry,size:d.size,mode:d.mode,priorities:p}}}));step('Business profile and regional settings saved');biz=await myBusiness(user.id);step('Workspace loaded');$('#steps').insertAdjacentHTML('afterend','<button id="enter">Enter MERIDIAN</button>');$('#enter').onclick=shell}catch(x){$('#msg').textContent=x.message}})}

const PAGES=['Overview','Intelligence','AI Adviser','Customers','Sales','Orders','Inventory','Finance','Marketing','Automations','Team','Reports','Settings'];
const STATUS=['awaiting_payment','processing','ready_to_ship','shipped','delivered','cancelled'],MONEY=['total','price','cost_price','amount'];
const T={Customers:['customers','Your first customer is waiting.',[['full_name','Name'],['phone','Phone'],['email','Email'],['notes','Notes']]],
Orders:['orders','Your first order is waiting.',[['order_number','Order'],['customer','Customer'],['total','Total'],['status','Status'],['payment_status','Payment']]],
Inventory:['products','Add your first product.',[['name','Product'],['sku','SKU'],['price','Selling price','number'],['cost_price','Cost price','number'],['stock_quantity','In stock','number'],['low_stock_threshold','Low-stock level','number']]],
Finance:['expenses','Record your first expense.',[['description','Expense'],['category','Category',['inventory','rent','delivery','salaries','marketing','utilities','equipment','software','travel','other']],['amount','Amount','number'],['expense_date','Date','date']]]};
T.Sales=['orders','Your first sale is waiting. Mark an order as paid.',T.Orders[2]];
const SOON={'AI Assistant':'Needs a secure server function and an AI provider key.','Marketing':'Campaigns need a message provider before anything can be sent.','Automations':'Rules need a server-side job runner.','Team':'Invitations and role permissions are the next security phase.','Reports':'Exports and profit and loss reports are planned.'};

function shell(){root.innerHTML=`<div class="app-shell"><aside class="sidebar"><div class="side-brand"><span class="brand-mark">M</span><div><b>MERIDIAN</b><small>BUSINESS INTELLIGENCE</small></div></div><div class="side-caption">WORKSPACE</div><nav class="side-nav">${PAGES.map((p,i)=>`<button data-p="${p}" class="${i===0?'nav-primary':''}"><span class="nav-index">${String(i+1).padStart(2,'0')}</span><span>${p}</span></button>`).join('')}</nav><div class="side-footer"><span class="side-status"></span><span>Business workspace connected</span></div></aside><main class="workspace-main"><header class="workspace-topbar"><button class="top" aria-label="Toggle menu">☰</button><div class="crumb"><span>MERIDIAN</span><i>/</i><b id="currentPage">Overview</b></div><div class="topbar-right"><span class="connection"><i></i> LIVE WORKSPACE</span><span class="business-chip">${esc(biz.name)}</span></div></header><main id="view" class="workspace-view"></main></main></div>`;
$('.top').onclick=()=>document.body.classList.toggle('nav');
$('aside').onclick=e=>{if(!e.target.closest('[data-p]'))return;page=e.target.closest('[data-p]').dataset.p;if(innerWidth<=900)document.body.classList.remove('nav');render()};
render()}
async function render(){document.querySelectorAll('[data-p]').forEach(b=>b.toggleAttribute('aria-current',b.dataset.p===page));if($('#currentPage'))$('#currentPage').textContent=page;const at=page,v=$('#view');v.innerHTML='<p>Loading…</p>';
try{if(at==='Overview')await overview(v,at);else if(at==='Intelligence')await intelligence(v,at);else if(at==='AI Adviser')await freeAssistant(v,at);else if(T[at])await records(v,at);else if(at==='Reports')await reports(v,at);else if(at==='Marketing')await marketing(v,at);else if(at==='Automations')await automations(v,at);else if(at==='Team')await team(v,at);else if(at==='Settings'){v.innerHTML=`<h1>Settings</h1><p>${esc(biz.name)} · ${esc(biz.country_code)} · ${esc(biz.currency_code)}</p><div class="row"><button id="out">Sign out</button></div>`;$('#out').onclick=async()=>{await db.auth.signOut();location.reload()}}else v.innerHTML=`<h1>${at}</h1><p>In development. ${SOON[at]}</p>`}catch(x){v.innerHTML=`<p role="alert">${esc(x.message)}</p>`}}

async function overview(v,at){const[o,p,ex]=await Promise.all([all('orders',biz.id),all('products',biz.id),all('expenses',biz.id).catch(()=>null)]);if(page!==at)return;
const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-days+1);const prev=new Date(start);prev.setDate(prev.getDate()-days);
const live=o.filter(x=>x.status!=='cancelled'),now=live.filter(x=>new Date(x.created_at)>=start),sum=a=>a.reduce((n,x)=>n+ +x.total,0),paid=a=>sum(a.filter(x=>x.payment_status==='paid'));
const rev=paid(now),before=paid(live.filter(x=>new Date(x.created_at)>=prev&&new Date(x.created_at)<start));
const bars=Array.from({length:days},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return[d.toDateString(),paid(now.filter(x=>new Date(x.created_at).toDateString()===d.toDateString()))]}),max=Math.max(...bars.map(b=>b[1]),1);
const low=p.filter(x=>x.is_active&&x.stock_quantity<=x.low_stock_threshold),due=live.filter(x=>['unpaid','pending','failed'].includes(x.payment_status)),wait=live.filter(x=>['pending','processing'].includes(x.status));
const h=new Date().getHours(),name=esc(user.user_metadata.full_name||biz.name),change=before?((rev-before)/before*100):null;
v.innerHTML=`<section class="overview-hero"><div class="overview-copy"><p class="eyebrow"><span class="signal-dot"></span> YOUR BUSINESS COMMAND CENTRE</p><h1>Good ${h<12?'morning':h<17?'afternoon':'evening'},<br><em>${name}.</em></h1><p>Your business at a glance. One clear view of what is moving, what needs attention, and what comes next.</p><div class="overview-actions"><button class="button-main" data-go="Intelligence">Explore intelligence <span>↗</span></button><span class="updated-note">UPDATED JUST NOW</span></div></div><div class="overview-orbit"><div class="orbit-ring ring-one"></div><div class="orbit-ring ring-two"></div><div class="orbit-core"><span> M </span><small>MERIDIAN<br>INTELLIGENCE</small></div><i class="orbit-node node-one"></i><i class="orbit-node node-two"></i><i class="orbit-node node-three"></i><div class="orbit-tag">BUSINESS SIGNALS <b>● LIVE</b></div></div></section>
<section class="overview-section"><div class="section-heading"><div><p class="eyebrow">PERFORMANCE OVERVIEW</p><h2>The numbers that matter.</h2></div><label class="period-control"><span>PERIOD</span><select aria-label="Period">${[1,7,30,90].map(n=>`<option value="${n}" ${n===days?'selected':''}>${n===1?'Today':n+' days'}</option>`).join('')}</select></label></div>
<div class="stats overview-stats">${[['Paid revenue',money(rev),'Revenue received'],['Orders',now.length,'Orders in this period'],['Customers ordering',new Set(now.map(x=>x.customer_id).filter(Boolean)).size,'Unique customers'],['Outstanding payments',money(sum(due)),'Across all open orders']].map(([k,n,d],i)=>`<article class="metric-card"><span class="metric-label">${k}</span><b class="n">${n}</b><small>${d}</small><i class="metric-accent accent-${i+1}"></i></article>`).join('')}</div></section>
<section class="overview-lower"><div class="chart-panel"><div class="panel-heading"><div><p class="eyebrow">REVENUE MOVEMENT</p><h2>Paid revenue</h2></div><span class="chart-period">${days===1?'TODAY':'LAST '+days+' DAYS'}</span></div>${rev?`<div class="revenue-bars" role="img" aria-label="Daily paid revenue">${bars.map(([d,n],i)=>`<div class="bar-column" title="${d}: ${money(n)}"><span style="height:${Math.max(3,n/max*100)}%"></span></div>`).join('')}</div><div class="chart-foot"><span>START OF PERIOD</span><span>NOW</span></div>`:'<div class="empty-chart"><span>◌</span><p>Your revenue movement will appear here after your first paid order.</p></div>'}</div>
<div class="attention-panel"><div class="panel-heading"><div><p class="eyebrow">NEXT ACTIONS</p><h2>Needs your attention</h2></div><span class="attention-count">${low.length+wait.length+due.length}</span></div><div class="attention-list">${[[low.length,'Low-stock products','Inventory','↗'],[wait.length,'Orders to process','Orders','↗'],[due.length,'Unpaid orders','Orders','↗']].map(([n,t,g,arrow])=>`<button class="attention-row" data-go="${g}"><span class="attention-number">${n}</span><span>${t}<small>Review business records</small></span><b>${arrow}</b></button>`).join('')}${low.length+wait.length+due.length?'':'<p class="all-clear">Everything is clear. No urgent actions right now.</p>'}</div></div></section>`;
v.querySelector('select').onchange=e=>{days=+e.target.value;render()};v.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{page=b.dataset.go;render()});
}

async function freeAssistant(v,at){
  const [orders,products,customers,expenses]=await Promise.all([
    all('orders',biz.id),all('products',biz.id),all('customers',biz.id),
    all('expenses',biz.id).catch(()=>null)
  ]);
  if(page!==at)return;
  const now=new Date(),monthStart=new Date(now.getFullYear(),now.getMonth(),1);
  const active=orders.filter(o=>o.status!=='cancelled');
  const paid=active.filter(o=>o.payment_status==='paid');
  const monthPaid=paid.filter(o=>new Date(o.created_at)>=monthStart);
  const total=a=>a.reduce((n,x)=>n+Number(x.total||0),0);
  const revenue=total(monthPaid),unpaid=active.filter(o=>['unpaid','pending','failed'].includes(o.payment_status));
  const low=products.filter(p=>p.is_active&&Number(p.stock_quantity||0)<=Number(p.low_stock_threshold||0));
  const monthExpenses=expenses?expenses.filter(e=>e.expense_date&&new Date(e.expense_date+'T00:00:00')>=monthStart).reduce((n,e)=>n+Number(e.amount||0),0):null;
  const fmt=n=>money(n);
  const starters=['Give me a clear summary of my business.','What should I focus on this week?','How can I improve my sales?','Help me understand my cash flow.'];
  v.innerHTML='<section class="jarvis"><header class="jarvis-head"><div><p class="eyebrow">MERIDIAN · AI ADVISER</p><h1>Your business, understood.</h1><p class="muted">Talk naturally with MERIDIAN. Ask questions, explore problems and get practical recommendations grounded in your business records.</p></div><span class="live-pill"><i></i> Free plan · AI chat</span></header>'+
    '<div class="jarvis-disclosure">This is a genuine AI conversation, not a keyword-matching bot. MERIDIAN can analyse your saved workspace data, explain what it means and recommend next steps. The Free plan is read-only: it cannot change records or carry out tasks.</div>'+
    '<div class="intel-grid">'+[['Paid revenue this month',fmt(revenue),'Paid orders only'],['Paid orders this month',monthPaid.length,'Recorded this month'],['Outstanding payments',fmt(total(unpaid)),unpaid.length+' orders'],['Low-stock products',low.length,'At or below threshold'],['Customers',customers.length,'Workspace records'],['Expenses this month',monthExpenses===null?'Not available':fmt(monthExpenses),monthExpenses===null?'Expense records unavailable':'Recorded expenses']].map(c=>'<article class="intel-card"><span>'+esc(c[0])+'</span><strong>'+esc(c[1])+'</strong><small>'+esc(c[2])+'</small></article>').join('')+'</div>'+
    '<div class="jarvis-messages" id="brainMessages" aria-live="polite"></div><div class="jarvis-starters">'+starters.map((s,i)=>'<button type="button" data-brain-starter="'+i+'">'+esc(s)+'</button>').join('')+'</div>'+
    '<form class="jarvis-compose" id="brainForm"><textarea name="message" rows="2" maxlength="4000" required placeholder="Ask MERIDIAN anything about your business…"></textarea><button type="submit">Send ↗</button></form>'+
    '<p class="jarvis-note">AI usage is subject to fair-use limits. MERIDIAN gives advice in this plan; execution tools are reserved for paid plans.</p></section>';
  const messages=$('#brainMessages'),form=$('#brainForm'),field=form.querySelector('textarea'),send=form.querySelector('button[type="submit"]');
  const add=(role,content,extra='')=>{
    const el=document.createElement('article');el.className='jarvis-message '+role+(extra?' '+extra:'');
    const who=document.createElement('span');who.className='jarvis-who';who.textContent=role==='user'?'YOU':'MERIDIAN';
    const body=document.createElement('p');body.textContent=content;el.append(who,body);messages.append(el);messages.scrollTop=messages.scrollHeight;return el;
  };
  add('assistant','Hello. I’m MERIDIAN, your business adviser. Ask me anything about your sales, customers, inventory, finances or growth. I’ll use the business information available in this workspace, explain what I can verify and tell you when information is missing.');
  const sendMessage=async q=>{
    add('user',q);field.value='';send.disabled=true;send.textContent='Thinking…';
    const pending=add('assistant','I’m looking at the business context and preparing an answer…','pending');
    try{
      const {data,error}=await db.functions.invoke('meridian-assistant',{body:{business_id:biz.id,thread_id:assistantThreadId,message:q}});
      if(error)throw error;
      if(!data||data.error)throw new Error(data?.error||'MERIDIAN could not complete that request. Please try again.');
      assistantThreadId=data.thread_id||assistantThreadId;
      pending.querySelector('p').textContent=data.answer||'I could not produce an answer. Please try again.';
      pending.classList.remove('pending');
    }catch(err){
      pending.querySelector('p').textContent=err?.message||'MERIDIAN is temporarily unavailable. Please try again.';
      pending.classList.remove('pending');
    }finally{send.disabled=false;send.textContent='Send ↗';field.focus();}
  };
  v.querySelectorAll('[data-brain-starter]').forEach(b=>b.onclick=()=>{field.value=starters[+b.dataset.brainStarter];field.focus()});
  form.onsubmit=e=>{e.preventDefault();const q=field.value.trim();if(q)sendMessage(q)};
}
async function intelligence(v,at){
  const [orders,products,customers,expenses]=await Promise.all([all('orders',biz.id),all('products',biz.id),all('customers',biz.id),all('expenses',biz.id).catch(()=>null)]);
  if(page!==at)return;
  const now=new Date(),monthStart=new Date(now.getFullYear(),now.getMonth(),1),previousStart=new Date(now.getFullYear(),now.getMonth()-1,1);
  const active=orders.filter(o=>o.status!=='cancelled'),paid=active.filter(o=>o.payment_status==='paid');
  const monthPaid=paid.filter(o=>new Date(o.created_at)>=monthStart),previousPaid=paid.filter(o=>new Date(o.created_at)>=previousStart&&new Date(o.created_at)<monthStart);
  const total=a=>a.reduce((n,o)=>n+Number(o.total||0),0),revenue=total(monthPaid),previousRevenue=total(previousPaid);
  const change=previousRevenue>0?((revenue-previousRevenue)/previousRevenue)*100:null;
  const low=products.filter(p=>p.is_active&&Number(p.stock_quantity)<=Number(p.low_stock_threshold));
  const unpaid=active.filter(o=>['unpaid','pending','failed'].includes(o.payment_status));
  const toProcess=active.filter(o=>['pending','awaiting_payment','processing'].includes(o.status));
  const byCustomer=new Map();for(const o of paid){if(o.customer_id)byCustomer.set(o.customer_id,(byCustomer.get(o.customer_id)||0)+1)}
  const repeat=[...byCustomer.values()].filter(n=>n>1).length;
  const expensesThisMonth=expenses?expenses.filter(e=>e.expense_date&&new Date(e.expense_date+'T00:00:00')>=monthStart).reduce((n,e)=>n+Number(e.amount||0),0):null;
  const signals=[];
  if(low.length)signals.push({level:'warning',title:low.length+' product(s) at or below the low-stock threshold',detail:'These products may need replenishment. Check stock before accepting more orders.',go:'Inventory',cta:'Review inventory'});
  if(unpaid.length)signals.push({level:'warning',title:unpaid.length+' order(s) have payment outstanding',detail:'Review payment status before treating these orders as settled.',go:'Orders',cta:'Review orders'});
  if(toProcess.length)signals.push({level:'info',title:toProcess.length+' order(s) may need an operational update',detail:'Check the latest order status and move each order to its next step.',go:'Orders',cta:'Open orders'});
  if(repeat)signals.push({level:'positive',title:repeat+' customer(s) have placed more than one paid order',detail:'These are repeat customers. Consider a thoughtful follow-up or loyalty experience.',go:'Customers',cta:'View customers'});
  if(change!==null&&change<0)signals.push({level:'warning',title:'Paid revenue is '+Math.abs(change).toFixed(1)+'% lower than the previous month-to-date period',detail:'Compare order volume, average order value and unpaid orders to understand the change.',go:'Sales',cta:'Review sales'});
  if(change!==null&&change>0)signals.push({level:'positive',title:'Paid revenue is '+change.toFixed(1)+'% higher than the previous month-to-date period',detail:'This compares paid orders only, using the same elapsed calendar period.',go:'Sales',cta:'Explore sales'});
  if(!signals.length)signals.push({level:'positive',title:'No immediate operational warning found',detail:'This is based only on the records currently available in this workspace.'});
  const cards=[['Paid revenue this month',money(revenue),'Paid orders only'],['Orders this month',monthPaid.length,'Paid orders created this month'],['Outstanding payments',money(total(unpaid)),unpaid.length+' orders to review'],['Low-stock products',low.length,'Of '+products.filter(p=>p.is_active).length+' active products'],['Repeat customers',repeat,'Customers with 2+ paid orders'],['Expenses this month',expensesThisMonth===null?'Not available':money(expensesThisMonth),expensesThisMonth===null?'Expense tracking is not connected':'Recorded expenses only']];
  v.innerHTML='<div class="intel-head"><div><p class="eyebrow">MERIDIAN INTELLIGENCE · LIVE WORKSPACE DATA</p><h1>See what your business needs next.</h1><p class="muted">Signals calculated from your actual orders, products and customer records. No sample figures.</p></div><span class="live-pill"><i></i> Connected data</span></div>'+
    '<div class="intel-grid">'+cards.map(c=>'<article class="intel-card"><span>'+esc(c[0])+'</span><strong>'+esc(c[1])+'</strong><small>'+esc(c[2])+'</small></article>').join('')+'</div>'+
    '<section class="intel-section"><div class="intel-section-head"><div><p class="eyebrow">ATTENTION & OPPORTUNITY</p><h2>What MERIDIAN noticed</h2></div><span class="muted">'+signals.length+' signal(s)</span></div><div class="signal-list">'+
    signals.map(s=>'<article class="signal '+s.level+'"><div class="signal-mark"></div><div class="signal-copy"><h3>'+esc(s.title)+'</h3><p>'+esc(s.detail)+'</p></div>'+(s.go?'<button data-go="'+s.go+'">'+s.cta+'</button>':'')+'</article>').join('')+'</div></section>'+
    '<section class="intel-foot"><div><p class="eyebrow">HOW TO READ THIS</p><p>These signals are calculated from saved records using transparent business rules. Open AI Adviser to discuss what they mean and get recommendations. Forecasting and automatic actions will be added as secure server-side capabilities, not simulated in the browser.</p></div><span>Calculated just now</span></section>';
  v.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{page=b.dataset.go;render()});
}
async function records(v,at){const[table,empty,cols]=T[at];let rows=await all(table,biz.id);
if(table==='orders'){const names={};(await all('customers',biz.id)).forEach(c=>names[c.id]=c.full_name);rows.forEach(r=>r.customer=names[r.customer_id])}
if(page!==at)return;if(at==='Sales')rows=rows.filter(r=>r.payment_status==='paid'&&r.status!=='cancelled');
v.innerHTML=`<h1>${at}</h1><div class="row"><input type="search" placeholder="Search" style="max-width:280px">${at==='Sales'?'':'<button id="add">Add</button>'}</div><div class="scroll">${rows.length?`<table><tr>${cols.map(c=>`<th>${c[1]}`).join('')}<th></tr>${rows.map(r=>`<tr class="r">${cols.map(([k])=>`<td>${MONEY.includes(k)&&r[k]!=null?money(r[k]):esc(r[k])}`).join('')}<td>${at==='Sales'?'':`<button data-id="${r.id}">Edit</button>`}`).join('')}</table>`:`<p>${empty}</p>`}</div><dialog></dialog>`;
v.querySelector('[type=search]').oninput=e=>v.querySelectorAll('.r').forEach(t=>t.hidden=!t.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
const form=(f,r,done)=>{const d=v.querySelector('dialog');d.innerHTML=`<form>${f.map(([k,l,t],i)=>`<label>${l}${Array.isArray(t)?`<select name="${k}">${t.map(o=>{const[val,txt]=[].concat(o,o);return`<option value="${esc(val)}" ${r?.[k]===val?'selected':''}>${esc(txt)}</option>`}).join('')}</select>`:`<input name="${k}" type="${t||'text'}" ${t==='number'?'min="0" step="any"':''} ${i===0||(t&&k!=='cost_price')?'required':''} value="${esc(r?.[k])}">`}</label>`).join('')}<p class="err" role="alert"></p><button>Save</button><button type="button">Cancel</button></form>`;d.showModal();d.querySelector('[type=button]').onclick=()=>d.close();
submit(d.querySelector('form'),async row=>{await done(Object.fromEntries(Object.entries(row).map(([k,x])=>[k,x===''?null:x])));d.close();render()})};
const add=async()=>{if(at!=='Orders')return form(cols,null,row=>save(table,{...row,business_id:biz.id}));
const ps=(await all('products',biz.id)).filter(p=>p.is_active);if(!ps.length)return alert('Add a product first.');
form([['customer','Customer name'],['product','Product',ps.map(p=>[p.id,p.name])],['qty','Quantity','number'],['fee','Delivery fee','number'],['status','Status',['awaiting_payment','processing']]],{qty:1,fee:0},async x=>{const r=ok(await db.rpc('create_order_with_item',{p_business_id:biz.id,p_customer_name:x.customer,p_product_id:x.product,p_quantity:+x.qty,p_status:x.status,p_delivery_fee:+x.fee}));await db.from('orders').update({currency_code:biz.currency_code}).eq('id',r[0].order_id)})};
if($('#add'))$('#add').onclick=()=>add().catch(e=>alert(e.message));
v.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const r=rows.find(x=>x.id===b.dataset.id);
if(at!=='Orders')return form(cols,r,row=>save(table,row,r.id));
form([['status','Status',[...new Set([r.status,...STATUS])]],['payment_status','Payment',[...new Set([r.payment_status,'unpaid','pending','paid','refunded','failed'])]]],r,async x=>{if(!confirm('Apply this change to your records?'))return;
if(x.status!==r.status)ok(await db.rpc('update_order_status',{p_business_id:biz.id,p_order_id:r.id,p_status:x.status}));
if(x.payment_status!==r.payment_status)await save('orders',{payment_status:x.payment_status},r.id)})})}

async function reports(v,at){
 const [orders,expenses]=await Promise.all([all('orders',biz.id),all('expenses',biz.id).catch(()=>[])]);
 if(page!==at)return;
 const render=daysBack=>{
  const since=new Date();since.setHours(0,0,0,0);since.setDate(since.getDate()-daysBack+1);
  const scoped=orders.filter(o=>o.status!=='cancelled'&&new Date(o.created_at)>=since);
  const paid=scoped.filter(o=>o.payment_status==='paid');
  const revenue=paid.reduce((n,o)=>n+Number(o.total||0),0);
  const spent=expenses.filter(e=>e.expense_date&&new Date(e.expense_date+'T00:00:00')>=since).reduce((n,e)=>n+Number(e.amount||0),0);
  const outstanding=scoped.filter(o=>['unpaid','pending','failed'].includes(o.payment_status)).reduce((n,o)=>n+Number(o.total||0),0);
  const rows=[['Paid revenue',revenue],['Recorded expenses',spent],['Revenue less recorded expenses',revenue-spent],['Outstanding order value',outstanding],['Paid orders',paid.length],['Average paid order',paid.length?revenue/paid.length:0]];
  v.innerHTML='<div class="module-head"><div><p class="eyebrow">BUSINESS PERFORMANCE</p><h1>Reports that use your records.</h1><p class="muted">Live summary of orders and expenses saved in this workspace. Cancelled orders are excluded; only paid orders count as revenue.</p></div><span class="live-pill"><i></i> Connected data</span></div><div class="row"><label class="module-filter">Reporting period <select id="reportPeriod"><option value="7" '+(daysBack===7?'selected':'')+'>Last 7 days</option><option value="30" '+(daysBack===30?'selected':'')+'>Last 30 days</option><option value="90" '+(daysBack===90?'selected':'')+'>Last 90 days</option><option value="365" '+(daysBack===365?'selected':'')+'>Last 12 months</option></select></label><button id="exportReport">Export CSV</button></div><div class="intel-grid report-grid">'+rows.map(r=>'<article class="intel-card"><span>'+esc(r[0])+'</span><strong>'+(['Paid revenue','Recorded expenses','Revenue less recorded expenses','Outstanding order value','Average paid order'].includes(r[0])?esc(money(r[1])):esc(r[1]))+'</strong><small>Based on available saved records</small></article>').join('')+'</div><section class="module-panel"><h2>Recent paid orders</h2><div class="scroll">'+(paid.length?'<table><tr><th>Order</th><th>Date</th><th>Payment</th><th>Total</th></tr>'+paid.slice(0,50).map(o=>'<tr><td>'+esc(o.order_number)+'</td><td>'+esc(new Date(o.created_at).toLocaleDateString())+'</td><td>'+esc(o.payment_status)+'</td><td>'+esc(money(Number(o.total||0)))+'</td></tr>').join('')+'</table>':'<p class="muted">No paid orders in this period yet.</p>')+'</div></section><p class="module-footnote">Operating summary only, not a formal accounting statement. Tax, refunds, cost of goods and bank reconciliation are not included.</p>';
  $('#reportPeriod').onchange=e=>render(+e.target.value);
  $('#exportReport').onclick=()=>{const csv=[['Metric','Value','Currency'],...rows.map(r=>[r[0],r[1],['Paid orders'].includes(r[0])?'':biz.currency_code])];const body=csv.map(row=>row.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([body],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='meridian-business-report-'+daysBack+'-days.csv';a.click();URL.revokeObjectURL(url)};
 };
 render(30);
}
async function marketing(v,at){
 const customers=await all('customers',biz.id);if(page!==at)return;
 const key='meridian_campaign_drafts_'+biz.id,read=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch(e){return []}};
 const count=k=>k==='all'?customers.length:k==='with-email'?customers.filter(c=>c.email).length:customers.filter(c=>c.phone).length;
 const draw=()=>{
  const drafts=read();
  v.innerHTML='<div class="module-head"><div><p class="eyebrow">CAMPAIGN STUDIO</p><h1>Make your next message count.</h1><p class="muted">Prepare a campaign using your own offer and customer audience. Nothing is sent from this workspace yet.</p></div><span class="live-pill">Draft mode · No messages sent</span></div><div class="module-columns"><form id="campaignForm" class="module-panel"><h2>Build a campaign</h2><label>Campaign name<input name="name" required maxlength="80" placeholder="e.g. End-of-month offer"></label><label>Channel<select name="channel"><option value="whatsapp">WhatsApp</option><option value="email">Email</option><option value="instagram">Instagram</option></select></label><label>Audience<select name="audience"><option value="all">All customers ('+customers.length+')</option><option value="with-phone">Customers with phone ('+count('with-phone')+')</option><option value="with-email">Customers with email ('+count('with-email')+')</option></select></label><label>Offer or announcement<input name="offer" required maxlength="180" placeholder="What are you announcing?"></label><label>Call to action<input name="cta" maxlength="100" placeholder="e.g. Reply to reserve yours"></label><button type="submit">Generate message draft</button></form><section class="module-panel"><div class="module-panel-head"><h2>Message preview</h2><span class="muted">Editable</span></div><textarea id="campaignCopy" rows="9" placeholder="Your campaign copy will appear here."></textarea><div class="row"><button id="saveCampaign">Save draft</button><button id="copyCampaign" class="button-quiet">Copy text</button></div><p id="campaignStatus" class="muted" aria-live="polite">Create a draft to preview your message.</p></section></div><section class="module-panel"><div class="module-panel-head"><h2>Saved drafts</h2><span class="muted">'+drafts.length+' on this device</span></div>'+(drafts.length?drafts.map((d,i)=>'<article class="draft-row"><div><strong>'+esc(d.name)+'</strong><p class="muted">'+esc(d.channel)+' · '+esc(d.audienceLabel)+' · '+esc(new Date(d.createdAt).toLocaleString())+'</p></div><button data-load-campaign="'+i+'" class="button-quiet">Open</button></article>').join(''):'<p class="muted">Your saved campaign drafts will appear here.</p>')+'</section><p class="module-footnote">Drafts are stored in this browser only. MERIDIAN does not send WhatsApp, email or social messages here. Connectors and approval controls are required before outbound delivery.</p>';
  let current=null;
  $('#campaignForm').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));const greeting=d.channel==='email'?'Hello,':'Hi there,';const copy=greeting+'\n\n'+d.offer+'\n\n'+(d.cta||'Get in touch with us to learn more.')+'\n\nThank you.';current={...d,copy,audienceLabel:d.audience==='all'?'All customers':d.audience==='with-phone'?'Customers with phone':'Customers with email'};$('#campaignCopy').value=copy;$('#campaignStatus').textContent='Draft prepared for '+count(d.audience)+' matching customer record(s).'};
  $('#saveCampaign').onclick=()=>{const copy=$('#campaignCopy').value.trim();if(!copy){$('#campaignStatus').textContent='Generate or write a message before saving.';return}const d=current||{name:'Untitled campaign',channel:'draft',audienceLabel:'Not selected'};const list=read();list.unshift({...d,copy,createdAt:new Date().toISOString()});localStorage.setItem(key,JSON.stringify(list.slice(0,30)));draw()};
  $('#copyCampaign').onclick=async()=>{const copy=$('#campaignCopy').value.trim();if(!copy){$('#campaignStatus').textContent='There is no message to copy yet.';return}try{await navigator.clipboard.writeText(copy);$('#campaignStatus').textContent='Message copied.'}catch(e){$('#campaignCopy').focus();$('#campaignCopy').select();$('#campaignStatus').textContent='Select the message and copy it with Ctrl+C.'}};
  v.querySelectorAll('[data-load-campaign]').forEach(b=>b.onclick=()=>{const d=read()[+b.dataset.loadCampaign];if(!d)return;$('#campaignCopy').value=d.copy;$('#campaignStatus').textContent='Loaded: '+d.name;current=d});
 };
 draw();
}
async function automations(v,at){
 const [orders,products]=await Promise.all([all('orders',biz.id),all('products',biz.id)]);if(page!==at)return;
 const key='meridian_workflow_drafts_'+biz.id,read=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch(e){return []}};
 const choices=[{id:'low-stock',name:'Low-stock watch',description:'Find active products at or below their reorder threshold.'},{id:'unpaid',name:'Payment follow-up queue',description:'Find orders with unpaid, pending or failed payments.'},{id:'process',name:'Orders to process',description:'Find orders waiting for an operational status update.'}];
 const match=id=>id==='low-stock'?products.filter(p=>p.is_active&&Number(p.stock_quantity)<=Number(p.low_stock_threshold)):id==='unpaid'?orders.filter(o=>o.status!=='cancelled'&&['unpaid','pending','failed'].includes(o.payment_status)):orders.filter(o=>!['cancelled','delivered','shipped','ready_to_ship'].includes(o.status));
 const draw=()=>{
  const saved=read();
  v.innerHTML='<div class="module-head"><div><p class="eyebrow">WORKFLOW DESIGNER</p><h1>Turn repeat work into a system.</h1><p class="muted">Build and test workflow ideas against your actual workspace records before enabling any automation.</p></div><span class="live-pill">Preview only · No actions run</span></div><div class="module-columns"><section class="module-panel"><h2>Choose a trigger</h2><div class="workflow-options">'+choices.map(c=>'<label class="workflow-option"><input type="radio" name="workflowTrigger" value="'+c.id+'"><span><strong>'+c.name+'</strong><small>'+c.description+'</small></span></label>').join('')+'</div><label>Workflow name<input id="workflowName" maxlength="80" placeholder="e.g. Morning stock check"></label><div class="row"><button id="testWorkflow">Test against my data</button><button id="saveWorkflow" class="button-quiet">Save draft</button></div><p id="workflowResult" class="muted" aria-live="polite">Choose a trigger, then test it.</p></section><section class="module-panel"><h2>Your workflow drafts</h2>'+(saved.length?saved.map((d,i)=>'<article class="draft-row"><div><strong>'+esc(d.name)+'</strong><p class="muted">'+esc(d.triggerLabel)+' · '+esc(d.matches)+' current match(es) · Draft</p></div><button class="button-quiet" data-workflow="'+i+'">Load</button></article>').join(''):'<p class="muted">No workflow drafts yet.</p>')+'</section></div><p class="module-footnote">Saved workflows are drafts on this device, not active automations. Scheduled jobs, customer notifications and record changes remain disabled until the secure server-side Operator and approval engine is ready.</p>';
  const selected=()=>v.querySelector('[name="workflowTrigger"]:checked')?.value;
  $('#testWorkflow').onclick=()=>{const id=selected();if(!id){$('#workflowResult').textContent='Choose a trigger first.';return}const list=match(id);$('#workflowResult').textContent=choices.find(c=>c.id===id).name+': '+list.length+' matching record(s) right now. '+(list.length?list.slice(0,4).map(x=>x.name||x.order_number||'Record').join(', '):'No records currently match.')};
  $('#saveWorkflow').onclick=()=>{const id=selected();if(!id){$('#workflowResult').textContent='Choose a trigger before saving.';return}const name=$('#workflowName').value.trim()||choices.find(c=>c.id===id).name;const list=read();list.unshift({name,trigger:id,triggerLabel:choices.find(c=>c.id===id).name,matches:match(id).length,createdAt:new Date().toISOString()});localStorage.setItem(key,JSON.stringify(list.slice(0,30)));draw()};
  v.querySelectorAll('[data-workflow]').forEach(b=>b.onclick=()=>{const d=read()[+b.dataset.workflow];if(!d)return;const input=v.querySelector('[value="'+d.trigger+'"]');if(input)input.checked=true;$('#workflowName').value=d.name;$('#workflowResult').textContent='Loaded saved draft. Test it again to refresh the match count.'});
 };
 draw();
}
async function team(v,at){
 const membership=ok(await db.from('business_members').select('user_id,role,created_at').eq('business_id',biz.id).order('created_at',{ascending:true}));if(page!==at)return;
 const ids=membership.map(m=>m.user_id);let profileRows=[];if(ids.length){try{profileRows=ok(await db.from('profiles').select('id,full_name').in('id',ids))}catch(e){profileRows=[]}}
 const names=Object.fromEntries(profileRows.map(p=>[p.id,p.full_name]));
 v.innerHTML='<div class="module-head"><div><p class="eyebrow">PEOPLE & PERMISSIONS</p><h1>The people behind the work.</h1><p class="muted">Live view of who belongs to this business and which role is recorded for each member.</p></div><span class="live-pill"><i></i> Membership records</span></div><section class="module-panel"><div class="module-panel-head"><h2>Business team</h2><span class="muted">'+membership.length+' member(s)</span></div>'+(membership.length?membership.map(m=>'<article class="draft-row"><div><strong>'+esc(names[m.user_id]||'MERIDIAN member')+(m.user_id===user.id?' · You':'')+'</strong><p class="muted">'+esc(m.role)+' · Joined '+esc(new Date(m.created_at).toLocaleDateString())+'</p></div><span class="role-pill">'+esc(m.role)+'</span></article>').join(''):'<p class="muted">No team members found.</p>')+'</section><p class="module-footnote">Invitations and role changes are unavailable until server-side permission checks and the Operator approval flow are complete. This screen does not expose personal contact details.</p>';
}

async function boot(){if(!db)return gate('<h1>Connect your database.</h1><p>Add your Supabase URL and anon key to config.js.</p>');
try{user=ok(await db.auth.getSession()).session?.user;if(!user)return auth();biz=await myBusiness(user.id);biz?shell():welcome()}catch(x){gate(`<h1>Something went wrong.</h1><p>${esc(x.message)}</p>`)}}
boot();


// MERIDIAN Command Layer — universal navigation and quick-create launcher.
(()=>{
  const install=()=>{
    const shell=document.querySelector('.app-shell'),bar=document.querySelector('.workspace-topbar');
    if(!shell||!bar||document.querySelector('.meridian-command-layer'))return;
    const trigger=document.createElement('button');
    trigger.type='button';trigger.className='command-trigger';trigger.innerHTML='<span class="command-trigger-icon">⌕</span><span>Search anything or jump to…</span><kbd>⌘ K</kbd>';
    trigger.setAttribute('aria-label','Open MERIDIAN command launcher');
    bar.insertBefore(trigger,bar.querySelector('.topbar-right'));
    const layer=document.createElement('div');layer.className='meridian-command-layer';layer.hidden=true;
    layer.innerHTML='<section class="command-dialog" role="dialog" aria-modal="true" aria-label="MERIDIAN command launcher"><div class="command-search"><span>⌕</span><input id="meridianCommandSearch" type="search" autocomplete="off" placeholder="Search pages, records and actions…"><kbd>ESC</kbd></div><div class="command-meta"><span>QUICK ACTIONS</span><span>Navigate your business</span></div><div class="command-results" id="meridianCommandResults"></div><footer><span><kbd>↵</kbd> Open</span><span><kbd>ESC</kbd> Close</span><span>MERIDIAN COMMAND</span></footer></section>';
    document.body.append(layer);
    const input=layer.querySelector('input'),results=layer.querySelector('#meridianCommandResults');
    const actions=[
      ...PAGES.map((name,i)=>({label:name,detail:i<3?'Workspace destination':'Business workspace',kind:'page',page:name,icon:['◈','⌁','✳','◎','↗','▤','▦','◷','✧','⟳','♧','▥','⚙'][i]})),
      {label:'Add a customer',detail:'Create a customer record',kind:'create',page:'Customers',icon:'＋'},
      {label:'Create an order',detail:'Start a new customer order',kind:'create',page:'Orders',icon:'＋'},
      {label:'Add inventory',detail:'Create a product record',kind:'create',page:'Inventory',icon:'＋'},
      {label:'Record an expense',detail:'Add a business expense',kind:'create',page:'Finance',icon:'＋'}
    ];
    const draw=q=>{
      const term=q.trim().toLowerCase(),found=actions.filter(x=>(x.label+' '+x.detail).toLowerCase().includes(term));
      results.innerHTML=found.length?found.map((x,i)=>'<button class="command-result" type="button" data-command-index="'+actions.indexOf(x)+'"><span class="command-result-icon">'+x.icon+'</span><span class="command-result-copy"><strong>'+x.label+'</strong><small>'+x.detail+'</small></span><kbd>'+(x.kind==='create'?'CREATE':'OPEN')+'</kbd></button>').join(''):'<div class="command-empty">No matching destination or action. Try another search.</div>';
      results.querySelectorAll('[data-command-index]').forEach(b=>b.onclick=()=>run(actions[+b.dataset.commandIndex]));
    };
    const open=()=>{layer.hidden=false;document.body.classList.add('command-open');input.value='';draw('');setTimeout(()=>input.focus(),30)};
    const close=()=>{layer.hidden=true;document.body.classList.remove('command-open');trigger.focus()};
    const run=x=>{close();page=x.page;document.body.classList.remove('nav');render();if(x.kind==='create')setTimeout(()=>document.querySelector('#add')?.click(),180)};
    trigger.onclick=open;input.oninput=()=>draw(input.value);
    layer.addEventListener('click',e=>{if(e.target===layer)close()});
    document.addEventListener('keydown',e=>{
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}
      else if(e.key==='Escape'&&!layer.hidden){e.preventDefault();close()}
      else if(e.key==='Enter'&&!layer.hidden){const first=results.querySelector('[data-command-index]');if(first){e.preventDefault();first.click()}}
    });
    shell.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>{if(!layer.hidden)close()}));
  };
  const observer=new MutationObserver(install);
  observer.observe(document.getElementById('root')||document.body,{childList:true,subtree:true});
  install();
})();
