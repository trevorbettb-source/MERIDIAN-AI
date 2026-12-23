const db=CONFIG.url?supabase.createClient(CONFIG.url,CONFIG.anonKey):null;
const ok=({data,error})=>{if(error)throw error;return data};
const myBusiness=async uid=>ok(await db.from('business_members').select('role,businesses(*)').eq('user_id',uid).limit(1))[0]?.businesses;
async function all(table,id){const rows=[];for(let i=0;;i+=1000){const d=ok(await db.from(table).select('*').eq('business_id',id).order('created_at',{ascending:false}).order('id').range(i,i+999));rows.push(...d);if(d.length<1000)return rows}}
const save=async(table,row,id)=>ok(await(id?db.from(table).update(row).eq('id',id):db.from(table).insert(row)));
