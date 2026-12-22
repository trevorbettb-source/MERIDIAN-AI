(() => {
  const SUPABASE_URL = "https://vigukdzcvpxzemohijfg.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_dV80LDV56ky35EkLoBqibw_xUaLnHSW";
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  window.meridian = { client, user:null, business:null };
  const $ = s => document.querySelector(s);
  let mode = "signin";
  let recoveryMode = false;
  function feedback(id,msg){ const el=$(id); if(el) el.textContent=msg||""; }
  function showAuth(){
    const directSignIn = new URLSearchParams(window.location.search).get("signin")==="1";
    $("#meridianHome").hidden=directSignIn;
    $("#authGate").hidden=!directSignIn;
    $("#workspaceGate").hidden=true;
    $(".app-shell").hidden=true;
  }
  function setMode(next){ mode=next; recoveryMode=false; $("#authSwitch").hidden=false; $("#forgotPassword").hidden=next!=="signin"; $("#authTitle").textContent=next==="signin"?"Welcome back.":"Create your account."; $("#authIntro").textContent=next==="signin"?"Sign in to open your business workspace.":"Start with your MERIDIAN founder account."; $("#authNameWrap").hidden=next==="signin"; $("#authPassword").autocomplete=next==="signin"?"current-password":"new-password"; $("#authSubmit").textContent=next==="signin"?"Sign in":"Create account"; $("#authSwitch").textContent=next==="signin"?"New to MERIDIAN? Create an account":"Already registered? Sign in"; feedback("#authFeedback",""); }
  document.addEventListener("meridian:enter-workspace",async()=>{
    if(!window.meridian.user){ showAuth(); setMode("signin"); return; }
    try{ await loadWorkspace(window.meridian.user); }
    catch(err){ showAuth(); feedback("#authFeedback",err.message||"Could not open your workspace."); }
  });
  async function loadWorkspace(user){
    const {data,error}=await client.from("business_members").select("business_id,role,businesses(id,name,industry)").eq("user_id",user.id).limit(1).maybeSingle();
    if(error) throw error;
    if(!data?.businesses){ $("#meridianHome").hidden=true; $("#authGate").hidden=true; $(".app-shell").hidden=true; $("#workspaceGate").hidden=false; return; }
    window.meridian.business=data.businesses;
    // Open the real business workspace after authentication. The public immersive
    // homepage is separate (index.html); this page hosts the authenticated product.
    $("#meridianHome").hidden=true; $("#workspaceGate").hidden=true; $("#authGate").hidden=true; $(".app-shell").hidden=false;
    const title=document.querySelector(".workspace-copy strong"); if(title) title.textContent=data.businesses.name;
    const crumb=document.querySelector(".breadcrumbs span"); if(crumb) crumb.textContent=data.businesses.name;
    const avatar=document.querySelector(".workspace-avatar"); if(avatar) avatar.textContent=data.businesses.name.slice(0,1).toUpperCase();
    document.querySelectorAll(".demo-banner").forEach(el=>el.remove());
    const status=document.querySelector(".status-demo"); if(status) status.textContent="LIVE";
    const conn=document.querySelector(".connection-card p"); if(conn) conn.textContent="Your business workspace is connected to Supabase.";
    await loadProducts();
    await loadOrders();
    await loadCustomers();
    await loadExpenses();
  }
  async function loadProducts(){
    const b=window.meridian.business; if(!b) return;
    const {data,error}=await client.from("products").select("id,name,variant,price,stock_quantity,sku").eq("business_id",b.id).order("created_at",{ascending:false});
    if(error){console.error(error);return;}
    if(data && data.length){ window.meridian.products=data; }
    else { window.meridian.products=[]; }
    document.dispatchEvent(new CustomEvent("meridian:products-loaded",{detail:window.meridian.products}));
  }
  async function loadCustomers(){
    const b=window.meridian.business; if(!b) return;
    const {data:customers,error}=await client.from("customers").select("id,full_name,phone,email,notes,created_at").eq("business_id",b.id).order("created_at",{ascending:false});
    if(error){console.error(error);document.dispatchEvent(new CustomEvent("meridian:customers-error",{detail:error.message}));return;}
    const {data:orders, error:orderError}=await client.from("orders").select("customer_id,total").eq("business_id",b.id);
    if(orderError){console.error(orderError);document.dispatchEvent(new CustomEvent("meridian:customers-error",{detail:orderError.message}));return;}
    const totals={};
    (orders||[]).forEach(o=>{if(!o.customer_id)return;const item=totals[o.customer_id]||(totals[o.customer_id]={orders:0,spent:0});item.orders++;item.spent+=Number(o.total||0);});
    const result=(customers||[]).map(c=>({...c,order_count:totals[c.id]?.orders||0,total_spent:totals[c.id]?.spent||0}));
    document.dispatchEvent(new CustomEvent("meridian:customers-loaded",{detail:result}));
  }
  async function loadExpenses(){
    const b=window.meridian.business; if(!b) return;
    const {data,error}=await client.from("expenses").select("id,description,category,amount,expense_date,vendor,payment_method,notes,created_at").eq("business_id",b.id).order("expense_date",{ascending:false}).order("created_at",{ascending:false});
    if(error){console.error(error);document.dispatchEvent(new CustomEvent("meridian:expenses-error",{detail:error.message}));return;}
    document.dispatchEvent(new CustomEvent("meridian:expenses-loaded",{detail:data||[]}));
  }
  async function loadOrders(){
    const b=window.meridian.business; if(!b) return;
    const {data,error}=await client.from("orders")
      .select("id,order_number,status,payment_status,total,created_at,customers!orders_business_id_customer_id_fkey(full_name),order_items!order_items_business_id_order_id_fkey(product_name,variant,quantity)")
      .eq("business_id",b.id).order("created_at",{ascending:false});
    if(error){console.error(error);document.dispatchEvent(new CustomEvent("meridian:orders-error",{detail:error.message}));return;}
    window.meridian.orders=data||[];
    document.dispatchEvent(new CustomEvent("meridian:orders-loaded",{detail:window.meridian.orders}));
  }
  $("#authSwitch").addEventListener("click",()=>setMode(mode==="signin"?"signup":"signin"));
  $("#forgotPassword").addEventListener("click",async()=>{
    const email=$("#authEmail").value.trim();
    if(!email){feedback("#authFeedback","Enter your account email first.");$("#authEmail").focus();return;}
    const button=$("#forgotPassword");button.disabled=true;feedback("#authFeedback","");
    try{
      const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname});
      if(error) throw error;
      feedback("#authFeedback","If an account exists for that email, a password reset link has been sent. Check your inbox and spam folder.");
    }catch(err){feedback("#authFeedback",err.message||"Could not send a reset email.");}
    finally{button.disabled=false;}
  });
  $("#authForm").addEventListener("submit",async e=>{
    e.preventDefault(); const email=$("#authEmail").value.trim(),password=$("#authPassword").value;
    const button=$("#authSubmit"); button.disabled=true; feedback("#authFeedback","");
    try{
      let result;
      if(recoveryMode){
        result=await client.auth.updateUser({password});
        if(result.error) throw result.error;
        recoveryMode=false;$("#authPassword").value="";setMode("signin");
        feedback("#authFeedback","Password updated. You can now sign in with your new password.");
        return;
      }else if(mode==="signup") result=await client.auth.signUp({email,password,options:{data:{full_name:$("#authName").value.trim()}}});
      else result=await client.auth.signInWithPassword({email,password});
      if(result.error) throw result.error;
      if(mode==="signup" && !result.data.session){ feedback("#authFeedback","Account created. Check your email to confirm, then sign in."); return; }
      window.meridian.user=result.data.user;
      await loadWorkspace(result.data.user);
    }catch(err){feedback("#authFeedback",err.message||"Unable to authenticate.");}
    finally{button.disabled=false;}
  });
  $("#workspaceForm").addEventListener("submit",async e=>{
    e.preventDefault(); const button=e.submitter; button.disabled=true; feedback("#workspaceFeedback","");
    try{
      const {data,error}=await client.rpc("create_business",{business_name:$("#businessName").value.trim(),business_industry:$("#businessIndustry").value});
      if(error) throw error;
      const {data:userData}=await client.auth.getUser(); window.meridian.user=userData.user;
      await loadWorkspace(userData.user);
    }catch(err){feedback("#workspaceFeedback",err.message||"Could not create workspace.");}
    finally{button.disabled=false;}
  });
  $("#signOutSetup").addEventListener("click",()=>client.auth.signOut());
  client.auth.onAuthStateChange(async(event,session)=>{
    if(event==="SIGNED_OUT"){window.meridian.user=null;window.meridian.business=null;showAuth();setMode("signin");}
    if(event==="PASSWORD_RECOVERY"){
      showAuth();recoveryMode=true;mode="signin";$("#authTitle").textContent="Choose a new password.";
      $("#authIntro").textContent="Enter a new password for your MERIDIAN account.";
      $("#authPassword").value="";$("#authPassword").autocomplete="new-password";
      $("#authPassword").placeholder="At least 8 characters";$("#authSubmit").textContent="Update password";
      $("#authSwitch").hidden=true;$("#forgotPassword").hidden=true;feedback("#authFeedback","");
    }
    if(event==="SIGNED_IN" && session?.user){window.meridian.user=session.user;}
  });
  (async()=>{try{const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session){window.meridian.user=data.session.user;await loadWorkspace(data.session.user);}else{showAuth();setMode("signin");}}catch(err){showAuth();feedback("#authFeedback",err.message||"Could not connect to Supabase.");}})();
})();