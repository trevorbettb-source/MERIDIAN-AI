(() => {
  const SUPABASE_URL = "https://vigukdzcvpxzemohijfg.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_dV80LDV56ky35EkLoBqibw_xUaLnHSW";
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  window.meridian = { client, user:null, business:null };
  const $ = s => document.querySelector(s);
  let mode = "signin";
  function feedback(id,msg){ const el=$(id); if(el) el.textContent=msg||""; }
  function showAuth(){ $("#authGate").hidden=false; $("#workspaceGate").hidden=true; }
  function setMode(next){ mode=next; $("#authTitle").textContent=next==="signin"?"Welcome back.":"Create your account."; $("#authIntro").textContent=next==="signin"?"Sign in to open your business workspace.":"Start with your MERIDIAN founder account."; $("#authNameWrap").hidden=next==="signin"; $("#authPassword").autocomplete=next==="signin"?"current-password":"new-password"; $("#authSubmit").textContent=next==="signin"?"Sign in":"Create account"; $("#authSwitch").textContent=next==="signin"?"New to MERIDIAN? Create an account":"Already registered? Sign in"; feedback("#authFeedback",""); }
  async function loadWorkspace(user){
    const {data,error}=await client.from("business_members").select("business_id,role,businesses(id,name,industry)").eq("user_id",user.id).limit(1).maybeSingle();
    if(error) throw error;
    if(!data?.businesses){ $("#authGate").hidden=true; $("#workspaceGate").hidden=false; return; }
    window.meridian.business=data.businesses;
    $("#workspaceGate").hidden=true; $("#authGate").hidden=true;
    const title=document.querySelector(".workspace-copy strong"); if(title) title.textContent=data.businesses.name;
    const crumb=document.querySelector(".breadcrumbs span"); if(crumb) crumb.textContent=data.businesses.name;
    const avatar=document.querySelector(".workspace-avatar"); if(avatar) avatar.textContent=data.businesses.name.slice(0,1).toUpperCase();
    document.querySelectorAll(".demo-banner").forEach(el=>el.remove());
    const status=document.querySelector(".status-demo"); if(status) status.textContent="LIVE";
    const conn=document.querySelector(".connection-card p"); if(conn) conn.textContent="Your business workspace is connected to Supabase.";
    await loadProducts();
  }
  async function loadProducts(){
    const b=window.meridian.business; if(!b) return;
    const {data,error}=await client.from("products").select("id,name,variant,price,stock_quantity,sku").eq("business_id",b.id).order("created_at",{ascending:false});
    if(error){console.error(error);return;}
    if(data && data.length){ window.meridian.products=data; }
    else { window.meridian.products=[]; }
    document.dispatchEvent(new CustomEvent("meridian:products-loaded",{detail:window.meridian.products}));
  }
  $("#authSwitch").addEventListener("click",()=>setMode(mode==="signin"?"signup":"signin"));
  $("#authForm").addEventListener("submit",async e=>{
    e.preventDefault(); const email=$("#authEmail").value.trim(),password=$("#authPassword").value;
    const button=$("#authSubmit"); button.disabled=true; feedback("#authFeedback","");
    try{
      let result;
      if(mode==="signup") result=await client.auth.signUp({email,password,options:{data:{full_name:$("#authName").value.trim()}}});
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
    if(event==="SIGNED_IN" && session?.user){window.meridian.user=session.user;try{await loadWorkspace(session.user);}catch(err){feedback("#authFeedback",err.message);}}
  });
  (async()=>{try{const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session){window.meridian.user=data.session.user;await loadWorkspace(data.session.user);}else{showAuth();setMode("signin");}}catch(err){showAuth();feedback("#authFeedback",err.message||"Could not connect to Supabase.");}})();
})();