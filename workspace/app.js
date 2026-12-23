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

const PAGES=['Overview','Intelligence','Business Brain','Customers','Sales','Orders','Inventory','Finance','Marketing','Automations','Team','Reports','Settings'];
const STATUS=['awaiting_payment','processing','ready_to_ship','shipped','delivered','cancelled'],MONEY=['total','price','cost_price','amount'];
const T={Customers:['customers','Your first customer is waiting.',[['full_name','Name'],['phone','Phone'],['email','Email'],['notes','Notes']]],
Orders:['orders','Your first order is waiting.',[['order_number','Order'],['customer','Customer'],['total','Total'],['status','Status'],['payment_status','Payment']]],
Inventory:['products','Add your first product.',[['name','Product'],['sku','SKU'],['price','Selling price','number'],['cost_price','Cost price','number'],['stock_quantity','In stock','number'],['low_stock_threshold','Low-stock level','number']]],
Finance:['expenses','Record your first expense.',[['description','Expense'],['category','Category',['inventory','rent','delivery','salaries','marketing','utilities','equipment','software','travel','other']],['amount','Amount','number'],['expense_date','Date','date']]]};
T.Sales=['orders','Your first sale is waiting. Mark an order as paid.',T.Orders[2]];
const SOON={'AI Assistant':'Needs a secure server function and an AI provider key.','Marketing':'Campaigns need a message provider before anything can be sent.','Automations':'Rules need a server-side job runner.','Team':'Invitations and role permissions are the next security phase.','Reports':'Exports and profit and loss reports are planned.'};

function shell(){root.innerHTML=`<button class="top" aria-label="Toggle menu">☰</button><aside><br><br>${PAGES.map(p=>`<button data-p="${p}">${p}</button>`).join('')}</aside><main id="view"></main>`;
$('.top').onclick=()=>document.body.classList.toggle('nav');
$('aside').onclick=e=>{if(!e.target.dataset.p)return;page=e.target.dataset.p;if(innerWidth<=760)document.body.classList.remove('nav');render()};render()}
async function render(){document.querySelectorAll('[data-p]').forEach(b=>b.toggleAttribute('aria-current',b.dataset.p===page));const at=page,v=$('#view');v.innerHTML='<p>Loading…</p>';
try{if(at==='Overview')await overview(v,at);else if(at==='Intelligence')await intelligence(v,at);else if(at==='Business Brain')await freeAssistant(v,at);else if(T[at])await records(v,at);else if(at==='Settings'){v.innerHTML=`<h1>Settings</h1><p>${esc(biz.name)} · ${esc(biz.country_code)} · ${esc(biz.currency_code)}</p><div class="row"><button id="out">Sign out</button></div>`;$('#out').onclick=async()=>{await db.auth.signOut();location.reload()}}else v.innerHTML=`<h1>${at}</h1><p>In development. ${SOON[at]}</p>`}catch(x){v.innerHTML=`<p role="alert">${esc(x.message)}</p>`}}

async function overview(v,at){const[o,p,ex]=await Promise.all([all('orders',biz.id),all('products',biz.id),all('expenses',biz.id).catch(()=>null)]);if(page!==at)return;
const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-days+1);const prev=new Date(start);prev.setDate(prev.getDate()-days);
const live=o.filter(x=>x.status!=='cancelled'),now=live.filter(x=>new Date(x.created_at)>=start),sum=a=>a.reduce((n,x)=>n+ +x.total,0),paid=a=>sum(a.filter(x=>x.payment_status==='paid'));
const rev=paid(now),before=paid(live.filter(x=>new Date(x.created_at)>=prev&&new Date(x.created_at)<start));
const bars=Array.from({length:days},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return[d.toDateString(),paid(now.filter(x=>new Date(x.created_at).toDateString()===d.toDateString()))]}),max=Math.max(...bars.map(b=>b[1]),1);
const low=p.filter(x=>x.is_active&&x.stock_quantity<=x.low_stock_threshold),due=live.filter(x=>['unpaid','pending','failed'].includes(x.payment_status)),wait=live.filter(x=>['pending','processing'].includes(x.status));
const h=new Date().getHours();
v.innerHTML=`<h1>Good ${h<12?'morning':h<17?'afternoon':'evening'}, ${esc(user.user_metadata.full_name||biz.name)}.</h1><p>Here’s what’s happening across your business.</p><div class="row"><select aria-label="Period">${[1,7,30,90].map(n=>`<option value="${n}" ${n===days?'selected':''}>${n===1?'Today':n+' days'}</option>`).join('')}</select></div>
<div class="stats">${[['Paid revenue',money(rev)],['Against previous period',before?((rev-before)/before*100).toFixed(1)+'%':'No earlier data'],['Orders',now.length],['Customers ordering',new Set(now.map(x=>x.customer_id).filter(Boolean)).size],['Outstanding, all time',money(sum(due))],['Expenses this period',ex?money(ex.filter(x=>new Date(x.expense_date+'T00:00')>=start).reduce((n,x)=>n+ +x.amount,0)):'Not set up']].map(([k,n])=>`<div>${k}<b class="n">${n}</b></div>`).join('')}</div>
${rev?`<svg viewBox="0 0 ${days*10} 100" preserveAspectRatio="none" role="img" aria-label="Daily paid revenue">${bars.map(([d,n],i)=>`<rect x="${i*10+1}" y="${100-n/max*96}" width="8" height="${n/max*96}"><title>${d}: ${money(n)}</title></rect>`).join('')}</svg>`:'<p>Your revenue chart appears after your first paid order.</p>'}
<h2>Needs your attention</h2>${[[low.length,'low-stock products','Inventory'],[wait.length,'orders to process','Orders'],[due.length,'unpaid orders','Orders']].filter(a=>a[0]).map(([n,t,g])=>`<div class="row">${n} ${t}<button data-go="${g}">Review</button></div>`).join('')||'<p>Nothing is waiting on you.</p>'}`;
v.querySelector('select').onchange=e=>{days=+e.target.value;render()};v.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{page=b.dataset.go;render()})}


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
  const zero=products.filter(p=>p.is_active&&Number(p.stock_quantity||0)<=0);
  const waiting=active.filter(o=>['pending','awaiting_payment','processing'].includes(o.status));
  const monthExpenses=expenses?expenses.filter(e=>e.expense_date&&new Date(e.expense_date+'T00:00:00')>=monthStart).reduce((n,e)=>n+Number(e.amount||0),0):null;
  const byCustomer=new Map();
  paid.forEach(o=>{if(o.customer_id)byCustomer.set(o.customer_id,(byCustomer.get(o.customer_id)||0)+1)});
  const repeat=[...byCustomer.values()].filter(n=>n>1).length;
  const fmt=n=>money(n);
  const starters=['Summarise my business this month.','Which products need attention?','What payments are outstanding?','What should I focus on today?'];
  v.innerHTML='<section class="jarvis"><header class="jarvis-head"><div><p class="eyebrow">MERIDIAN · BUSINESS BRAIN</p><h1>Your business intelligence, without the bill.</h1><p class="muted">A free, private analysis engine using your connected workspace records. It works without an AI subscription or API credits.</p></div><span class="live-pill"><i></i> Local analysis</span></header>'+
    '<div class="jarvis-disclosure">Your questions are answered with transparent business calculations in this workspace. No AI provider is called and no API credits are used. This is rules-based analysis, not a generative AI model.</div>'+
    '<div class="intel-grid">'+[['Paid revenue this month',fmt(revenue),'Paid orders only'],['Orders this month',monthPaid.length,'Paid orders'],['Outstanding payments',fmt(total(unpaid)),unpaid.length+' orders'],['Low-stock products',low.length,'At or below threshold'],['Customers',customers.length,'Records in your workspace'],['Expenses this month',monthExpenses===null?'Not available':fmt(monthExpenses),monthExpenses===null?'Expense records unavailable':'Recorded expenses']].map(c=>'<article class="intel-card"><span>'+esc(c[0])+'</span><strong>'+esc(c[1])+'</strong><small>'+esc(c[2])+'</small></article>').join('')+'</div>'+
    '<div class="jarvis-messages" id="brainMessages" aria-live="polite"></div><div class="jarvis-starters">'+starters.map((s,i)=>'<button type="button" data-brain-starter="'+i+'">'+esc(s)+'</button>').join('')+'</div>'+
    '<form class="jarvis-compose" id="brainForm"><textarea name="message" rows="2" maxlength="1000" required placeholder="Ask about sales, stock, payments, expenses or customers…"></textarea><button type="submit">Analyse ↗</button></form>'+
    '<p class="jarvis-note">No paid AI required. Analysis is based on the records currently saved in this workspace. MERIDIAN will never invent missing figures.</p></section>';
  const messages=$('#brainMessages');
  const add=(role,content)=>{const el=document.createElement('article');el.className='jarvis-message '+role;const who=document.createElement('span');who.className='jarvis-who';who.textContent=role==='user'?'YOU':'MERIDIAN BUSINESS BRAIN';const body=document.createElement('p');body.textContent=content;el.append(who,body);messages.append(el);messages.scrollTop=messages.scrollHeight;};
  const focus=()=>{
    const tasks=[];
    if(zero.length)tasks.push(zero.length+' product(s) are out of stock. Check replenishment first.');
    else if(low.length)tasks.push(low.length+' product(s) are at or below their low-stock threshold. Review inventory.');
    if(unpaid.length)tasks.push(unpaid.length+' order(s) have outstanding payment. Follow up and verify payment before fulfilment.');
    if(waiting.length)tasks.push(waiting.length+' order(s) may need processing or a status update.');
    if(!tasks.length)tasks.push('No urgent stock, payment or order-processing warning was found in the records available.');
    return 'Recommended priorities:\n• '+tasks.join('\n• ');
  };
  const answer=q=>{
    const s=q.toLowerCase();
    if(/stock|inventor|product|replenish/.test(s)){
      if(!products.length)return 'There are no product records yet. Add products and stock quantities in Inventory to enable stock analysis.';
      if(!low.length)return 'I found '+products.filter(p=>p.is_active).length+' active product(s), and none are at or below their recorded low-stock threshold.';
      return 'Inventory needs attention. '+low.length+' product(s) are at or below their low-stock threshold.'+(zero.length?' '+zero.length+' are currently at zero stock.':'')+'\n'+low.slice(0,12).map(p=>'• '+p.name+': '+Number(p.stock_quantity||0)+' in stock (threshold '+Number(p.low_stock_threshold||0)+')').join('\n');
    }
    if(/unpaid|payment|outstanding|collect/.test(s)){
      return unpaid.length?'There are '+unpaid.length+' order(s) with payment marked unpaid, pending or failed, totalling '+fmt(total(unpaid))+'. Review each order and confirm payment with your payment provider before marking it paid.':'No outstanding payments are recorded. This only reflects the payment statuses saved in MERIDIAN.';
    }
    if(/expense|profit|cash|cost|margin/.test(s)){
      if(monthExpenses===null)return 'Expense records are not available, so I cannot calculate an operating result. Add expenses in Finance to compare recorded expenses with paid revenue.';
      return 'This month, recorded paid revenue is '+fmt(revenue)+' and recorded expenses are '+fmt(monthExpenses)+'. The difference is '+fmt(revenue-monthExpenses)+'. This is only revenue minus recorded expenses, not verified net profit: cost of goods, taxes, fees and other unrecorded costs may be missing.';
    }
    if(/customer|repeat|loyal|buyer/.test(s)){
      return 'There are '+customers.length+' customer record(s). I can identify '+repeat+' repeat customers from paid orders linked to customer IDs. Consider reviewing those relationships for retention opportunities.';
    }
    if(/order|fulfil|process|deliver/.test(s)){
      return 'There are '+active.length+' non-cancelled order(s), including '+waiting.length+' with a status that may need processing. '+unpaid.length+' also have outstanding payment status. Review the Orders page before dispatch.';
    }
    if(/focus|today|priorit|recommend|should i|next step/.test(s))return focus();
    if(/summary|business|month|revenue|sales|how.*doing/.test(s)){
      return 'Business snapshot for this month:\n• Paid revenue: '+fmt(revenue)+' across '+monthPaid.length+' paid order(s).\n• Outstanding payments: '+unpaid.length+' order(s), '+fmt(total(unpaid))+'.\n• Low-stock products: '+low.length+'.\n• Orders needing a status check: '+waiting.length+'.\n• Customers: '+customers.length+' records; '+repeat+' repeat customers identified from paid orders.'+(monthExpenses===null?'\n• Expenses: not available.':'\n• Recorded expenses: '+fmt(monthExpenses)+'. Revenue less recorded expenses: '+fmt(revenue-monthExpenses)+' (not net profit).');
    }
    return 'I can currently analyse your saved sales and orders, inventory, payment status, expenses and customer activity. Try asking: “Summarise my business this month”, “Which products need attention?”, “What payments are outstanding?” or “What should I focus on today?”';
  };
  add('assistant','I’m ready. I can analyse the business records in this workspace without calling a paid AI service. Ask me about sales, inventory, payments, expenses, customers or your next priorities.');
  v.querySelectorAll('[data-brain-starter]').forEach(b=>b.onclick=()=>{const t=$('#brainForm textarea');t.value=starters[+b.dataset.brainStarter];t.focus()});
  $('#brainForm').onsubmit=e=>{e.preventDefault();const field=e.currentTarget.querySelector('textarea'),q=field.value.trim();if(!q)return;add('user',q);field.value='';add('assistant',answer(q));};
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
    '<section class="intel-foot"><div><p class="eyebrow">HOW TO READ THIS</p><p>MERIDIAN currently uses transparent business rules for these signals. Forecasting, AI-generated explanations and automatic actions will be added as secure server-side capabilities, not simulated in the browser.</p></div><span>Calculated just now</span></section>';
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

async function boot(){if(!db)return gate('<h1>Connect your database.</h1><p>Add your Supabase URL and anon key to config.js.</p>');
try{user=ok(await db.auth.getSession()).session?.user;if(!user)return auth();biz=await myBusiness(user.id);biz?shell():welcome()}catch(x){gate(`<h1>Something went wrong.</h1><p>${esc(x.message)}</p>`)}}
boot();
