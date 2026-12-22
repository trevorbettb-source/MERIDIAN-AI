const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const money = n => "KES " + Number(n).toLocaleString("en-KE");
const state = {
  orders:[],
  products:[],
  conversations:[
    {name:"Amara Wanjiku",initials:"AW",time:"10:42",preview:"Can I get this in a size M?",unread:true,phone:"+254 712 000 148",orders:3,messages:[["in","Hi! I love the linen co-ord. Is the sand colour available?"],["out","Hello Amara! Yes, we have the sand colour available."],["in","Can I get this in a size M?"]]},
    {name:"Brian Otieno",initials:"BO",time:"09:18",preview:"How much is delivery to Westlands?",unread:true,phone:"+254 722 000 231",orders:1,messages:[["in","Hi, I'd like the olive tote."],["out","Lovely choice! The Everyday Tote is KES 2,400."],["in","How much is delivery to Westlands?"]]},
    {name:"Zuri Kamau",initials:"ZK",time:"Yesterday",preview:"Thank you, received my order!",unread:false,phone:"+254 733 000 872",orders:5,messages:[["in","Hey, is my order ready?"],["out","Hi Zuri! Your earrings are ready to ship."],["in","Thank you, received my order!"]]},
    {name:"Njeri M.",initials:"NM",time:"Yesterday",preview:"Do you have the ivory shirt?",unread:false,phone:"+254 711 000 492",orders:2,messages:[["in","Do you have the ivory shirt?"],["out","Yes! We currently have it in stock."],["in","Perfect, thank you."]]}
  ],
  customers:[],
  expenses:[],
  selectedConversation:0
};
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600)}
function page(name){$$(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));$$(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.page===name));$("#crumbCurrent").textContent=({overview:"Overview",inbox:"Inbox",orders:"Orders",products:"Products",customers:"Customers",finance:"Finance",assistant:"AI assistant",analytics:"Analytics",settings:"Connections"})[name]||name;$("#sidebar").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"});if(name==="inbox")renderConversations()}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>page(b.dataset.page)));
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#todayLabel").textContent=new Intl.DateTimeFormat("en-KE",{weekday:"short",day:"numeric",month:"short"}).format(new Date()).toUpperCase();
$(".banner-close").addEventListener("click",()=>$(".demo-banner").remove());
function statusLabel(s){return ({pending:"Pending",awaiting_payment:"Awaiting payment",processing:"Processing",ready_to_ship:"Ready to ship",shipped:"Shipped",delivered:"Delivered",cancelled:"Cancelled"})[s]||s}
function statusClass(s){return statusLabel(s).toLowerCase().replaceAll(" ","-")}
function renderFinance(){
 const active=state.orders.filter(o=>o.status!=="cancelled");
 const paid=active.filter(o=>o.paymentStatus==="paid");
 const outstanding=active.filter(o=>["unpaid","pending"].includes(o.paymentStatus));
 const collected=paid.reduce((sum,o)=>sum+o.amount,0), owed=outstanding.reduce((sum,o)=>sum+o.amount,0), orderValue=active.reduce((sum,o)=>sum+o.amount,0);
 const range=$("#salesRange")?.value||"week", now=new Date();
 const weekStart=new Date(now);weekStart.setHours(0,0,0,0);weekStart.setDate(weekStart.getDate()-((weekStart.getDay()+6)%7));
 let buckets=[],labels=[],periodStart,periodEnd,periodLabel;
 if(range==="month"){
  periodStart=new Date(now.getFullYear(),now.getMonth(),1);periodEnd=new Date(now.getFullYear(),now.getMonth()+1,1);
  const days=Math.ceil((periodEnd-periodStart)/86400000);
  for(let i=0;i<7;i++){
   const from=new Date(periodStart);from.setDate(1+Math.floor(i*days/7));
   const to=new Date(periodStart);to.setDate(1+Math.floor((i+1)*days/7));
   buckets.push(paid.filter(o=>{const d=new Date(o.createdAt);return d>=from&&d<to}).reduce((s,o)=>s+o.amount,0));
   labels.push(from.toLocaleDateString("en-KE",{day:"numeric",month:"short"}));
  }
  periodLabel="Paid this month";
 }else{
  periodStart=weekStart;periodEnd=new Date(weekStart);periodEnd.setDate(periodEnd.getDate()+7);
  for(let i=0;i<7;i++){
   const from=new Date(weekStart);from.setDate(from.getDate()+i);
   const to=new Date(from);to.setDate(to.getDate()+1);
   buckets.push(paid.filter(o=>{const d=new Date(o.createdAt);return d>=from&&d<to}).reduce((s,o)=>s+o.amount,0));
   labels.push(from.toLocaleDateString("en-KE",{weekday:"short"}));
  }
  periodLabel="Paid this week";
 }
 const periodTotal=buckets.reduce((s,v)=>s+v,0);
 const gross=$("#grossSalesValue");if(gross)gross.textContent=money(collected);
 const count=$("#ordersReceivedValue");if(count)count.textContent=String(state.orders.length);
 const fulfil=$("#fulfilmentValue");if(fulfil)fulfil.textContent=String(active.filter(o=>["processing","ready_to_ship","shipped"].includes(o.status)).length).padStart(2,"0");
 const chart=$("#chartTotal");if(chart)chart.textContent=money(periodTotal);
 const summaryLabel=$(".chart-summary .trend");if(summaryLabel)summaryLabel.textContent=periodLabel;
 const note=$("#revenueNote");if(note)note.textContent=paid.length+" paid order"+(paid.length===1?"":"s")+" · excludes unpaid and cancelled orders";
 if($("#financeCollected"))$("#financeCollected").textContent=money(collected);
 if($("#financeOutstanding"))$("#financeOutstanding").textContent=money(owed);
 if($("#financeOrderValue"))$("#financeOrderValue").textContent=money(orderValue);
 if($("#financeOrderCount"))$("#financeOrderCount").textContent=active.length+" active order"+(active.length===1?"":"s");
 if($("#financeTable"))$("#financeTable").innerHTML=state.orders.length?state.orders.map(o=>'<tr><td class="order-id">'+escapeHtml(o.id)+'</td><td>'+escapeHtml(o.name)+'</td><td>'+escapeHtml(o.date)+'</td><td>'+money(o.amount)+'</td><td><span class="status '+escapeHtml(o.paymentStatus.replaceAll("_","-"))+'">'+escapeHtml(({unpaid:"Unpaid",pending:"Pending",paid:"Paid",partially_refunded:"Partially refunded",refunded:"Refunded",failed:"Failed"})[o.paymentStatus]||o.paymentStatus)+'</span></td><td>'+(o.status!=="cancelled"&&o.paymentStatus!=="paid"&&!["refunded","partially_refunded"].includes(o.paymentStatus)?'<button class="table-action" data-mark-paid="'+o.dbId+'">Mark received</button>':o.status==="cancelled"?"—":"")+'</td></tr>').join(""):'<tr><td colspan="6">No orders yet. Create an order to start tracking payments.</td></tr>';
 const max=Math.max(1,...buckets),step=Math.pow(10,Math.floor(Math.log10(max))),axisMax=Math.ceil(max/(step/2))*(step/2);
 const points=buckets.map((v,i)=>({x:i*110,y:180-(v/axisMax)*160}));
 const linePath=points.map((p,i)=>(i?"L":"M")+p.x+" "+p.y).join(" ");
 const line=$("#chartLine"),fill=$("#chartFillPath");if(line)line.setAttribute("d",linePath);if(fill)fill.setAttribute("d",linePath+" L660 190 L0 190Z");
 const dot=$(".sales-chart circle");if(dot){const p=points[points.length-1];dot.setAttribute("cx",p.x);dot.setAttribute("cy",p.y)}
 const axis=$("#xAxis");if(axis)axis.innerHTML=labels.map(label=>"<span>"+label+"</span>").join("");
 const yAxis=$(".y-axis");if(yAxis)yAxis.innerHTML=[axisMax,axisMax*.75,axisMax*.5,axisMax*.25,0].map(v=>"<span>"+(v>=1000?(v/1000).toFixed(v%1000?1:0)+"k":Math.round(v))+"</span>").join("");
}
function renderExpenses(){
 const rows=state.expenses||[],now=new Date();
 const monthStart=new Date(now.getFullYear(),now.getMonth(),1),nextMonth=new Date(now.getFullYear(),now.getMonth()+1,1);
 const monthRows=rows.filter(e=>{const d=new Date(e.expense_date+"T00:00:00");return d>=monthStart&&d<nextMonth;});
 const monthTotal=monthRows.reduce((sum,e)=>sum+Number(e.amount||0),0);
 const paidThisMonth=state.orders.filter(o=>o.status!=="cancelled"&&o.paymentStatus==="paid"&&new Date(o.createdAt)>=monthStart&&new Date(o.createdAt)<nextMonth).reduce((sum,o)=>sum+o.amount,0);
 if($("#expenseMonthTotal"))$("#expenseMonthTotal").textContent=money(monthTotal);
 if($("#expenseMonthCount"))$("#expenseMonthCount").textContent=monthRows.length+" recorded expense"+(monthRows.length===1?"":"s");
 if($("#financeNetPosition"))$("#financeNetPosition").textContent=money(paidThisMonth-monthTotal);
 const names={inventory:"Inventory",rent:"Rent",delivery:"Delivery",salaries:"Salaries",marketing:"Marketing",utilities:"Utilities",equipment:"Equipment",software:"Software",travel:"Travel",other:"Other"};
 $("#expensesTable").innerHTML=rows.length?rows.map(e=>'<tr><td>'+escapeHtml(e.description)+'</td><td>'+escapeHtml(names[e.category]||e.category)+'</td><td>'+escapeHtml(new Date(e.expense_date+"T00:00:00").toLocaleDateString("en-KE",{day:"numeric",month:"short",year:"numeric"}))+'</td><td>'+escapeHtml(e.vendor||"—")+'</td><td>'+money(e.amount)+'</td></tr>').join(""):'<tr><td colspan="5">No expenses recorded yet. Select “Record expense” to add your first one.</td></tr>';
}

function renderProfitLoss(){
 const range=$("#profitLossRange")?.value||"month",now=new Date();
 let start=null,end=null,label="All time";
 if(range==="month"){start=new Date(now.getFullYear(),now.getMonth(),1);end=new Date(now.getFullYear(),now.getMonth()+1,1);label="This month"}
 else if(range==="last_month"){start=new Date(now.getFullYear(),now.getMonth()-1,1);end=new Date(now.getFullYear(),now.getMonth(),1);label="Last month"}
 else if(range==="year"){start=new Date(now.getFullYear(),0,1);end=new Date(now.getFullYear()+1,0,1);label="This year"}
 const inRange=d=>{const date=new Date(d);return !Number.isNaN(date.getTime())&&(!start||date>=start)&&(!end||date<end)};
 const revenueOrders=state.orders.filter(o=>o.status!=="cancelled"&&o.paymentStatus==="paid"&&inRange(o.createdAt));
 const expenseRows=state.expenses.filter(e=>inRange(e.expense_date+"T00:00:00"));
 const revenue=revenueOrders.reduce((sum,o)=>sum+Number(o.amount||0),0);
 const expenses=expenseRows.reduce((sum,e)=>sum+Number(e.amount||0),0);
 const result=revenue-expenses;
 const set=(id,value)=>{const el=$("#"+id);if(el)el.textContent=value};
 set("plPeriodLabel",label);
 set("plRevenue",money(revenue));
 set("plExpenses",money(expenses));
 set("plResult",money(result));
 set("plRevenueCount",revenueOrders.length+" paid order"+(revenueOrders.length===1?"":"s"));
 set("plExpenseCount",expenseRows.length+" expense"+(expenseRows.length===1?"":"s"));
 const names={inventory:"Inventory / stock",rent:"Rent",delivery:"Delivery",salaries:"Salaries",marketing:"Marketing",utilities:"Utilities",equipment:"Equipment",software:"Software",travel:"Travel",other:"Other"};
 const groups={};
 expenseRows.forEach(e=>{const key=e.category||"other";groups[key]=(groups[key]||0)+Number(e.amount||0)});
 const breakdown=$("#plExpenseBreakdown");
 if(breakdown){
  const entries=Object.entries(groups).sort((a,b)=>b[1]-a[1]);
  breakdown.innerHTML=entries.length?entries.map(([key,value])=>'<tr><td>'+escapeHtml(names[key]||key)+'</td><td>'+money(value)+'</td></tr>').join(""):'<tr><td colspan="2">No expenses in this period.</td></tr>';
 }
 const resultNote=$("#plResultNote");
 if(resultNote)resultNote.textContent=result>=0?"Paid order value is higher than recorded expenses.":"Recorded expenses are higher than paid order value.";
}

function renderRecent(){ $("#recentOrders").innerHTML=state.orders.slice(0,4).map(o=>`<tr><td class="order-id">${escapeHtml(o.id)}</td><td><span class="customer-cell"><i class="mini-avatar">${escapeHtml(o.initials)}</i>${escapeHtml(o.name)}</span></td><td>${escapeHtml(o.date)}</td><td>${money(o.amount)}</td><td><span class="status ${statusClass(o.status)}">${escapeHtml(statusLabel(o.status))}</span></td></tr>`).join("")||'<tr><td colspan="5">No orders yet.</td></tr>'}
function renderOrders(){const q=($("#orderSearch")?.value||"").toLowerCase(),filter=$("#orderFilter")?.value||"all";const rows=state.orders.filter(o=>(filter==="all"||statusLabel(o.status)===filter)&&[o.id,o.name,o.item].join(" ").toLowerCase().includes(q));$("#ordersTable").innerHTML=rows.map(o=>`<tr><td class="order-id">${escapeHtml(o.id)}</td><td>${escapeHtml(o.name)}</td><td>${escapeHtml(o.item)}</td><td>${escapeHtml(o.date)}</td><td>${money(o.amount)}</td><td><span class="status ${statusClass(o.status)}">${escapeHtml(statusLabel(o.status))}</span></td><td><button class="table-action" data-order="${o.dbId}">Update ↗</button></td></tr>`).join("")||'<tr><td colspan="7">No live orders yet.</td></tr>'}
function renderActivity(){$("#activityList").innerHTML=[["↗","New order received","Amara Wanjiku · MRD-038","2 min ago"],["✓","Payment marked pending","Brian Otieno · MRD-037","1 hour ago"],["▦","Stock running low","Everyday Tote · 3 left","3 hours ago"],["♙","Returning customer","Zuri Kamau placed an order","Yesterday"]].map(a=>`<div class="activity-item"><span class="activity-icon">${a[0]}</span><div class="activity-copy"><strong>${a[1]}</strong><span>${a[2]} · ${a[3]}</span></div></div>`).join("")}
function art(kind){if(kind==="bag")return '<svg viewBox="0 0 120 105"><path d="M31 38h58l7 54H24z" fill="#a7a080" stroke="#77765f" stroke-width="1.5"/><path d="M43 40c0-29 34-29 34 0" fill="none" stroke="#77765f" stroke-width="5"/><path d="M32 51h56" stroke="#c9c2a8" stroke-width="2"/></svg>';if(kind==="earring")return '<svg viewBox="0 0 120 105"><path d="M39 20v18c0 12 18 12 18 0V20M68 20v18c0 12 18 12 18 0V20" fill="none" stroke="#b68e4d" stroke-width="4"/><path d="M48 48l-10 25 10 13 10-13zM77 48L67 73l10 13 10-13z" fill="#d2ad69" stroke="#a27c40"/></svg>';if(kind==="trouser")return '<svg viewBox="0 0 120 105"><path d="M38 15h44l-3 31-5 50H55l-4-39-5 39H27l8-50z" fill="#a7a294" stroke="#77776e" stroke-width="1.5"/><path d="M38 17h44M60 18v40" stroke="#d6d1c5" stroke-width="2"/></svg>';return '<svg viewBox="0 0 120 105"><path d="M37 18h46l9 28-8 45H62l-3-42-4 42H33l-5-45z" fill="#c7bca5" stroke="#978d7b" stroke-width="1.5"/><path d="M39 20c0 20 42 20 42 0" fill="none" stroke="#978d7b" stroke-width="2"/><path d="M36 30h48" stroke="#e4dac8" stroke-width="2"/></svg>'}
function renderProducts(){$("#productGrid").innerHTML=state.products.length?state.products.map((p,i)=>`<article class="product-card"><div class="product-art tone-${p.tone??(i%6)}">${art(p.kind||"shirt")}</div><div class="product-info"><div class="product-info-top"><div><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.variant||"Standard")}</p></div><span class="product-price">${money(p.price)}</span></div><div class="product-bottom"><span class="stock-label ${p.stock<=4?"low":""}">${p.stock<=4?"Low stock · ":"In stock · "}${p.stock} units</span><button class="stock-edit" data-stock="${i}">Adjust stock</button></div></div></article>`).join(""):'<div class="empty-products">No products yet. Add your first product to start building your catalogue.</div>';$("#productCount").textContent=state.products.length;$("#lowStockCount").textContent=String(state.products.filter(p=>p.stock<=4).length).padStart(2,"0")}
function renderCustomers(){const q=($("#customerSearch")?.value||"").toLowerCase();const rows=state.customers.filter(c=>[c.name,c.phone,c.email].join(" ").toLowerCase().includes(q));$("#customerTotal").textContent=state.customers.length+" customer profile"+(state.customers.length===1?"":"s");$("#customerGrid").innerHTML=rows.length?rows.map(c=>`<article class="customer-card" data-customer="${c.id}" role="button" tabindex="0" aria-label="View ${escapeHtml(c.name)} order history"><span class="conversation-avatar">${escapeHtml(c.initials)}</span><div><strong>${escapeHtml(c.name)}</strong><small>${c.orders} order${c.orders===1?"":"s"} · ${money(c.spent)}</small><small>${escapeHtml(c.phone||"No phone added")}</small><small>${escapeHtml(c.email||"No email added")}</small><small class="customer-view-hint">View customer history →</small></div></article>`).join(""):'<div class="empty-products">No customers found. Add a customer or create an order to build your customer list.</div>'}
function renderConversations(){const q=($("#conversationSearch")?.value||"").toLowerCase();$("#conversationItems").innerHTML=state.conversations.map((c,i)=>({c,i})).filter(x=>x.c.name.toLowerCase().includes(q)).map(({c,i})=>`<div class="conversation-item ${state.selectedConversation===i?"selected":""}" data-conversation="${i}"><span class="conversation-avatar">${c.initials}</span><div class="conversation-meta"><div><strong>${c.name}</strong><time>${c.time}</time></div><p>${c.preview}</p></div>${c.unread?'<i class="unread-dot"></i>':""}</div>`).join("");$$("[data-conversation]").forEach(el=>el.addEventListener("click",()=>{state.selectedConversation=Number(el.dataset.conversation);state.conversations[state.selectedConversation].unread=false;renderConversations();renderThread()}));renderThread()}
function renderThread(){const c=state.conversations[state.selectedConversation];if(!c)return;$("#conversationMain").innerHTML=`<div class="conversation-header"><span class="conversation-avatar">${c.initials}</span><div><strong>${c.name}</strong><small>Sample conversation · WhatsApp</small></div></div><div class="message-thread" id="messageThread">${c.messages.map(m=>`<div class="message ${m[0]==="in"?"incoming":"outgoing"}"><p>${escapeHtml(m[1])}</p><time>${m[0]==="in"?"Customer":"You"} · ${m[2]||"Today"}</time></div>`).join("")}</div><form class="reply-form" id="replyForm"><input id="replyInput" placeholder="Write a reply..." autocomplete="off"><button type="submit">↑</button></form>`;$ ("#customerAside").innerHTML=`<div class="customer-profile"><span class="conversation-avatar">${c.initials}</span><strong>${c.name}</strong><p>Customer profile</p></div><div class="customer-detail"><span>PHONE</span><strong>${c.phone}</strong></div><div class="customer-detail"><span>ORDERS</span><strong>${c.orders} previous orders</strong></div><div class="customer-detail"><span>CHANNEL</span><strong>WhatsApp · Sample</strong></div><div class="customer-detail"><span>PROFILE STATUS</span><strong>Demo customer</strong></div>` ;$("#replyForm").addEventListener("submit",e=>{e.preventDefault();const val=$("#replyInput").value.trim();if(!val)return;c.messages.push(["out",val]);c.preview=val;c.time="Now";renderConversations();$("#conversationMain").querySelector(".message-thread").innerHTML=c.messages.map(m=>`<div class="message ${m[0]==="in"?"incoming":"outgoing"}"><p>${escapeHtml(m[1])}</p><time>${m[0]==="in"?"Customer":"You"} · Today</time></div>`).join("");$("#replyInput").value="";$("#messageThread").scrollTop=$("#messageThread").scrollHeight;toast("Demo reply added to this conversation.")})}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("#conversationSearch").addEventListener("input",renderConversations);
$("#orderSearch").addEventListener("input",renderOrders);$("#orderFilter").addEventListener("change",renderOrders);
document.addEventListener("meridian:products-loaded",event=>{state.products=(event.detail||[]).map((p,i)=>({id:p.id,name:p.name,variant:p.variant||p.description||"Standard",price:Number(p.price),stock:Number(p.stock_quantity),sku:p.sku,tone:i%6,kind:"shirt"}));renderProducts()});
function mapLiveOrder(o){const customer=o.customers?.full_name||"Customer";const items=o.order_items||[];return {dbId:o.id,id:o.order_number,name:customer,paymentStatus:o.payment_status||"unpaid",createdAt:o.created_at,initials:customer.split(/\s+/).map(x=>x[0]).join("").slice(0,2).toUpperCase(),item:items.map(x=>x.product_name+(x.variant?" · "+x.variant:"")+(x.quantity>1?" × "+x.quantity:"")).join(", ")||"Order",date:new Date(o.created_at).toLocaleString("en-KE",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}),amount:Number(o.total),status:o.status};}
document.addEventListener("meridian:orders-loaded",event=>{state.orders=(event.detail||[]).map(mapLiveOrder);renderOrders();renderRecent();renderFinance();renderExpenses();renderProfitLoss()});
document.addEventListener("meridian:orders-error",event=>toast("Could not load orders: "+event.detail));
document.addEventListener("meridian:expenses-loaded",event=>{state.expenses=event.detail||[];renderExpenses();renderProfitLoss()});
document.addEventListener("meridian:expenses-error",event=>toast("Could not load expenses: "+event.detail));
$("#customerSearch").addEventListener("input",renderCustomers);
async function showCustomerHistory(customer){
 const business=window.meridian?.business,client=window.meridian?.client;
 if(!business||!client){toast("Your workspace is not connected.");return;}
 $("#modalTitle").textContent=customer.name;
 $("#modalFields").innerHTML='<p class="customer-history-loading">Loading this customer’s orders…</p>';
 $("#modalBackdrop").classList.add("open");
 $("#modalForm").onsubmit=e=>e.preventDefault();
 $("#modalForm").querySelector('[type="submit"]').hidden=true;
 $("#modalCancel").textContent="Close";
 try{
  const {data:orders,error}=await client.from("orders").select("id,order_number,status,total,created_at").eq("business_id",business.id).eq("customer_id",customer.id).order("created_at",{ascending:false});
  if(error)throw error;
  const history=orders||[];
  const total=history.reduce((sum,o)=>sum+Number(o.total||0),0);
  const summary='<div class="customer-history-summary"><div><span>ORDERS</span><strong>'+history.length+'</strong></div><div><span>TOTAL SPENT</span><strong>'+money(total)+'</strong></div></div>';
  const contact='<div class="customer-history-contact"><div><span>PHONE</span><strong>'+escapeHtml(customer.phone||"Not provided")+'</strong></div><div><span>EMAIL</span><strong>'+escapeHtml(customer.email||"Not provided")+'</strong></div><div><span>NOTES</span><strong>'+escapeHtml(customer.notes||"No notes")+'</strong></div></div>';
  const rows=history.map(o=>'<div class="customer-history-row"><div><strong>'+escapeHtml(o.order_number||"Order")+'</strong><small>'+new Date(o.created_at).toLocaleString("en-KE",{day:"numeric",month:"short",year:"numeric"})+'</small></div><div class="customer-history-right"><strong>'+money(o.total)+'</strong><span class="status '+statusClass(o.status)+'">'+escapeHtml(statusLabel(o.status))+'</span></div></div>').join("");
  const actions='<div class="customer-profile-actions"><button type="button" class="primary-button" data-customer-edit="'+customer.id+'">Edit details</button>'+(history.length?'<p class="customer-delete-note">This profile has order history, so it cannot be deleted. Past orders are protected.</p>':'<button type="button" class="customer-delete-button" data-customer-delete="'+customer.id+'">Delete profile</button>')+'</div>';
  $("#modalFields").innerHTML=summary+contact+actions+'<h3 class="customer-history-title">Order history</h3>'+(rows?'<div class="customer-history-list">'+rows+'</div>':'<p class="customer-history-empty">No orders have been placed by this customer yet.</p>');
 }catch(err){$("#modalFields").innerHTML='<p class="customer-history-empty">Could not load order history: '+escapeHtml(err.message||"Please try again.")+'</p>';}
}
$("#modalFields").addEventListener("click",e=>{
 const edit=e.target.closest("[data-customer-edit]");
 const remove=e.target.closest("[data-customer-delete]");
 const customerId=edit?.dataset.customerEdit||remove?.dataset.customerDelete;
 if(!customerId)return;
 const customer=state.customers.find(c=>c.id===customerId);
 if(!customer)return;
 if(edit){
  openModal("Edit customer",'<div class="form-field"><label>Full name</label><input name="name" required maxlength="160" value="'+escapeHtml(customer.name)+'"></div><div class="form-field"><label>Phone number</label><input name="phone" type="tel" maxlength="40" value="'+escapeHtml(customer.phone)+'"></div><div class="form-field"><label>Email address</label><input name="email" type="email" maxlength="254" value="'+escapeHtml(customer.email)+'"></div><div class="form-field"><label>Notes</label><input name="notes" maxlength="1000" value="'+escapeHtml(customer.notes)+'"></div>',async data=>{
   const business=window.meridian?.business,client=window.meridian?.client;
   if(!business||!client)throw new Error("Your workspace is not connected.");
   const record={full_name:data.get("name").trim(),phone:data.get("phone").trim()||null,email:data.get("email").trim()||null,notes:data.get("notes").trim()||null};
   const {error}=await client.from("customers").update(record).eq("id",customer.id).eq("business_id",business.id);
   if(error)throw error;
   await refreshLiveCustomers();
   toast("Customer details updated.");
  });
  return;
 }
 openModal("Delete customer",'<p class="customer-delete-warning">Delete '+escapeHtml(customer.name)+'? This action cannot be undone. Only profiles without orders can be deleted.</p>',async()=>{
  const business=window.meridian?.business,client=window.meridian?.client;
  if(!business||!client)throw new Error("Your workspace is not connected.");
  const {count,error:countError}=await client.from("orders").select("id",{count:"exact",head:true}).eq("business_id",business.id).eq("customer_id",customer.id);
  if(countError)throw countError;
  if(count>0)throw new Error("This customer now has order history and cannot be deleted.");
  const {error}=await client.from("customers").delete().eq("id",customer.id).eq("business_id",business.id);
  if(error)throw error;
  await refreshLiveCustomers();
  toast("Customer profile deleted.");
 });
});
$("#customerGrid").addEventListener("click",e=>{const card=e.target.closest("[data-customer]");if(!card)return;const customer=state.customers.find(c=>c.id===card.dataset.customer);if(customer)showCustomerHistory(customer)});
$("#customerGrid").addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const card=e.target.closest("[data-customer]");if(!card)return;e.preventDefault();const customer=state.customers.find(c=>c.id===card.dataset.customer);if(customer)showCustomerHistory(customer)});
document.addEventListener("meridian:customers-loaded",event=>{state.customers=(event.detail||[]).map(c=>({id:c.id,name:c.full_name,initials:c.full_name.split(/\s+/).map(x=>x[0]).join("").slice(0,2).toUpperCase(),phone:c.phone||"",email:c.email||"",notes:c.notes||"",orders:Number(c.order_count||0),spent:Number(c.total_spent||0)}));renderCustomers()});
document.addEventListener("meridian:customers-error",event=>toast("Could not load customers: "+event.detail));
async function refreshLiveCustomers(){const business=window.meridian?.business,client=window.meridian?.client;if(!business||!client)return;const {data:customers,error}=await client.from("customers").select("id,full_name,phone,email,notes,created_at").eq("business_id",business.id).order("created_at",{ascending:false});if(error)throw error;const {data:orders,error:orderError}=await client.from("orders").select("customer_id,total").eq("business_id",business.id);if(orderError)throw orderError;const totals={};(orders||[]).forEach(o=>{if(!o.customer_id)return;const t=totals[o.customer_id]||(totals[o.customer_id]={orders:0,spent:0});t.orders++;t.spent+=Number(o.total||0)});document.dispatchEvent(new CustomEvent("meridian:customers-loaded",{detail:(customers||[]).map(c=>({...c,order_count:totals[c.id]?.orders||0,total_spent:totals[c.id]?.spent||0}))}))}
$("#newExpenseButton").addEventListener("click",()=>openModal("Record a business expense",`<div class="form-field"><label>Description</label><input name="description" required maxlength="180" placeholder="e.g. Monthly shop rent"></div><div class="form-field"><label>Category</label><select name="category" required><option value="inventory">Inventory / stock</option><option value="rent">Rent</option><option value="delivery">Delivery</option><option value="salaries">Salaries</option><option value="marketing">Marketing</option><option value="utilities">Utilities</option><option value="equipment">Equipment</option><option value="software">Software</option><option value="travel">Travel</option><option value="other">Other</option></select></div><div class="form-field"><label>Amount (KES)</label><input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div><div class="form-field"><label>Date paid</label><input name="expense_date" type="date" required value="${(()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")})()}"></div><div class="form-field"><label>Vendor / paid to (optional)</label><input name="vendor" maxlength="160" placeholder="Business or person paid"></div><div class="form-field"><label>Payment method (optional)</label><select name="payment_method"><option value="">Not specified</option><option value="cash">Cash</option><option value="mpesa">M-Pesa</option><option value="bank_transfer">Bank transfer</option><option value="card">Card</option><option value="other">Other</option></select></div><div class="form-field"><label>Notes (optional)</label><input name="notes" maxlength="1000" placeholder="Additional details"></div>`,async formData=>{const business=window.meridian?.business,client=window.meridian?.client;if(!business||!client)throw new Error("Your workspace is not connected.");const amount=Number(formData.get("amount"));if(!Number.isFinite(amount)||amount<=0)throw new Error("Enter an expense amount greater than zero.");const record={business_id:business.id,description:formData.get("description").trim(),category:formData.get("category"),amount,expense_date:formData.get("expense_date"),vendor:formData.get("vendor").trim()||null,payment_method:formData.get("payment_method")||null,notes:formData.get("notes").trim()||null};const {error}=await client.from("expenses").insert(record);if(error)throw error;const {data,error:loadError}=await client.from("expenses").select("id,description,category,amount,expense_date,vendor,payment_method,notes,created_at").eq("business_id",business.id).order("expense_date",{ascending:false}).order("created_at",{ascending:false});if(loadError)throw loadError;document.dispatchEvent(new CustomEvent("meridian:expenses-loaded",{detail:data||[]}));toast("Expense saved to your workspace.")}));

$("#newCustomerButton").addEventListener("click",()=>openModal("Add a customer",`<div class="form-field"><label>Full name</label><input name="name" required maxlength="160" placeholder="Customer's full name"></div><div class="form-field"><label>Phone number</label><input name="phone" type="tel" maxlength="40" placeholder="+254..."></div><div class="form-field"><label>Email address</label><input name="email" type="email" maxlength="254" placeholder="name@example.com"></div><div class="form-field"><label>Notes</label><input name="notes" maxlength="1000" placeholder="Optional customer notes"></div>`,async data=>{const business=window.meridian?.business,client=window.meridian?.client;if(!business||!client)throw new Error("Your workspace is not connected.");const record={business_id:business.id,full_name:data.get("name").trim(),phone:data.get("phone").trim()||null,email:data.get("email").trim()||null,notes:data.get("notes").trim()||null};const {error}=await client.from("customers").insert(record);if(error)throw error;await refreshLiveCustomers();toast("Customer saved to your workspace.")}));

async function refreshLiveOrders(){const business=window.meridian?.business,client=window.meridian?.client;if(!business||!client)return;const {data,error}=await client.from("orders").select("id,order_number,status,payment_status,total,created_at,customers!orders_business_id_customer_id_fkey(full_name),order_items!order_items_business_id_order_id_fkey(product_name,variant,quantity)").eq("business_id",business.id).order("created_at",{ascending:false});if(error)throw error;document.dispatchEvent(new CustomEvent("meridian:orders-loaded",{detail:data||[]}))}
$("#financeTable")?.addEventListener("click",async e=>{const button=e.target.closest("[data-mark-paid]");if(!button)return;const order=state.orders.find(o=>o.dbId===button.dataset.markPaid);if(!order)return;if(!confirm("Confirm payment for "+order.id+" ("+money(order.amount)+") has been received?"))return;const business=window.meridian?.business,client=window.meridian?.client;if(!business||!client){toast("Your workspace is not connected.");return;}button.disabled=true;try{const {data,error}=await client.from("orders").update({payment_status:"paid"}).eq("id",order.dbId).eq("business_id",business.id).select("id,payment_status").single();if(error)throw error;if(!data)throw new Error("Payment update could not be confirmed.");await refreshLiveOrders();toast("Payment marked as received.");}catch(err){toast(err.message||"Could not update payment.");button.disabled=false;}});
$("#ordersTable").addEventListener("click",e=>{const b=e.target.closest("[data-order]");if(!b)return;const o=state.orders.find(x=>x.dbId===b.dataset.order);if(!o)return;const choices=[["awaiting_payment","Awaiting payment"],["processing","Processing"],["ready_to_ship","Ready to ship"],["shipped","Shipped"],["delivered","Delivered"],["cancelled","Cancelled"]];openModal("Update order status",`<div class="form-field"><label>Order ${escapeHtml(o.id)}</label><select name="status">${choices.map(([v,l])=>`<option value="${v}" ${v===o.status?"selected":""}>${l}</option>`).join("")}</select></div><div class="form-field"><label>Payment status</label><select name="payment_status"><option value="unpaid" ${o.paymentStatus==="unpaid"?"selected":""}>Unpaid</option><option value="pending" ${o.paymentStatus==="pending"?"selected":""}>Payment pending</option><option value="paid" ${o.paymentStatus==="paid"?"selected":""}>Paid</option><option value="refunded" ${o.paymentStatus==="refunded"?"selected":""}>Refunded</option></select><small>Only orders marked Paid count toward revenue received. Moving an order into Processing reserves stock. Cancelling a reserved order returns its stock.</small></div>`,async data=>{const business=window.meridian?.business,client=window.meridian?.client;if(!business||!client)throw new Error("Your workspace is not connected.");const {error}=await client.rpc("update_order_status",{p_business_id:business.id,p_order_id:o.dbId,p_status:data.get("status")});if(error)throw error;const {error:paymentError}=await client.from("orders").update({payment_status:data.get("payment_status")}).eq("id",o.dbId).eq("business_id",business.id);if(paymentError)throw paymentError;await refreshLiveOrders();toast("Order and payment details saved.")})});
function openModal(title,fields,onSave){
 $("#modalTitle").textContent=title;$("#modalFields").innerHTML=fields;$("#modalBackdrop").classList.add("open");
 $("#modalCancel").textContent="Cancel";
 const action=$("#modalForm").querySelector("[type=submit]");if(action){action.hidden=false;action.disabled=false}
 $("#modalForm").onsubmit=async e=>{e.preventDefault();const submit=$("#modalForm").querySelector("[type=submit]");if(submit)submit.disabled=true;try{await onSave(new FormData(e.target));closeModal()}catch(err){toast(err.message||"Could not save changes.")}finally{if(submit)submit.disabled=false}}
}
function closeModal(){$("#modalBackdrop").classList.remove("open")}
$("#modalClose").addEventListener("click",closeModal);$("#modalCancel").addEventListener("click",closeModal);$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
$("#newOrderButton").addEventListener("click",()=>{if(!state.products.length){toast("Add a product before creating an order.");return;}openModal("Create an order",`<div class="form-field"><label>Customer name</label><input name="name" required maxlength="160" placeholder="e.g. Amina Hassan"></div><div class="form-field"><label>Product</label><select name="product" required>${state.products.map(p=>`<option value="${p.id}">${escapeHtml(p.name)} — ${money(p.price)} · ${p.stock} in stock</option>`).join("")}</select></div><div class="form-field"><label>Quantity</label><input name="quantity" type="number" min="1" step="1" required value="1"></div><div class="form-field"><label>Delivery fee (KES)</label><input name="delivery" type="number" min="0" step="0.01" required value="0"></div><div class="form-field"><label>Initial status</label><select name="status"><option value="awaiting_payment">Awaiting payment</option><option value="processing">Confirm order (reserve stock)</option></select></div>`,async data=>{const business=window.meridian?.business,client=window.meridian?.client;if(!business||!client)throw new Error("Your workspace is not connected.");const quantity=Number(data.get("quantity"));const delivery=Number(data.get("delivery"));if(!Number.isInteger(quantity)||quantity<1||delivery<0)throw new Error("Check the quantity and delivery fee.");const {data:created,error}=await client.rpc("create_order_with_item",{p_business_id:business.id,p_customer_name:data.get("name").trim(),p_product_id:data.get("product"),p_quantity:quantity,p_status:data.get("status"),p_delivery_fee:delivery});if(error)throw error;await refreshLiveOrders();await refreshLiveCustomers();const {data:products,error:productError}=await client.from("products").select("id,name,variant,price,stock_quantity,sku").eq("business_id",business.id).order("created_at",{ascending:false});if(productError)throw productError;document.dispatchEvent(new CustomEvent("meridian:products-loaded",{detail:products||[]}));toast("Order "+created[0].order_number+" saved to your workspace.")})});
$("#addProductButton").addEventListener("click",()=>openModal("Add a product",`<div class="form-field"><label>Product name</label><input name="name" required placeholder="Product name"></div><div class="form-field"><label>Variant / description</label><input name="variant" placeholder="Colour, size, material"></div><div class="form-field"><label>Price (KES)</label><input name="price" type="number" min="0" step="0.01" required placeholder="e.g. 2500"></div><div class="form-field"><label>Opening stock</label><input name="stock" type="number" min="0" required value="0"></div>`,async data=>{const business=window.meridian?.business,client=window.meridian?.client;if(!business||!client)throw new Error("Your business workspace is not connected. Please sign in again.");const record={business_id:business.id,name:data.get("name").trim(),variant:data.get("variant")||"Standard",price:Number(data.get("price")),stock_quantity:Number(data.get("stock")),sku:null};const {data:created,error}=await client.from("products").insert(record).select("id,name,variant,price,stock_quantity,sku").single();if(error)throw error;state.products.unshift({id:created.id,name:created.name,variant:created.variant||"Standard",price:Number(created.price),stock:Number(created.stock_quantity),sku:created.sku,tone:state.products.length%6,kind:"shirt"});renderProducts();toast("Product saved to your live catalogue.")}));
$("#productGrid").addEventListener("click",e=>{const b=e.target.closest("[data-stock]");if(!b)return;const p=state.products[Number(b.dataset.stock)];openModal("Adjust inventory",`<div class="form-field"><label>${escapeHtml(p.name)} · Current stock: ${p.stock}</label><input name="stock" type="number" min="0" required value="${p.stock}"></div>`,async data=>{const business=window.meridian?.business,client=window.meridian?.client;if(!business||!client||!p.id)throw new Error("This product is not connected to your live workspace. Please refresh and try again.");const nextStock=Number(data.get("stock"));if(!Number.isInteger(nextStock)||nextStock<0)throw new Error("Enter a valid stock quantity.");const {data:updated,error}=await client.from("products").update({stock_quantity:nextStock}).eq("id",p.id).eq("business_id",business.id).select("id,stock_quantity").single();if(error)throw error;if(!updated)throw new Error("The stock change could not be confirmed. Please try again.");p.stock=Number(updated.stock_quantity);renderProducts();toast("Inventory saved to your live catalogue.")})});
const answers=[[/stock|available|linen|size/i,"The Linen Co-ord in Sand has 4 units in the sample catalogue. I can help check a size with the team before confirming availability."],[/delivery|ship|westlands/i,"Our sample delivery policy: Nairobi deliveries are typically arranged within 1–2 business days. A live workspace would use your confirmed delivery zones and rates."],[/order|buy|place/i,"Absolutely. I can prepare an order. In a live setup I'd confirm the item, variant, delivery details and payment method before creating it. Would you like the Linen Co-ord or another product?"],[/price|cost|how much/i,"The sample Everyday Tote is KES 2,400, and the Linen Co-ord is KES 6,800. Which one would you like to know more about?"]];
function assistantReply(q){const match=answers.find(a=>a[0].test(q));return match?match[1]:"I can help with the sample catalogue, stock checks and order preparation. For anything outside the business information I have, I'd hand the conversation to a team member rather than guess."}
function addChat(text,who){const row=document.createElement("div");row.className="chat-row "+(who==="user"?"user-row":"assistant-row");const bubble=document.createElement("div");bubble.className="chat-bubble "+(who==="user"?"user-bubble":"assistant-bubble");bubble.textContent=text;row.appendChild(bubble);$("#chatMessages").appendChild(row);$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();const q=$("#chatInput").value.trim();if(!q)return;$(".suggestions")?.remove();addChat(q,"user");$("#chatInput").value="";setTimeout(()=>addChat(assistantReply(q),"assistant"),350)});
$(".suggestions").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$("#chatInput").value=b.textContent;$("#chatForm").requestSubmit()});
$("#resetChat").addEventListener("click",()=>{$("#chatMessages").innerHTML='<div class="chat-date">TODAY · SAMPLE SESSION</div><div class="chat-row assistant-row"><div class="chat-bubble assistant-bubble">Hello! I\'m the MERIDIAN assistant preview. I can help answer product questions, check sample stock and prepare an order. Try asking me something about Studio Nia\'s products.</div></div><div class="suggestions"><button>Do you have the linen co-ord in stock?</button><button>What are your delivery options?</button><button>Help me place an order</button></div>';$(".suggestions").addEventListener("click",e=>{const b=e.target.closest("button");if(b){$("#chatInput").value=b.textContent;$("#chatForm").requestSubmit()}})});
$("#salesRange").addEventListener("change",renderFinance);
$("#profitLossRange").addEventListener("change",renderProfitLoss);
renderRecent();renderOrders();renderActivity();renderProducts();renderCustomers();renderConversations();