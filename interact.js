// Workspace extras: alerts on the bell, a Ctrl/Cmd+K finder, and chat suggestion fix.
(()=>{
const box=document.createElement("div");box.className="mx-pop";box.hidden=true;document.body.append(box);
function show(items,search){
  const list=document.createElement("div");
  const draw=q=>{
    const found=items.filter(i=>i[0].toLowerCase().includes(q)).slice(0,12);
    list.replaceChildren(...found.map(([text,target,input,value])=>{
      const b=document.createElement("button");b.type="button";b.textContent=text;
      b.onclick=()=>{box.hidden=true;page(target);if(input){const el=$("#"+input);el.value=value;el.dispatchEvent(new Event("input"))}};
      return b;
    }));
    if(!found.length)list.textContent=search?"No matches.":"Nothing needs your attention.";
  };
  box.replaceChildren();
  if(search){
    const inp=document.createElement("input");inp.placeholder="Find a page, order, product or customer";inp.setAttribute("aria-label",inp.placeholder);
    inp.oninput=()=>draw(inp.value.toLowerCase());inp.onkeydown=e=>{if(e.key==="Enter")list.querySelector("button")?.click()};
    box.append(inp);
  }
  box.append(list);draw("");box.hidden=false;box.querySelector("input")?.focus();
}
const alerts=()=>[
  ...state.products.filter(p=>p.stock<=4).map(p=>[p.name+": "+p.stock+" left","products"]),
  ...state.orders.filter(o=>o.status!=="cancelled"&&["unpaid","pending"].includes(o.paymentStatus)).map(o=>[o.id+" from "+o.name+" is unpaid","orders"]),
  ...state.conversations.filter(c=>c.unread).map(c=>["Sample chat from "+c.name,"inbox"])];
const everything=()=>[
  ...$$(".nav-item[data-page]").map(n=>["Go to "+n.dataset.page,n.dataset.page]),
  ...state.orders.map(o=>["Order "+o.id+", "+o.name,"orders","orderSearch",o.id]),
  ...state.products.map(p=>["Product: "+p.name,"products"]),
  ...state.customers.map(c=>["Customer: "+c.name,"customers","customerSearch",c.name])];
$(".icon-button")?.addEventListener("click",()=>box.hidden?show(alerts(),false):box.hidden=true);
addEventListener("keydown",e=>{
  if($(".app-shell").hidden)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();show(everything(),true)}
  if(e.key==="Escape")box.hidden=true;
});
addEventListener("pointerdown",e=>{if(!box.contains(e.target)&&!e.target.closest(".icon-button"))box.hidden=true});
$(".inbox-list-head .dots-button")?.addEventListener("click",()=>$("#conversationSearch").focus());
// Suggestions are rebuilt after a chat reset, so listen on the container.
$("#chatMessages").addEventListener("click",e=>{
  const b=e.target.closest(".suggestions button");if(!b)return;
  e.stopPropagation();$("#chatInput").value=b.textContent;$("#chatForm").requestSubmit();
},true);
})();
